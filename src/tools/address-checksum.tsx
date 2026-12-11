"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MdCheck, MdClose, MdWarning } from "react-icons/md";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getAddress, isAddress } from "viem";
import { ToolConfig } from "@/types/tool";

/**
 * EIP-55 outcome for one input:
 * - checksummed: the input is exactly its EIP-55 form
 * - converted: all-lowercase or all-uppercase, so it carries no checksum to verify
 * - mismatch: mixed-case, but the casing is not the EIP-55 form, so the checksum is wrong
 * - invalid: not 0x followed by 40 hex characters
 */
type ChecksumCheck =
  | { status: "checksummed" | "converted" | "mismatch"; checksum: string }
  | { status: "invalid" };

function checkAddressChecksum(input: string): ChecksumCheck {
  const address = input.trim();
  // Non-strict: accept any casing here, the checksum is judged below.
  if (!isAddress(address, { strict: false })) {
    return { status: "invalid" };
  }

  const checksum = getAddress(address);
  if (address === checksum) {
    return { status: "checksummed", checksum };
  }

  const hex = address.slice(2);
  const isSingleCase = hex === hex.toLowerCase() || hex === hex.toUpperCase();
  return { status: isSingleCase ? "converted" : "mismatch", checksum };
}

export function AddressChecksumTool() {
  const t = useTranslations("toolUI.address-checksum");
  const [inputAddress, setInputAddress] = useState("");
  const [result, setResult] = useState<ChecksumCheck | null>(null);

  const handleConvert = () => {
    setResult(inputAddress.trim() ? checkAddressChecksum(inputAddress) : null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputAddress(e.target.value);
    setResult(null);
  };

  const handleReset = () => {
    setInputAddress("");
    setResult(null);
  };

  const statusClass =
    result?.status === "checksummed"
      ? "bg-[var(--color-green-50)] border-green-500/30 text-[var(--color-green-500)]"
      : result?.status === "converted"
        ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
        : "bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]";

  return (
    <div className="space-y-6">
      {/* Input Address */}
      <div>
        <Label className="mb-2 block text-sm">{t("addressLabel")}</Label>
        <Input
          value={inputAddress}
          onChange={handleInputChange}
          placeholder="0xd8da6bf26964af9d7eed9e03e53415d37aa96045"
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {t("convert")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Validation Status */}
      {result && (
        <div className={`p-3 rounded-[12px] border ${statusClass}`}>
          <div className="text-sm font-medium flex items-center gap-1">
            {result.status === "checksummed" && <><MdCheck className="inline" /> {t("alreadyChecksum")}</>}
            {result.status === "converted" && <><MdCheck className="inline" /> {t("converted")}</>}
            {result.status === "mismatch" && <><MdWarning className="inline" /> {t("checksumMismatch")}</>}
            {result.status === "invalid" && <><MdClose className="inline" /> {t("invalidAddress")}</>}
          </div>
          {result.status === "mismatch" && (
            <div className="text-xs mt-1">{t("checksumMismatchHint")}</div>
          )}
        </div>
      )}

      {/* Checksum Address */}
      {result && result.status !== "invalid" && (
        <Input
          label={t("resultLabel")}
          value={result.checksum}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
        />
      )}
    </div>
  );
}

export const addressChecksumConfig: ToolConfig = {
  id: "address-checksum",
  name: "Address Checksum",
  description: "Convert Ethereum addresses to checksum format (EIP-55)",
  category: "web3",
  component: AddressChecksumTool,
  sections: [
    {
      title: "What is EIP-55?",
      content:
        "EIP-55 introduces a checksum for Ethereum addresses by capitalizing certain letters. This helps detect typos and prevents sending funds to incorrect addresses.",
    },
    {
      title: "How does it work?",
      content: (
        <p className="text-sm">
          The checksum is created by taking the Keccak-256 hash of the lowercase address. Each character in the address is then compared to the corresponding character in the hash - if the hash character is {'>'}= 8, the address character is capitalized.
        </p>
      ),
    },
  ],
  examples: [
    {
      title: "Lowercase to checksum",
      content: `0xd8da6bf26964af9d7eed9e03e53415d37aa96045
→ 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`,
      type: "code",
    },
    {
      title: "Wrong mixed-case checksum is flagged",
      content: `0xD8DA6bf26964af9d7eed9E03e53415d37aa96045
→ Invalid checksum (EIP-55 form: 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045)`,
      type: "code",
    },
    {
      title: "Already checksummed",
      content: `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
→ 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { getAddress, isAddress } from 'viem';

// Convert address to EIP-55 checksum format
function toChecksumAddress(address: string): string {
  if (!isAddress(address)) {
    throw new Error('Invalid Ethereum address');
  }

  // getAddress automatically converts to checksum format
  return getAddress(address);
}

// Validate if address is already in correct checksum format
function hasCorrectChecksum(address: string): boolean {
  try {
    const checksummed = getAddress(address);
    return address === checksummed;
  } catch {
    return false;
  }
}

// Example usage
const lowercaseAddress = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045';
const checksumAddress = toChecksumAddress(lowercaseAddress);
console.log('Checksum:', checksumAddress);
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045

// Check if already checksummed
const isCorrect = hasCorrectChecksum(checksumAddress);
console.log('Has correct checksum:', isCorrect); // true

// Wrong checksum
const wrongChecksum = '0xD8DA6bf26964af9d7eed9E03e53415d37aa96045';
const isWrong = hasCorrectChecksum(wrongChecksum);
console.log('Wrong checksum:', isWrong); // false

// Validate address format
const valid = isAddress(lowercaseAddress);
console.log('Is valid address:', valid); // true`,
  references: [
    {
      title: "EIP-55: Mixed-case checksum address encoding",
      url: "https://eips.ethereum.org/EIPS/eip-55",
    },
    {
      title: "viem: getAddress",
      url: "https://viem.sh/docs/utilities/getAddress",
    },
  ],
};
