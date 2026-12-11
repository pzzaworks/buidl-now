"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { ProtoParseError, protoToJsonSchema } from "@/lib/protobuf-schema";

export function ProtobufJsonTool() {
  const t = useTranslations("toolUI.protobuf-json");
  const [protoInput, setProtoInput] = useState("");
  const [jsonOutput, setJsonOutput] = useState("");
  const [unresolved, setUnresolved] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleConvert = () => {
    setUnresolved([]);
    if (!protoInput.trim()) {
      setError(t("errorEmpty"));
      setJsonOutput("");
      return;
    }

    try {
      const result = protoToJsonSchema(protoInput);
      setJsonOutput(JSON.stringify(result.schema, null, 2));
      setUnresolved(result.unresolved);
      setError("");
    } catch (e) {
      setError(e instanceof ProtoParseError ? t(e.code, { line: e.line, token: e.token }) : t("invalidSchema"));
      setJsonOutput("");
    }
  };

  const handleReset = () => {
    setProtoInput("");
    setJsonOutput("");
    setUnresolved([]);
    setError("");
  };

  const exampleProto = `syntax = "proto3";

message Person {
  string name = 1;
  int32 age = 2;
  string email = 3;
  repeated string phones = 4;
  Address address = 5;
}

message Address {
  string street = 1;
  string city = 2;
  string country = 3;
  string zip_code = 4;
}

enum Status {
  UNKNOWN = 0;
  ACTIVE = 1;
  INACTIVE = 2;
}`;

  return (
    <div className="space-y-6">
      {/* Protobuf Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("protoSchemaLabel")}</Label>
        <Textarea
          value={protoInput}
          onChange={(e) => setProtoInput(e.target.value)}
          placeholder='message Person {&#10;  string name = 1;&#10;  int32 age = 2;&#10;}'
          className="font-mono min-h-[200px]"
        />
      </div>

      {/* Load Example Button */}
      <Button
        onClick={() => setProtoInput(exampleProto)}
        variant="secondary"
        size="sm"
      >
        {t("loadExample")}
      </Button>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button onClick={handleConvert} variant="primary" className="flex-1">
          {t("convert")}
        </Button>
        <Button onClick={handleReset}>
          {t("reset")}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* JSON Schema Output */}
      {jsonOutput && (
        <Textarea
          label={t("jsonSchemaOutput")}
          value={jsonOutput}
          readOnly
          showCopy
          className="font-mono min-h-[300px] bg-[var(--color-gray-0)]"
        />
      )}

      {/* Types the input refers to but does not define, such as messages from other files */}
      {jsonOutput && unresolved.length > 0 && (
        <div className="p-3 rounded-[12px] border border-[var(--color-gray-200)] bg-[var(--color-gray-0)] text-sm">
          {t("unresolvedTypes", { types: unresolved.join(", ") })}
        </div>
      )}

      {/* Type Mapping Reference */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] rounded-[var(--radius-12)]">
        <div className="text-sm font-semibold mb-2">{t("typeMappingTitle")}</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
          <div>double, float &rarr; number</div>
          <div>int32, int64 &rarr; integer</div>
          <div>uint32, uint64 &rarr; integer</div>
          <div>bool &rarr; boolean</div>
          <div>string &rarr; string</div>
          <div>bytes &rarr; string (base64)</div>
          <div>repeated T &rarr; array</div>
          <div>map&lt;K, V&gt; &rarr; object</div>
          <div>Timestamp &rarr; string (date-time)</div>
        </div>
      </div>
    </div>
  );
}

export const protobufJsonConfig: ToolConfig = {
  id: "protobuf-json",
  name: "Protobuf to JSON Schema",
  description: "Convert Protobuf schema definitions to JSON Schema",
  category: "converters",
  component: ProtobufJsonTool,
  sections: [
    {
      title: "What is Protocol Buffers?",
      content:
        "Protocol Buffers (protobuf) is a language-neutral, platform-neutral, extensible mechanism for serializing structured data, developed by Google. It is smaller, faster, and simpler than XML or JSON. JSON Schema is a vocabulary for annotating and validating JSON documents.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            This tool parses .proto syntax and generates an equivalent JSON Schema. Message types become JSON objects with properties, repeated fields become arrays, map fields become objects, and enums become string types with allowed values. Type names are resolved with protobuf&apos;s scoping rules.
          </p>

          <h4 className="text-base font-semibold mb-2">Supported Features</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>Message definitions, including nested messages and enums</li>
            <li>Scalar types (int32, string, bool, etc.)</li>
            <li>Repeated fields (arrays) and map fields (objects)</li>
            <li>oneof groups, where at most one member may be set</li>
            <li>proto2 required fields; proto3 fields are never required</li>
            <li>Package names, options, services and well-known types such as google.protobuf.Timestamp</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Limitations</h4>
          <p className="text-sm">
            Imported files are not fetched. Types defined in another file are left unconstrained in the output and listed in a note under it; paste their definitions into the same input to describe them. proto2 groups are not supported, and extend blocks are skipped.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple message",
      content: 'message User {\n  string name = 1;\n  int32 age = 2;\n}',
      type: "code",
    },
    {
      title: "Repeated field",
      content: 'message List {\n  repeated string items = 1;\n}',
      type: "code",
    },
    {
      title: "Enum type",
      content: 'enum Status {\n  UNKNOWN = 0;\n  ACTIVE = 1;\n}',
      type: "code",
    },
  ],
  codeSnippet: `// Protobuf to JSON Schema converter (simplified)

interface ParsedField {
  name: string;
  type: string;
  isRepeated: boolean;
  fieldNumber: number;
}

interface ParsedMessage {
  name: string;
  fields: ParsedField[];
}

const protoToJsonType: Record<string, { type: string; format?: string }> = {
  double: { type: 'number', format: 'double' },
  float: { type: 'number', format: 'float' },
  int32: { type: 'integer', format: 'int32' },
  int64: { type: 'integer', format: 'int64' },
  uint32: { type: 'integer', format: 'uint32' },
  uint64: { type: 'integer', format: 'uint64' },
  bool: { type: 'boolean' },
  string: { type: 'string' },
  bytes: { type: 'string', format: 'byte' },
};

function parseProto(proto: string): ParsedMessage[] {
  const messages: ParsedMessage[] = [];

  // Remove comments
  const cleaned = proto
    .replace(/\\/\\/.*$/gm, '')
    .replace(/\\/\\*[\\s\\S]*?\\*\\//g, '');

  // Parse messages
  const messageRegex = /message\\s+(\\w+)\\s*\\{([^}]+)\\}/g;
  let match;

  while ((match = messageRegex.exec(cleaned)) !== null) {
    const name = match[1];
    const body = match[2];
    const fields: ParsedField[] = [];

    const fieldRegex = /(repeated\\s+)?(\\w+)\\s+(\\w+)\\s*=\\s*(\\d+)/g;
    let fieldMatch;

    while ((fieldMatch = fieldRegex.exec(body)) !== null) {
      fields.push({
        name: fieldMatch[3],
        type: fieldMatch[2],
        isRepeated: !!fieldMatch[1],
        fieldNumber: parseInt(fieldMatch[4]),
      });
    }

    messages.push({ name, fields });
  }

  return messages;
}

function protoToJsonSchema(proto: string): object {
  const messages = parseProto(proto);
  const definitions: Record<string, object> = {};

  messages.forEach(message => {
    const properties: Record<string, object> = {};

    message.fields.forEach(field => {
      let schema = protoToJsonType[field.type] || { $ref: \`#/definitions/\${field.type}\` };

      if (field.isRepeated) {
        properties[field.name] = { type: 'array', items: schema };
      } else {
        properties[field.name] = schema;
      }
    });

    definitions[message.name] = { type: 'object', properties };
  });

  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    definitions,
    $ref: \`#/definitions/\${messages[0]?.name}\`,
  };
}

// Example usage
const proto = \`
message Person {
  string name = 1;
  int32 age = 2;
  repeated string emails = 3;
}
\`;

console.log(JSON.stringify(protoToJsonSchema(proto), null, 2));

// Output:
// {
//   "$schema": "http://json-schema.org/draft-07/schema#",
//   "definitions": {
//     "Person": {
//       "type": "object",
//       "properties": {
//         "name": { "type": "string" },
//         "age": { "type": "integer", "format": "int32" },
//         "emails": { "type": "array", "items": { "type": "string" } }
//       }
//     }
//   },
//   "$ref": "#/definitions/Person"
// }`,
  references: [
    {
      title: "Protocol Buffers Documentation",
      url: "https://protobuf.dev/",
    },
    {
      title: "JSON Schema",
      url: "https://json-schema.org/",
    },
    {
      title: "Proto3 Language Guide",
      url: "https://protobuf.dev/programming-guides/proto3/",
    },
  ],
};
