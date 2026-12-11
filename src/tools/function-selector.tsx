"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { canonicalizeSignature, type CanonicalSignatureResult } from "@/lib/abi-signature";
import { ToolConfig } from "@/types/tool";

export function FunctionSelectorTool() {
  const t = useTranslations("toolUI.function-selector");
  const [functionSig, setFunctionSig] = useState("");
  const [result, setResult] = useState<CanonicalSignatureResult | null>(null);

  // The input is parsed and canonicalised before hashing, so a full declaration such
  // as "function ownerOf(uint256 tokenId)" gives the same selector as "ownerOf(uint256)".
  const calculateSelector = (signature: string) => {
    setResult(signature.trim() ? canonicalizeSignature(signature, "function", ["function", "error"]) : null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFunctionSig(value);
    calculateSelector(value);
  };

  const handleReset = () => {
    setFunctionSig("");
    setResult(null);
  };

  const errorMessage = (r: CanonicalSignatureResult): string | null => {
    if (r.ok) return null;
    if (r.reason === "unknownType") return t("errorUnknownType", { type: r.type });
    if (r.reason === "wrongKind") return r.kind === "event" ? t("errorEvent") : t("errorNoSelector");
    return t("errorInvalid");
  };

  const error = result ? errorMessage(result) : null;

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("functionLabel")}</Label>
        <Input
          value={functionSig}
          onChange={handleInputChange}
          placeholder="function ownerOf(uint256 tokenId)"
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={() => calculateSelector(functionSig)} className="flex-1" variant="primary">
            {t("convert")}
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
          {error}
        </div>
      )}

      {/* Output Section */}
      <Input
        label={t("canonicalLabel")}
        value={result?.ok ? result.canonical : ""}
        readOnly
        showCopy
        className="font-mono text-sm bg-[var(--color-gray-0)]"
      />
      <Input
        label={t("outputLabel")}
        value={result?.ok ? result.hash.slice(0, 10) : ""}
        readOnly
        showCopy
        className="font-mono text-sm bg-[var(--color-gray-0)]"
      />
    </div>
  );
}

export const functionSelectorConfig: ToolConfig = {
  id: "function-selector",
  name: "Convert Function to Function Selector",
  description:
    "Generates the function selector (4 byte encoding) for a given function definition.",
  category: "web3",
  component: FunctionSelectorTool,
  sections: [
    {
      title: "What is a function selector?",
      content:
        "The function selector is a 4 byte identifier for functions in Solidity.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">How is the function selector calculated?</h4>
          <p className="text-sm mb-4">
            The function selector is given by turning a function into its canonical signature (name and parameter types, no names or spaces), hashing the signature with keccak256, and taking the first 4 bytes. This tool parses the declaration you enter and builds the canonical signature for you. An example and function follows below on how to derive the function selector.
          </p>
          <div className="mb-4">
            <Code language="solidity">
{`function toSelector(string memory signature) internal pure returns (bytes4) {
    return bytes4(keccak256(signature));
}`}
            </Code>
          </div>
          <p className="text-sm">
            Reversing the operation from function selector to function is not as straight-forward. Instead, we suggest the reversal to use the{" "}
            <a
              href="https://www.4byte.directory/"
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 hover:underline"
            >
              Ethereum Signature Database
            </a>
            .
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "ERC-20 balanceOf function",
      content: "balanceOf(address) → 0x70a08231",
      type: "code",
    },
    {
      title: "ERC-721 ownerOf function",
      content: "ownerOf(uint256) → 0x6352211e",
      type: "code",
    },
    {
      title: "Complex function with array parameter",
      content: "batch((address,address,uint256,bytes)[]) → 0xc16ae7a4",
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { keccak256, toBytes, toFunctionSelector } from 'viem';

// Calculate function selector (4 bytes) from a CANONICAL function signature
// (name and types only, no spaces or parameter names: "transfer(address,uint256)")
function getFunctionSelector(functionSignature: string): string {
  // Hash the function signature with keccak256
  const hash = keccak256(toBytes(functionSignature));

  // Take first 4 bytes (8 hex characters + 0x)
  const selector = hash.slice(0, 10);

  return selector;
}

// Alternative: Use viem's toFunctionSelector helper
function getFunctionSelectorFromABI(
  functionName: string,
  paramTypes: string[]
): string {
  const signature = \`\${functionName}(\${paramTypes.join(',')})\`;
  return toFunctionSelector(signature);
}

// Examples
const balanceOfSelector = getFunctionSelector('balanceOf(address)');
console.log('balanceOf selector:', balanceOfSelector);
// 0x70a08231

const transferSelector = getFunctionSelector('transfer(address,uint256)');
console.log('transfer selector:', transferSelector);
// 0xa9059cbb

const ownerOfSelector = getFunctionSelector('ownerOf(uint256)');
console.log('ownerOf selector:', ownerOfSelector);
// 0x6352211e

// Using the helper function
const approveSelector = getFunctionSelectorFromABI('approve', [
  'address',
  'uint256'
]);
console.log('approve selector:', approveSelector);
// 0x095ea7b3

// Encode function call with parameters
import { encodeFunctionData } from 'viem';

const calldata = encodeFunctionData({
  abi: [{
    name: 'transfer',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ]
  }],
  functionName: 'transfer',
  args: ['0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', 1000000000000000000n]
});

console.log('Calldata:', calldata);
// 0xa9059cbb (selector) + encoded parameters`,
  references: [
    {
      title: "viem: toFunctionSelector",
      url: "https://viem.sh/docs/contract/toFunctionSelector",
    },
    {
      title: "Solidity by Example: Function Selector",
      url: "https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector-and-argument-encoding",
    },
  ],
};
