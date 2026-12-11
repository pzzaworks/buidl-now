"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolConfig } from "@/types/tool";

type Field = "decimal" | "binary" | "octal" | "hex";

interface FieldSpec {
  field: Field;
  base: number;
  /** Optional prefix accepted in this field only (0b, 0o, 0x), case-insensitive. */
  prefix: string;
  placeholder: string;
  labelKey: "decimalLabel" | "binaryLabel" | "octalLabel" | "hexLabel";
  digitsKey: "decimalDigits" | "binaryDigits" | "octalDigits" | "hexDigits";
}

const FIELDS: FieldSpec[] = [
  { field: "decimal", base: 10, prefix: "", placeholder: "42", labelKey: "decimalLabel", digitsKey: "decimalDigits" },
  { field: "binary", base: 2, prefix: "0b", placeholder: "101010", labelKey: "binaryLabel", digitsKey: "binaryDigits" },
  { field: "octal", base: 8, prefix: "0o", placeholder: "52", labelKey: "octalLabel", digitsKey: "octalDigits" },
  { field: "hex", base: 16, prefix: "0x", placeholder: "2A", labelKey: "hexLabel", digitsKey: "hexDigits" },
];

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

export type ParseResult =
  | { kind: "value"; value: bigint }
  /** A sign or prefix with no digits yet, such as "-" or "0x" while typing. */
  | { kind: "incomplete" }
  | { kind: "invalid"; char: string };

/**
 * Parses a whole integer in the given base as a BigInt, so values of any size stay
 * exact. Accepts one leading minus sign and the field's own prefix; every other
 * character must be a digit of the base, otherwise the first offending character
 * is reported instead of being silently cut off like parseInt does.
 */
export function parseInBase(input: string, base: number, prefix = ""): ParseResult {
  let rest = input.trim();
  const negative = rest.startsWith("-");
  if (negative) rest = rest.slice(1);
  if (prefix && rest.toLowerCase().startsWith(prefix)) rest = rest.slice(prefix.length);
  if (rest === "") return { kind: "incomplete" };

  const bigBase = BigInt(base);
  let value = BigInt(0);
  for (const char of rest) {
    const digit = DIGITS.indexOf(char.toLowerCase());
    if (digit < 0 || digit >= base) return { kind: "invalid", char };
    value = value * bigBase + BigInt(digit);
  }
  return { kind: "value", value: negative ? -value : value };
}

/** Formats a BigInt in the given base with a leading minus for negatives; hex is uppercase. */
export function formatInBase(value: bigint, base: number): string {
  const text = value.toString(base);
  return base === 16 ? text.toUpperCase() : text;
}

type Values = Record<Field, string>;

const ZERO: Values = { decimal: "0", binary: "0", octal: "0", hex: "0" };
const EMPTY: Values = { decimal: "", binary: "", octal: "", hex: "" };

export function NumberBaseTool() {
  const t = useTranslations("toolUI.number-base");
  const [values, setValues] = useState<Values>(EMPTY);
  const [error, setError] = useState<{ field: Field; char: string; base: number } | null>(null);

  const handleChange = (spec: FieldSpec, raw: string) => {
    setError(null);
    if (raw.trim() === "") {
      setValues(ZERO);
      return;
    }

    const result = parseInBase(raw, spec.base, spec.prefix);
    if (result.kind === "value") {
      // The edited field keeps what was typed; the other three show the converted value.
      const next = { ...values, [spec.field]: raw };
      for (const other of FIELDS) {
        if (other.field !== spec.field) next[other.field] = formatInBase(result.value, other.base);
      }
      setValues(next);
      return;
    }

    // Incomplete or invalid input: keep the text, clear the others so no stale value shows.
    setValues({ ...EMPTY, [spec.field]: raw });
    if (result.kind === "invalid") setError({ field: spec.field, char: result.char, base: spec.base });
  };

  const handleReset = () => {
    setValues(ZERO);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {FIELDS.map((spec) => (
        <div key={spec.field}>
          <Input
            label={t(spec.labelKey)}
            value={values[spec.field]}
            onChange={(e) => handleChange(spec, e.target.value)}
            placeholder={spec.placeholder}
            showCopy
            aria-invalid={error?.field === spec.field}
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">{t(spec.digitsKey)}</div>
          {error?.field === spec.field && (
            <div role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
              {t("invalidDigit", { char: error.char, base: error.base })}
            </div>
          )}
        </div>
      ))}
      <Button onClick={handleReset} className="w-full">
        {t("reset")}
      </Button>
    </div>
  );
}

export const numberBaseConfig: ToolConfig = {
  id: "number-base",
  name: "Number Base Converter",
  description: "Convert numbers between different bases (binary, octal, decimal, hexadecimal)",
  category: "converters",
  component: NumberBaseTool,
  sections: [
    {
      title: "What are Number Systems?",
      content: (
        <ul className="list-disc list-inside space-y-1">
          <li>Binary (Base 2): Uses digits 0-1, commonly used in computing</li>
          <li>Octal (Base 8): Uses digits 0-7, legacy systems</li>
          <li>Decimal (Base 10): Uses digits 0-9, standard human counting</li>
          <li>Hexadecimal (Base 16): Uses digits 0-9 and A-F, used for colors, memory addresses</li>
        </ul>
      ),
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Conversion Process</h4>
          <p className="text-sm mb-4">Number base conversion works by interpreting digits according to their positional values in different bases. Each digit is multiplied by the base raised to its position power, then summed together. The tool converts between bases by first interpreting the input in its specified base, then expressing the value in the target base.</p>

          <h4 className="text-base font-semibold mb-2">Common Uses</h4>
          <p className="text-sm mb-4">Hexadecimal is widely used in web development for colors (#FF5733), in programming for memory addresses, and in cryptocurrency for addresses and hashes. Binary is fundamental to all computer operations.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "The number 42",
      content: "Decimal: 42, Binary: 101010, Octal: 52, Hex: 2A",
      type: "code",
    },
    {
      title: "The number 255",
      content: "Decimal: 255, Binary: 11111111, Octal: 377, Hex: FF",
      type: "code",
    },
    {
      title: "The number 1000",
      content: "Decimal: 1000, Binary: 1111101000, Octal: 1750, Hex: 3E8",
      type: "code",
    },
  ],
  codeSnippet: `// No npm packages needed - BigInt keeps integers of any size exact

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

// Parses a whole integer in base 2-36. Rejects any character that is not a
// digit of the base instead of stopping there like parseInt does.
function parseInBase(input: string, base: number): bigint {
  let text = input.trim();
  const negative = text.startsWith("-");
  if (negative) text = text.slice(1);
  if (text === "") throw new Error("No digits");

  let value = 0n;
  for (const char of text) {
    const digit = DIGITS.indexOf(char.toLowerCase());
    if (digit < 0 || digit >= base) {
      throw new Error(\`"\${char}" is not a valid base-\${base} digit\`);
    }
    value = value * BigInt(base) + BigInt(digit);
  }
  return negative ? -value : value;
}

function convert(input: string, fromBase: number) {
  const value = parseInBase(input, fromBase);
  return {
    decimal: value.toString(10),
    binary: value.toString(2),
    octal: value.toString(8),
    hexadecimal: value.toString(16).toUpperCase(),
  };
}

console.log(convert("42", 10));
// { decimal: '42', binary: '101010', octal: '52', hexadecimal: '2A' }

console.log(convert("ffffffffffffffff", 16).decimal);
// 18446744073709551615 (exact)

console.log(convert("-101", 2).decimal);
// -5

parseInBase("1012", 2);
// Error: "2" is not a valid base-2 digit`,
  references: [
    {
      title: "Number Systems - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Numeral_system",
    },
    {
      title: "Binary Number System",
      url: "https://en.wikipedia.org/wiki/Binary_number",
    },
  ],
};
