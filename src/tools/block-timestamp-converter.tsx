"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolConfig } from "@/types/tool";

/** A block whose header timestamp was read from the chain with eth_getBlockByNumber. */
export interface BlockAnchor {
  block: number;
  timestamp: number;
}

export interface Chain {
  id: string;
  name: string;
  blockTime: number; // in seconds
  iconPath: string;
  /** Built-in reference used when the user leaves the reference fields empty. */
  anchor: BlockAnchor;
}

// Block times are the current production intervals (measured over recent
// million-block ranges); anchors are real mainnet block headers.
export const chains: Chain[] = [
  {
    id: "ethereum",
    name: "Ethereum",
    blockTime: 12,
    iconPath: "/icons/networks/ethereum.svg?v=20260517",
    anchor: { block: 26_600_000, timestamp: 1_796_908_139 },
  },
  {
    id: "polygon",
    name: "Polygon",
    blockTime: 1.5,
    iconPath: "/icons/networks/polygon.svg?v=20260517",
    anchor: { block: 98_800_000, timestamp: 1_796_905_507 },
  },
  {
    id: "bsc",
    name: "BSC",
    blockTime: 0.45,
    iconPath: "/icons/networks/binance-smart-chain.svg?v=20260517",
    anchor: { block: 138_000_000, timestamp: 1_796_666_834 },
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    blockTime: 0.25,
    iconPath: "/icons/networks/arbitrum-one.svg?v=20260517",
    anchor: { block: 530_000_000, timestamp: 1_796_360_537 },
  },
  {
    id: "optimism",
    name: "Optimism",
    blockTime: 2,
    iconPath: "/icons/networks/optimism.svg?v=20260517",
    anchor: { block: 160_000_000, timestamp: 1_795_598_777 },
  },
];

/**
 * Parses a non-negative integer, accepting thousands separators (commas,
 * underscores or spaces between groups of three digits). Returns null for
 * anything else, so "20,000,000" is 20000000 and "20abc" is rejected.
 */
export function parseWholeNumber(value: string): number | null {
  const trimmed = value.trim();
  // Thousands separators as any locale writes them (1,000 / 1.000 / 1 000 with a plain,
  // no-break or narrow no-break space / 1'000), so a value copied from the tool on any
  // page pastes back in. Groups of exactly three digits keep it unambiguous.
  if (!/^\d+$/.test(trimmed) && !/^\d{1,3}(?:[,_ .\u00A0\u202F']\d{3})+$/.test(trimmed)) return null;
  const parsed = Number(trimmed.replace(/[,_ .\u00A0\u202F']/g, ""));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/** Estimated Unix timestamp of `block`, counted from `anchor` at `blockTime` seconds per block. */
export function estimateTimestamp(block: number, anchor: BlockAnchor, blockTime: number): number {
  return Math.floor(anchor.timestamp + (block - anchor.block) * blockTime);
}

/** Estimated block at Unix time `timestamp`, counted from `anchor`; rounded down. */
export function estimateBlock(timestamp: number, anchor: BlockAnchor, blockTime: number): number {
  return anchor.block + Math.floor((timestamp - anchor.timestamp) / blockTime);
}

type ConversionMode = "block-to-time" | "time-to-block";

export function BlockTimestampConverterTool() {
  const t = useTranslations("toolUI.block-timestamp-converter");
  const locale = useLocale();
  const [mode, setMode] = useState<ConversionMode>("block-to-time");
  const [selectedChain, setSelectedChain] = useState<Chain>(chains[0]);

  // Block to Time inputs
  const [blockNumber, setBlockNumber] = useState("");
  const [referenceBlock, setReferenceBlock] = useState("");
  const [referenceTimestamp, setReferenceTimestamp] = useState("");

  // Time to Block inputs
  const [targetTimestamp, setTargetTimestamp] = useState("");
  const [targetDate, setTargetDate] = useState("");

  // Results
  const [result, setResult] = useState<{
    estimatedTimestamp?: number;
    estimatedDate?: string;
    estimatedBlock?: number;
    blocksPerDay?: number;
    /** Set when the chain's built-in anchor was used instead of a user reference. */
    builtInAnchor?: BlockAnchor;
  } | null>(null);

  const [error, setError] = useState("");

  /**
   * The user's reference point, or the chain's built-in anchor when both fields
   * are empty. Returns null (and sets an error) when the reference is half
   * filled or malformed.
   */
  const resolveReference = (): { anchor: BlockAnchor; builtIn: boolean } | null => {
    const hasBlock = referenceBlock.trim() !== "";
    const hasTimestamp = referenceTimestamp.trim() !== "";
    if (!hasBlock && !hasTimestamp) {
      return { anchor: selectedChain.anchor, builtIn: true };
    }
    if (!hasBlock || !hasTimestamp) {
      setError(t("errIncompleteReference"));
      return null;
    }
    const block = parseWholeNumber(referenceBlock);
    const timestamp = parseWholeNumber(referenceTimestamp);
    if (block === null || timestamp === null) {
      setError(t("errInvalidReferenceValues"));
      return null;
    }
    return { anchor: { block, timestamp }, builtIn: false };
  };

  const handleBlockToTime = () => {
    setError("");

    if (!blockNumber.trim()) {
      setError(t("errEnterBlockNumber"));
      return;
    }

    const block = parseWholeNumber(blockNumber);
    if (block === null) {
      setError(t("errInvalidBlockNumber"));
      return;
    }

    const reference = resolveReference();
    if (!reference) return;

    const timestamp = estimateTimestamp(block, reference.anchor, selectedChain.blockTime);
    const date = new Date(timestamp * 1000);
    const blocksPerDay = Math.floor(86400 / selectedChain.blockTime);

    setResult({
      estimatedTimestamp: timestamp,
      estimatedDate: date.toISOString(),
      blocksPerDay,
      builtInAnchor: reference.builtIn ? reference.anchor : undefined,
    });
  };

  const handleTimeToBlock = () => {
    setError("");

    let timestamp: number;

    if (targetDate) {
      const date = new Date(targetDate);
      if (isNaN(date.getTime())) {
        setError(t("errInvalidDate"));
        return;
      }
      timestamp = Math.floor(date.getTime() / 1000);
    } else if (targetTimestamp.trim()) {
      const parsed = parseWholeNumber(targetTimestamp);
      if (parsed === null) {
        setError(t("errInvalidTimestamp"));
        return;
      }
      timestamp = parsed;
    } else {
      setError(t("errEnterTimestampOrDate"));
      return;
    }

    const reference = resolveReference();
    if (!reference) return;

    const block = estimateBlock(timestamp, reference.anchor, selectedChain.blockTime);
    if (block < 0) {
      setError(t("errBeforeFirstBlock"));
      return;
    }

    const date = new Date(timestamp * 1000);
    const blocksPerDay = Math.floor(86400 / selectedChain.blockTime);

    setResult({
      estimatedBlock: block,
      estimatedDate: date.toISOString(),
      estimatedTimestamp: timestamp,
      blocksPerDay,
      builtInAnchor: reference.builtIn ? reference.anchor : undefined,
    });
  };

  const handleConvert = () => {
    setResult(null);
    if (mode === "block-to-time") {
      handleBlockToTime();
    } else {
      handleTimeToBlock();
    }
  };

  const handleReset = () => {
    setBlockNumber("");
    setReferenceBlock("");
    setReferenceTimestamp("");
    setTargetTimestamp("");
    setTargetDate("");
    setResult(null);
    setError("");
  };

  // Switching chain or mode drops the stale result but keeps every input,
  // including the reference point.
  const clearOutput = () => {
    setResult(null);
    setError("");
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    });
  };

  const useCurrentTime = () => {
    const now = Math.floor(Date.now() / 1000);
    setReferenceTimestamp(now.toString());
  };

  const useTodayDate = () => {
    const today = new Date().toISOString().split("T")[0];
    setTargetDate(today);
  };

  return (
    <div className="space-y-6">
      {/* Chain Selection */}
      <div>
        <div className="text-sm font-medium mb-2">{t("selectChain")}</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {chains.map((chain) => (
            <Button
              key={chain.id}
              onClick={() => {
                setSelectedChain(chain);
                clearOutput();
              }}
              variant={selectedChain.id === chain.id ? "primary" : "secondary"}
              className="p-3 h-auto flex flex-col items-center justify-center text-center"
            >
              <Image
                src={chain.iconPath}
                alt={chain.name}
                width={32}
                height={32}
                className="mb-2 rounded-[12px]"
              />
              <div className="text-sm font-medium">{chain.name}</div>
              <div className="text-xs text-muted-foreground">
                {t("blockTimeValue", { seconds: chain.blockTime })}
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Mode Selection */}
      <div>
        <div className="text-sm font-medium mb-2">{t("conversionMode")}</div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              setMode("block-to-time");
              clearOutput();
            }}
            variant={mode === "block-to-time" ? "primary" : "secondary"}
            className="p-3 h-auto flex flex-col items-start justify-start text-left"
          >
            <div className="text-sm font-medium">{t("blockToTimestamp")}</div>
            <div className="text-xs mt-1">{t("blockToTimestampDesc")}</div>
          </Button>
          <Button
            onClick={() => {
              setMode("time-to-block");
              clearOutput();
            }}
            variant={mode === "time-to-block" ? "primary" : "secondary"}
            className="p-3 h-auto flex flex-col items-start justify-start text-left"
          >
            <div className="text-sm font-medium">{t("timestampToBlock")}</div>
            <div className="text-xs mt-1">{t("timestampToBlockDesc")}</div>
          </Button>
        </div>
      </div>

      {/* Reference Point (Optional but recommended) */}
      <div className="p-4 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5">
        <div className="text-sm font-medium text-yellow-400 mb-3">
          {t("referencePointTitle")}
        </div>
        <div className="text-xs text-yellow-400/80 mb-3">
          {t("referencePointDesc")}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t("referenceBlock")}
            value={referenceBlock}
            onChange={(e) => setReferenceBlock(e.target.value)}
            placeholder={t("examplePlaceholder", { value: "18000000" })}
            className="font-mono text-sm"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap gap-2">
              <Input
                label={t("referenceTimestamp")}
                value={referenceTimestamp}
                onChange={(e) => setReferenceTimestamp(e.target.value)}
                placeholder={t("examplePlaceholder", { value: "1693526400" })}
                className="font-mono text-sm flex-1"
              />
              <div className="flex items-end">
                <Button
                  onClick={useCurrentTime}
                 
                  size="sm"
                  className="text-xs h-9 whitespace-nowrap"
                >
                  {t("useNow")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Input Fields based on mode */}
      {mode === "block-to-time" ? (
        <div>
          <Input
            label={t("blockNumber")}
            value={blockNumber}
            onChange={(e) => {
              setBlockNumber(e.target.value);
              setError("");
              setResult(null);
            }}
            placeholder={t("examplePlaceholder", { value: "18000000" })}
            className="font-mono text-sm"
            inputMode="numeric"
          />
        </div>
      ) : (
        <div className="flex gap-3 items-end">
          <Input
            label={t("targetTimestamp")}
            value={targetTimestamp}
            onChange={(e) => {
              setTargetTimestamp(e.target.value);
              setTargetDate("");
              setError("");
              setResult(null);
            }}
            placeholder={t("examplePlaceholder", { value: "1693526400" })}
            className="font-mono text-sm flex-1"
            inputMode="numeric"
          />
          <div className="text-xs text-muted-foreground pb-[18px]">{t("or")}</div>
          <div className="max-w-[200px]">
            <Input
              label={t("targetDate")}
              value={targetDate}
              onChange={(e) => {
                setTargetDate(e.target.value);
                setTargetTimestamp("");
                setError("");
                setResult(null);
              }}
              type="date"
              className="text-sm cursor-pointer"
              onClick={(e) => {
                const input = e.currentTarget as HTMLInputElement;
                input.showPicker?.();
              }}
            />
          </div>
          <Button
            onClick={useTodayDate}
           
            size="sm"
            className="text-xs h-9 whitespace-nowrap"
          >
            {t("useToday")}
          </Button>
        </div>
      )}

      {/* Convert Button */}
      <div className="flex gap-2">
        <Button onClick={handleConvert} variant="primary" className="flex-1">
          {t("convert")}
        </Button>
        <Button onClick={handleReset}>
          {t("reset")}
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{t("errorPrefix")} {error}</div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <div className="text-sm font-medium text-[var(--color-green-500)] border-b border-green-500/30 pb-2">
            {t("conversionResults")}
          </div>

          {result.estimatedBlock !== undefined && (
            <Input
              label={t("estimatedBlockNumber")}
              value={result.estimatedBlock.toLocaleString(locale)}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}

          {result.estimatedTimestamp !== undefined && (
            <Input
              label={t("unixTimestamp")}
              value={result.estimatedTimestamp.toString()}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}

          {result.estimatedDate && (
            <div>
              <Input
                label={t("dateAndTime")}
                value={formatDate(result.estimatedDate)}
                readOnly
                showCopy
                className="text-sm bg-[var(--color-gray-0)]"
              />
              <div className="text-xs text-muted-foreground mt-1 ml-1">
                {t("isoPrefix")} {result.estimatedDate}
              </div>
            </div>
          )}

          {result.blocksPerDay !== undefined && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                <div className="text-xs text-muted-foreground mb-1">{t("blocksPerDay")}</div>
                <div className="text-lg font-mono">
                  {result.blocksPerDay.toLocaleString(locale)}
                </div>
              </div>
              <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                <div className="text-xs text-muted-foreground mb-1">{t("blockTime")}</div>
                <div className="text-lg font-mono">
                  {selectedChain.blockTime}s
                </div>
              </div>
            </div>
          )}

          {result.builtInAnchor && (
            <div className="p-3 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5 text-xs text-yellow-400">
              {t("estimateNote", {
                chain: selectedChain.name,
                block: result.builtInAnchor.block.toLocaleString(locale),
                timestamp: String(result.builtInAnchor.timestamp),
              })}
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
        <div className="text-sm text-blue-400 space-y-2">
          <div>
            <strong>{t("howItWorksTitle")}</strong> {t("howItWorksBody")}
          </div>
          <div className="text-xs">
            <strong>{t("blockTimesTitle")}</strong>{" "}
            {chains.map((chain) => `${chain.name} ~${chain.blockTime}s`).join(", ")}
          </div>
        </div>
      </div>
    </div>
  );
}

export const blockTimestampConverterConfig: ToolConfig = {
  id: "block-timestamp-converter",
  name: "Block/Timestamp Converter",
  description: "Convert between block numbers and timestamps across multiple chains",
  category: "web3",
  component: BlockTimestampConverterTool,
  sections: [
    {
      title: "What is Block Time?",
      content:
        "Block time is the average time it takes for a new block to be added to the blockchain. Different chains have different block times: Ethereum (~12s), Polygon (~1.5s), BSC (~0.45s), Arbitrum (~0.25s), Optimism (~2s).",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Block to timestamp conversion uses the average block time and a reference point (known block and timestamp). The tool calculates the time difference by multiplying the block difference by the chain&apos;s average block time. Without a reference, it counts from a recent built-in block of the selected chain. For accurate results, use a reference block close to your target.
          </p>

          <h4 className="text-base font-semibold mb-2">Why Convert Blocks to Timestamps?</h4>
          <p className="text-sm">
            When analyzing on-chain events, you often need to convert block numbers to human-readable dates. This is useful for understanding when transactions occurred, calculating time-based metrics, or coordinating with off-chain systems.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Ethereum Block 18000000 to Timestamp",
      content: `Block 18000000 (Aug 26, 2023, 16:21:35 UTC)
Header timestamp 1693066895`,
      type: "code",
    },
    {
      title: "Polygon Block 50000000 to Timestamp",
      content: `Block 50000000 (Nov 16, 2023, 04:24:49 UTC)
Header timestamp 1700108689`,
      type: "code",
    },
    {
      title: "Arbitrum Block 144000000 to Timestamp",
      content: `Block 144000000 (Oct 25, 2023, 23:05:49 UTC)
Header timestamp 1698275149`,
      type: "text",
    },
    {
      title: "Using Reference Points",
      content: `Reference: ETH Block 20000000 @ timestamp 1717281407
(Jun 1, 2024) for conversions near that block`,
      type: "code",
    },
  ],
  codeSnippet: `// No external packages needed - pure Node.js/TypeScript

interface Chain {
  name: string;
  blockTime: number; // seconds per block
}

const chains: Record<string, Chain> = {
  ethereum: { name: 'Ethereum', blockTime: 12 },
  polygon: { name: 'Polygon', blockTime: 1.5 },
  arbitrum: { name: 'Arbitrum', blockTime: 0.25 }
};

// Convert block number to timestamp
function blockToTimestamp(
  blockNumber: number,
  referenceBlock: number,
  referenceTimestamp: number,
  chain: Chain
): number {
  const blocksDiff = blockNumber - referenceBlock;
  const timeDiff = blocksDiff * chain.blockTime;
  return referenceTimestamp + timeDiff;
}

// Convert timestamp to block number
function timestampToBlock(
  timestamp: number,
  referenceBlock: number,
  referenceTimestamp: number,
  chain: Chain
): number {
  const timeDiff = timestamp - referenceTimestamp;
  const blocksDiff = Math.floor(timeDiff / chain.blockTime);
  return referenceBlock + blocksDiff;
}

// Example: Ethereum block to timestamp
const ethChain = chains.ethereum;
const refBlock = 20000000;
const refTimestamp = 1717281407; // Header timestamp of block 20000000

const targetBlock = 20500000;
const estimatedTimestamp = blockToTimestamp(
  targetBlock,
  refBlock,
  refTimestamp,
  ethChain
);
console.log('Block', targetBlock, '→ Timestamp:', estimatedTimestamp);
console.log('Date:', new Date(estimatedTimestamp * 1000).toISOString());

// Convert timestamp back to block
const targetTimestamp = Math.floor(Date.now() / 1000);
const estimatedBlock = timestampToBlock(
  targetTimestamp,
  refBlock,
  refTimestamp,
  ethChain
);
console.log('Timestamp', targetTimestamp, '→ Block:', estimatedBlock);

// Calculate blocks per day
const blocksPerDay = Math.floor(86400 / ethChain.blockTime);
console.log('Blocks per day:', blocksPerDay); // ~7200 for Ethereum`,
  references: [
    {
      title: "Ethereum Block Time",
      url: "https://ethereum.org/en/developers/docs/blocks/",
    },
    {
      title: "Etherscan Block Info",
      url: "https://etherscan.io/blocks",
    },
  ],
};
