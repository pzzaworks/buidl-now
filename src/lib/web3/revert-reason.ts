import {
  decodeAbiParameters,
  decodeErrorResult,
  parseAbi,
  slice,
  toFunctionSelector,
  type Abi,
  type AbiParameter,
  type Hex,
} from "viem";

/** An `error` item of a contract ABI. */
export type AbiError = Extract<Abi[number], { type: "error" }>;

// Revert data decoding. Revert data is a 4-byte selector followed by
// ABI-encoded arguments, exactly like calldata:
// - 0x08c379a0 = bytes4(keccak256("Error(string)")): require(cond, "msg") and revert("msg");
// - 0x4e487b71 = bytes4(keccak256("Panic(uint256)")): assert, checked arithmetic and
//   other compiler-inserted checks, with the codes listed in the Solidity docs
//   (https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require);
// - any other selector: a custom error, decodable only with its signature or ABI.

export const errorStringSelector = "0x08c379a0";
export const panicSelector = "0x4e487b71";

/** Solidity panic codes and their meaning, from the Solidity documentation. */
export const panicCodes: { code: number; description: string }[] = [
  { code: 0x00, description: "Generic compiler-inserted panic" },
  { code: 0x01, description: "assert called with a condition that is false" },
  { code: 0x11, description: "Arithmetic overflow or underflow outside an unchecked block" },
  { code: 0x12, description: "Division or modulo by zero" },
  { code: 0x21, description: "Conversion of a too big or negative value into an enum type" },
  { code: 0x22, description: "Access to an incorrectly encoded storage byte array" },
  { code: 0x31, description: ".pop() on an empty array" },
  { code: 0x32, description: "Array, bytesN or array slice index out of bounds or negative" },
  { code: 0x41, description: "Too much memory allocated or an array that is too large" },
  { code: 0x51, description: "Call to a zero-initialized variable of internal function type" },
];

export function panicCodeHex(code: bigint | number): string {
  return `0x${code.toString(16).padStart(2, "0")}`;
}

export interface DecodedArgument {
  name: string;
  type: string;
  value: string;
}

export type DecodedRevert =
  | { kind: "empty" }
  | { kind: "error"; selector: Hex; message: string }
  | { kind: "panic"; selector: Hex; code: bigint; description?: string }
  | {
      kind: "custom";
      selector: Hex;
      /** Present when the error's signature was found in the ABI given. */
      decoded?: { name: string; signature: string; args: DecodedArgument[] };
    };

export class RevertDataError extends Error {}

// Canonical ABI type of a parameter, tuples expanded: "(uint256,address)[]".
function canonicalType(parameter: AbiParameter): string {
  if (parameter.type.startsWith("tuple") && "components" in parameter) {
    const suffix = parameter.type.slice("tuple".length);
    return `(${parameter.components.map(canonicalType).join(",")})${suffix}`;
  }
  return parameter.type;
}

/** The signature an error selector hashes: "InsufficientBalance(uint256,uint256)". */
export function errorSignature(item: AbiError): string {
  return `${item.name}(${item.inputs.map(canonicalType).join(",")})`;
}

/** Human-readable form with parameter names: "error InsufficientBalance(uint256 available, uint256 required)". */
function readableErrorSignature(item: AbiError): string {
  const inputs = item.inputs.map((input) => (input.name ? `${canonicalType(input)} ${input.name}` : canonicalType(input)));
  return `error ${item.name}(${inputs.join(", ")})`;
}

function formatValue(value: unknown): string {
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "string") return value;
  if (typeof value === "boolean") return String(value);
  return JSON.stringify(value, (_key, item: unknown) => (typeof item === "bigint" ? item.toString() : item));
}

/**
 * Error definitions from an ABI: a JSON ABI array, or human-readable
 * signatures, one per line ("error InsufficientBalance(uint256 available, uint256 required)").
 */
export function parseErrorAbi(input: string): AbiError[] {
  const text = input.trim();
  if (!text) return [];

  if (text.startsWith("[") || text.startsWith("{")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new RevertDataError("The ABI is not valid JSON.");
    }
    // A Foundry/Hardhat artifact keeps the ABI under "abi".
    const items =
      typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) && "abi" in parsed
        ? parsed.abi
        : parsed;
    if (!Array.isArray(items)) {
      throw new RevertDataError("The ABI must be a JSON array (or an artifact with an \"abi\" array).");
    }
    // Keep only well-formed error entries; other ABI items are irrelevant here.
    return items.filter(
      (item): item is AbiError =>
        isRecord(item) &&
        item.type === "error" &&
        typeof item.name === "string" &&
        Array.isArray(item.inputs) &&
        item.inputs.every((input: unknown) => isRecord(input) && typeof input.type === "string"),
    );
  }
  const lines = text
    .split("\n")
    .map((line) => line.trim().replace(/;$/, ""))
    .filter(Boolean)
    .map((line) => (line.startsWith("error ") ? line : `error ${line}`));
  let abi: Abi;
  try {
    abi = parseAbi(lines);
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    throw new RevertDataError(`Could not parse the error signatures: ${reason}`);
  }
  return abi.filter((item): item is AbiError => item.type === "error");
}

/** Normalizes pasted revert data: optional 0x, whitespace and line breaks removed. */
export function normalizeRevertData(input: string): Hex {
  const compact = input.replace(/\s+/g, "");
  const hex = compact.startsWith("0x") || compact.startsWith("0X") ? compact.slice(2) : compact;
  if (!/^([0-9a-fA-F]{2})*$/.test(hex)) {
    throw new RevertDataError("Revert data must be hex with an even number of digits.");
  }
  if (hex.length > 0 && hex.length < 8) {
    throw new RevertDataError("Revert data shorter than 4 bytes has no selector.");
  }
  return `0x${hex.toLowerCase()}`;
}

export function decodeRevertData(data: Hex, errorAbi: AbiError[] = []): DecodedRevert {
  if (data === "0x") {
    return { kind: "empty" };
  }
  const selector = slice(data, 0, 4);
  const body = slice(data, 4);

  if (selector === errorStringSelector) {
    try {
      const [message] = decodeAbiParameters([{ type: "string" }], body);
      return { kind: "error", selector, message };
    } catch {
      throw new RevertDataError("The data starts with the Error(string) selector but the string is not ABI-encoded correctly.");
    }
  }

  if (selector === panicSelector) {
    try {
      const [code] = decodeAbiParameters([{ type: "uint256" }], body);
      const known = panicCodes.find((entry) => BigInt(entry.code) === code);
      return { kind: "panic", selector, code, description: known?.description };
    } catch {
      throw new RevertDataError("The data starts with the Panic(uint256) selector but the code is not ABI-encoded correctly.");
    }
  }

  const match = errorAbi.find((item) => toFunctionSelector(errorSignature(item)) === selector);
  if (!match) {
    return { kind: "custom", selector };
  }
  try {
    const { args } = decodeErrorResult({ abi: [match], data });
    const values = args ?? [];
    return {
      kind: "custom",
      selector,
      decoded: {
        name: match.name,
        signature: readableErrorSignature(match),
        args: match.inputs.map((input, index) => ({
          name: input.name ?? "",
          type: input.type,
          value: formatValue(values[index]),
        })),
      },
    };
  } catch {
    throw new RevertDataError(
      `The selector matches ${errorSignature(match)}, but the arguments do not decode with that signature.`,
    );
  }
}

// ---- Fetching revert data for a failed transaction over JSON-RPC ----

type JsonRpcResponse = { result?: unknown; error?: { message?: string; data?: unknown } };

export type RevertLookup =
  | { status: "reverted"; data: Hex; blockNumber: bigint }
  | { status: "succeeded" }
  | { status: "replayDidNotRevert"; blockNumber: bigint }
  | { status: "noRevertData"; blockNumber: bigint; message?: string };

/**
 * Why a lookup failed: invalid input, an unknown transaction, or an RPC
 * problem (the message then carries the endpoint's detail, untranslated).
 */
export type RpcLookupErrorCode = "invalidRpcUrl" | "invalidTxHash" | "txNotFound" | "rpc";

export class RpcLookupError extends Error {
  constructor(
    readonly code: RpcLookupErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "RpcLookupError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asHex(value: unknown): Hex | undefined {
  return typeof value === "string" && /^0x[0-9a-fA-F]*$/.test(value) ? (value as Hex) : undefined;
}

// Providers put revert data in error.data, either as a hex string or nested
// ({ data: "0x..." } or { originalError: { data } }).
function revertDataOf(error: JsonRpcResponse["error"]): Hex | undefined {
  const data = error?.data;
  if (asHex(data)) return asHex(data);
  if (isRecord(data)) {
    if (asHex(data.data)) return asHex(data.data);
    if (isRecord(data.originalError) && asHex(data.originalError.data)) return asHex(data.originalError.data);
  }
  return undefined;
}

/**
 * Replays a failed transaction with eth_call to recover its revert data: a
 * mined transaction does not store it. The call runs on the state at the end of
 * the block before the transaction's block, so a revert caused by an earlier
 * transaction in the same block may not reproduce.
 */
export async function lookupRevertData(
  rpcUrl: string,
  txHash: string,
  fetchFn: typeof fetch = fetch,
): Promise<RevertLookup> {
  let url: URL;
  try {
    url = new URL(rpcUrl.trim());
  } catch {
    throw new RpcLookupError("invalidRpcUrl", "The RPC URL is not a valid URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new RpcLookupError("invalidRpcUrl", "The RPC URL must start with https:// or http://.");
  }
  const hash = txHash.trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
    throw new RpcLookupError("invalidTxHash", "A transaction hash is 0x followed by 64 hex digits.");
  }

  let id = 0;
  const call = async (method: string, params: unknown[]): Promise<JsonRpcResponse> => {
    id += 1;
    const response = await fetchFn(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    });
    if (!response.ok) {
      throw new RpcLookupError("rpc", `HTTP ${response.status}`);
    }
    const body: unknown = await response.json();
    if (!isRecord(body)) {
      throw new RpcLookupError("rpc", "unexpected response");
    }
    return body as JsonRpcResponse;
  };

  const receiptResponse = await call("eth_getTransactionReceipt", [hash]);
  if (receiptResponse.error) {
    throw new RpcLookupError("rpc", receiptResponse.error.message ?? "unknown error");
  }
  const receipt = receiptResponse.result;
  if (!isRecord(receipt)) {
    throw new RpcLookupError("txNotFound", "Transaction not found on this RPC's chain (or not mined yet).");
  }
  if (receipt.status === "0x1") {
    return { status: "succeeded" };
  }
  const blockHex = asHex(receipt.blockNumber);
  if (!blockHex) {
    throw new RpcLookupError("rpc", "the receipt has no block number");
  }
  const blockNumber = BigInt(blockHex);

  const txResponse = await call("eth_getTransactionByHash", [hash]);
  const tx = txResponse.result;
  if (txResponse.error || !isRecord(tx)) {
    throw new RpcLookupError("rpc", txResponse.error?.message ?? "the transaction could not be loaded");
  }

  const replayBlock = blockNumber > 0n ? blockNumber - 1n : 0n;
  const request: Record<string, unknown> = { from: tx.from, data: tx.input, value: tx.value, gas: tx.gas };
  if (tx.to) request.to = tx.to;
  const callResponse = await call("eth_call", [request, `0x${replayBlock.toString(16)}`]);

  if (callResponse.error) {
    const data = revertDataOf(callResponse.error);
    return data
      ? { status: "reverted", data, blockNumber }
      : { status: "noRevertData", blockNumber, message: callResponse.error.message };
  }
  return { status: "replayDidNotRevert", blockNumber };
}
