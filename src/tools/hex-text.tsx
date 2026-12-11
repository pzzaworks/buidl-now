"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

export type HexDecodeError = "invalidHex" | "oddLength" | "invalidUtf8";
export type HexDecodeResult = { ok: true; text: string } | { ok: false; error: HexDecodeError };

/** Encodes text as UTF-8 and writes each byte as two lowercase hex digits. */
export function textToHex(text: string): string {
  return Array.from(new TextEncoder().encode(text), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

/**
 * Decodes hex (whitespace and a leading 0x or 0X allowed) into bytes and reads
 * them as UTF-8. Invalid digits, an odd digit count and bytes that are not valid
 * UTF-8 are reported instead of producing partial or garbled text.
 */
export function hexToText(input: string): HexDecodeResult {
  const cleanHex = input.replace(/\s+/g, "").replace(/^0x/i, "");
  if (!/^[0-9a-fA-F]*$/.test(cleanHex)) return { ok: false, error: "invalidHex" };
  if (cleanHex.length % 2 !== 0) return { ok: false, error: "oddLength" };
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.slice(i * 2, i * 2 + 2), 16);
  }
  try {
    return { ok: true, text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, error: "invalidUtf8" };
  }
}

export function HexTextTool() {
  const t = useTranslations("toolUI.hex-text");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<HexDecodeError | null>(null);
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  const handleConvert = () => {
    if (mode === "encode") {
      setOutput(textToHex(input));
      setError(null);
      return;
    }
    const result = hexToText(input);
    if (result.ok) {
      setOutput(result.text);
      setError(null);
    } else {
      setOutput("");
      setError(result.error);
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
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
            setError(null);
          }}
          className="flex-1"
        >
          {t("encodeMode")}
        </Button>
        <Button
          variant={mode === "decode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("decode");
            setOutput("");
            setError(null);
          }}
          className="flex-1"
        >
          {t("decodeMode")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">
          {mode === "encode" ? t("textInputLabel") : t("hexInputLabel")}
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
          <Button onClick={handleConvert} className="flex-1" variant="primary">
            {mode === "encode" ? t("encodeButton") : t("decodeButton")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)] text-sm"
        >
          {t(error)}
        </div>
      )}

      {/* Output Section */}
      <Textarea
        label={mode === "encode" ? t("hexOutputLabel") : t("textOutputLabel")}
        value={output}
        readOnly
        showCopy
        className="bg-[var(--color-gray-0)] text-sm"
        rows={8}
      />
    </div>
  );
}

export const hexTextConfig: ToolConfig = {
  id: "hex-text",
  name: "Hex Encoder/Decoder",
  description: "Convert text to hexadecimal and vice versa",
  category: "encoders-decoders",
  component: HexTextTool,
  sections: [
    {
      title: "What is Hexadecimal?",
      content:
        "Hexadecimal (hex) is a base-16 number system that uses 16 symbols: 0-9 and A-F. Each byte (8 bits) can be represented by exactly two hexadecimal digits, making it a compact way to represent binary data.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">How to use this tool?</h4>
          <p className="text-sm mb-4">
            Select Encode mode to convert text to hex, or Decode mode to convert hex back to text. When decoding, you can include or omit the &apos;0x&apos; prefix and spaces - they will be automatically removed.
          </p>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Encoding data for blockchain transactions</li>
            <li>Representing binary data in a readable format</li>
            <li>Debugging and analyzing network protocols</li>
            <li>Working with color codes in web development</li>
            <li>Low-level programming and memory inspection</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Encode simple text",
      content: "Hello → 48656c6c6f",
      type: "code",
    },
    {
      title: "Encode with special characters",
      content: "Hello, World! → 48656c6c6f2c20576f726c6421",
      type: "code",
    },
    {
      title: "Decode with 0x prefix",
      content: "0x48656c6c6f → Hello",
      type: "code",
    },
    {
      title: "Decode with spaces",
      content: "48 65 6c 6c 6f → Hello",
      type: "code",
    },
  ],
  codeSnippet: `// Encode text to hexadecimal (UTF-8 bytes)
function textToHex(text: string): string {
  return Array.from(new TextEncoder().encode(text), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}

// Decode hexadecimal (UTF-8 bytes) to text
function hexToText(hex: string): string {
  // Remove any spaces and a 0x or 0X prefix
  const cleanHex = hex.replace(/\\s+/g, '').replace(/^0x/i, '');

  if (!/^[0-9a-fA-F]*$/.test(cleanHex)) {
    throw new Error('Invalid hexadecimal string');
  }
  if (cleanHex.length % 2 !== 0) {
    throw new Error('Hexadecimal string must have even length');
  }

  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.slice(i * 2, i * 2 + 2), 16);
  }
  // fatal: true throws on bytes that are not valid UTF-8
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// Example usage
console.log(textToHex("Hello, World!")); // 48656c6c6f2c20576f726c6421
console.log(textToHex("€"));             // e282ac
console.log(hexToText("0x48656c6c6f"));  // Hello
console.log(hexToText("48 65 6c 6c 6f")); // Hello`,
  references: [
    {
      title: "Hexadecimal - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Hexadecimal",
    },
    {
      title: "MDN - parseInt() with radix",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt",
    },
    {
      title: "Character Encoding",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Character_encoding",
    },
  ],
};
