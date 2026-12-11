"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolConfig } from "@/types/tool";
import { secureRandomString } from "@/lib/secure-random";

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";
const HEX_CHARS = "0123456789abcdef";

const LENGTH_RANGE = { min: 1, max: 512 } as const;
const COUNT_RANGE = { min: 1, max: 100 } as const;

type CharacterType = "alphanumeric" | "hex" | "numeric" | "custom";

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

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <div id={id} role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
      {message}
    </div>
  );
}

export function RandomStringGeneratorTool() {
  const t = useTranslations("toolUI.random-string-generator");
  const idPrefix = useId();
  const [randomString, setRandomString] = useState("");
  const [length, setLength] = useState("32");
  const [count, setCount] = useState("1");
  const [randomStrings, setRandomStrings] = useState<string[]>([]);
  const [characterType, setCharacterType] = useState<CharacterType>("alphanumeric");

  // Custom options
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);

  const characterSet = (() => {
    switch (characterType) {
      case "hex":
        return HEX_CHARS;
      case "numeric":
        return NUMBERS;
      case "alphanumeric":
        return LOWERCASE + UPPERCASE + NUMBERS;
      case "custom":
        return (
          (includeLowercase ? LOWERCASE : "") +
          (includeUppercase ? UPPERCASE : "") +
          (includeNumbers ? NUMBERS : "") +
          (includeSymbols ? SYMBOLS : "")
        );
    }
  })();

  const parsedLength = parseWholeNumber(length, LENGTH_RANGE.min, LENGTH_RANGE.max);
  const parsedCount = parseWholeNumber(count, COUNT_RANGE.min, COUNT_RANGE.max);
  const lengthErrorId = `${idPrefix}-length-error`;
  const countErrorId = `${idPrefix}-count-error`;

  const handleGenerate = () => {
    // An invalid field or an empty Custom set produces nothing; the matching
    // message is already shown next to the control.
    if (parsedLength === null || parsedCount === null || characterSet.length === 0) {
      setRandomString("");
      setRandomStrings([]);
      return;
    }

    if (parsedCount === 1) {
      setRandomString(secureRandomString(characterSet, parsedLength));
      setRandomStrings([]);
    } else {
      setRandomStrings(
        Array.from({ length: parsedCount }, () => secureRandomString(characterSet, parsedLength)),
      );
      setRandomString("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Character Type Selection */}
      <div>
        <Label className="mb-2 block text-sm">{t("characterType")}</Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={characterType === "alphanumeric" ? "primary" : "secondary"}
            onClick={() => setCharacterType("alphanumeric")}
            className="w-full"
          >
            {t("alphanumeric")}
          </Button>
          <Button
            variant={characterType === "hex" ? "primary" : "secondary"}
            onClick={() => setCharacterType("hex")}
            className="w-full"
          >
            {t("hex")}
          </Button>
          <Button
            variant={characterType === "numeric" ? "primary" : "secondary"}
            onClick={() => setCharacterType("numeric")}
            className="w-full"
          >
            {t("numeric")}
          </Button>
          <Button
            variant={characterType === "custom" ? "primary" : "secondary"}
            onClick={() => setCharacterType("custom")}
            className="w-full"
          >
            {t("custom")}
          </Button>
        </div>
      </div>

      {/* Custom Character Options */}
      {characterType === "custom" && (
        <div className="space-y-2">
          <Label className="block text-sm">{t("includeCharacters")}</Label>
          <Checkbox
            checked={includeLowercase}
            onChange={(e) => setIncludeLowercase(e.target.checked)}
            label={t("lowercase")}
          />
          <Checkbox
            checked={includeUppercase}
            onChange={(e) => setIncludeUppercase(e.target.checked)}
            label={t("uppercase")}
          />
          <Checkbox
            checked={includeNumbers}
            onChange={(e) => setIncludeNumbers(e.target.checked)}
            label={t("numbers")}
          />
          <Checkbox
            checked={includeSymbols}
            onChange={(e) => setIncludeSymbols(e.target.checked)}
            label={t("symbols")}
          />
          {characterSet.length === 0 && (
            <FieldError id={`${idPrefix}-charset-error`} message={t("noCharacterSetError")} />
          )}
        </div>
      )}

      {/* Length Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("length")}</Label>
        <Input
          type="number"
          min={LENGTH_RANGE.min}
          max={LENGTH_RANGE.max}
          value={length}
          onChange={(e) => setLength(e.target.value)}
          placeholder="32"
          aria-invalid={parsedLength === null}
          aria-describedby={parsedLength === null ? lengthErrorId : undefined}
        />
        {parsedLength === null && (
          <FieldError
            id={lengthErrorId}
            message={t("lengthError", { min: LENGTH_RANGE.min, max: LENGTH_RANGE.max })}
          />
        )}
      </div>

      {/* Count Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("numberOfStrings")}</Label>
        <Input
          type="number"
          min={COUNT_RANGE.min}
          max={COUNT_RANGE.max}
          value={count}
          onChange={(e) => setCount(e.target.value)}
          placeholder="1"
          aria-invalid={parsedCount === null}
          aria-describedby={parsedCount === null ? countErrorId : undefined}
        />
        {parsedCount === null && (
          <FieldError
            id={countErrorId}
            message={t("countError", { min: COUNT_RANGE.min, max: COUNT_RANGE.max })}
          />
        )}
      </div>

      {/* Generate Button */}
      <Button onClick={handleGenerate} variant="primary" className="w-full">
        {parsedCount !== null && parsedCount > 1 ? t("generateStrings") : t("generateString")}
      </Button>

      {/* Single String Output */}
      {randomString && (
        <Input
          label={t("generatedString")}
          value={randomString}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
        />
      )}

      {/* Multiple Strings Output */}
      {randomStrings.length > 0 && (
        <Textarea
          label={t("generatedStrings", { count: randomStrings.length })}
          value={randomStrings.join("\n")}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
          rows={Math.min(randomStrings.length, 15)}
        />
      )}
    </div>
  );
}

export const randomStringGeneratorConfig: ToolConfig = {
  id: "random-string-generator",
  name: "Random String Generator",
  description: "Generate random strings with various character types",
  category: "generators",
  component: RandomStringGeneratorTool,
  sections: [
    {
      title: "What is a Random String?",
      content:
        "A random string is a sequence of characters generated using cryptographic random number generation. These strings are useful for creating secure tokens, API keys, session IDs, and other security-sensitive values.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Character Types</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li><strong>Alphanumeric:</strong> A-Z, a-z, 0-9 (62 characters)</li>
            <li><strong>Hex:</strong> 0-9, a-f (16 characters)</li>
            <li><strong>Numeric:</strong> 0-9 (10 characters)</li>
            <li><strong>Custom:</strong> Choose your own character set</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Security</h4>
          <p className="text-sm mb-4">This tool uses the Web Crypto API&apos;s cryptographically strong random number generator (crypto.getRandomValues), making it suitable for generating secure tokens and keys.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Alphanumeric (32 chars)",
      content: "Kx9mP2nQ8rT4vY6zB3cD5fG7hJ1kL3wS",
      type: "text",
    },
    {
      title: "Hex (64 chars)",
      content: "a1b2c3d4e5f67890abcdef1234567890a1b2c3d4e5f67890abcdef1234567890",
      type: "code",
    },
    {
      title: "API Key (40 chars)",
      content: "api_key_Kx9mP2nQ8rT4vY6zB3cD5fG7hJ1kL3wS",
      type: "text",
    },
  ],
  codeSnippet: `// No external dependencies needed - uses built-in crypto API

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const HEX_CHARS = '0123456789abcdef';

type CharacterSet = 'alphanumeric' | 'hex' | 'numeric' | 'lowercase' | 'uppercase' | 'custom';

interface RandomStringOptions {
  length: number;
  characterSet: CharacterSet;
  customChars?: string;
}

function generateRandomString(options: RandomStringOptions): string {
  let chars = '';

  switch (options.characterSet) {
    case 'alphanumeric':
      chars = LOWERCASE + UPPERCASE + NUMBERS;
      break;
    case 'hex':
      chars = HEX_CHARS;
      break;
    case 'numeric':
      chars = NUMBERS;
      break;
    case 'lowercase':
      chars = LOWERCASE;
      break;
    case 'uppercase':
      chars = UPPERCASE;
      break;
    case 'custom':
      chars = options.customChars || LOWERCASE + UPPERCASE + NUMBERS;
      break;
  }

  if (chars.length === 0) {
    throw new Error('Character set cannot be empty');
  }

  let result = '';
  for (let i = 0; i < options.length; i++) {
    result += chars[secureRandomInt(chars.length)];
  }

  return result;
}

// Uniform integer in [0, max) from crypto.getRandomValues. Rejection sampling
// discards the top partial range so \`value % max\` has no modulo bias.
function secureRandomInt(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

function generateMultipleRandomStrings(
  count: number,
  options: RandomStringOptions
): string[] {
  return Array.from({ length: count }, () => generateRandomString(options));
}

function generateSecureToken(length: number = 32): string {
  return generateRandomString({
    length,
    characterSet: 'alphanumeric'
  });
}

function generateApiKey(prefix: string = 'sk', length: number = 32): string {
  const randomPart = generateRandomString({
    length,
    characterSet: 'alphanumeric'
  });
  return \`\${prefix}_\${randomPart}\`;
}

// Example usage
console.log('Alphanumeric string (32 chars):');
console.log(generateRandomString({ length: 32, characterSet: 'alphanumeric' }));

console.log('\\nHex string (64 chars):');
console.log(generateRandomString({ length: 64, characterSet: 'hex' }));

console.log('\\nNumeric string (10 chars):');
console.log(generateRandomString({ length: 10, characterSet: 'numeric' }));

console.log('\\nCustom string (lowercase + numbers, 20 chars):');
console.log(generateRandomString({
  length: 20,
  characterSet: 'custom',
  customChars: LOWERCASE + NUMBERS
}));

console.log('\\nSecure token:');
console.log(generateSecureToken(40));

console.log('\\nAPI Key:');
console.log(generateApiKey('api_key', 32));

console.log('\\nMultiple strings (5):');
const strings = generateMultipleRandomStrings(5, { length: 16, characterSet: 'alphanumeric' });
strings.forEach((str, index) => {
  console.log(\`  \${index + 1}. \${str}\`);
});

// Output:
// Alphanumeric string (32 chars):
// Kx9mP2nQ8rT4vY6zB3cD5fG7hJ1k4L8m
//
// Hex string (64 chars):
// a1b2c3d4e5f67890abcdef1234567890a1b2c3d4e5f67890abcdef1234567890
//
// Numeric string (10 chars):
// 4728193056
//
// Custom string (lowercase + numbers, 20 chars):
// k3x9m2p8q4t7y5v6w1z3
//
// Secure token:
// Kx9mP2nQ8rT4vY6zB3cD5fG7hJ1k4L8mN9pQ2r
//
// API Key:
// api_key_Kx9mP2nQ8rT4vY6zB3cD5fG7hJ1k
//
// Multiple strings (5):
//   1. Kx9mP2nQ8rT4vY6z
//   2. B3cD5fG7hJ1k4L8m
//   3. N6pQ9rS2tV5wX8y
//   4. Z1aC4dE7gH0jK3l
//   5. M6nP9qR2sT5uW8x`,
  references: [
    {
      title: "Web Crypto API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API",
    },
    {
      title: "Cryptographically Secure Random",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues",
    },
  ],
};
