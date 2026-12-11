// Converts .proto definitions (proto2, proto3 and editions syntax) to a JSON Schema draft-07
// document. The input is tokenized and parsed with a recursive-descent parser so nested
// messages, oneof blocks, map fields, options and service blocks are read the way protoc reads
// them, then type names are resolved with protobuf's scoping rules.

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type JsonSchema = { [key: string]: JsonValue };

export type ProtoErrorCode = "syntaxError" | "unexpectedEnd" | "noDefinitions";

export class ProtoParseError extends Error {
  constructor(
    readonly code: ProtoErrorCode,
    readonly line: number,
    readonly token: string,
  ) {
    super(
      code === "syntaxError"
        ? `Syntax error on line ${line} near "${token}"`
        : code === "unexpectedEnd"
          ? "The schema ends before a block or statement is closed"
          : "No message or enum definitions found",
    );
    this.name = "ProtoParseError";
  }
}

// Scalar types and the JSON Schema this tool writes for them.
const SCALARS: Record<string, JsonSchema> = {
  double: { type: "number", format: "double" },
  float: { type: "number", format: "float" },
  int32: { type: "integer", format: "int32" },
  int64: { type: "integer", format: "int64" },
  uint32: { type: "integer", format: "uint32" },
  uint64: { type: "integer", format: "uint64" },
  sint32: { type: "integer", format: "int32" },
  sint64: { type: "integer", format: "int64" },
  fixed32: { type: "integer", format: "uint32" },
  fixed64: { type: "integer", format: "uint64" },
  sfixed32: { type: "integer", format: "int32" },
  sfixed64: { type: "integer", format: "int64" },
  bool: { type: "boolean" },
  string: { type: "string" },
  bytes: { type: "string", format: "byte" },
};

// Map keys may be any integral or string scalar, never float, double, bytes or a named type.
const MAP_KEY_TYPES = new Set(Object.keys(SCALARS).filter((t) => !["double", "float", "bytes"].includes(t)));

function nullable(schema: JsonSchema): JsonSchema {
  return { ...schema, type: [schema.type, "null"] };
}

// Well-known types from google/protobuf/*.proto, written the way the ProtoJSON mapping prints
// them, so an import of these files does not leave a dangling reference.
const WELL_KNOWN: Record<string, JsonSchema> = {
  "google.protobuf.Timestamp": { type: "string", format: "date-time" },
  "google.protobuf.Duration": { type: "string", pattern: "^-?[0-9]+(\\.[0-9]{1,9})?s$" },
  "google.protobuf.FieldMask": { type: "string" },
  "google.protobuf.Struct": { type: "object" },
  "google.protobuf.Value": {},
  "google.protobuf.ListValue": { type: "array" },
  "google.protobuf.NullValue": { type: "null" },
  "google.protobuf.Empty": { type: "object", maxProperties: 0 },
  "google.protobuf.Any": {
    type: "object",
    properties: { "@type": { type: "string" } },
    required: ["@type"],
  },
  "google.protobuf.DoubleValue": nullable(SCALARS.double),
  "google.protobuf.FloatValue": nullable(SCALARS.float),
  "google.protobuf.Int64Value": nullable(SCALARS.int64),
  "google.protobuf.UInt64Value": nullable(SCALARS.uint64),
  "google.protobuf.Int32Value": nullable(SCALARS.int32),
  "google.protobuf.UInt32Value": nullable(SCALARS.uint32),
  "google.protobuf.BoolValue": nullable(SCALARS.bool),
  "google.protobuf.StringValue": nullable(SCALARS.string),
  "google.protobuf.BytesValue": nullable(SCALARS.bytes),
};

// ---------------------------------------------------------------------------------------------
// Tokenizer

type TokenKind = "ident" | "number" | "string" | "symbol";

interface Token {
  kind: TokenKind;
  value: string;
  line: number;
}

// Sticky patterns, matched at the current position. A full identifier may be dotted and may
// start with a dot (`.google.protobuf.Timestamp`); numbers cover decimal, hex and floats.
const IDENT = /\.?[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/y;
const NUMBER = /(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/y;

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let line = 1;
  let i = 0;
  while (i < source.length) {
    const start = i;
    const ch = source[i];
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (source.startsWith("//", i)) {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      if (end === -1) throw new ProtoParseError("syntaxError", line, "/*");
      for (let j = i; j < end; j++) if (source[j] === "\n") line++;
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < source.length && source[j] !== ch && source[j] !== "\n") j += source[j] === "\\" ? 2 : 1;
      if (j >= source.length || source[j] !== ch) throw new ProtoParseError("syntaxError", line, source.slice(i, j));
      tokens.push({ kind: "string", value: source.slice(i + 1, j), line });
      i = j + 1;
      continue;
    }
    for (const [kind, pattern] of [
      ["number", NUMBER],
      ["ident", IDENT],
    ] as const) {
      pattern.lastIndex = i;
      const match = pattern.exec(source);
      if (match) {
        tokens.push({ kind, value: match[0], line });
        i += match[0].length;
        break;
      }
    }
    if (i !== start) continue;
    tokens.push({ kind: "symbol", value: ch, line });
    i++;
  }
  return tokens;
}

// ---------------------------------------------------------------------------------------------
// Parser

type Label = "required" | "optional" | "repeated" | null;

interface FieldDef {
  name: string;
  label: Label;
  type: string;
  // Present for map<key, value> fields; `type` then holds the value type.
  mapKey?: string;
}

interface MessageDef {
  kind: "message";
  fullName: string;
  fields: FieldDef[];
  oneofs: string[][];
  // True for messages declared inside another message.
  nested: boolean;
}

interface EnumDef {
  kind: "enum";
  fullName: string;
  values: { name: string; number: string }[];
}

type Definition = MessageDef | EnumDef;

interface ParsedFile {
  pkg: string;
  definitions: Definition[];
}

const CLOSE: Record<string, string> = { "{": "}", "[": "]", "(": ")" };

class Parser {
  private pos = 0;
  private pkg = "";
  private readonly definitions: Definition[] = [];

  constructor(private readonly tokens: Token[]) {}

  parseFile(): ParsedFile {
    while (this.peek()) {
      const token = this.next();
      if (token.kind === "symbol" && token.value === ";") continue;
      if (token.kind !== "ident") this.fail(token);
      switch (token.value) {
        case "syntax":
        case "edition":
        case "import":
        case "option":
          this.skipStatement();
          break;
        case "package":
          this.pkg = this.expectIdent().value;
          this.expectSymbol(";");
          break;
        case "message":
          this.parseMessage(this.pkg);
          break;
        case "enum":
          this.parseEnum(this.pkg);
          break;
        case "service":
        case "extend":
          this.expectIdent();
          this.skipBlock();
          break;
        default:
          this.fail(token);
      }
    }
    return { pkg: this.pkg, definitions: this.definitions };
  }

  private parseMessage(scope: string): void {
    const message: MessageDef = {
      kind: "message",
      fullName: qualify(scope, this.expectIdent().value),
      fields: [],
      oneofs: [],
      nested: scope !== this.pkg,
    };
    // Registered before the body so definitions keep declaration order, parents first.
    this.definitions.push(message);
    this.expectSymbol("{");
    for (;;) {
      const token = this.peekRequired();
      if (token.kind === "symbol" && token.value === "}") {
        this.next();
        return;
      }
      if (token.kind === "symbol" && token.value === ";") {
        this.next();
        continue;
      }
      if (token.kind !== "ident") this.fail(token);
      switch (token.value) {
        case "message":
          this.next();
          this.parseMessage(message.fullName);
          break;
        case "enum":
          this.next();
          this.parseEnum(message.fullName);
          break;
        case "oneof":
          this.next();
          this.parseOneof(message);
          break;
        case "option":
        case "reserved":
        case "extensions":
          this.next();
          this.skipStatement();
          break;
        case "extend":
          this.next();
          this.expectIdent();
          this.skipBlock();
          break;
        default:
          message.fields.push(this.parseField(true));
      }
    }
  }

  private parseOneof(message: MessageDef): void {
    this.expectIdent();
    this.expectSymbol("{");
    const members: string[] = [];
    for (;;) {
      const token = this.peekRequired();
      if (token.kind === "symbol" && token.value === "}") {
        this.next();
        break;
      }
      if (token.kind === "symbol" && token.value === ";") {
        this.next();
        continue;
      }
      if (token.kind === "ident" && token.value === "option") {
        this.next();
        this.skipStatement();
        continue;
      }
      const field = this.parseField(false);
      message.fields.push(field);
      members.push(field.name);
    }
    message.oneofs.push(members);
  }

  // Reads `[label] type name = number [options];` or `map<key, value> name = number;`.
  private parseField(allowLabel: boolean): FieldDef {
    let label: Label = null;
    const first = this.peekRequired();
    if (allowLabel && first.kind === "ident" && ["required", "optional", "repeated"].includes(first.value)) {
      label = this.next().value as Label;
    }
    const typeToken = this.expectIdent();
    let mapKey: string | undefined;
    let type = typeToken.value;
    if (type === "map" && this.peekIs("<")) {
      if (label) this.fail(typeToken);
      this.next();
      const key = this.expectIdent();
      if (!MAP_KEY_TYPES.has(key.value)) this.fail(key);
      mapKey = key.value;
      this.expectSymbol(",");
      type = this.expectIdent().value;
      this.expectSymbol(">");
    }
    const name = this.expectIdent().value;
    this.expectSymbol("=");
    this.expectNumber();
    if (this.peekIs("[")) this.skipBalanced();
    this.expectSymbol(";");
    return { name, label, type, mapKey };
  }

  private parseEnum(scope: string): void {
    const def: EnumDef = { kind: "enum", fullName: qualify(scope, this.expectIdent().value), values: [] };
    this.definitions.push(def);
    this.expectSymbol("{");
    for (;;) {
      const token = this.next();
      if (token.kind === "symbol" && token.value === "}") return;
      if (token.kind === "symbol" && token.value === ";") continue;
      if (token.kind !== "ident") this.fail(token);
      if (token.value === "option" || token.value === "reserved") {
        this.skipStatement();
        continue;
      }
      this.expectSymbol("=");
      let number = "";
      if (this.peekIs("-")) number = this.next().value;
      number += this.expectNumber();
      if (this.peekIs("[")) this.skipBalanced();
      this.expectSymbol(";");
      def.values.push({ name: token.value, number });
    }
  }

  // Skips to the `;` that ends the current statement, stepping over bracketed values such as
  // `option (my.opt) = { a: 1 };`.
  private skipStatement(): void {
    for (;;) {
      const token = this.peekRequired();
      if (token.kind === "symbol" && token.value === ";") {
        this.next();
        return;
      }
      if (token.kind === "symbol" && token.value in CLOSE) this.skipBalanced();
      else this.next();
    }
  }

  // Skips a `{ ... }` body, such as a service or extend block.
  private skipBlock(): void {
    if (!this.peekIs("{")) this.fail(this.peek());
    this.skipBalanced();
  }

  private skipBalanced(): void {
    const stack: string[] = [];
    do {
      const token = this.next();
      if (token.kind !== "symbol") continue;
      if (token.value in CLOSE) stack.push(CLOSE[token.value]);
      else if (token.value === stack[stack.length - 1]) stack.pop();
      else if ("}])".includes(token.value)) this.fail(token);
    } while (stack.length > 0);
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private peekRequired(): Token {
    const token = this.peek();
    if (!token) this.fail(token);
    return token;
  }

  private peekIs(symbol: string): boolean {
    const token = this.peek();
    return token?.kind === "symbol" && token.value === symbol;
  }

  private next(): Token {
    const token = this.tokens[this.pos];
    if (!token) this.fail(token);
    this.pos++;
    return token;
  }

  private expectIdent(): Token {
    const token = this.tokens[this.pos];
    if (!token || token.kind !== "ident") this.fail(token);
    this.pos++;
    return token;
  }

  private expectNumber(): string {
    const token = this.tokens[this.pos];
    if (!token || token.kind !== "number") this.fail(token);
    this.pos++;
    return token.value;
  }

  private expectSymbol(symbol: string): void {
    const token = this.tokens[this.pos];
    if (!token || token.kind !== "symbol" || token.value !== symbol) this.fail(token);
    this.pos++;
  }

  private fail(token: Token | undefined): never {
    if (!token) {
      const last = this.tokens[this.tokens.length - 1];
      throw new ProtoParseError("unexpectedEnd", last?.line ?? 1, "");
    }
    throw new ProtoParseError("syntaxError", token.line, token.kind === "string" ? `"${token.value}"` : token.value);
  }
}

function qualify(scope: string, name: string): string {
  return scope ? `${scope}.${name}` : name;
}

// ---------------------------------------------------------------------------------------------
// Schema generation

export interface ProtoConversion {
  schema: JsonSchema;
  // Type names that are neither defined in the input nor well-known types.
  unresolved: string[];
}

export function protoToJsonSchema(source: string): ProtoConversion {
  const { pkg, definitions } = new Parser(tokenize(source)).parseFile();
  if (definitions.length === 0) throw new ProtoParseError("noDefinitions", 1, "");

  const byFullName = new Map(definitions.map((d) => [d.fullName, d]));
  // Definition keys drop the package prefix: everything in one input shares the same package.
  const keyOf = (def: Definition) => (pkg && def.fullName.startsWith(`${pkg}.`) ? def.fullName.slice(pkg.length + 1) : def.fullName);
  const unresolved: string[] = [];

  // Protobuf scoping: a relative name is looked up in the innermost scope first, then in each
  // enclosing scope out to the root. A leading dot makes the name fully qualified.
  const resolve = (name: string, scope: string): JsonSchema => {
    if (SCALARS[name]) return { ...SCALARS[name] };
    let found: Definition | undefined;
    if (name.startsWith(".")) {
      found = byFullName.get(name.slice(1));
    } else {
      let current = scope;
      for (;;) {
        found = byFullName.get(qualify(current, name));
        if (found || current === "") break;
        current = current.includes(".") ? current.slice(0, current.lastIndexOf(".")) : "";
      }
    }
    if (found) return { $ref: `#/definitions/${keyOf(found)}` };
    const bare = name.replace(/^\./, "");
    if (WELL_KNOWN[bare]) return { ...WELL_KNOWN[bare] };
    if (!unresolved.includes(bare)) unresolved.push(bare);
    return { $comment: `Unresolved type ${bare}: define it in the input to describe it` };
  };

  const output: Record<string, JsonSchema> = {};
  for (const def of definitions) {
    if (def.kind === "enum") {
      output[keyOf(def)] = {
        type: "string",
        enum: [...new Set(def.values.map((v) => v.name))],
        description: `Enum values: ${def.values.map((v) => `${v.name}=${v.number}`).join(", ")}`,
      };
      continue;
    }

    const properties: Record<string, JsonSchema> = {};
    const required: string[] = [];
    for (const field of def.fields) {
      const value = resolve(field.type, def.fullName);
      if (field.mapKey) {
        // ProtoJSON writes every map as an object whose keys are strings.
        properties[field.name] = { type: "object", additionalProperties: value };
      } else if (field.label === "repeated") {
        properties[field.name] = { type: "array", items: value };
      } else {
        properties[field.name] = value;
      }
      // Only proto2 `required` fields must be present. Proto3 and editions fields are optional
      // on the wire and ProtoJSON leaves out fields that hold their default value.
      if (field.label === "required") required.push(field.name);
    }

    const schema: JsonSchema = { type: "object", properties };
    if (required.length > 0) schema.required = required;

    // At most one member of a oneof may be set: each member forbids the others.
    const dependencies: Record<string, JsonSchema> = {};
    for (const members of def.oneofs) {
      if (members.length < 2) continue;
      for (const member of members) {
        const others = members.filter((m) => m !== member);
        dependencies[member] =
          others.length === 1
            ? { not: { required: others } }
            : { not: { anyOf: others.map((o) => ({ required: [o] })) } };
      }
    }
    if (Object.keys(dependencies).length > 0) schema.dependencies = dependencies;

    output[keyOf(def)] = schema;
  }

  // The first top-level message is the root of the document.
  const root = definitions.find((d) => d.kind === "message" && !d.nested);
  return {
    schema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      title: root ? keyOf(root) : "Schema",
      ...(root ? { $ref: `#/definitions/${keyOf(root)}` } : {}),
      definitions: output,
    },
    unresolved,
  };
}
