import {
  hashDomain,
  hashStruct,
  hashTypedData,
  keccak256,
  toHex,
  type Hex,
  type TypedDataDomain,
} from "viem";

// EIP-712 typed data hashing (https://eips.ethereum.org/EIPS/eip-712):
//   digest          = keccak256("\x19\x01" || domainSeparator || hashStruct(message))
//   domainSeparator = hashStruct(eip712Domain)
//   hashStruct(s)   = keccak256(typeHash || encodeData(s))
// The hashing itself is viem's (the same code wallets built on viem use); this
// module parses user JSON into the shapes viem expects, converts JSON numbers
// and strings to the bigint values integer fields need, reports missing or
// mistyped fields by name, and exposes the intermediate values for display.

export interface TypedDataField {
  name: string;
  type: string;
}

export type TypedDataTypes = Record<string, TypedDataField[]>;

export interface Eip712Hashes {
  /** encodeType of the domain, e.g. "EIP712Domain(string name,...)". */
  domainType: string;
  /** encodeType of the primary type, referenced structs appended in name order. */
  typeString: string;
  /** keccak256(typeString). */
  typeHash: Hex;
  domainSeparator: Hex;
  /** hashStruct(message). */
  structHash: Hex;
  /** The value a wallet signs: keccak256(0x1901 || domainSeparator || structHash). */
  digest: Hex;
}

export class Eip712InputError extends Error {}

const domainFieldTypes: Record<string, string> = {
  name: "string",
  version: "string",
  chainId: "uint256",
  verifyingContract: "address",
  salt: "bytes32",
};

const integerTypePattern = /^u?int(\d*)$/;
const bytesTypePattern = /^bytes(\d*)$/;
const hexPattern = /^0x[0-9a-fA-F]*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validates a parsed "types" object: { TypeName: [{ name, type }, ...] }. */
export function parseTypes(value: unknown): TypedDataTypes {
  if (!isRecord(value)) {
    throw new Eip712InputError("Types must be a JSON object such as {\"Mail\": [{\"name\": \"contents\", \"type\": \"string\"}]}.");
  }
  const types: TypedDataTypes = {};
  for (const [typeName, fields] of Object.entries(value)) {
    if (!Array.isArray(fields)) {
      throw new Eip712InputError(`Type "${typeName}" must be an array of { name, type } fields.`);
    }
    types[typeName] = fields.map((field, index) => {
      if (!isRecord(field) || typeof field.name !== "string" || typeof field.type !== "string") {
        throw new Eip712InputError(`Field ${index} of "${typeName}" needs a string "name" and "type".`);
      }
      return { name: field.name, type: field.type.trim() };
    });
  }
  return types;
}

/** Base type of an array type: "Person[]" -> "Person", "uint8[3][]" -> "uint8[3]". */
function arrayElementType(type: string): { element: string; length?: number } | undefined {
  const match = /^(.*)\[(\d*)\]$/.exec(type);
  if (!match) return undefined;
  return { element: match[1], length: match[2] ? Number(match[2]) : undefined };
}

function toInteger(value: unknown, path: string): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) {
      throw new Eip712InputError(`${path}: ${value} is not a safe integer. Pass large numbers as strings.`);
    }
    return BigInt(value);
  }
  if (typeof value === "string" && /^-?(\d+|0x[0-9a-fA-F]+)$/.test(value.trim())) {
    const text = value.trim();
    return text.startsWith("-") ? -BigInt(text.slice(1)) : BigInt(text);
  }
  throw new Eip712InputError(`${path}: expected an integer (number, decimal string or 0x hex string).`);
}

/**
 * Converts one JSON value to what viem's encoder expects for `type`: bigint for
 * integers, nested records for structs, arrays element by element.
 */
function normalizeValue(types: TypedDataTypes, type: string, value: unknown, path: string): unknown {
  if (value === undefined || value === null) {
    throw new Eip712InputError(`${path} is missing.`);
  }

  const array = arrayElementType(type);
  if (array) {
    if (!Array.isArray(value)) {
      throw new Eip712InputError(`${path}: expected an array for type ${type}.`);
    }
    if (array.length !== undefined && value.length !== array.length) {
      throw new Eip712InputError(`${path}: ${type} needs exactly ${array.length} items, got ${value.length}.`);
    }
    return value.map((item, index) => normalizeValue(types, array.element, item, `${path}[${index}]`));
  }

  const struct = types[type];
  if (struct) {
    if (!isRecord(value)) {
      throw new Eip712InputError(`${path}: expected an object for struct ${type}.`);
    }
    return normalizeStruct(types, type, value, path);
  }

  if (integerTypePattern.test(type)) {
    return toInteger(value, path);
  }
  if (type === "bool") {
    if (typeof value !== "boolean") {
      throw new Eip712InputError(`${path}: expected true or false.`);
    }
    return value;
  }
  if (type === "string") {
    if (typeof value !== "string") {
      throw new Eip712InputError(`${path}: expected a string.`);
    }
    return value;
  }
  if (type === "address" || bytesTypePattern.test(type)) {
    if (typeof value !== "string" || !hexPattern.test(value)) {
      throw new Eip712InputError(`${path}: expected a 0x-prefixed hex string for ${type}.`);
    }
    return value;
  }
  throw new Eip712InputError(`${path}: unknown type "${type}". Define it in the types JSON.`);
}

function normalizeStruct(
  types: TypedDataTypes,
  typeName: string,
  value: Record<string, unknown>,
  path: string,
): Record<string, unknown> {
  const fields = types[typeName];
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    result[field.name] = normalizeValue(types, field.type, value[field.name], `${path}.${field.name}`);
  }
  return result;
}

/** The domain fields EIP-712 defines, checked and converted (chainId to bigint). */
export function parseDomain(value: unknown): TypedDataDomain {
  if (!isRecord(value)) {
    throw new Eip712InputError("Domain must be a JSON object such as {\"name\": \"Ether Mail\", \"chainId\": 1}.");
  }
  const domain: TypedDataDomain = {};
  for (const [key, fieldValue] of Object.entries(value)) {
    const type = domainFieldTypes[key];
    if (!type) {
      throw new Eip712InputError(
        `Unknown domain field "${key}". EIP712Domain fields are name, version, chainId, verifyingContract and salt.`,
      );
    }
    const normalized = normalizeValue({}, type, fieldValue, `domain.${key}`);
    if (key === "name" && typeof normalized === "string") domain.name = normalized;
    else if (key === "version" && typeof normalized === "string") domain.version = normalized;
    else if (key === "chainId" && typeof normalized === "bigint") domain.chainId = normalized;
    else if (key === "verifyingContract" && typeof normalized === "string") domain.verifyingContract = normalized as Hex;
    else if (key === "salt" && typeof normalized === "string") domain.salt = normalized as Hex;
  }
  return domain;
}

// Spec order of the EIP712Domain fields.
const domainFieldOrder = ["name", "version", "chainId", "verifyingContract", "salt"] as const;

/**
 * The EIP712Domain type of a domain: every field present, in spec order. A
 * present but empty string (e.g. version "") is a field too; viem's
 * getTypesForEIP712Domain would drop it, changing the hash.
 */
function domainTypeOf(domain: TypedDataDomain): { name: string; type: string }[] {
  return domainFieldOrder
    .filter((key) => domain[key] !== undefined)
    .map((key) => ({ name: key, type: domainFieldTypes[key] }));
}

/** Struct type names `primaryType` depends on (itself excluded), per EIP-712 encodeType. */
function typeDependencies(types: TypedDataTypes, primaryType: string, found = new Set<string>()): Set<string> {
  const base = /^\w*/.exec(primaryType)?.[0] ?? primaryType;
  if (found.has(base) || !types[base]) return found;
  found.add(base);
  for (const field of types[base]) {
    typeDependencies(types, field.type, found);
  }
  return found;
}

/**
 * encodeType from EIP-712: the primary type first, then every referenced struct
 * type sorted by name, each as "Name(type1 name1,type2 name2)".
 */
export function encodeType(types: TypedDataTypes, primaryType: string): string {
  const dependencies = typeDependencies(types, primaryType);
  dependencies.delete(primaryType);
  return [primaryType, ...Array.from(dependencies).sort()]
    .map((name) => `${name}(${types[name].map((field) => `${field.type} ${field.name}`).join(",")})`)
    .join("");
}

/**
 * Hashes typed data given as parsed JSON. `types` may include an explicit
 * EIP712Domain; without one it is derived from the fields present in `domain`,
 * in the order the spec lists them.
 */
export function hashEip712(input: {
  domain: unknown;
  types: unknown;
  message: unknown;
  primaryType: string;
}): Eip712Hashes {
  const primaryType = input.primaryType.trim();
  const parsedTypes = parseTypes(input.types);
  const domain = parseDomain(input.domain);
  const types: TypedDataTypes = {
    ...parsedTypes,
    EIP712Domain: parsedTypes.EIP712Domain ?? domainTypeOf(domain),
  };

  for (const field of types.EIP712Domain) {
    if (domainFieldTypes[field.name] !== field.type) {
      throw new Eip712InputError(
        `EIP712Domain field "${field.type} ${field.name}" is not one of the spec's fields (string name, string version, uint256 chainId, address verifyingContract, bytes32 salt).`,
      );
    }
    if (domain[field.name as keyof TypedDataDomain] === undefined) {
      throw new Eip712InputError(`domain.${field.name} is missing (EIP712Domain lists it).`);
    }
  }
  if (!primaryType || primaryType === "EIP712Domain" || !types[primaryType]) {
    throw new Eip712InputError(`Primary type "${primaryType}" is not defined in the types JSON.`);
  }
  if (!isRecord(input.message)) {
    throw new Eip712InputError("Message must be a JSON object.");
  }

  const message = normalizeStruct(types, primaryType, input.message, "message");
  const typeString = encodeType(types, primaryType);
  const domainSeparator = hashDomain({ domain, types });
  const structHash = hashStruct({ data: message, primaryType, types });
  const digest = hashTypedData({ domain, types, primaryType, message });

  return {
    domainType: encodeType(types, "EIP712Domain"),
    typeString,
    typeHash: keccak256(toHex(typeString)),
    domainSeparator,
    structHash,
    digest,
  };
}
