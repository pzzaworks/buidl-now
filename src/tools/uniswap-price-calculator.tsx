"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolConfig } from "@/types/tool";

// Fee tiers in percent. Uniswap V2 always charges 0.3%; 0.01%, 0.05% and 1% are
// V3 tiers. Every tier is applied to the same V2 constant-product formula.
const FEE_TIERS = ["0.01", "0.05", "0.3", "1.0"] as const;

export function UniswapPriceCalculatorTool() {
  const t = useTranslations("toolUI.uniswap-price-calculator");
  const [reserve0, setReserve0] = useState("");
  const [reserve1, setReserve1] = useState("");
  const [amountIn, setAmountIn] = useState("");
  const [poolFee, setPoolFee] = useState("0.3");

  // Calculated outputs
  const [price, setPrice] = useState("");
  const [amountOut, setAmountOut] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [priceImpact, setPriceImpact] = useState("");
  const [impermanentLoss, setImpermanentLoss] = useState("");

  const calculateUniswapV2 = () => {
    try {
      const r0 = parseFloat(reserve0);
      const r1 = parseFloat(reserve1);
      const aIn = parseFloat(amountIn);
      const fee = parseFloat(poolFee);

      if (isNaN(r0) || isNaN(r1) || isNaN(aIn) || isNaN(fee) || r0 <= 0 || r1 <= 0 || aIn <= 0) {
        throw new Error("Invalid input");
      }

      // Mid (spot) price before the trade, token1 per token0
      const midPrice = r1 / r0;
      setPrice(midPrice.toFixed(6));

      // The fee is taken from the input before it reaches the curve.
      const feeTaken = aIn * (fee / 100);
      const amountInAfterFee = aIn - feeTaken;
      setFeeAmount(feeTaken.toFixed(6));

      // Constant product (x * y = k) on the input after the fee:
      // amountOut = amountInAfterFee * reserve1 / (reserve0 + amountInAfterFee)
      const aOut = (amountInAfterFee * r1) / (r0 + amountInAfterFee);
      setAmountOut(aOut.toFixed(6));

      // Price impact excludes the fee: it compares the execution price of the
      // input that reached the pool, amountOut / amountInAfterFee, with the mid
      // price. For x * y = k that is 1 - reserve0 / (reserve0 + amountInAfterFee),
      // computed in the simplified form so it never goes negative from rounding.
      const impact = (amountInAfterFee / (r0 + amountInAfterFee)) * 100;
      setPriceImpact(impact.toFixed(4));

      // Impermanent Loss calculation
      // IL = 2 * sqrt(price_ratio) / (1 + price_ratio) - 1
      const newPrice = (r1 - aOut) / (r0 + aIn);
      const priceRatio = newPrice / midPrice;
      const il = (2 * Math.sqrt(priceRatio) / (1 + priceRatio) - 1) * 100;
      setImpermanentLoss(Math.abs(il).toFixed(4));

    } catch {
      setPrice("");
      setAmountOut("");
      setFeeAmount("");
      setPriceImpact("");
      setImpermanentLoss("");
    }
  };

  const handleReset = () => {
    setReserve0("");
    setReserve1("");
    setAmountIn("");
    setPoolFee("0.3");
    setPrice("");
    setAmountOut("");
    setFeeAmount("");
    setPriceImpact("");
    setImpermanentLoss("");
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Input
            label={t("reserve0Label")}
            value={reserve0}
            onChange={(e) => setReserve0(e.target.value)}
            placeholder="10000"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("reserve0Help")}
          </div>
        </div>

        <div>
          <Input
            label={t("reserve1Label")}
            value={reserve1}
            onChange={(e) => setReserve1(e.target.value)}
            placeholder="20000"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("reserve1Help")}
          </div>
        </div>

        <div>
          <Input
            label={t("amountInLabel")}
            value={amountIn}
            onChange={(e) => setAmountIn(e.target.value)}
            placeholder="100"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("amountInHelp")}
          </div>
        </div>

        <div>
          <label className="text-sm mb-2 block">{t("poolFeeLabel")}</label>
          <div className="flex gap-2">
            {FEE_TIERS.map((fee) => (
              <Button
                key={fee}
                onClick={() => setPoolFee(fee)}
                variant={poolFee === fee ? "primary" : "secondary"}
                size="sm"
                className="flex-1"
              >
                {fee}%
              </Button>
            ))}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {t("poolFeeHelp")}
          </div>
        </div>

        <div className="text-xs text-muted-foreground p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
          {t("modelNote")}
        </div>
      </div>

      {/* Calculate Button */}
      <Button onClick={calculateUniswapV2} variant="primary" className="w-full">
        {t("calculateButton")}
      </Button>

      {/* Results Section */}
      {price && (
        <div className="space-y-4 pt-4 border-t border-border">
          <div>
            <Input
              label={t("priceLabel")}
              value={price}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("priceHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("amountOutLabel")}
              value={amountOut}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("amountOutHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("feeAmountLabel")}
              value={feeAmount}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("feeAmountHelp", { fee: poolFee })}
            </div>
          </div>

          <div>
            <Input
              label={t("priceImpactLabel")}
              value={priceImpact}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("priceImpactHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("impermanentLossLabel")}
              value={impermanentLoss}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("impermanentLossHelp")}
            </div>
          </div>

          {/* Formula Display */}
          <div className="bg-[var(--color-gray-0)] rounded-[12px] border border-border p-4 space-y-3">
            <div>
              <div className="text-xs font-semibold text-blue-400 mb-1">{t("v2FormulaTitle")}</div>
              <div className="text-xs font-mono text-muted-foreground">
                amountOut = (amountIn × (1 - fee) × reserve1) / (reserve0 + amountIn × (1 - fee))
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-blue-400 mb-1">{t("feeFormulaTitle")}</div>
              <div className="text-xs font-mono text-muted-foreground">
                fee = amountIn × fee%, amountInAfterFee = amountIn - fee
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-blue-400 mb-1">{t("priceImpactFormulaTitle")}</div>
              <div className="text-xs font-mono text-muted-foreground space-y-1">
                <div>priceImpact = (midPrice - amountOut / amountInAfterFee) / midPrice × 100</div>
                <div>= amountInAfterFee / (reserve0 + amountInAfterFee) × 100</div>
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-blue-400 mb-1">{t("impermanentLossFormulaTitle")}</div>
              <div className="text-xs font-mono text-muted-foreground">
                IL = 2 × √(priceRatio) / (1 + priceRatio) - 1
              </div>
            </div>
          </div>

          <Button onClick={handleReset} className="w-full">
            {t("resetButton")}
          </Button>
        </div>
      )}
    </div>
  );
}

export const uniswapPriceCalculatorConfig: ToolConfig = {
  id: "uniswap-price-calculator",
  name: "Uniswap AMM Calculator",
  description: "Calculate swap output, fee, price impact and impermanent loss for a constant product (Uniswap V2 style) pool",
  category: "web3",
  component: UniswapPriceCalculatorTool,
  codeSnippet: `// Calculate a Uniswap V2 swap with the constant product formula (x * y = k)

function calculateUniswapV2Swap(
  reserve0: number,
  reserve1: number,
  amountIn: number,
  feePercent: number = 0.3
) {
  // Mid (spot) price before the trade, token1 per token0
  const midPrice = reserve1 / reserve0;

  // The fee is taken from the input before it reaches the curve
  const fee = amountIn * (feePercent / 100);
  const amountInAfterFee = amountIn - fee;

  // amountOut = amountInAfterFee * reserve1 / (reserve0 + amountInAfterFee)
  const amountOut = (amountInAfterFee * reserve1) / (reserve0 + amountInAfterFee);

  // Price impact without the fee: execution price of the input that reached
  // the pool against the mid price
  const executionPrice = amountOut / amountInAfterFee;
  const priceImpact = ((midPrice - executionPrice) / midPrice) * 100;

  // New reserves after the swap; the fee stays in the pool
  const newPrice = (reserve1 - amountOut) / (reserve0 + amountIn);

  return { amountOut, fee, priceImpact, midPrice, executionPrice, newPrice };
}

// Example: 100 token0 into a pool of 10,000 token0 and 20,000 token1 at 0.3%
const result = calculateUniswapV2Swap(10000, 20000, 100);

console.log("Amount out:", result.amountOut.toFixed(6));     // 197.431607
console.log("Fee:", result.fee.toFixed(6), "token0");       // 0.300000
console.log("Price impact:", result.priceImpact.toFixed(4), "%"); // 0.9872
`,
  sections: [
    {
      title: "What is Uniswap AMM?",
      content:
        "Uniswap is an Automated Market Maker (AMM) that enables decentralized token swaps using liquidity pools instead of order books. Users trade against pools of tokens, and prices are determined algorithmically based on the ratio of tokens in the pool.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="mb-4">
            This calculator uses the Uniswap V2 constant product formula (x * y = k), where x and y are the reserve amounts of two tokens. When you swap, the product stays constant after the fee is taken from the input, which moves the price along the curve. It does not model Uniswap V3 or V4 concentrated liquidity, ticks or hooks: the 0.01%, 0.05% and 1% buttons are V3 fee tiers applied to the same V2 formula, so results for V3 and V4 pools are rough estimates only.
          </p>
          <div className="mb-4">
            <h4 className="text-base font-semibold mb-2">Fee and Price Impact</h4>
            <p className="text-sm">
              The fee is the part of the input the pool keeps for liquidity providers. Price impact is shown separately and excludes the fee: it compares the execution price of the input that reached the pool with the mid price before the trade. Larger trades relative to pool size result in higher price impact.
            </p>
          </div>
          <div>
            <h4 className="text-base font-semibold mb-2">Impermanent Loss</h4>
            <p className="text-sm">
              Impermanent Loss occurs when the price ratio of tokens in a liquidity pool changes. The loss is &apos;impermanent&apos; because it only becomes permanent when you withdraw liquidity.
            </p>
          </div>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Standard pool at 0.3%",
      content: `Reserve0: 10000, Reserve1: 20000, Amount In: 100, fee 0.3%
→ Amount Out: 197.431607
→ Fee: 0.300000 token0, Price Impact: 0.9872%`,
      type: "code",
    },
    {
      title: "Deep stable pair at the 0.01% tier",
      content: `Reserve0: 1000000, Reserve1: 1000000, Amount In: 1000, fee 0.01%
→ Amount Out: 998.901199
→ Fee: 0.100000 token0, Price Impact: 0.0999%`,
      type: "code",
    },
    {
      title: "Trade as large as the pool",
      content: `Reserve0: 1000, Reserve1: 1000, Amount In: 1000, fee 0.3%
→ Amount Out: 499.248873
→ Fee: 3.000000 token0, Price Impact: 49.9249%`,
      type: "code",
    },
  ],
  references: [
    {
      title: "Uniswap V2 Whitepaper",
      url: "https://uniswap.org/whitepaper.pdf",
    },
    {
      title: "Uniswap V3 Documentation",
      url: "https://docs.uniswap.org/contracts/v3/overview",
    },
    {
      title: "Uniswap V4 Whitepaper",
      url: "https://uniswap.org/whitepaper-v4.pdf",
    },
    {
      title: "Understanding AMMs",
      url: "https://ethereum.org/en/developers/docs/dapps/#automated-market-makers",
    },
  ],
};
