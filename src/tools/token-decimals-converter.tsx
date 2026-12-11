"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { formatUnits } from "viem";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { parseDecimalAmount, parseRawAmount } from "@/lib/web3/unit-amount";
import { ToolConfig } from "@/types/tool";

// uint256 max is about 1.16 x 10^77, so more than 77 decimals cannot hold one whole token.
const MAX_DECIMALS = 77;

function parseDecimals(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const dec = Number(value);
  return dec <= MAX_DECIMALS ? dec : null;
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)] text-sm"
    >
      {message}
    </div>
  );
}

export function TokenDecimalsConverterTool() {
  const t = useTranslations("toolUI.token-decimals-converter");
  const [amount, setAmount] = useState("");
  const [decimals, setDecimals] = useState("18");
  const [rawAmount, setRawAmount] = useState("");
  const [humanAmount, setHumanAmount] = useState("");
  const [toRawError, setToRawError] = useState("");
  const [toHumanError, setToHumanError] = useState("");

  const toRaw = () => {
    setToRawError("");
    if (!amount || !decimals) {
      setRawAmount("");
      return;
    }

    const dec = parseDecimals(decimals);
    if (dec === null) {
      setRawAmount("");
      setToRawError(t("invalidDecimals"));
      return;
    }

    // Exact conversion with viem's parseUnits; input that it would reject or
    // round is reported instead of converted.
    const result = parseDecimalAmount(amount, dec);
    if (!result.ok) {
      setRawAmount("");
      setToRawError(
        result.error === "tooManyDecimals"
          ? t("tooManyDecimals", { decimals: dec })
          : t("invalidAmount")
      );
      return;
    }
    setRawAmount(result.value.toString());
  };

  const toHuman = () => {
    setToHumanError("");
    if (!rawAmount || !decimals) {
      setHumanAmount("");
      return;
    }

    const dec = parseDecimals(decimals);
    if (dec === null) {
      setHumanAmount("");
      setToHumanError(t("invalidDecimals"));
      return;
    }

    const raw = parseRawAmount(rawAmount);
    if (raw === null) {
      setHumanAmount("");
      setToHumanError(t("invalidRawAmount"));
      return;
    }
    setHumanAmount(formatUnits(raw, dec));
  };

  const handleReset = () => {
    setAmount("");
    setDecimals("18");
    setRawAmount("");
    setHumanAmount("");
    setToRawError("");
    setToHumanError("");
  };

  return (
    <div className="space-y-6">
      {/* Decimals */}
      <div>
        <Input
          label={t("decimalsLabel")}
          value={decimals}
          onChange={(e) => setDecimals(e.target.value)}
          placeholder="18"
          type="number"
          className="font-mono text-sm"
        />
        <div className="text-xs text-muted-foreground mt-1">
          {t("decimalsHelp")}
        </div>
      </div>

      {/* Human Readable to Raw */}
      <div className="space-y-3">
        <div className="text-sm font-medium">{t("humanToRaw")}</div>
        <Input
          label={t("amountHumanLabel")}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="1.0"
          className="font-mono text-sm"
        />
        <Button onClick={toRaw} variant="primary" className="w-full">
          {t("convertToRaw")}
        </Button>
        {toRawError && <ErrorMessage message={toRawError} />}
        <Input
          label={t("rawAmountLabel")}
          value={rawAmount}
          onChange={(e) => setRawAmount(e.target.value)}
          placeholder="1000000000000000000"
          showCopy
          className="font-mono text-sm"
        />
      </div>

      {/* Raw to Human Readable */}
      <div className="space-y-3">
        <div className="text-sm font-medium">{t("rawToHuman")}</div>
        <Button onClick={toHuman} variant="primary" className="w-full">
          {t("convertToHuman")}
        </Button>
        {toHumanError && <ErrorMessage message={toHumanError} />}
        <Input
          label={t("humanAmountLabel")}
          value={humanAmount}
          onChange={(e) => setHumanAmount(e.target.value)}
          placeholder="1.0"
          showCopy
          className="font-mono text-sm"
        />
      </div>

      {/* Reset */}
      <Button onClick={handleReset} className="w-full">
        {t("reset")}
      </Button>
    </div>
  );
}

export const tokenDecimalsConverterConfig: ToolConfig = {
  id: "token-decimals-converter",
  name: "Token Decimals Converter",
  description: "Convert between human-readable amounts and raw token amounts",
  category: "web3",
  component: TokenDecimalsConverterTool,
  codeSnippet: `// npm install viem

import { parseUnits, formatUnits } from 'viem';

// Convert human-readable to raw (wei-like units)
const humanAmount = "1.5";
const decimals = 18;

const rawAmount = parseUnits(humanAmount, decimals);
console.log("Raw amount:", rawAmount);
// 1500000000000000000n

// Convert raw to human-readable
const rawValue = 1500000000000000000n;
const formatted = formatUnits(rawValue, decimals);
console.log("Formatted:", formatted);
// "1.5"

// Common token examples
const ethAmount = parseUnits("2.5", 18); // ETH has 18 decimals
const usdcAmount = parseUnits("100", 6);  // USDC has 6 decimals
const wbtcAmount = parseUnits("0.1", 8);  // WBTC has 8 decimals

console.log("2.5 ETH in wei:", ethAmount);
console.log("100 USDC in raw:", usdcAmount);
console.log("0.1 WBTC in satoshis:", wbtcAmount);

// Convert back
console.log("ETH:", formatUnits(ethAmount, 18));
console.log("USDC:", formatUnits(usdcAmount, 6));
console.log("WBTC:", formatUnits(wbtcAmount, 8));
`,
  sections: [
    {
      title: "What are Token Decimals?",
      content:
        "Most tokens store amounts as integers without decimal points. The 'decimals' value determines how many digits represent the fractional part. For example, with 18 decimals, 1.5 tokens = 1500000000000000000 raw units. The converter accepts non-negative plain decimal numbers only and shows an error instead of rounding when an amount has more decimal places than the token.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Common Decimal Values</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>18 decimals: ETH, DAI, WETH, most ERC-20 tokens</li>
            <li>6 decimals: USDC, USDT</li>
            <li>8 decimals: WBTC (like Bitcoin)</li>
            <li>0 decimals: NFTs, whole number tokens</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "1 ETH (18 decimals)",
      content: "1.0 → 1000000000000000000",
      type: "code",
    },
    {
      title: "1 USDC (6 decimals)",
      content: "1.0 → 1000000",
      type: "code",
    },
    {
      title: "0.5 tokens (18 decimals)",
      content: "0.5 → 500000000000000000",
      type: "code",
    },
  ],
  references: [
    {
      title: "ERC-20 Token Standard",
      url: "https://eips.ethereum.org/EIPS/eip-20",
    },
    {
      title: "Token Decimals Explained",
      url: "https://docs.openzeppelin.com/contracts/4.x/erc20#a-note-on-decimals",
    },
  ],
};
