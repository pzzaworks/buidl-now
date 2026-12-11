import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Uniswap V2 Swap Price and Price Impact Calculator",
  features: [
    "Swap output from pool reserves with the Uniswap V2 constant product formula (x * y = k)",
    "Spot (mid) price of token1 in token0",
    "Fee and price impact shown as separate values",
    "Impermanent loss for the price move the trade causes",
    "Fee tiers of 0.01%, 0.05%, 0.3% and 1%, all applied to the V2 formula",
  ],
  body: (
    <>
      <Section title="Calculate a swap from pool reserves">
        <P>
          Enter the pool&apos;s <strong>Reserve Token0</strong> and <strong>Reserve Token1</strong>,
          the <strong>Amount In (Token0)</strong> you want to sell, pick a <strong>Pool Fee</strong>{" "}
          (0.01%, 0.05%, 0.3% or 1.0%, with 0.3% selected at the start) and press{" "}
          <strong>Calculate Price &amp; Output</strong>. The tool shows:
        </P>
        <List>
          <Item>
            <strong>Price (Token1 per Token0)</strong>: the mid (spot) price before the trade,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Amount Out (Token1)</strong>: what the swap returns after the fee.
          </Item>
          <Item>
            <strong>Fee (Token0)</strong>: the part of the input the pool keeps for liquidity
            providers, amountIn × fee.
          </Item>
          <Item>
            <strong>Price Impact (%)</strong>: how far the execution price is below the mid price,
            excluding the fee.
          </Item>
          <Item>
            <strong>Impermanent Loss (%)</strong>: the loss a liquidity provider would see if the
            price stayed where this trade leaves it.
          </Item>
        </List>
        <P>
          The swap always goes from token0 to token1; to model the other direction, swap the two
          reserves. Reserves and amounts are plain numbers in the units you choose, usually whole
          tokens, and nothing is read from a chain. Results do not update when you edit the inputs,
          so press the button again. If a reserve or the amount is empty, zero or negative, the
          results disappear without a message. <strong>Reset Calculator</strong> clears everything.
          The math runs in your browser with no network request.
        </P>
      </Section>

      <Section title="The constant product formula">
        <P>
          A <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> pool keeps the product
          of its two reserves, <C>x * y = k</C>, constant across a swap, after taking the fee from
          the input. The tool applies the same rule, and only this rule:
        </P>
        <Pre label="Formulas">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          The V2 contracts compute the output in integers, with the 0.3% fee written as 997/1000:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. For the pool
          below, both give 197.4316 tokens out.
        </P>
        <SubSection title="Worked example">
          <P>
            With reserves of 10,000 token0 and 20,000 token1, a swap of 100 token0 at 0.3% gives a
            price of <C>2.000000</C>, an output of <C>197.431607</C> token1, a fee of{" "}
            <C>0.300000</C> token0, a price impact of <C>0.9872</C>% and an impermanent loss of{" "}
            <C>0.0049</C>%. Without fee or slippage, 100 token0 would buy 200 token1. Of the 2.57
            missing, 0.60 is the fee (0.3 token0 at the mid price of 2) and 1.97 is the move along
            the curve, which is what the price impact measures: the 99.7 token0 that reach the pool
            buy at 1.980257 instead of 2.
          </P>
          <P>
            The fee tier matters most on deep pools, where the price impact is tiny. Swapping 1,000
            into a pool of 1,000,000 and 1,000,000:
          </P>
          <Table head={["Pool Fee", "Amount Out", "Fee (Token0)", "Price Impact (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="How to read the results">
        <SubSection title="Fee and price impact are separate">
          <P>
            The fee is charged on the input and shown in <strong>Fee (Token0)</strong>. The price
            impact leaves it out: it compares the execution price of the input that reached the
            pool, amountOut ÷ amountInAfterFee, with the mid price. In the deep pool above, the
            price impact stays near 0.1% for every tier while the fee grows from 0.1 to 10 token0,
            so the lower output at higher tiers comes from the fee, not from a larger move in price.
            To see the total cost against the mid price, add the fee percentage to the price
            impact; a slightly smaller amount reaches the pool at higher tiers, so the impact
            itself drops a little.
          </P>
        </SubSection>
        <SubSection title="Impermanent loss of the trade's price move">
          <P>
            After the swap the pool holds reserve0 + amountIn (the fee stays in the pool) and
            reserve1 - amountOut. The tool takes the ratio r of that new price to the old one and
            applies the standard formula <C>2 × √r / (1 + r) - 1</C>, shown as a positive
            percentage. It is the loss against simply holding both tokens, before any fees earned,
            if the price stayed there. A small trade barely moves it (<C>0.0000</C>% in the deep
            pool above), while swapping 1,000 into a pool of 1,000 and 1,000 returns{" "}
            <C>499.248873</C> after a fee of <C>3.000000</C>, has a price impact of{" "}
            <C>49.9249</C>% and moves the price enough for an impermanent loss of{" "}
            <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="V2 math only, with V3 fee tiers">
        <P>
          The calculator implements Uniswap V2 constant product math and nothing else. A V2 pool
          always charges 0.3%; 0.01%, 0.05% and 1% are{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext> fee tiers,
          offered so you can compare fees, but they are applied to the same V2 formula. V3 and V4
          pools concentrate liquidity in price ranges, and V4 pools can run hooks that change the
          swap. While a V3 swap stays inside the current range, the pool behaves like a V2 pool
          with larger &quot;virtual&quot; reserves, but the tool cannot see where that liquidity
          sits, so for a V3 or V4 pool treat the result as a rough estimate. For an exact quote,
          call the pool&apos;s Quoter contract or simulate the swap.
        </P>
      </Section>

      <Section title="Reading a V3 price from sqrtPriceX96 and ticks">
        <P>
          The calculator does not read V3 pool state, but you often need to turn it into a price
          before you can use it. A V3 pool stores <C>sqrtPriceX96</C>, the square root of the price
          as a Q64.96 fixed point number, and the current <C>tick</C>. Both describe token1 per
          token0 in raw units, so the token decimals still have to be applied:
        </P>
        <Pre label="Formulas">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Example: in a USDC/WETH pool, token0 is USDC (6 decimals) because its address sorts lower,
          and token1 is WETH (18 decimals). At an example price of 2,000 USDC per WETH:
        </P>
        <Pre label="USDC/WETH at an example price">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Each tick is a 0.01% step in price, and because USDC is token0 a higher tick means a
          lower dollar price of WETH. To use the calculator with such a pool, convert the amounts
          to whole tokens first, for example with the{" "}
          <ToolLink id="token-decimals-converter">token decimals converter</ToolLink>.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Token order.</strong> On chain, token0 is the token with the lower address, not
            the one listed first in an interface. Put each reserve in the right field, or the price
            comes out inverted.
          </Item>
          <Item>
            <strong>Mixed units.</strong> <C>getReserves()</C> returns raw integers. You can enter
            raw values, but then Amount In must be raw token0 units too, and Price and Amount Out
            are in raw units. Price impact and impermanent loss are ratios and come out the same
            either way.
          </Item>
          <Item>
            <strong>Using the result as a minimum output.</strong> The tool uses JavaScript floating
            point numbers. That is fine for an estimate, but compute <C>amountOutMin</C> for a real
            swap in integers from fresh on-chain state, with a slippage margin.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Plan a pool&apos;s starting price, market cap and FDV with the{" "}
            <ToolLink id="token-launch-calculator">token launch calculator</ToolLink>.
          </Item>
          <Item>
            Estimate what the swap transaction itself costs with the{" "}
            <ToolLink id="gas-estimator">gas price estimator</ToolLink>.
          </Item>
        </List>
        <P>
          For more, see <PageLink href="/?category=web3">all Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How is the output of a Uniswap V2 swap calculated?",
      answer:
        "Take the fee off the input, then amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). With reserves of 10,000 and 20,000, a 100 token swap at 0.3% returns about 197.43 tokens.",
    },
    {
      question: "Does the price impact include the pool fee?",
      answer:
        "No. The fee is shown on its own line as an amount of token0, and the price impact compares the execution price of the input after the fee, amountOut divided by amountInAfterFee, with the mid price. With reserves of 10,000 and 20,000, a 100 token swap at 0.3% has a fee of 0.3 token0 and a price impact of 0.9872%.",
    },
    {
      question: "Does the calculator support Uniswap V3 pools?",
      answer:
        "No. It offers the V3 fee tiers of 0.01%, 0.05% and 1% next to the V2 fee of 0.3%, but always uses the V2 constant product formula on the reserves you enter. It does not model concentrated liquidity, ticks, sqrtPriceX96 or V4 hooks, so results for V3 and V4 pools are rough estimates.",
    },
    {
      question: "How do I convert sqrtPriceX96 to a price?",
      answer:
        "Divide sqrtPriceX96 by 2^96 and square it to get token1 per token0 in raw units, then multiply by 10^(decimals0 - decimals1). For a USDC/WETH pool, a raw price of 500000000 becomes 0.0005 WETH per USDC, which is 2,000 USDC per WETH.",
    },
  ],
};
