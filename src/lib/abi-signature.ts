import { keccak256, parseAbiItem, stringToBytes, type AbiParameter, type Hex } from "viem";

// Parses a Solidity function, error or event declaration (or a bare signature) and
// returns its canonical ABI signature, the string the ABI spec hashes for selectors
// and event topics: name, then parameter types with no names, spaces or modifiers.

export type SignatureKind = "function" | "error" | "event";

export type CanonicalSignatureResult =
  | { ok: true; kind: SignatureKind; canonical: string; hash: Hex }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "unknownType"; type: string }
  | { ok: false; reason: "wrongKind"; kind: string };

const KEYWORD = /^(function|error|event|constructor|fallback|receive|struct|modifier)\b/;

// abitype is strict about whitespace: it rejects spaces between the name and "(",
// inside array brackets and at the end. Collapse those so pasted declarations parse.
function normalizeWhitespace(input: string): string {
  return input
    .trim()
    .replace(/;\s*$/, "")
    .replace(/\s+/g, " ")
    .replace(/(\w) \(/g, "$1(")
    .replace(/ ?\[ ?/g, "[")
    .replace(/ \]/g, "]")
    .replace(/\] (?=[[,)])/g, "]")
    .trim();
}

function canonicalType(param: AbiParameter): string {
  if (param.type.startsWith("tuple") && "components" in param) {
    const inner = param.components.map(canonicalType).join(",");
    return `(${inner})${param.type.slice("tuple".length)}`;
  }
  return param.type;
}

function unknownTypeOf(error: unknown): string | undefined {
  if (!(error instanceof Error) || error.name !== "UnknownSolidityTypeError") return undefined;
  const meta = (error as Error & { metaMessages?: string[] }).metaMessages ?? [];
  for (const line of meta) {
    const match = /Type "([^"]+)"/.exec(line);
    if (match) return match[1];
  }
  return "";
}

/**
 * Canonicalises `input` and hashes it with keccak256.
 * `defaultKind` is the keyword assumed when the input has none, and `accept` lists
 * the kinds the caller can use (a function selector tool should not hash an event).
 */
export function canonicalizeSignature(
  input: string,
  defaultKind: SignatureKind,
  accept: readonly SignatureKind[],
): CanonicalSignatureResult {
  const normalized = normalizeWhitespace(input);
  const withKeyword = KEYWORD.test(normalized) ? normalized : `${defaultKind} ${normalized}`;

  let item: ReturnType<typeof parseAbiItem>;
  try {
    item = parseAbiItem(withKeyword);
  } catch (error) {
    const type = unknownTypeOf(error);
    if (type !== undefined) return { ok: false, reason: "unknownType", type };
    return { ok: false, reason: "invalid" };
  }

  if (
    (item.type !== "function" && item.type !== "error" && item.type !== "event") ||
    !accept.includes(item.type)
  ) {
    return { ok: false, reason: "wrongKind", kind: item.type };
  }

  const canonical = `${item.name}(${item.inputs.map(canonicalType).join(",")})`;
  return {
    ok: true,
    kind: item.type,
    canonical,
    hash: keccak256(stringToBytes(canonical)),
  };
}
