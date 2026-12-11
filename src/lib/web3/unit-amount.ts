import { parseUnits } from "viem";

// Strict parsing of token and ether amounts for the unit converters.
//
// viem's parseUnits accepts a leading minus sign and rounds fractions that have
// more digits than the unit allows. The converters want exact, non-negative
// amounts, so input is checked first and parseUnits only ever sees values it
// can convert without rounding.

export type AmountErrorCode = "invalidNumber" | "tooManyDecimals";

export type AmountParseResult =
  | { ok: true; value: bigint }
  | { ok: false; error: AmountErrorCode };

// Digits with at most one dot: "1", "1.5", and the partial forms "1." and ".5"
// that appear while typing. No sign, exponent, separators or whitespace.
const plainDecimal = /^(?:\d+\.?\d*|\.\d+)$/;
const plainInteger = /^\d+$/;

/** True when `input` is a non-negative plain decimal number. */
export function isPlainDecimal(input: string): boolean {
  return plainDecimal.test(input);
}

/**
 * Number of fraction digits that matter, ignoring trailing zeros, so "1.50"
 * needs only one decimal place.
 */
export function significantFractionDigits(input: string): number {
  const dot = input.indexOf(".");
  if (dot === -1) return 0;
  return input.slice(dot + 1).replace(/0+$/, "").length;
}

/**
 * Converts a human-readable amount to its integer base units, like viem's
 * parseUnits, but rejects anything that is not a non-negative plain decimal and
 * any fraction with more significant digits than `decimals` instead of rounding.
 */
export function parseDecimalAmount(input: string, decimals: number): AmountParseResult {
  if (!isPlainDecimal(input)) return { ok: false, error: "invalidNumber" };
  if (significantFractionDigits(input) > decimals) return { ok: false, error: "tooManyDecimals" };
  return { ok: true, value: parseUnits(input, decimals) };
}

/** Parses a raw base-unit amount: decimal digits only, no sign, hex or dot. */
export function parseRawAmount(input: string): bigint | null {
  return plainInteger.test(input) ? BigInt(input) : null;
}
