"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";

type SizeStatus = "safe" | "warning" | "danger";

interface SizeResult {
  bytes: number;
  kilobytes: number;
  percentage: number;
  status: SizeStatus;
  remainingBytes: number;
}

/** EIP-170: creation fails when the returned runtime code is longer than 0x6000 bytes. */
export const MAX_CONTRACT_SIZE = 24576;
/** From 20 KB up the tool suggests optimizations. */
const WARNING_THRESHOLD = 20480;

/**
 * Status for a runtime code size. The EIP-170 limit is inclusive: exactly
 * 24,576 bytes still deploys, so only larger sizes are "danger".
 */
export function sizeStatus(bytes: number): SizeStatus {
  if (bytes > MAX_CONTRACT_SIZE) return "danger";
  if (bytes >= WARNING_THRESHOLD) return "warning";
  return "safe";
}

export function ContractSizeCalculatorTool() {
  const t = useTranslations("toolUI.contract-size-calculator");
  const locale = useLocale();
  const [bytecode, setBytecode] = useState("");
  const [sizeResult, setSizeResult] = useState<SizeResult | null>(null);
  const [error, setError] = useState("");

  const calculateSize = () => {
    setError("");
    setSizeResult(null);

    if (!bytecode.trim()) {
      setError(t("errorNoBytecode"));
      return;
    }

    // Remove 0x prefix if present
    let cleanBytecode = bytecode.trim();
    if (cleanBytecode.startsWith("0x")) {
      cleanBytecode = cleanBytecode.slice(2);
    }

    // Validate hex
    if (!/^[0-9a-fA-F]*$/.test(cleanBytecode)) {
      setError(t("errorInvalidHex"));
      return;
    }

    // Each byte is two hex digits; an odd count means a truncated copy.
    if (cleanBytecode.length % 2 !== 0) {
      setError(t("errorOddLength"));
      return;
    }

    const bytes = cleanBytecode.length / 2;
    setSizeResult({
      bytes,
      kilobytes: bytes / 1024,
      percentage: (bytes / MAX_CONTRACT_SIZE) * 100,
      status: sizeStatus(bytes),
      remainingBytes: MAX_CONTRACT_SIZE - bytes,
    });
  };

  const handleReset = () => {
    setBytecode("");
    setSizeResult(null);
    setError("");
  };

  const getStatusColor = (status: SizeStatus) => {
    switch (status) {
      case "safe":
        return "text-[var(--color-green-500)] border-green-500/30 bg-[var(--color-green-50)]";
      case "warning":
        return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
      case "danger":
        return "text-[var(--color-red-500)] border-red-500/30 bg-[var(--color-red-50)]";
    }
  };

  const getProgressBarColor = (status: SizeStatus) => {
    switch (status) {
      case "safe":
        return "bg-green-500";
      case "warning":
        return "bg-yellow-500";
      case "danger":
        return "bg-red-500";
    }
  };

  const getStatusMessage = (status: SizeStatus) => {
    switch (status) {
      case "safe":
        return t("statusSafe");
      case "warning":
        return t("statusWarning");
      case "danger":
        return t("statusDanger");
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("bytecodeLabel")}</Label>
        <Textarea
          value={bytecode}
          onChange={(e) => setBytecode(e.target.value)}
          placeholder="0x608060405234801561001057600080fd5b50..."
          className="font-mono text-sm min-h-[120px] mb-2"
        />

        <div className="flex gap-2">
          <Button onClick={calculateSize} variant="primary" className="flex-1">
            {t("calculateButton")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-2"><MdClose className="w-5 h-5" /> {error}</div>
        </div>
      )}

      {/* Output Section */}
      {sizeResult && (
        <>
          <div className={`p-4 rounded-[12px] border ${getStatusColor(sizeResult.status)}`}>
            <Label className="mb-2 block text-sm font-semibold">
              {getStatusMessage(sizeResult.status)}
            </Label>
            <div className="text-base font-mono font-semibold">
              {t("sizeSummary", {
                bytes: sizeResult.bytes.toLocaleString(locale),
                kilobytes: sizeResult.kilobytes.toFixed(2),
              })}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <Label>{t("sizeLimitProgress")}</Label>
              <span className="font-mono">{sizeResult.percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full h-6 bg-border rounded-[12px] overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${getProgressBarColor(sizeResult.status)}`}
                style={{ width: `${Math.min(sizeResult.percentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t("progressStart")}</span>
              <span>{t("progressLimit")}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-1 block text-xs text-muted-foreground">{t("currentSize")}</Label>
              <div className="font-mono text-base font-semibold">
                {t("byteValue", { bytes: sizeResult.bytes })}
              </div>
            </div>
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-1 block text-xs text-muted-foreground">{t("remaining")}</Label>
              <div className="font-mono text-base font-semibold">
                {t("byteValue", { bytes: Math.max(sizeResult.remainingBytes, 0) })}
              </div>
            </div>
          </div>

          {sizeResult.status !== "safe" && (
            <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/10">
              <Label className="mb-3 block text-sm font-semibold text-blue-400">
                {t("optimizationTips")}
              </Label>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipOptimizerTitle")}</strong> {t("tipOptimizerDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipErrorsTitle")}</strong> {t("tipErrorsDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipLibrariesTitle")}</strong> {t("tipLibrariesDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipProxiesTitle")}</strong> {t("tipProxiesDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipUnusedTitle")}</strong> {t("tipUnusedDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipStorageTitle")}</strong> {t("tipStorageDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipModifiersTitle")}</strong> {t("tipModifiersDesc")}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>
                    <strong>{t("tipInheritanceTitle")}</strong> {t("tipInheritanceDesc")}
                  </span>
                </li>
              </ul>
            </div>
          )}

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("getBytecodeLabel")}</Label>
            <Code language="javascript">
{`// Using Hardhat: measure the runtime code (deployedBytecode),
// not the creation code in "bytecode"
import hre from "hardhat";
const artifact = await hre.artifacts.readArtifact("MyContract");
const runtime = artifact.deployedBytecode.replace(/^0x/, "");
console.log("Size:", runtime.length / 2, "bytes");

// Using Foundry
forge build --sizes
// Or read "deployedBytecode.object" in out/MyContract.sol/MyContract.json

// Using web3.js (deployed contract)
const code = await web3.eth.getCode(address);
console.log("Size:", (code.length - 2) / 2, "bytes");`}
            </Code>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("hardhatConfigLabel")}</Label>
            <Code language="javascript">
{`// hardhat.config.js
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200  // Lower = smaller size, higher = lower gas
      },
      viaIR: true  // Enable IR-based compilation (optional)
    }
  }
};`}
            </Code>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("customErrorsLabel")}</Label>
            <Code language="solidity">
{`// ❌ Before (uses more bytecode)
require(msg.sender == owner, "Only owner can call this function");

// ✅ After (saves bytecode)
error NotOwner();
if (msg.sender != owner) revert NotOwner();

// Custom errors can also have parameters
error InsufficientBalance(uint256 available, uint256 required);
if (balance < amount) revert InsufficientBalance(balance, amount);`}
            </Code>
          </div>
        </>
      )}
    </div>
  );
}

export const contractSizeCalculatorConfig: ToolConfig = {
  id: "contract-size-calculator",
  name: "Contract Size Calculator",
  description: "Calculate smart contract bytecode size and check against the 24KB EIP-170 limit",
  category: "web3",
  component: ContractSizeCalculatorTool,
  sections: [
    {
      title: "What is the 24KB limit?",
      content:
        "EIP-170, implemented in the Spurious Dragon hard fork, limits smart contract bytecode size to 24,576 bytes (24 KB). This limit prevents DoS attacks and ensures network stability. Contracts exceeding this limit will fail to deploy.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Contract size is measured in bytes of deployed bytecode. Each pair of hexadecimal characters represents one byte. The runtime code includes the compiled functions and the appended metadata, but not the constructor, which only runs during deployment. The tool divides hex string length by 2 to get byte count, then compares against the 24KB (24,576 bytes) limit.
          </p>

          <h4 className="text-base font-semibold mb-2">Why was this limit introduced?</h4>
          <p className="text-sm mb-2">The 24KB limit was introduced to:</p>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Prevent network spam with extremely large contracts</li>
            <li>Limit memory requirements for nodes</li>
            <li>Reduce blockchain bloat</li>
            <li>Make it harder to create denial-of-service attacks</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">How to check contract size</h4>
          <p className="text-sm mb-2">You can check your contract size in several ways:</p>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Compile with Hardhat/Foundry and check the bytecode length</li>
            <li>Use hardhat-contract-sizer plugin for automated checking</li>
            <li>Query deployed contracts with eth_getCode RPC method</li>
            <li>Use this tool by pasting the compiled bytecode</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Optimization strategies</h4>
          <div className="space-y-2 text-sm">
            <p><strong>Quick wins:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2 mb-3">
              <li>Enable Solidity optimizer (runs: 200-1000)</li>
              <li>Replace require strings with custom errors</li>
              <li>Remove unused functions and imports</li>
            </ul>
            <p><strong>Architecture changes:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Split logic across multiple contracts</li>
              <li>Use proxy patterns for upgradeability</li>
              <li>Extract common code to libraries</li>
              <li>Use minimal proxy (EIP-1167) for clones</li>
            </ul>
          </div>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "OpenZeppelin ERC-20 (USDC-like)",
      content: `Standard ERC-20: 5-6 KB
USDC (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48):
~13 KB with permit, minting, burning features`,
      type: "code",
    },
    {
      title: "Uniswap V2 Pair contract",
      content: `UniswapV2Pair (0xB4e16d0168e52d7dC3BA36907b029DCB3a17c8d1)
USDC/WETH: ~12.5 KB - highly optimized liquidity pair`,
      type: "code",
    },
    {
      title: "Aave LendingPool (Proxy Pattern)",
      content: `Main pool (0x7d2768dE32b0b80b7a3454c06BdAc94A69DDc7A9):
Uses UUPS proxy to exceed 24KB
Implementation splits: Core (~22KB), Interest (~8KB),
Flashloan (~6KB)`,
      type: "code",
    },
  ],
  codeSnippet: `// No external packages needed - pure Node.js/TypeScript

interface SizeResult {
  bytes: number;
  kilobytes: number;
  percentage: number;
  status: 'safe' | 'warning' | 'danger';
  remainingBytes: number;
}

const MAX_CONTRACT_SIZE = 24576; // 24 KB (EIP-170 limit)

// Calculate contract bytecode size
function calculateContractSize(bytecode: string): SizeResult {
  // Remove 0x prefix if present
  let cleanBytecode = bytecode.trim();
  if (cleanBytecode.startsWith('0x')) {
    cleanBytecode = cleanBytecode.slice(2);
  }

  // Validate hex string
  if (!/^[0-9a-fA-F]*$/.test(cleanBytecode)) {
    throw new Error('Bytecode must be valid hexadecimal');
  }

  // Each byte is two hex digits; an odd count means a truncated copy
  if (cleanBytecode.length % 2 !== 0) {
    throw new Error('Bytecode has an odd number of hex digits');
  }

  // Each pair of hex characters = 1 byte
  const bytes = cleanBytecode.length / 2;
  const kilobytes = bytes / 1024;
  const percentage = (bytes / MAX_CONTRACT_SIZE) * 100;
  const remainingBytes = MAX_CONTRACT_SIZE - bytes;

  // Determine status. The EIP-170 limit is inclusive: 24,576 bytes deploys.
  let status: 'safe' | 'warning' | 'danger';
  if (bytes > MAX_CONTRACT_SIZE) {
    status = 'danger'; // over the limit, creation fails
  } else if (bytes >= 20480) {
    status = 'warning'; // 20 KB up to the limit
  } else {
    status = 'safe'; // < 20 KB
  }

  return { bytes, kilobytes, percentage, status, remainingBytes };
}

// Example: Check contract size
const exampleBytecode = '0x' + '60'.repeat(15000); // ~15 KB contract
const result = calculateContractSize(exampleBytecode);

console.log('Contract size:', result.bytes, 'bytes');
console.log('Size in KB:', result.kilobytes.toFixed(2), 'KB');
console.log('Percentage of limit:', result.percentage.toFixed(1) + '%');
console.log('Status:', result.status);
console.log('Remaining space:', result.remainingBytes, 'bytes');

// Check if deployment will succeed
if (result.status === 'danger') {
  console.log('Contract exceeds the EIP-170 limit and will fail to deploy');
}

// Calculate how many bytes to optimize
const bytesToOptimize = Math.max(0, result.bytes - 20480);
console.log('Bytes to optimize for safety:', bytesToOptimize);`,
  references: [
    {
      title: "EIP-170: Contract Code Size Limit",
      url: "https://eips.ethereum.org/EIPS/eip-170",
    },
    {
      title: "Solidity Optimizer Documentation",
      url: "https://docs.soliditylang.org/en/latest/internals/optimizer.html",
    },
    {
      title: "OpenZeppelin: Contract Size Optimization",
      url: "https://docs.openzeppelin.com/contracts/4.x/api/proxy",
    },
  ],
};
