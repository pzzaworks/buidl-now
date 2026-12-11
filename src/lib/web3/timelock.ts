import {
  encodeAbiParameters,
  encodeFunctionData,
  isAddress,
  isHex,
  parseAbi,
  parseAbiItem,
  toFunctionSelector,
  toFunctionSignature,
  zeroHash,
  type AbiFunction,
  type AbiParameter,
  type Address,
  type Hex,
} from "viem";
import { parseDecimalAmount } from "@/lib/web3/unit-amount";

// Calldata for timelock-controlled calls.
//
// Two timelock families are supported:
// - Compound's Timelock (and Governor Alpha/Bravo forks):
//   queueTransaction(target, value, signature, data, eta). With a non-empty
//   signature the timelock builds the call as
//   abi.encodePacked(bytes4(keccak256(bytes(signature))), data), so `data` holds
//   only the ABI-encoded arguments and `signature` must be canonical.
// - OpenZeppelin's TimelockController:
//   schedule(target, value, data, predecessor, salt, delay). `data` is the full
//   calldata (selector plus arguments) and `delay` is relative, so no ETA.

export type TimelockKind = "compound" | "openzeppelin";

/** The real Compound Timelock.sol entry points (uint is uint256). */
export const compoundTimelockAbi = parseAbi([
  "function queueTransaction(address target, uint256 value, string signature, bytes data, uint256 eta) returns (bytes32)",
  "function executeTransaction(address target, uint256 value, string signature, bytes data, uint256 eta) payable returns (bytes)",
]);

/** The real OpenZeppelin TimelockController entry points. */
export const timelockControllerAbi = parseAbi([
  "function schedule(address target, uint256 value, bytes data, bytes32 predecessor, bytes32 salt, uint256 delay)",
  "function execute(address target, uint256 value, bytes payload, bytes32 predecessor, bytes32 salt) payable",
]);

export type TimelockErrorCode =
  | "targetFunctionRequired"
  | "invalidTargetAddress"
  | "invalidSignature"
  | "unbalancedParameters"
  | "argumentCount"
  | "invalidArgument"
  | "unsupportedType"
  | "invalidValue"
  | "invalidDelay"
  | "delayPositive"
  | "invalidMargin"
  | "invalidPredecessor"
  | "invalidSalt";

export type TimelockErrorValues = Record<string, string | number>;

/** An input problem the UI can show as a translated message. */
export class TimelockInputError extends Error {
  constructor(
    readonly code: TimelockErrorCode,
    readonly values: TimelockErrorValues = {},
  ) {
    super(code);
    this.name = "TimelockInputError";
  }
}

/**
 * Parses a function signature such as `transfer(address,uint256)`. Parameter
 * names, spaces and a leading `function` keyword are allowed; the canonical
 * form (what the selector is computed from) is available via toFunctionSignature.
 */
export function parseFunctionSignature(text: string): AbiFunction {
  const trimmed = text.trim().replace(/^function\s+/, "");
  let item;
  try {
    item = parseAbiItem(`function ${trimmed}`);
  } catch {
    throw new TimelockInputError("invalidSignature");
  }
  if (item.type !== "function") throw new TimelockInputError("invalidSignature");
  return item;
}

/**
 * Splits `text` on commas that are not inside brackets, parentheses or a
 * double-quoted string. Empty input gives no parts.
 */
export function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  const stack: string[] = [];
  let current = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      current += ch;
      if (ch === "\\" && i + 1 < text.length) {
        current += text[++i];
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "[" || ch === "(") {
      stack.push(ch === "[" ? "]" : ")");
    } else if (ch === "]" || ch === ")") {
      if (stack.pop() !== ch) throw new TimelockInputError("unbalancedParameters");
    } else if (ch === "," && stack.length === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (inString || stack.length > 0) throw new TimelockInputError("unbalancedParameters");
  const last = current.trim();
  if (parts.length === 0 && last === "") return [];
  parts.push(last);
  return parts;
}

/** Strips one pair of enclosing brackets, or returns null when absent. */
function unwrap(text: string, open: string, close: string): string | null {
  return text.startsWith(open) && text.endsWith(close) ? text.slice(1, -1) : null;
}

function invalid(text: string, param: AbiParameter, index: string): TimelockInputError {
  return new TimelockInputError("invalidArgument", { index, type: param.type, value: text });
}

/**
 * Converts the text of one argument to the value viem expects for `param`.
 * `index` is the 1-based position shown in error messages (for example "2" or
 * "2.1" inside an array or tuple).
 */
function parseArgument(text: string, param: AbiParameter, index: string): unknown {
  const type = param.type;

  const arrayMatch = /^(.*)\[(\d*)\]$/.exec(type);
  if (arrayMatch) {
    const inner = unwrap(text, "[", "]");
    if (inner === null) throw invalid(text, param, index);
    const items = splitTopLevel(inner);
    if (arrayMatch[2] !== "" && items.length !== Number(arrayMatch[2])) {
      throw invalid(text, param, index);
    }
    const element: AbiParameter = { ...param, type: arrayMatch[1] };
    return items.map((item, i) => parseArgument(item, element, `${index}.${i + 1}`));
  }

  if (type === "tuple") {
    const components = "components" in param ? param.components : [];
    const inner = unwrap(text, "(", ")") ?? unwrap(text, "[", "]");
    if (inner === null) throw invalid(text, param, index);
    const items = splitTopLevel(inner);
    if (items.length !== components.length) throw invalid(text, param, index);
    return items.map((item, i) => parseArgument(item, components[i], `${index}.${i + 1}`));
  }

  if (type === "address") {
    if (!isAddress(text)) throw invalid(text, param, index);
    return text;
  }

  if (type === "bool") {
    if (text === "true") return true;
    if (text === "false") return false;
    throw invalid(text, param, index);
  }

  if (type === "string") {
    if (!text.startsWith('"')) return text;
    try {
      const parsed: unknown = JSON.parse(text);
      if (typeof parsed === "string") return parsed;
    } catch {
      // Falls through to the error below.
    }
    throw invalid(text, param, index);
  }

  if (type === "bytes") {
    if (!isHex(text, { strict: true }) || text.length % 2 !== 0) throw invalid(text, param, index);
    return text;
  }

  const bytesMatch = /^bytes(\d+)$/.exec(type);
  if (bytesMatch) {
    const size = Number(bytesMatch[1]);
    if (!isHex(text, { strict: true }) || text.length !== 2 + size * 2) {
      throw invalid(text, param, index);
    }
    return text;
  }

  const intMatch = /^(u?)int(\d*)$/.exec(type);
  if (intMatch) {
    const unsigned = intMatch[1] === "u";
    const bits = BigInt(intMatch[2] || "256");
    // Plain decimal (with a minus sign for signed types) or 0x hex; no
    // exponents, separators or fractions, so large values keep every digit.
    const pattern = unsigned ? /^(?:\d+|0x[0-9a-fA-F]+)$/ : /^(?:-?\d+|0x[0-9a-fA-F]+)$/;
    if (!pattern.test(text)) throw invalid(text, param, index);
    const value = BigInt(text);
    const min = unsigned ? 0n : -(1n << (bits - 1n));
    const max = unsigned ? (1n << bits) - 1n : (1n << (bits - 1n)) - 1n;
    if (value < min || value > max) throw invalid(text, param, index);
    return value;
  }

  throw new TimelockInputError("unsupportedType", { index, type });
}

/** Parses the comma-separated parameter text into typed values for `inputs`. */
export function parseArguments(text: string, inputs: readonly AbiParameter[]): unknown[] {
  const parts = splitTopLevel(text.trim());
  if (parts.length !== inputs.length) {
    throw new TimelockInputError("argumentCount", {
      expected: inputs.length,
      actual: parts.length,
    });
  }
  return parts.map((part, i) => parseArgument(part, inputs[i], String(i + 1)));
}

/** The encoded call to the target contract. */
export interface TargetCall {
  /** Canonical signature, e.g. `transfer(address,uint256)`. */
  signature: string;
  selector: Hex;
  /** ABI-encoded arguments without the selector. */
  encodedArgs: Hex;
  /** Selector followed by the encoded arguments. */
  calldata: Hex;
}

export function encodeTargetCall(signatureText: string, parametersText: string): TargetCall {
  const fn = parseFunctionSignature(signatureText);
  const args = parseArguments(parametersText, fn.inputs);
  let encodedArgs: Hex;
  try {
    encodedArgs = encodeAbiParameters(fn.inputs, args);
  } catch {
    // The per-type checks above should catch every bad value; this is a
    // safety net so an encoder rejection still reaches the UI as an error.
    throw new TimelockInputError("invalidArgument", {
      index: "-",
      type: toFunctionSignature(fn),
      value: parametersText,
    });
  }
  const selector = toFunctionSelector(fn);
  return {
    signature: toFunctionSignature(fn),
    selector,
    encodedArgs,
    calldata: `${selector}${encodedArgs.slice(2)}`,
  };
}

/** Converts the Value (ETH) text to wei; rejects signs, exponents, commas and >18 decimals. */
export function parseEthValue(text: string): bigint {
  const result = parseDecimalAmount(text.trim(), 18);
  if (!result.ok) throw new TimelockInputError("invalidValue");
  return result.value;
}

/** Parses a whole non-negative number field; empty counts as 0. */
export function parseWholeNumber(text: string, code: TimelockErrorCode): bigint {
  const trimmed = text.trim();
  if (trimmed === "") return 0n;
  if (!/^\d+$/.test(trimmed)) throw new TimelockInputError(code);
  return BigInt(trimmed);
}

function parseBytes32(text: string, code: TimelockErrorCode): Hex {
  const trimmed = text.trim();
  if (trimmed === "") return zeroHash;
  if (!isHex(trimmed, { strict: true }) || trimmed.length !== 66) {
    throw new TimelockInputError(code);
  }
  return trimmed;
}

export interface TimelockFormInput {
  kind: TimelockKind;
  target: string;
  signature: string;
  parameters: string;
  valueEth: string;
  delayDays: string;
  delayHours: string;
  /** Compound only: extra minutes added to the ETA. */
  marginMinutes: string;
  /** OpenZeppelin only. Empty means bytes32(0). */
  predecessor: string;
  /** OpenZeppelin only. Empty means bytes32(0). */
  salt: string;
}

interface TimelockResultBase {
  call: TargetCall;
  target: Address;
  value: bigint;
  delaySeconds: bigint;
  /** Calldata to send to the timelock to queue (Compound) or schedule (OZ). */
  queueCalldata: Hex;
  /** Calldata to send to the timelock, with `value` wei, once the delay passed. */
  executeCalldata: Hex;
}

export interface CompoundTimelockResult extends TimelockResultBase {
  kind: "compound";
  marginSeconds: bigint;
  /** now + delay + margin, the `eta` argument. */
  eta: bigint;
  queueArgs: {
    target: Address;
    value: string;
    signature: string;
    data: Hex;
    eta: string;
  };
}

export interface OpenZeppelinTimelockResult extends TimelockResultBase {
  kind: "openzeppelin";
  predecessor: Hex;
  salt: Hex;
  /** now + delay: when the operation becomes ready if scheduled right now. */
  readyAt: bigint;
  scheduleArgs: {
    target: Address;
    value: string;
    data: Hex;
    predecessor: Hex;
    salt: Hex;
    delay: string;
  };
  executeArgs: {
    target: Address;
    value: string;
    payload: Hex;
    predecessor: Hex;
    salt: Hex;
  };
}

export type TimelockResult = CompoundTimelockResult | OpenZeppelinTimelockResult;

/** Validates the form and builds the timelock calls. Throws TimelockInputError. */
export function buildTimelockTransaction(
  input: TimelockFormInput,
  nowSeconds: bigint,
): TimelockResult {
  const target = input.target.trim();
  if (!target || !input.signature.trim()) throw new TimelockInputError("targetFunctionRequired");
  if (!isAddress(target)) throw new TimelockInputError("invalidTargetAddress");

  const call = encodeTargetCall(input.signature, input.parameters);
  const value = parseEthValue(input.valueEth);

  const days = parseWholeNumber(input.delayDays, "invalidDelay");
  const hours = parseWholeNumber(input.delayHours, "invalidDelay");
  const delaySeconds = days * 86400n + hours * 3600n;
  if (delaySeconds <= 0n) throw new TimelockInputError("delayPositive");

  if (input.kind === "compound") {
    const marginSeconds = parseWholeNumber(input.marginMinutes, "invalidMargin") * 60n;
    const eta = nowSeconds + delaySeconds + marginSeconds;
    // The same five arguments are used to queue and to execute: the timelock
    // looks the call up by keccak256(abi.encode(target, value, signature, data, eta)).
    const args = [target, value, call.signature, call.encodedArgs, eta] as const;
    return {
      kind: "compound",
      call,
      target,
      value,
      delaySeconds,
      marginSeconds,
      eta,
      queueArgs: {
        target,
        value: value.toString(),
        signature: call.signature,
        data: call.encodedArgs,
        eta: eta.toString(),
      },
      queueCalldata: encodeFunctionData({
        abi: compoundTimelockAbi,
        functionName: "queueTransaction",
        args,
      }),
      executeCalldata: encodeFunctionData({
        abi: compoundTimelockAbi,
        functionName: "executeTransaction",
        args,
      }),
    };
  }

  const predecessor = parseBytes32(input.predecessor, "invalidPredecessor");
  const salt = parseBytes32(input.salt, "invalidSalt");
  return {
    kind: "openzeppelin",
    call,
    target,
    value,
    delaySeconds,
    predecessor,
    salt,
    readyAt: nowSeconds + delaySeconds,
    scheduleArgs: {
      target,
      value: value.toString(),
      data: call.calldata,
      predecessor,
      salt,
      delay: delaySeconds.toString(),
    },
    executeArgs: {
      target,
      value: value.toString(),
      payload: call.calldata,
      predecessor,
      salt,
    },
    queueCalldata: encodeFunctionData({
      abi: timelockControllerAbi,
      functionName: "schedule",
      args: [target, value, call.calldata, predecessor, salt, delaySeconds],
    }),
    executeCalldata: encodeFunctionData({
      abi: timelockControllerAbi,
      functionName: "execute",
      args: [target, value, call.calldata, predecessor, salt],
    }),
  };
}
