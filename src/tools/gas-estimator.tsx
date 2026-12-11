"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatEther, formatGwei, formatUnits, parseGwei, parseUnits } from "viem";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

type TransactionType = "transfer" | "erc20" | "swap" | "nft" | "contract";

const GAS_LIMITS: Record<TransactionType, bigint> = {
  transfer: 21000n,
  erc20: 65000n,
  swap: 150000n,
  nft: 100000n,
  contract: 200000n,
};

// The ETH price is parsed to this many decimals, so the USD total is the exact
// rational totalWei * price / 10^(18 + USD_PRICE_DECIMALS) until it is formatted.
const USD_PRICE_DECIMALS = 18;
const USD_SCALE = 18 + USD_PRICE_DECIMALS;
// Below one cent the USD total keeps this many significant digits instead of
// rounding to $0.00.
const USD_SIGNIFICANT_DIGITS = 3;

const plainDecimal = /^(?:\d+\.?\d*|\.\d+)$/;

// Non-negative plain decimals only; empty or anything else counts as zero.
// Gas prices with more than 9 decimals round to the nearest wei, like parseGwei.
function parsePrice(value: string, decimals: number): bigint {
  const trimmed = value.trim();
  return plainDecimal.test(trimmed) ? parseUnits(trimmed, decimals) : 0n;
}

// Leading whole digits of the custom limit ("21000.9" is 21,000); empty, zero
// or negative values fall back to the preset.
function parseGasLimit(value: string, fallback: bigint): bigint {
  const digits = /^\s*(\d+)/.exec(value)?.[1];
  const limit = digits ? BigInt(digits) : 0n;
  return limit > 0n ? limit : fallback;
}

// Rounds a non-negative fixed-point value half up at the given number of
// decimals.
function roundHalfUp(value: bigint, scale: number, decimals: number): bigint {
  const unit = 10n ** BigInt(scale - decimals);
  return ((value + unit / 2n) / unit) * unit;
}

/** USD to the cent, or to a few significant digits when the total is below one cent. */
function formatUsd(value: bigint, scale: number): string {
  if (value === 0n) return "0.00";
  const cent = 10n ** BigInt(scale - 2);
  if (value >= cent) {
    const cents = roundHalfUp(value, scale, 2) / cent;
    return `${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`;
  }
  const dropped = value.toString().length - USD_SIGNIFICANT_DIGITS;
  const rounded = dropped > 0 ? roundHalfUp(value, scale, scale - dropped) : value;
  return formatUnits(rounded, scale);
}

export function GasEstimatorTool() {
  const t = useTranslations("toolUI.gas-estimator");
  const locale = useLocale();
  const [txType, setTxType] = useState<TransactionType>("transfer");
  const [gasPrice, setGasPrice] = useState("20"); // Gwei
  const [ethPrice, setEthPrice] = useState("2500"); // USD
  const [customGasLimit, setCustomGasLimit] = useState("");

  // Every total is derived from the exact fee in wei and only rounded when it is
  // formatted, so the ETH and USD figures always describe the same amount.
  const results = useMemo(() => {
    const gasLimit = parseGasLimit(customGasLimit, GAS_LIMITS[txType]);
    const gasPriceWei = parsePrice(gasPrice, 9);
    const ethPriceUnits = parsePrice(ethPrice, USD_PRICE_DECIMALS);

    const totalWei = gasLimit * gasPriceWei;
    const totalUsd = totalWei * ethPriceUnits;

    // Page-locale grouping for an exact decimal string; Intl formats numeric
    // strings without converting them to a float.
    const decimalFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 18 });

    return {
      gasLimit: gasLimit.toLocaleString(locale),
      gasCostGwei: decimalFormat.format(formatGwei(totalWei) as `${number}`),
      gasCostEth: formatEther(totalWei),
      gasCostUsd: formatUsd(totalUsd, USD_SCALE),
    };
  }, [txType, gasPrice, ethPrice, customGasLimit, locale]);

  const handleReset = () => {
    setTxType("transfer");
    setGasPrice("20");
    setEthPrice("2500");
    setCustomGasLimit("");
  };

  const presets = [
    { label: t("presetLow"), gwei: "10" },
    { label: t("presetMedium"), gwei: "20" },
    { label: t("presetHigh"), gwei: "50" },
    { label: t("presetVeryHigh"), gwei: "100" },
  ];

  return (
    <div className="space-y-6">
      {/* Transaction Type */}
      <div>
        <Label className="mb-2 block text-sm">{t("transactionType")}</Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => setTxType("transfer")}
            variant={txType === "transfer" ? "primary" : "secondary"}
            className="text-sm"
          >
            {t("typeEthTransfer")}
          </Button>
          <Button
            onClick={() => setTxType("erc20")}
            variant={txType === "erc20" ? "primary" : "secondary"}
            className="text-sm"
          >
            {t("typeErc20Transfer")}
          </Button>
          <Button
            onClick={() => setTxType("swap")}
            variant={txType === "swap" ? "primary" : "secondary"}
            className="text-sm"
          >
            {t("typeDexSwap")}
          </Button>
          <Button
            onClick={() => setTxType("nft")}
            variant={txType === "nft" ? "primary" : "secondary"}
            className="text-sm"
          >
            {t("typeNftTransfer")}
          </Button>
          <Button
            onClick={() => setTxType("contract")}
            variant={txType === "contract" ? "primary" : "secondary"}
            className="text-sm col-span-2"
          >
            {t("typeContractInteraction")}
          </Button>
        </div>
      </div>

      {/* Gas Price */}
      <div>
        <Input
          label={t("gasPriceLabel")}
          value={gasPrice}
          onChange={(e) => setGasPrice(e.target.value)}
          placeholder="20"
          className="font-mono text-sm mb-2"
          type="number"
        />
        <div className="grid grid-cols-4 gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.gwei}
              onClick={() => setGasPrice(preset.gwei)}
             
              className="text-xs"
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      {/* ETH Price */}
      <Input
        label={t("ethPriceLabel")}
        value={ethPrice}
        onChange={(e) => setEthPrice(e.target.value)}
        placeholder="2500"
        className="font-mono text-sm"
        type="number"
      />

      {/* Custom Gas Limit */}
      <Input
        label={t("customGasLimitLabel")}
        value={customGasLimit}
        onChange={(e) => setCustomGasLimit(e.target.value)}
        placeholder={t("customGasLimitPlaceholder", { value: GAS_LIMITS[txType].toLocaleString(locale) })}
        className="font-mono text-sm"
        type="number"
      />

      {/* Results */}
      <div className="space-y-4">
        <div className="text-sm font-medium text-blue-400 border-b border-blue-500/30 pb-2">
          {t("gasCostEstimation")}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="text-xs text-muted-foreground mb-1">{t("gasLimit")}</div>
            <div className="text-base font-mono">{results.gasLimit}</div>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="text-xs text-muted-foreground mb-1">{t("totalGwei")}</div>
            <div className="text-base font-mono">{results.gasCostGwei}</div>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="text-xs text-muted-foreground mb-1">{t("totalEth")}</div>
            <div className="text-base font-mono text-blue-400">{results.gasCostEth}</div>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="text-xs text-muted-foreground mb-1">{t("totalUsd")}</div>
            <div className="text-base font-mono text-[var(--color-green-500)]">${results.gasCostUsd}</div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleReset} className="flex-1">
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Formula Explanation */}
      <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
        <div className="text-sm text-blue-400">
          <strong>{t("formula")}</strong>
          <div className="font-mono text-xs mt-2 space-y-1">
            <div>{t("formulaGwei")}</div>
            <div>{t("formulaEth")}</div>
            <div>{t("formulaUsd")}</div>
          </div>
        </div>
      </div>

      {/* Gas Limit Reference */}
      <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
        <div className="text-sm font-medium mb-2">{t("typicalGasLimits")}</div>
        <div className="text-xs space-y-1 font-mono text-muted-foreground">
          <div>{t("typeEthTransfer")}: 21,000 gas</div>
          <div>{t("typeErc20Transfer")}: ~65,000 gas</div>
          <div>{t("typeDexSwap")}: ~150,000 gas</div>
          <div>{t("typeNftTransfer")}: ~100,000 gas</div>
          <div>{t("typeContractInteraction")}: ~200,000+ gas</div>
        </div>
      </div>
    </div>
  );
}

export const gasEstimatorConfig: ToolConfig = {
  id: "gas-estimator",
  name: "Gas Price Estimator",
  description: "Estimate Ethereum transaction costs in ETH and USD",
  category: "web3",
  component: GasEstimatorTool,
  sections: [
    {
      title: "What is Gas?",
      content:
        "Gas is the unit of measurement for the computational work required to execute operations on Ethereum. Gas prices are denominated in Gwei (1 Gwei = 10⁻⁹ ETH). The total transaction cost equals gas used multiplied by gas price.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Gas Limit vs Gas Used</h4>
          <p className="text-sm mb-4">
            Gas limit is the maximum amount of gas you&apos;re willing to spend on a transaction. Gas used is the actual amount consumed. If the limit is too low, the transaction fails. Unused gas is refunded.
          </p>

          <h4 className="text-base font-semibold mb-2">Gas Price Tiers</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Low (10-20 Gwei): Slower confirmation, lower cost</li>
            <li>Medium (20-50 Gwei): Normal confirmation time</li>
            <li>High (50-100 Gwei): Fast confirmation, higher cost</li>
            <li>Very High (100+ Gwei): Priority during network congestion</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple ETH transfer at 20 Gwei",
      content: "21,000 gas × 20 Gwei = 420,000 Gwei = 0.00042 ETH",
      type: "code",
    },
    {
      title: "ERC20 transfer at 50 Gwei (ETH = $2500)",
      content: "65,000 gas × 50 Gwei = 3,250,000 Gwei = 0.00325 ETH = $8.13",
      type: "code",
    },
    {
      title: "DEX swap at 100 Gwei (ETH = $2500)",
      content: "150,000 gas × 100 Gwei = 15,000,000 Gwei = 0.015 ETH = $37.50",
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { parseGwei, parseUnits, formatEther, formatGwei } from 'viem';

interface GasEstimate {
  gasLimit: bigint;
  totalGwei: string;
  totalEth: string;
  totalUsd: string;
}

// Estimate gas cost. Everything stays an exact bigint until it is formatted,
// so the ETH and USD figures describe the same amount.
function estimateGasCost(
  gasLimit: bigint,
  gasPriceGwei: string,
  ethPriceUsd: string
): GasEstimate {
  // Total gas cost in wei
  const totalWei = gasLimit * parseGwei(gasPriceGwei);

  // USD with 2 decimals: wei * (USD per ETH in cents) / 10^18, rounded half up
  const priceCents = parseUnits(ethPriceUsd, 2);
  const totalCents = (totalWei * priceCents + 10n ** 18n / 2n) / 10n ** 18n;

  return {
    gasLimit,
    totalGwei: formatGwei(totalWei),
    totalEth: formatEther(totalWei),
    totalUsd: \`\${totalCents / 100n}.\${(totalCents % 100n).toString().padStart(2, '0')}\`,
  };
}

// Common gas limits
const GAS_LIMITS = {
  ETH_TRANSFER: 21000n,
  ERC20_TRANSFER: 65000n,
  ERC20_APPROVE: 45000n,
  UNISWAP_SWAP: 150000n,
  NFT_MINT: 100000n,
  NFT_TRANSFER: 85000n
};

// Examples
const ethTransfer = estimateGasCost(GAS_LIMITS.ETH_TRANSFER, '20', '2500');
console.log('ETH Transfer:');
console.log('  Gas:', ethTransfer.gasLimit);
console.log('  Total:', ethTransfer.totalGwei, 'Gwei');
console.log('  Cost:', ethTransfer.totalEth, 'ETH');
console.log('  USD:', '$' + ethTransfer.totalUsd);

const erc20Transfer = estimateGasCost(GAS_LIMITS.ERC20_TRANSFER, '50', '2500');
console.log('\\nERC20 Transfer:');
console.log('  Cost:', erc20Transfer.totalEth, 'ETH');
console.log('  USD:', '$' + erc20Transfer.totalUsd);

const uniswapSwap = estimateGasCost(GAS_LIMITS.UNISWAP_SWAP, '100', '2500');
console.log('\\nUniswap Swap:');
console.log('  Cost:', uniswapSwap.totalEth, 'ETH');
console.log('  USD:', '$' + uniswapSwap.totalUsd);

// Get current gas price from network
// import { createPublicClient, http } from 'viem';
// import { mainnet } from 'viem/chains';
//
// const client = createPublicClient({
//   chain: mainnet,
//   transport: http()
// });
//
// const gasPrice = await client.getGasPrice();
// const gasPriceGwei = formatGwei(gasPrice);
// console.log('Current gas price:', gasPriceGwei, 'Gwei');`,
  references: [
    {
      title: "Ethereum Gas Explained",
      url: "https://ethereum.org/en/developers/docs/gas/",
    },
    {
      title: "Gas Price Tracker",
      url: "https://etherscan.io/gastracker",
    },
    {
      title: "viem: Estimating Gas",
      url: "https://viem.sh/docs/actions/public/estimateGas",
    },
  ],
};
