"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import CryptoJS from "crypto-js";
import { ToolConfig } from "@/types/tool";

type HashAlgorithm = "MD5" | "SHA-1" | "SHA-256" | "SHA-512";

export function HashGeneratorTool() {
  const t = useTranslations("toolUI.hash-generator");
  const [input, setInput] = useState("");
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string>>({
    "MD5": "",
    "SHA-1": "",
    "SHA-256": "",
    "SHA-512": "",
  });

  const generateHashes = (text: string) => {
    if (!text) {
      setHashes({
        "MD5": "",
        "SHA-1": "",
        "SHA-256": "",
        "SHA-512": "",
      });
      return;
    }

    setHashes({
      "MD5": CryptoJS.MD5(text).toString(),
      "SHA-1": CryptoJS.SHA1(text).toString(),
      "SHA-256": CryptoJS.SHA256(text).toString(),
      "SHA-512": CryptoJS.SHA512(text).toString(),
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);
    generateHashes(value);
  };

  const handleReset = () => {
    setInput("");
    setHashes({
      "MD5": "",
      "SHA-1": "",
      "SHA-256": "",
      "SHA-512": "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder={t("inputPlaceholder")}
          rows={8}
          className="text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={() => generateHashes(input)} className="flex-1" variant="primary">
            {t("generate")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Output Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("hashes")}</Label>
        <div className="space-y-3">
          {(Object.keys(hashes) as HashAlgorithm[]).map((algorithm) => (
            <Input
              key={algorithm}
              label={algorithm}
              value={hashes[algorithm]}
              readOnly
              showCopy
              className="font-mono text-xs bg-[var(--color-gray-0)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export const hashGeneratorConfig: ToolConfig = {
  id: "hash-generator",
  name: "Hash / Checksum Generator",
  description:
    "Generate cryptographic hashes and checksums (MD5, SHA-1, SHA-256, SHA-512)",
  category: "generators",
  component: HashGeneratorTool,
  sections: [
    {
      title: "What are cryptographic hashes?",
      content:
        "Cryptographic hash functions are mathematical algorithms that convert an input of any length into a fixed-size string of bytes. They are designed to be one-way functions, making it computationally infeasible to reverse.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Hash algorithms process input data through a series of mathematical operations that scramble and compress it into a fixed-length output. The same input always produces the same hash, but even tiny changes to the input create completely different hashes. This deterministic yet chaotic behavior makes hashes well suited to checksums, data integrity checks and digital signatures. Fast hashes such as SHA-256 are not suitable for storing passwords: use a slow, salted password hashing function such as Argon2id, scrypt or bcrypt instead. Modern algorithms like SHA-256 use complex bitwise operations to ensure the hash cannot be reversed to reveal the original input.
          </p>

          <h4 className="text-base font-semibold mb-2">Hash algorithms</h4>
          <p className="text-sm">
            This tool supports MD5, SHA-1, SHA-256, and SHA-512. MD5 and SHA-1 are older and considered insecure for cryptographic purposes. SHA-256 and SHA-512 are part of the SHA-2 family and are currently considered secure.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Hash a simple string",
      content: `Hello, World!
→ dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
  (SHA-256)`,
      type: "code",
    },
    {
      title: "Password hashing",
      content: "Do not store passwords as SHA-256 or SHA-512 hashes. Use a slow, salted password hashing function such as Argon2id, scrypt or bcrypt.",
      type: "text",
    },
    {
      title: "File integrity verification",
      content: "Compare generated hash with official checksums to verify file integrity",
      type: "text",
    },
  ],
  codeSnippet: `// npm install crypto-js
// npm install @types/crypto-js --save-dev

import CryptoJS from 'crypto-js';

type HashAlgorithm = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-512';

function generateHash(text: string, algorithm: HashAlgorithm): string {
  switch (algorithm) {
    case 'MD5':
      return CryptoJS.MD5(text).toString();
    case 'SHA-1':
      return CryptoJS.SHA1(text).toString();
    case 'SHA-256':
      return CryptoJS.SHA256(text).toString();
    case 'SHA-512':
      return CryptoJS.SHA512(text).toString();
    default:
      throw new Error('Unsupported algorithm');
  }
}

// Example usage
const input = "Hello, World!";
const algorithms: HashAlgorithm[] = ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'];

algorithms.forEach(algorithm => {
  const hash = generateHash(input, algorithm);
  console.log(\`\${algorithm}: \${hash}\`);
});

// Output:
// MD5: 65a8e27d8879283831b664bd8b7f0ad4
// SHA-1: 0a0a9f2a6772942557ab5355d76af442f8f65e01
// SHA-256: dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
// SHA-512: 374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387`,
  references: [
    {
      title: "Wikipedia: Cryptographic hash function",
      url: "https://en.wikipedia.org/wiki/Cryptographic_hash_function",
    },
    {
      title: "NIST: Secure Hashing",
      url: "https://csrc.nist.gov/projects/hash-functions",
    },
  ],
};
