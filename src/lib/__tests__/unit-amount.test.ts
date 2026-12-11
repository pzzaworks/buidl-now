import { describe, expect, it } from "vitest";
import { parseUnits } from "viem";
import {
  isPlainDecimal,
  parseDecimalAmount,
  parseRawAmount,
  significantFractionDigits,
} from "@/lib/web3/unit-amount";

describe("unit-amount", () => {
  it.each(["0", "1", "1.5", "1.", ".5", "000123", "1.000"])("accepts %j", (value) => {
    expect(isPlainDecimal(value)).toBe(true);
  });

  it.each(["", ".", "-1", "+1", "1e3", "1,5", "1.2.3", " 1", "1 ", "0x10", "Infinity", "NaN"])(
    "rejects %j",
    (value) => {
      expect(isPlainDecimal(value)).toBe(false);
      expect(parseDecimalAmount(value, 18)).toEqual({ ok: false, error: "invalidNumber" });
    }
  );

  it("counts fraction digits without trailing zeros", () => {
    expect(significantFractionDigits("1")).toBe(0);
    expect(significantFractionDigits("1.50")).toBe(1);
    expect(significantFractionDigits("1.000")).toBe(0);
    expect(significantFractionDigits(".0001")).toBe(4);
  });

  it.each([
    ["1.5", 18],
    ["100", 6],
    ["0.1", 8],
    ["1.", 6],
    [".5", 6],
    ["1.50000000", 6],
    ["1", 77],
    ["0.000000000000000001", 18],
  ] as const)("matches viem parseUnits(%j, %d) when no rounding is needed", (value, decimals) => {
    expect(parseDecimalAmount(value, decimals)).toEqual({ ok: true, value: parseUnits(value, decimals) });
  });

  it("rejects fractions that parseUnits would round", () => {
    expect(parseDecimalAmount("1.2345678", 6)).toEqual({ ok: false, error: "tooManyDecimals" });
    expect(parseUnits("1.2345678", 6)).toBe(1234568n);
    expect(parseDecimalAmount("1.9", 0)).toEqual({ ok: false, error: "tooManyDecimals" });
    expect(parseUnits("1.9", 0)).toBe(2n);
  });

  it("parses raw amounts as digits only", () => {
    expect(parseRawAmount("000123")).toBe(123n);
    expect(parseRawAmount((2n ** 256n - 1n).toString())).toBe(2n ** 256n - 1n);
    expect(parseRawAmount("1.5")).toBeNull();
    expect(parseRawAmount("-1")).toBeNull();
    expect(parseRawAmount("0x10")).toBeNull();
    expect(parseRawAmount("")).toBeNull();
  });
});
