import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Token Launch Calculator: Initial Price, Market Cap and FDV",
  features: [
    "Tokens for the liquidity pool from total supply and allocation",
    "Starting price per token from the ETH and tokens in the pool",
    "Initial market cap and fully diluted value in ETH",
    "Total value of the initial liquidity position",
    "Token distribution bar for the pool allocation, with a warning outside 0-100%",
    "Optional target price, with the ETH needed to start the pool there",
  ],
  body: (
    <>
      <Section title="Plan the numbers of a token launch">
        <P>Fill in the fields and press <strong>Calculate Launch Metrics</strong>:</P>
        <List>
          <Item>
            <strong>Total Token Supply</strong>: every token that will ever exist.
          </Item>
          <Item>
            <strong>Liquidity Pool Allocation (%)</strong>: the share of the supply that goes into
            the pool. As soon as you type it, a <strong>Token Distribution</strong> bar shows the
            split, for example <C>Liquidity Pool: 30%</C> and <C>Remaining: 70.0%</C>.
          </Item>
          <Item>
            <strong>ETH Amount for Liquidity</strong>: the ETH you pair with those tokens.
          </Item>
          <Item>
            <strong>Desired Initial Price (ETH per Token)</strong>: optional, see the note below.
          </Item>
        </List>
        <P>
          The results are <strong>Tokens for Liquidity Pool</strong>,{" "}
          <strong>Actual Price per Token (ETH)</strong>, <strong>Initial Market Cap (ETH)</strong>,{" "}
          <strong>Fully Diluted Value (ETH)</strong> and <strong>LP Token Value (ETH)</strong>,
          followed by the formulas used and a short launch checklist. Results do not refresh when
          you edit a field; press the button again. <strong>Reset Calculator</strong> clears
          everything. All values are in ETH: the tool does not fetch an ETH price, and it runs in
          your browser with no network request.
        </P>
        <SubSection title="The desired price is optional">
          <P>
            You can leave <strong>Desired Initial Price</strong> empty; the results do not depend
            on it. The price you get is always the ETH amount divided by the pool tokens. When you
            enter a target price, the results also show <strong>ETH Needed for Desired Price</strong>,
            worked out backwards as <C>ETH = target price × tokens for pool</C>. For example,
            300,000,000 pool tokens at 0.00000005 ETH need <C>15.0000</C> ETH, and entering 15 ETH
            shows a price of <C>0.0000000500</C>. A zero or negative target shows{" "}
            <C>The desired initial price must be a positive number. The other results do not depend on it.</C>{" "}
            and the other results stay.
          </P>
        </SubSection>
      </Section>

      <Section title="How each number is calculated">
        <Pre label="Formulas">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Worked examples">
          <Table
            head={["Supply", "Pool %", "ETH", "Pool tokens", "Price (ETH)", "Market cap", "FDV", "LP value"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="What the results assume">
        <List>
          <Item>
            <strong>Only pool tokens circulate.</strong> The market cap counts just the tokens in
            the pool, so it always equals the ETH you add. If team, sale or airdrop tokens are
            unlocked at launch, the real circulating supply and market cap are higher.
          </Item>
          <Item>
            <strong>FDV scales with the allocation.</strong> FDV is the ETH amount times 100 divided
            by the pool percentage: with 30% in the pool it is 3.33 times the ETH, with 100% it
            equals the market cap. A small pool share gives a high FDV on little liquidity.
          </Item>
          <Item>
            <strong>LP value is twice the ETH.</strong> At the starting price, the token side of the
            pool is worth as much as the ETH side. Once trading starts, the position&apos;s value
            moves with the price, and a pool with little ETH moves a lot on each trade. The{" "}
            <ToolLink id="uniswap-price-calculator">Uniswap price calculator</ToolLink> shows the
            price impact of a given trade on these reserves.
          </Item>
          <Item>
            <strong>A full-range, constant product pool.</strong> The price as ETH ÷ tokens holds for
            a Uniswap V2 style pool. In a V3 or V4 pool the creator sets the starting price
            directly, and a concentrated position does not need the two sides in this ratio.
          </Item>
        </List>
        <P>
          The tool does arithmetic only. It does not say whether a supply, allocation or price is
          sensible for a project.
        </P>
      </Section>

      <Section title="Precision and input limits">
        <List>
          <Item>
            <strong>The price has 10 decimal places.</strong> Very cheap tokens round to zero: with
            1,000,000,000,000 supply, 50% in the pool and 1 ETH, the price shows{" "}
            <C>0.0000000000</C>, while market cap (<C>1.00</C>) and FDV (<C>2.00</C>) are still
            right. Divide the ETH by the pool tokens yourself for more digits.
          </Item>
          <Item>
            <strong>Pool tokens use your browser&apos;s number format</strong> with up to 3 decimals:
            33.3333% of 1,000 shows <C>333.333</C>.
          </Item>
          <Item>
            <strong>The allocation must be above 0 and at most 100.</strong> Otherwise no results
            appear and the distribution bar shows{" "}
            <C>The liquidity pool allocation must be more than 0% and at most 100%. The bar is capped to 0-100%.</C>{" "}
            The bar itself is clamped to that range, so 101% draws as <C>Liquidity Pool: 100%</C>{" "}
            and <C>Remaining: 0.0%</C>, never as a negative remainder. Supply and ETH must be
            positive; otherwise no results appear.
          </Item>
        </List>
      </Section>

      <Section title="From the plan to the pool">
        <P>
          On a <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          style exchange, whoever adds the first liquidity to a new pair sets its price, as the
          ratio of the two amounts deposited. If the pair already exists with reserves, the router
          adds liquidity at the existing ratio instead. The first deposit mints{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> LP tokens; the 1,000 units of{" "}
          <C>MINIMUM_LIQUIDITY</C> are locked forever.
        </P>
        <P>
          Contracts take token amounts as raw integers, so 300,000,000 tokens with 18 decimals are{" "}
          <C>300000000</C> followed by 18 zeros. The{" "}
          <ToolLink id="token-decimals-converter">token decimals converter</ToolLink> does that
          conversion, and the <ToolLink id="gas-estimator">gas price estimator</ToolLink> helps
          budget the ETH for deployment and liquidity transactions.
        </P>
        <P>
          For more, see <PageLink href="/?category=web3">all Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How is the starting price of a token in a liquidity pool set?",
      answer:
        "In a constant product pool such as Uniswap V2, the first liquidity sets it: the price is the ETH deposited divided by the tokens deposited. 10 ETH with 300,000,000 tokens gives about 0.0000000333 ETH per token.",
    },
    {
      question: "Why is the initial market cap always equal to the ETH amount?",
      answer:
        "The calculator assumes only the tokens in the pool circulate at launch. Market cap is those tokens times the price, and the price is the ETH divided by the same tokens, so the result is the ETH amount. If other tokens are unlocked at launch, the real market cap is higher.",
    },
    {
      question: "What is the difference between market cap and FDV here?",
      answer:
        "Market cap counts only the pool tokens; fully diluted value counts the whole supply at the same price. With 30% of the supply in the pool, FDV is 100 / 30, or about 3.33 times the market cap.",
    },
    {
      question: "Does the desired initial price change the results?",
      answer:
        "No. It is optional, and the price shown is always the ETH amount divided by the pool tokens. If you enter one, the calculator also shows the ETH needed to start at that price, which is the target price times the pool tokens: 300,000,000 pool tokens at 0.00000005 ETH need 15 ETH.",
    },
  ],
};
