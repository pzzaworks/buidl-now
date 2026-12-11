"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";

// Simple nanoid implementation without external dependencies
const urlAlphabet = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";

export const NANOID_LENGTH = { min: 1, max: 128, default: 21 } as const;
export const NANOID_COUNT = { min: 1, max: 100 } as const;

const COLLISION_PROBABILITY = 0.01;
const IDS_PER_SECOND = 1_000_000;
const SECONDS_PER_YEAR = 365.25 * 24 * 3600;

function generateNanoid(size: number): string {
  let id = "";
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);

  for (let i = 0; i < size; i++) {
    id += urlAlphabet[bytes[i] & 63];
  }

  return id;
}

/**
 * Parses a number field strictly: only a whole number inside [min, max] is
 * accepted, so 0, an empty field or a decimal is reported instead of being
 * replaced by a default.
 */
function parseWholeNumber(value: string, min: number, max: number): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return parsed >= min && parsed <= max ? parsed : null;
}

export interface CollisionEstimate {
  /** IDs after which the chance of at least one collision reaches 1%. */
  ids: number;
  /** Seconds needed to create that many IDs at 1 million IDs per second. */
  seconds: number;
}

/**
 * Same method as the Nano ID collision calculator (zelark.github.io/nano-id-cc):
 * n = sqrt(2 * alphabetSize^length * ln(1 / (1 - p))) with p = 1%, the
 * birthday-bound number of IDs for that collision probability.
 */
export function collisionEstimate(alphabetSize: number, length: number): CollisionEstimate {
  const randomBits = length * Math.log2(alphabetSize);
  const ids = Math.sqrt(2 * 2 ** randomBits * Math.log(1 / (1 - COLLISION_PROBABILITY)));
  return { ids, seconds: ids / IDS_PER_SECOND };
}

// Numbers past the trillions have no compact name, so they switch to a
// "1.3 × 10¹⁸" style that stays readable up to 128-character IDs.
const LARGE_NUMBER = 1e15;
const SUPERSCRIPT_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function formatMagnitude(value: number, locale: string, unit?: Intl.NumberFormatOptions): string {
  if (value < LARGE_NUMBER) {
    return new Intl.NumberFormat(locale, {
      ...unit,
      notation: "compact",
      compactDisplay: "long",
      maximumSignificantDigits: 3,
    }).format(value);
  }
  return new Intl.NumberFormat(locale, { ...unit, notation: "scientific", maximumFractionDigits: 1 })
    .formatToParts(value)
    .map((part) => {
      if (part.type === "exponentSeparator") return " × 10";
      if (part.type === "exponentInteger") {
        return [...part.value].map((digit) => SUPERSCRIPT_DIGITS[Number(digit)]).join("");
      }
      return part.value;
    })
    .join("");
}

function unitFormat(unit: string): Intl.NumberFormatOptions {
  return { style: "unit", unit, unitDisplay: "long" };
}

/** Formats an ID count, such as "152 million" or "1.3 × 10¹⁸". */
export function formatIdCount(ids: number, locale: string): string {
  return formatMagnitude(ids, locale);
}

/**
 * Formats a duration in the largest fitting unit, such as "38 minutes" or
 * "41.4 thousand years". Returns null below one second.
 */
export function formatDuration(seconds: number, locale: string): string | null {
  if (seconds < 1) return null;
  const whole = (value: number, unit: string) =>
    new Intl.NumberFormat(locale, { ...unitFormat(unit), maximumFractionDigits: 0 }).format(value);
  if (seconds < 60) return whole(seconds, "second");
  if (seconds < 3600) return whole(seconds / 60, "minute");
  if (seconds < 86400) return whole(seconds / 3600, "hour");
  if (seconds < SECONDS_PER_YEAR) return whole(seconds / 86400, "day");
  return formatMagnitude(seconds / SECONDS_PER_YEAR, locale, unitFormat("year"));
}

// The static tool sections quote the estimate for the default length, computed
// with the same function as the live estimate under the Length field.
const defaultCollision = collisionEstimate(urlAlphabet.length, NANOID_LENGTH.default);

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <div id={id} role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
      {message}
    </div>
  );
}

export function NanoidGeneratorTool() {
  const t = useTranslations("toolUI.nanoid-generator");
  const locale = useLocale();
  const idPrefix = useId();
  const [nanoid, setNanoid] = useState("");
  const [length, setLength] = useState(String(NANOID_LENGTH.default));
  const [count, setCount] = useState("1");
  const [nanoids, setNanoids] = useState<string[]>([]);

  const parsedLength = parseWholeNumber(length, NANOID_LENGTH.min, NANOID_LENGTH.max);
  const parsedCount = parseWholeNumber(count, NANOID_COUNT.min, NANOID_COUNT.max);
  const lengthErrorId = `${idPrefix}-length-error`;
  const countErrorId = `${idPrefix}-count-error`;

  const collision =
    parsedLength === null ? null : collisionEstimate(urlAlphabet.length, parsedLength);
  const collisionText = collision
    ? t("collisionEstimate", {
        ids: formatIdCount(collision.ids, locale),
        time: formatDuration(collision.seconds, locale) ?? t("lessThanOneSecond"),
      })
    : null;

  const handleGenerate = () => {
    if (parsedLength === null || parsedCount === null) {
      setNanoid("");
      setNanoids([]);
      return;
    }

    if (parsedCount === 1) {
      setNanoid(generateNanoid(parsedLength));
      setNanoids([]);
    } else {
      setNanoids(Array.from({ length: parsedCount }, () => generateNanoid(parsedLength)));
      setNanoid("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Length Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("length")}</Label>
        <Input
          type="number"
          min={NANOID_LENGTH.min}
          max={NANOID_LENGTH.max}
          value={length}
          onChange={(e) => setLength(e.target.value)}
          placeholder="21"
          aria-invalid={parsedLength === null}
          aria-describedby={parsedLength === null ? lengthErrorId : undefined}
        />
        {parsedLength === null ? (
          <FieldError
            id={lengthErrorId}
            message={t("lengthError", { min: NANOID_LENGTH.min, max: NANOID_LENGTH.max })}
          />
        ) : (
          <p className="text-xs text-[var(--color-gray-600)] mt-1">{collisionText}</p>
        )}
      </div>

      {/* Count Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("numberOfIds")}</Label>
        <Input
          type="number"
          min={NANOID_COUNT.min}
          max={NANOID_COUNT.max}
          value={count}
          onChange={(e) => setCount(e.target.value)}
          placeholder="1"
          aria-invalid={parsedCount === null}
          aria-describedby={parsedCount === null ? countErrorId : undefined}
        />
        {parsedCount === null && (
          <FieldError
            id={countErrorId}
            message={t("countError", { min: NANOID_COUNT.min, max: NANOID_COUNT.max })}
          />
        )}
      </div>

      {/* Generate Button */}
      <Button onClick={handleGenerate} variant="primary" className="w-full">
        {parsedCount !== null && parsedCount > 1 ? t("generateNanoids") : t("generateNanoid")}
      </Button>

      {/* Single Nanoid Output */}
      {nanoid && (
        <Input
          label={t("generatedNanoid")}
          value={nanoid}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
        />
      )}

      {/* Multiple Nanoids Output */}
      {nanoids.length > 0 && (
        <Textarea
          label={t("generatedNanoids", { count: nanoids.length })}
          value={nanoids.join("\n")}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
          rows={Math.min(nanoids.length, 15)}
        />
      )}
    </div>
  );
}

export const nanoidGeneratorConfig: ToolConfig = {
  id: "nanoid-generator",
  name: "Nanoid Generator",
  description: "Generate compact, URL-safe unique IDs",
  category: "generators",
  component: NanoidGeneratorTool,
  sections: [
    {
      title: "What is Nanoid?",
      content:
        "Nanoid is a tiny, secure, URL-friendly unique string ID generator. It's smaller and faster than UUID, and uses a larger alphabet than UUID (A-Za-z0-9_-), making it more compact.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Why use Nanoid?</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Small: Only 21 characters by default (vs 36 for UUID)</li>
            <li>Fast: 2x faster than UUID</li>
            <li>Safe: Uses cryptographically strong random API</li>
            <li>Compact: Uses larger alphabet (64 symbols vs 16 for UUID)</li>
            <li>URL-safe: Can be used in URLs without encoding</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Collision Probability</h4>
          <p className="text-sm mb-4">
            With the default {NANOID_LENGTH.default} character length and the {urlAlphabet.length}-symbol
            alphabet, you would need to generate 1 million IDs per second for about{" "}
            {formatDuration(defaultCollision.seconds, "en")} to have a 1% probability of a
            collision.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Default length (21)",
      content: "V1StGXR8_Z5jdHi6B-myT",
      type: "text",
    },
    {
      title: "Shorter (10)",
      content: "IRFa-VaY2b",
      type: "text",
    },
    {
      title: "Custom length (32)",
      content: "ppBqWA9-TdOtWAFIj1nQH_FI5bw5xM9G",
      type: "text",
    },
  ],
  codeSnippet: `// npm install nanoid

import { nanoid, customAlphabet } from 'nanoid';

// Generate a standard nanoid (21 characters)
function generateNanoid(size: number = 21): string {
  return nanoid(size);
}

// Generate multiple nanoids
function generateMultipleNanoids(count: number, size: number = 21): string[] {
  return Array.from({ length: count }, () => nanoid(size));
}

// Generate nanoid with custom alphabet
function generateCustomNanoid(alphabet: string, size: number): string {
  const customNano = customAlphabet(alphabet, size);
  return customNano();
}

// Common custom alphabets
const ALPHABETS = {
  alphanumeric: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  numeric: '0123456789',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  hex: '0123456789abcdef'
};

// Example usage
console.log('Standard Nanoid (21 chars):');
console.log(generateNanoid());

console.log('\\nShort Nanoid (10 chars):');
console.log(generateNanoid(10));

console.log('\\nLong Nanoid (32 chars):');
console.log(generateNanoid(32));

console.log('\\nMultiple Nanoids (5):');
const nanoids = generateMultipleNanoids(5, 16);
nanoids.forEach((id, index) => {
  console.log(\`  \${index + 1}. \${id}\`);
});

console.log('\\nCustom Nanoid (numeric only, 12 chars):');
console.log(generateCustomNanoid(ALPHABETS.numeric, 12));

console.log('\\nCustom Nanoid (hex, 16 chars):');
console.log(generateCustomNanoid(ALPHABETS.hex, 16));

// Output:
// Standard Nanoid (21 chars):
// V1StGXR8_Z5jdHi6B-myT
//
// Short Nanoid (10 chars):
// IRFa-VaY2b
//
// Long Nanoid (32 chars):
// ppBqWA9-TdOtWAFIj1nQH_FI5bw5xM9G
//
// Multiple Nanoids (5):
//   1. Kx9mP2nQ8rT4vY6z
//   2. B3cD5fG7hJ1k4L8m
//   3. N6pQ9rS2tV5wX8y
//   4. Z1aC4dE7gH0jK3l
//   5. M6nP9qR2sT5uW8x`,
  references: [
    {
      title: "Nanoid - GitHub",
      url: "https://github.com/ai/nanoid",
    },
    {
      title: "Nanoid vs UUID",
      url: "https://zelark.github.io/nano-id-cc/",
    },
  ],
};
