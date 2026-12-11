"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolConfig } from "@/types/tool";

// The pool allocation is a share of the supply, so only values in (0, 100] are valid.
function isValidAllocation(percent: number): boolean {
  return percent > 0 && percent <= 100;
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

export function TokenLaunchCalculatorTool() {
  const t = useTranslations("toolUI.token-launch-calculator");
  const locale = useLocale();
  const [totalSupply, setTotalSupply] = useState("");
  const [liquidityPercent, setLiquidityPercent] = useState("");
  const [ethAmount, setEthAmount] = useState("");
  const [desiredPrice, setDesiredPrice] = useState("");

  // Calculated outputs. The pool token count stays a raw number and is only
  // grouped in the page locale when rendered, so a locale's separators never
  // end up in a value that could be parsed again.
  const [tokenForPool, setTokenForPool] = useState<number | null>(null);
  const [initialMarketCap, setInitialMarketCap] = useState("");
  const [pricePerToken, setPricePerToken] = useState("");
  const [lpTokenValue, setLpTokenValue] = useState("");
  const [fullyDilutedValue, setFullyDilutedValue] = useState("");
  const [ethForDesiredPrice, setEthForDesiredPrice] = useState("");
  const [desiredPriceError, setDesiredPriceError] = useState(false);

  const clearResults = () => {
    setTokenForPool(null);
    setInitialMarketCap("");
    setPricePerToken("");
    setLpTokenValue("");
    setFullyDilutedValue("");
    setEthForDesiredPrice("");
    setDesiredPriceError(false);
  };

  const calculateLaunch = () => {
    const supply = parseFloat(totalSupply);
    const liqPercent = parseFloat(liquidityPercent);
    const eth = parseFloat(ethAmount);

    // The desired price is optional and never blocks the results.
    if (isNaN(supply) || isNaN(liqPercent) || isNaN(eth) ||
        supply <= 0 || !isValidAllocation(liqPercent) || eth <= 0) {
      clearResults();
      return;
    }

    // Calculate tokens for liquidity pool
    const tokensForPool = (supply * liqPercent) / 100;
    setTokenForPool(tokensForPool);

    // Calculate price per token based on ETH and tokens in pool
    const actualPrice = eth / tokensForPool;
    setPricePerToken(actualPrice.toFixed(10));

    // Calculate initial market cap (circulating supply * price)
    const circulatingSupply = tokensForPool; // Initially only pool tokens are circulating
    const marketCap = circulatingSupply * actualPrice;
    setInitialMarketCap(marketCap.toFixed(2));

    // Calculate fully diluted valuation (total supply * price)
    const fdv = supply * actualPrice;
    setFullyDilutedValue(fdv.toFixed(2));

    // Calculate LP token value (both ETH and Token value)
    const lpValue = eth * 2; // LP tokens represent both sides of the pool
    setLpTokenValue(lpValue.toFixed(4));

    // With a target price, the ETH to pair with the pool tokens to start there.
    const price = parseFloat(desiredPrice);
    const hasDesiredPrice = desiredPrice.trim() !== "";
    const desiredPriceValid = hasDesiredPrice && !isNaN(price) && price > 0;
    setDesiredPriceError(hasDesiredPrice && !desiredPriceValid);
    setEthForDesiredPrice(desiredPriceValid ? (price * tokensForPool).toFixed(4) : "");
  };

  const handleReset = () => {
    setTotalSupply("");
    setLiquidityPercent("");
    setEthAmount("");
    setDesiredPrice("");
    clearResults();
  };

  const calculateLiquidityVisuals = () => {
    if (!liquidityPercent || isNaN(parseFloat(liquidityPercent))) return null;

    // The bar can only show 0-100%; anything outside is clamped and flagged.
    const entered = parseFloat(liquidityPercent);
    const liqPercent = Math.min(100, Math.max(0, entered));
    const remaining = 100 - liqPercent;

    return (
      <div className="bg-[var(--color-gray-0)] rounded-[12px] border border-border p-4 space-y-3">
        <div className="text-xs font-semibold text-blue-400 mb-2">{t("tokenDistributionTitle")}</div>
        <div className="flex h-8 rounded-[12px] overflow-hidden">
          <div
            className="bg-blue-500 flex items-center justify-center text-xs font-semibold"
            style={{ width: `${liqPercent}%` }}
          >
            {liqPercent >= 10 && `${liqPercent}%`}
          </div>
          <div
            className="bg-[var(--color-gray-0)] flex items-center justify-center text-xs font-semibold"
            style={{ width: `${remaining}%` }}
          >
            {remaining >= 10 && `${remaining.toFixed(1)}%`}
          </div>
        </div>
        <div className="flex justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-[12px]"></div>
            <span className="text-muted-foreground">{t("liquidityPoolLegend", { percent: liqPercent })}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[var(--color-gray-0)] border border-border rounded-[12px]"></div>
            <span className="text-muted-foreground">{t("remainingLegend", { percent: remaining.toFixed(1) })}</span>
          </div>
        </div>
        {!isValidAllocation(entered) && <ErrorMessage message={t("allocationOutOfRange")} />}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Input
            label={t("totalSupplyLabel")}
            value={totalSupply}
            onChange={(e) => setTotalSupply(e.target.value)}
            placeholder="1000000000"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("totalSupplyHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("liquidityAllocationLabel")}
            value={liquidityPercent}
            onChange={(e) => setLiquidityPercent(e.target.value)}
            placeholder="30"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("liquidityAllocationHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("ethAmountLabel")}
            value={ethAmount}
            onChange={(e) => setEthAmount(e.target.value)}
            placeholder="10"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("ethAmountHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("desiredPriceLabel")}
            value={desiredPrice}
            onChange={(e) => setDesiredPrice(e.target.value)}
            placeholder="0.00001"
            type="number"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("desiredPriceHelp")}
          </div>
        </div>
      </div>

      {/* Liquidity Distribution Visualization */}
      {liquidityPercent && calculateLiquidityVisuals()}

      {/* Calculate Button */}
      <Button onClick={calculateLaunch} variant="primary" className="w-full">
        {t("calculateButton")}
      </Button>

      {/* Results Section */}
      {tokenForPool !== null && (
        <div className="space-y-4 pt-4 border-t border-border">
          <div>
            <Input
              label={t("tokensForPoolLabel")}
              value={tokenForPool.toLocaleString(locale)}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("tokensForPoolHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("pricePerTokenLabel")}
              value={pricePerToken}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("pricePerTokenHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("marketCapLabel")}
              value={initialMarketCap}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("marketCapHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("fdvLabel")}
              value={fullyDilutedValue}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("fdvHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("lpValueLabel")}
              value={lpTokenValue}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("lpValueHelp")}
            </div>
          </div>

          {ethForDesiredPrice && (
            <div>
              <Input
                label={t("ethForDesiredPriceLabel")}
                value={ethForDesiredPrice}
                readOnly
                showCopy
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {t("ethForDesiredPriceHelp")}
              </div>
            </div>
          )}
          {desiredPriceError && <ErrorMessage message={t("desiredPriceInvalid")} />}

          {/* Formula Display */}
          <div className="bg-[var(--color-gray-0)] rounded-[12px] border border-border p-4 space-y-3">
            <div>
              <div className="text-xs font-semibold text-blue-400 mb-1">{t("calculationsTitle")}</div>
              <div className="text-xs font-mono text-muted-foreground space-y-1">
                <div>tokensForPool = totalSupply × (liquidityPercent / 100)</div>
                <div>pricePerToken = ethAmount / tokensForPool</div>
                <div>marketCap = circulatingSupply × pricePerToken</div>
                <div>FDV = totalSupply × pricePerToken</div>
                <div>lpTokenValue = ethAmount × 2</div>
                {ethForDesiredPrice && <div>ethForDesiredPrice = desiredPrice × tokensForPool</div>}
              </div>
            </div>
          </div>

          {/* Launch Checklist */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-[12px] p-4">
            <div className="text-xs font-semibold text-blue-400 mb-2">{t("checklistTitle")}</div>
            <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
              <li>{t("checklistAudit")}</li>
              <li>{t("checklistGas")}</li>
              <li>{t("checklistLock")}</li>
              <li>{t("checklistMarketing")}</li>
              <li>{t("checklistDoubleCheck")}</li>
            </ul>
          </div>

          <Button onClick={handleReset} className="w-full">
            {t("resetButton")}
          </Button>
        </div>
      )}
    </div>
  );
}

export const tokenLaunchCalculatorConfig: ToolConfig = {
  id: "token-launch-calculator",
  name: "Token Launch Calculator",
  description: "Calculate token economics, liquidity pool allocation, and market cap for token launches",
  category: "web3",
  component: TokenLaunchCalculatorTool,
  codeSnippet: `// Calculate token launch economics

function calculateTokenLaunch(
  totalSupply: number,
  liquidityPercent: number,
  ethAmount: number
) {
  // Calculate tokens for liquidity pool
  const tokensForPool = (totalSupply * liquidityPercent) / 100;

  // Calculate initial price (ETH per token)
  const pricePerToken = ethAmount / tokensForPool;

  // Calculate market cap (circulating supply * price)
  const marketCap = tokensForPool * pricePerToken;

  // Calculate fully diluted value (total supply * price)
  const fdv = totalSupply * pricePerToken;

  // LP token value (both sides of pool)
  const lpTokenValue = ethAmount * 2;

  return {
    tokensForPool,
    pricePerToken,
    marketCap,
    fdv,
    lpTokenValue
  };
}

// Example: Launch with 1B supply, 30% liquidity, 10 ETH
const launch = calculateTokenLaunch(
  1_000_000_000, // 1B total supply
  30,            // 30% for liquidity
  10             // 10 ETH paired
);

console.log("Tokens for pool:", launch.tokensForPool.toLocaleString());
console.log("Price per token:", launch.pricePerToken.toFixed(10), "ETH");
console.log("Market cap:", launch.marketCap.toFixed(2), "ETH");
console.log("FDV:", launch.fdv.toFixed(2), "ETH");
console.log("LP value:", launch.lpTokenValue, "ETH");
`,
  sections: [
    {
      title: "What is token launch calculation?",
      content:
        "Token launch calculation is the process of determining the tokenomics parameters for a new cryptocurrency or token, including liquidity pool allocation, initial price, market capitalization, and fully diluted valuation. These calculations are critical for planning a successful token launch.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">The calculator uses the Automated Market Maker (AMM) formula to determine token price based on the ratio of ETH to tokens in the liquidity pool. It calculates: tokens for pool = total supply × liquidity %, price = ETH amount / tokens in pool, market cap = circulating supply × price, and FDV = total supply × price. The desired initial price is optional: when you enter one, the calculator also shows the ETH needed to start the pool at that price. The allocation must be above 0% and at most 100%.</p>

          <h4 className="text-base font-semibold mb-2">Token Launch Planning</h4>
          <p className="text-sm mb-4">Launching a token requires careful planning of tokenomics. This calculator helps determine how many tokens to allocate to liquidity pools, what the initial price will be, and key metrics like market cap and FDV.</p>

          <h4 className="text-base font-semibold mb-2">Liquidity Allocation</h4>
          <p className="text-sm mb-4">Typical projects allocate 20-50% of total supply to initial liquidity. Higher allocation provides better price stability and lower slippage, but means less tokens for team, community, and development.</p>

          <h4 className="text-base font-semibold mb-2">Market Cap vs FDV</h4>
          <p className="text-sm">Market Cap is the value of circulating tokens, while Fully Diluted Value (FDV) is the value if all tokens were in circulation. Large differences indicate potential future dilution.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Community Token Launch",
      content: `1,000,000 supply, 35% liquidity (350,000 tokens), 10 ETH
→ Price: 0.0000285714 ETH/token
→ FDV: 28.57 ETH`,
      type: "code",
    },
    {
      title: "Protocol Governance Token",
      content: `500,000,000 supply, 15% liquidity (75,000,000 tokens), 200 ETH
→ Price: 0.0000026667 ETH/token
→ FDV: 1333.33 ETH`,
      type: "code",
    },
    {
      title: "Launch at a target price",
      content: `100,000,000 supply, 40% liquidity (40,000,000 tokens), 75 ETH
→ Price: 0.0000018750 ETH/token
→ FDV: 187.50 ETH
→ Desired price 0.000002 ETH needs 80.0000 ETH`,
      type: "code",
    },
  ],
  references: [
    {
      title: "Uniswap Liquidity Provision",
      url: "https://docs.uniswap.org/contracts/v2/guides/smart-contract-integration/providing-liquidity",
    },
    {
      title: "Understanding Tokenomics",
      url: "https://ethereum.org/en/developers/docs/standards/tokens/",
    },
    {
      title: "LP Token Mechanics",
      url: "https://docs.uniswap.org/concepts/protocol/pools",
    },
  ],
};
