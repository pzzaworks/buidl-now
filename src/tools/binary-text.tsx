"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";

/** Why a binary string could not be decoded. */
export type BinaryDecodeError = "invalidBinary" | "invalidLength" | "invalidUtf8";

export type BinaryDecodeResult =
  | { ok: true; text: string }
  | { ok: false; error: BinaryDecodeError };

/**
 * Encodes text as UTF-8 and writes each byte as 8 bits, separated by spaces.
 * ASCII characters take one byte; other characters take two to four.
 */
export function textToBinary(text: string): string {
  return Array.from(new TextEncoder().encode(text), (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join(" ");
}

/**
 * Reads 8-bit groups (whitespace ignored) as bytes and decodes them as UTF-8.
 * A byte sequence that is not valid UTF-8 is an error rather than replacement
 * characters, so a typo in the bits never turns into silently wrong text.
 */
export function binaryToText(binary: string): BinaryDecodeResult {
  const bits = binary.replace(/\s/g, "");
  if (!/^[01]+$/.test(bits)) {
    return { ok: false, error: "invalidBinary" };
  }
  if (bits.length % 8 !== 0) {
    return { ok: false, error: "invalidLength" };
  }

  const bytes = new Uint8Array(bits.length / 8);
  for (let index = 0; index < bytes.length; index++) {
    bytes[index] = parseInt(bits.slice(index * 8, index * 8 + 8), 2);
  }

  try {
    return { ok: true, text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, error: "invalidUtf8" };
  }
}

export function BinaryTextTool() {
  const t = useTranslations("toolUI.binary-text");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [error, setError] = useState("");

  const handleConvert = () => {
    setError("");
    if (mode === "encode") {
      setOutput(textToBinary(input));
      return;
    }

    const result = binaryToText(input);
    if (result.ok) {
      setOutput(result.text);
      return;
    }
    setError(t(result.error));
    setOutput("");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          variant={mode === "encode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("encode");
            setOutput("");
            setError("");
          }}
          className="flex-1"
        >
          {t("encode")}
        </Button>
        <Button
          variant={mode === "decode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("decode");
            setOutput("");
            setError("");
          }}
          className="flex-1"
        >
          {t("decode")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">
          {mode === "encode" ? t("text") : t("binary")}
        </Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "encode"
              ? t("encodePlaceholder")
              : t("decodePlaceholder")
          }
          rows={8}
          className="text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "encode" ? t("encode") : t("decode")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1"><MdClose className="w-4 h-4" /> {error}</div>
        </div>
      )}

      {/* Output Section */}
      {output && (
        <Textarea
          label={mode === "encode" ? t("binary") : t("text")}
          value={output}
          readOnly
          showCopy
          className="bg-[var(--color-gray-0)] text-sm"
          rows={8}
        />
      )}
    </div>
  );
}

export const binaryTextConfig: ToolConfig = {
  id: "binary-text",
  name: "Binary Encoder/Decoder",
  description: "Encode text to binary or decode binary back to text",
  category: "encoders-decoders",
  component: BinaryTextTool,
  sections: [
    {
      title: "What is Binary?",
      content:
        "Binary is a base-2 number system that uses only two digits: 0 and 1. Computers store text as bytes, and each byte is 8 bits.",
    },
    {
      title: "How does it work?",
      content: (
        <p className="text-sm">
          Encoding turns the text into UTF-8 bytes and writes each byte as 8 binary digits. ASCII characters take one byte, so &apos;A&apos; (65) becomes 01000001; other characters take two to four bytes, so &apos;é&apos; becomes 11000011 10101001. Decoding reads the bits in groups of 8 and decodes the bytes as UTF-8.
        </p>
      ),
    },
  ],
  examples: [
    {
      title: "Encode simple text",
      content: "Hello → 01001000 01100101 01101100 01101100 01101111",
      type: "code",
    },
    {
      title: "Encode single character",
      content: "A → 01000001",
      type: "code",
    },
    {
      title: "Decode binary",
      content: "01001000 01101001 → Hi",
      type: "code",
    },
  ],
  codeSnippet: `// Encode text to binary (UTF-8, one 8-bit group per byte)
function textToBinary(text: string): string {
  return Array.from(new TextEncoder().encode(text), (byte) =>
    byte.toString(2).padStart(8, '0'),
  ).join(' ');
}

// Decode binary to text (whitespace ignored, bytes decoded as UTF-8)
function binaryToText(binary: string): string {
  const bits = binary.replace(/\\s/g, '');

  if (!/^[01]+$/.test(bits)) {
    throw new Error('Invalid binary string. Only 0 and 1 are allowed.');
  }

  if (bits.length % 8 !== 0) {
    throw new Error('Binary string length must be a multiple of 8.');
  }

  const bytes = new Uint8Array(bits.length / 8);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }

  // fatal: true throws a TypeError on invalid UTF-8 instead of inserting U+FFFD
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// Example usage
console.log(textToBinary('Hello'));
// 01001000 01100101 01101100 01101100 01101111

console.log(textToBinary('é'));
// 11000011 10101001

console.log(binaryToText('01001000 01101001')); // Hi`,
  references: [
    {
      title: "Wikipedia: Binary Number",
      url: "https://en.wikipedia.org/wiki/Binary_number",
    },
    {
      title: "Wikipedia: UTF-8",
      url: "https://en.wikipedia.org/wiki/UTF-8",
    },
    {
      title: "MDN: TextDecoder",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder",
    },
  ],
};
