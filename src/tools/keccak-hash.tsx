"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { hexToBytes, keccak256, stringToBytes } from "viem";
import { ToolConfig } from "@/types/tool";

export function KeccakHashTool() {
  const t = useTranslations("toolUI.keccak-hash");
  const [input, setInput] = useState("");
  const [inputType, setInputType] = useState<"text" | "hex">("text");
  const [hash, setHash] = useState("");
  const [error, setError] = useState<"invalidHex" | "oddLength" | null>(null);

  const calculateHash = (value: string, type: "text" | "hex") => {
    setError(null);
    if (!value) {
      setHash("");
      return;
    }

    if (type === "text") {
      // Text is always UTF-8 encoded, even when it looks like hex ("0xdeadbeef").
      setHash(keccak256(stringToBytes(value)));
      return;
    }

    // Hex mode hashes raw bytes: an optional 0x/0X prefix, then whole bytes of hex digits.
    const digits = value.trim().replace(/^0x/i, "");
    if (!/^[0-9a-fA-F]*$/.test(digits)) {
      setHash("");
      setError("invalidHex");
      return;
    }
    if (digits.length % 2 !== 0) {
      setHash("");
      setError("oddLength");
      return;
    }
    setHash(keccak256(hexToBytes(`0x${digits}`)));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);
    calculateHash(value, inputType);
  };

  const handleTypeChange = (type: "text" | "hex") => {
    setInputType(type);
    setHash("");
    calculateHash(input, type);
  };

  const handleReset = () => {
    setInput("");
    setHash("");
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          variant={inputType === "text" ? "primary" : "secondary"}
          onClick={() => handleTypeChange("text")}
          className="flex-1"
        >
          {t("text")}
        </Button>
        <Button
          variant={inputType === "hex" ? "primary" : "secondary"}
          onClick={() => handleTypeChange("hex")}
          className="flex-1"
        >
          {t("hex")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">
          {t("inputLabel")} {inputType === "hex" ? t("hexadecimal") : t("textLabel")}
        </Label>
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder={
            inputType === "hex"
              ? t("hexPlaceholder")
              : t("textPlaceholder")
          }
          rows={8}
          className="text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={() => calculateHash(input, inputType)} variant="primary" className="flex-1">
            {t("hash")}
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
          {error === "invalidHex" ? t("errorInvalidHex") : t("errorOddLength")}
        </div>
      )}

      {/* Output Section */}
      <Input
        label={t("outputLabel")}
        value={hash}
        readOnly
        showCopy
        className="font-mono text-sm bg-[var(--color-gray-0)]"
      />
    </div>
  );
}

export const keccakHashConfig: ToolConfig = {
  id: "keccak-hash",
  name: "Keccak-256 Hash",
  description: "Calculate Keccak-256 cryptographic hash (used in Ethereum)",
  category: "web3",
  component: KeccakHashTool,
  codeSnippet: `// npm install viem

import { hexToBytes, keccak256, stringToBytes } from 'viem';

// Hash a text string (UTF-8). Use stringToBytes, not toBytes: toBytes treats a
// string that starts with 0x as hex.
const text = "Hello, World!";
const textHash = keccak256(stringToBytes(text));
console.log(textHash);
// 0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f

// Hash a function signature (for getting function selector)
const functionSig = "transfer(address,uint256)";
const functionHash = keccak256(stringToBytes(functionSig));
console.log(functionHash);
// 0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b

// Hash hexadecimal data
const hexData = "0xdeadbeef";
const hexHash = keccak256(hexToBytes(hexData));
console.log(hexHash);
// 0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
`,
  sections: [
    {
      title: "What is Keccak-256?",
      content:
        "Keccak-256 is a cryptographic hash function that is part of the SHA-3 family. It is widely used in Ethereum for various purposes including creating addresses, signing transactions, and generating function selectors.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">How is the hash calculated?</h4>
          <p className="text-sm">
            Keccak-256 processes input data through a series of permutation rounds using a sponge construction. The input is absorbed into the state through XOR operations, then transformed through multiple rounds of mixing operations (theta, rho, pi, chi, and iota). Finally, the hash is squeezed out as a 256-bit (32-byte) output. The algorithm ensures that even tiny changes in input produce completely different hash values, making it ideal for cryptographic applications in blockchain technology.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Hash a string",
      content: `Hello, World!
→ 0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f`,
    },
    {
      title: "Hash a function signature",
      content: `transfer(address,uint256)
→ 0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b`,
    },
    {
      title: "Hash hexadecimal data",
      content: `0xdeadbeef
→ 0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1`,
    },
  ],
  references: [
    {
      title: "Ethereum Keccak-256",
      url: "https://en.wikipedia.org/wiki/SHA-3",
    },
    {
      title: "Viem - keccak256",
      url: "https://viem.sh/docs/utilities/keccak256.html",
    },
  ],
};
