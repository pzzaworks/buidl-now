"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatEther, formatGwei } from "viem";
import { parseDecimalAmount, parseRawAmount } from "@/lib/web3/unit-amount";
import { ToolConfig } from "@/types/tool";

type Unit = "wei" | "gwei" | "eth";

// Decimal places of each unit relative to wei, as in viem's parseGwei and parseEther.
const unitDecimals = { gwei: 9, eth: 18 } as const;
const unitNames = { gwei: "Gwei", eth: "ETH" } as const;

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <div id={id} role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
      {message}
    </div>
  );
}

export function EthUnitConverterTool() {
  const t = useTranslations("toolUI.eth-unit-converter");
  const [wei, setWei] = useState("");
  const [gwei, setGwei] = useState("");
  const [eth, setEth] = useState("");
  const [error, setError] = useState<{ unit: Unit; message: string } | null>(null);
  const idPrefix = useId();

  const setAll = (weiValue: bigint) => {
    setWei(weiValue.toString());
    setGwei(formatGwei(weiValue));
    setEth(formatEther(weiValue));
  };

  // The field being typed in keeps the text as entered; the other two are
  // derived from its exact wei value, or cleared when the text is invalid.
  const update = (unit: Unit, value: string) => {
    if (!value) {
      setError(null);
      setAll(0n);
      return;
    }

    let weiValue: bigint | null = null;
    let message = "";
    if (unit === "wei") {
      weiValue = parseRawAmount(value);
      if (weiValue === null) message = t("invalidWei");
    } else {
      const result = parseDecimalAmount(value, unitDecimals[unit]);
      if (result.ok) weiValue = result.value;
      else if (result.error === "tooManyDecimals")
        message = t("tooManyDecimals", { unit: unitNames[unit], max: unitDecimals[unit] });
      else message = t("invalidNumber");
    }

    if (weiValue === null) {
      setWei(unit === "wei" ? value : "");
      setGwei(unit === "gwei" ? value : "");
      setEth(unit === "eth" ? value : "");
      setError({ unit, message });
      return;
    }

    setError(null);
    setAll(weiValue);
    if (unit === "gwei") setGwei(value);
    if (unit === "eth") setEth(value);
    if (unit === "wei") setWei(value);
  };

  const handleReset = () => {
    setError(null);
    setAll(0n);
  };

  const errorFor = (unit: Unit) =>
    error?.unit === unit ? <FieldError id={`${idPrefix}-${unit}-error`} message={error.message} /> : null;

  return (
    <div className="space-y-6">
      {/* Wei */}
      <div>
        <Input
          label="Wei"
          value={wei}
          onChange={(e) => update("wei", e.target.value)}
          placeholder="1000000000000000000"
          inputMode="numeric"
          aria-invalid={error?.unit === "wei"}
          aria-describedby={error?.unit === "wei" ? `${idPrefix}-wei-error` : undefined}
          showCopy
          className="font-mono text-sm"
        />
        {errorFor("wei")}
        <div className="text-xs text-muted-foreground mt-1">
          1 Wei = 10⁻¹⁸ ETH
        </div>
      </div>

      {/* Gwei */}
      <div>
        <Input
          label="Gwei (Shannon)"
          value={gwei}
          onChange={(e) => update("gwei", e.target.value)}
          placeholder="1"
          inputMode="decimal"
          aria-invalid={error?.unit === "gwei"}
          aria-describedby={error?.unit === "gwei" ? `${idPrefix}-gwei-error` : undefined}
          showCopy
          className="font-mono text-sm"
        />
        {errorFor("gwei")}
        <div className="text-xs text-muted-foreground mt-1">
          1 Gwei = 10⁻⁹ ETH = 10⁹ Wei
        </div>
      </div>

      {/* ETH */}
      <div>
        <Input
          label="ETH (Ether)"
          value={eth}
          onChange={(e) => update("eth", e.target.value)}
          placeholder="1.0"
          inputMode="decimal"
          aria-invalid={error?.unit === "eth"}
          aria-describedby={error?.unit === "eth" ? `${idPrefix}-eth-error` : undefined}
          showCopy
          className="font-mono text-sm mb-2"
        />
        {errorFor("eth")}
        <div className="text-xs text-muted-foreground mb-2">
          1 ETH = 10⁹ Gwei = 10¹⁸ Wei
        </div>
        <Button onClick={handleReset} className="w-full">
          {t("reset")}
        </Button>
      </div>
    </div>
  );
}

export const ethUnitConverterConfig: ToolConfig = {
  id: "eth-unit-converter",
  name: "ETH Unit Converter",
  description: "Convert between Wei, Gwei, and ETH",
  category: "web3",
  component: EthUnitConverterTool,
  sections: [
    {
      title: "What are Ethereum Units?",
      content:
        "Ethereum uses different units to express amounts of Ether. The base unit is Wei, and 1 ETH equals 10¹⁸ Wei. Gwei (gigawei) is commonly used for gas prices, representing 10⁹ Wei or 10⁻⁹ ETH.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Unit conversion in Ethereum is based on powers of 10. To convert from a smaller unit to a larger one, you divide; to convert from larger to smaller, you multiply. For example, to convert Wei to ETH, divide by 10¹⁸. To convert ETH to Gwei, multiply by 10⁹. These conversions are essential for understanding transaction costs and token amounts.
          </p>

          <h4 className="text-base font-semibold mb-2">Common Units</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Wei: Smallest unit (10⁻¹⁸ ETH)</li>
            <li>Gwei (Shannon): 10⁹ Wei (10⁻⁹ ETH) - used for gas prices</li>
            <li>ETH (Ether): 10¹⁸ Wei - standard unit</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "1 ETH in Wei",
      content: "1 ETH = 1,000,000,000,000,000,000 Wei",
      type: "code",
    },
    {
      title: "Gas price example",
      content: "20 Gwei = 20,000,000,000 Wei = 0.00000002 ETH",
      type: "code",
    },
    {
      title: "Small transaction",
      content: "0.01 ETH = 10,000,000 Gwei = 10,000,000,000,000,000 Wei",
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { parseEther, parseGwei, formatEther, formatGwei } from 'viem';

// Convert ETH to Wei
function ethToWei(eth: string): bigint {
  return parseEther(eth);
}

// Convert Wei to ETH
function weiToEth(wei: bigint): string {
  return formatEther(wei);
}

// Convert Gwei to Wei
function gweiToWei(gwei: string): bigint {
  return parseGwei(gwei);
}

// Convert Wei to Gwei
function weiToGwei(wei: bigint): string {
  return formatGwei(wei);
}

// Convert ETH to Gwei
function ethToGwei(eth: string): string {
  const wei = parseEther(eth);
  return formatGwei(wei);
}

// Convert Gwei to ETH
function gweiToEth(gwei: string): string {
  const wei = parseGwei(gwei);
  return formatEther(wei);
}

// Examples
console.log('1 ETH to Wei:', ethToWei('1'));
// 1000000000000000000n

console.log('1 ETH to Gwei:', ethToGwei('1'));
// 1000000000

console.log('20 Gwei to Wei:', gweiToWei('20'));
// 20000000000n

console.log('20 Gwei to ETH:', gweiToEth('20'));
// 0.00000002

console.log('1000000000000000000 Wei to ETH:', weiToEth(1000000000000000000n));
// 1

console.log('20000000000 Wei to Gwei:', weiToGwei(20000000000n));
// 20

// Calculate gas cost
const gasLimit = 21000n;
const gasPrice = parseGwei('50'); // 50 Gwei
const gasCost = gasLimit * gasPrice;
console.log('Gas cost in ETH:', formatEther(gasCost));
// 0.00105`,
  references: [
    {
      title: "viem: parseEther & formatEther",
      url: "https://viem.sh/docs/utilities/formatEther",
    },
    {
      title: "Ethereum Units",
      url: "https://ethereum.org/en/developers/docs/intro-to-ether/#denominations",
    },
  ],
};
