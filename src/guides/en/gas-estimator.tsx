import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH Transfer (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 Transfer (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX Swap (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Contract Interaction (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum Gas Fee Calculator",
  features: [
    "Transaction fee in gwei, ETH and USD from gas limit, gas price and ETH price",
    "Preset gas limits for ETH transfers, ERC-20 transfers, DEX swaps, NFT transfers and contract calls",
    "Gas price presets of 10, 20, 50 and 100 gwei",
    "Optional custom gas limit",
    "Exact bigint math, so tiny L2 fees never show as zero",
    "Results update as you type",
  ],
  body: (
    <>
      <Section title="Estimate a transaction fee">
        <P>Pick a transaction type, enter a gas price and an ETH price, and read the result:</P>
        <List ordered>
          <Item>
            <strong>Transaction Type</strong> sets a typical gas limit: <strong>ETH Transfer</strong>{" "}
            21,000, <strong>ERC20 Transfer</strong> 65,000, <strong>NFT Transfer</strong> 100,000,{" "}
            <strong>DEX Swap</strong> 150,000 and <strong>Contract Interaction</strong> 200,000.
          </Item>
          <Item>
            <strong>Gas Price (Gwei)</strong> is the price per unit of gas. The buttons below it fill
            in <strong>Low</strong> (10), <strong>Medium</strong> (20), <strong>High</strong> (50)
            or <strong>Very High</strong> (100).
          </Item>
          <Item>
            <strong>ETH Price (USD)</strong> converts the fee to dollars.
          </Item>
          <Item>
            <strong>Custom Gas Limit (Optional)</strong> replaces the preset limit when you know the
            real figure, for example from <C>eth_estimateGas</C> or a past transaction. Its
            placeholder shows the preset it replaces, such as <C>Default: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas Limit</strong>, <strong>Total Gwei</strong>, <strong>Total ETH</strong> and{" "}
          <strong>Total USD</strong> update as you type. <strong>Reset</strong> goes back to an ETH
          transfer at 20 gwei and $2,500 with no custom limit.
        </P>
        <P>
          The tool does not look anything up. The gas price and ETH price are numbers you type, and
          the starting values of 20 gwei and $2,500 are only defaults, not current network or market
          data. The calculation runs in your browser with no network request.
        </P>
      </Section>

      <Section title="How the fee is calculated">
        <Pre label="Formula">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Worked examples">
          <P>With these example inputs, the tool shows:</P>
          <Table
            head={["Transaction type", "Gwei", "ETH price", "Total Gwei", "Total ETH", "Total USD"]}
            rows={exampleRows}
          />
          <P>
            A plain ETH transfer at 20 gwei costs 420,000 gwei, or 0.00042 ETH, whatever ETH is
            worth. Only the dollar column depends on the ETH price you enter.
          </P>
        </SubSection>
      </Section>

      <Section title="Gas price under EIP-1559">
        <P>
          Since <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>, a transaction
          does not set one gas price. It sets a <C>maxFeePerGas</C> and a{" "}
          <C>maxPriorityFeePerGas</C>, and the price per gas it actually pays is the block&apos;s
          base fee plus the priority fee (the tip), never more than <C>maxFeePerGas</C>. The base
          fee is burned and the tip goes to the block proposer.
        </P>
        <P>
          This tool has a single <strong>Gas Price (Gwei)</strong> field. To estimate what a
          transaction will cost, enter the base fee plus the tip you plan to pay. To see the most it
          can cost, enter your <C>maxFeePerGas</C>. The{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org gas page</Ext>{" "}
          explains the fee market in more depth.
        </P>
        <SubSection title="Gas limit vs gas used">
          <P>
            You pay for the gas a transaction actually uses, not for its limit; the unused part is
            not charged. The limit only caps what can be spent, and a transaction that runs out of
            gas reverts and still pays for the gas it used. The tool multiplies by the limit, so with
            a generous custom limit it shows an upper bound rather than the likely fee.
          </P>
          <P>
            Only the 21,000 gas of a plain ETH transfer to an address without code is fixed. The
            other presets are rough typical values: a real ERC-20 transfer, swap or NFT transfer
            uses more or less depending on the contract, the route and storage state. Writing a
            storage slot that was zero, such as a first transfer to a new holder, costs more than
            updating one that already holds a value.
          </P>
        </SubSection>
      </Section>

      <Section title="Precision and limits">
        <List>
          <Item>
            <strong>Every total comes from the exact fee in wei.</strong> The tool multiplies the
            gas limit by the gas price as <C>bigint</C> wei, like viem&apos;s <C>parseGwei</C>, and
            only rounds when it formats a number for display. The ETH and USD totals therefore
            always describe the same amount: at 0.5 gwei a transfer shows <C>0.0000105</C> ETH,
            and at $2,500 that is $0.02625, shown as <C>$0.03</C>.
          </Item>
          <Item>
            <strong>Total ETH is exact.</strong> It shows every digit down to the wei, so very low
            gas prices, common on L2s, never round away: a transfer at 0.1 gwei is 2,100 gwei and
            shows <C>0.0000021</C> ETH, and at 0.001 gwei it shows <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>Total USD is rounded to the cent, or to 3 significant digits below one
            cent.</strong> The 0.1 gwei transfer at $2,000 shows <C>$0.0042</C> rather than $0.00,
            and the 0.001 gwei transfer at $2,500 shows <C>$0.0000525</C>. Amounts of a cent or more
            round half up to two decimals.
          </Item>
          <Item>
            <strong>Total Gwei keeps every decimal</strong>, with thousands separators in your
            browser&apos;s number format: 0.123456 gwei × 21,000 shows <C>2,592.576</C> in English.
            Gas prices with more than 9 decimals are rounded to the nearest wei, as{" "}
            <C>parseGwei</C> does.
          </Item>
          <Item>
            <strong>Custom gas limits are whole numbers.</strong> A decimal is cut off (
            <C>21000.9</C> is used as 21,000), and an empty, zero or negative value falls back to the
            preset.
          </Item>
          <Item>
            <strong>Empty prices count as zero.</strong> Clearing the gas price or the ETH price
            gives a total of 0 rather than an error. Negative or malformed prices count as zero
            too.
          </Item>
          <Item>
            <strong>L1 data fees are not included.</strong> Rollups such as Optimism, Arbitrum or
            Base also charge for posting the transaction data to Ethereum, on top of the L2 execution
            gas. The tool only computes gas times gas price.
          </Item>
        </List>
      </Section>

      <Section title="Get real values in code">
        <P>
          For an exact estimate, ask a node for the gas a call needs and the current fee
          suggestions. With <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          With Foundry, <C>cast gas-price</C> and <C>cast base-fee</C> read the current prices, and{" "}
          <C>cast estimate</C> returns the gas a call would use. Paste those numbers into the tool
          to convert them to ETH and USD.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Convert a gas price or fee between wei, gwei and ETH with the{" "}
            <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink>.
          </Item>
          <Item>
            Read the gas limit and fee fields of a signed transaction with the{" "}
            <ToolLink id="transaction-decoder">transaction decoder</ToolLink>.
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
      question: "How is an Ethereum transaction fee calculated?",
      answer:
        "Multiply the gas the transaction uses by the price per gas. At 20 gwei, a plain ETH transfer of 21,000 gas costs 420,000 gwei, which is 0.00042 ETH. Under EIP-1559 the price per gas is the base fee plus the priority fee.",
    },
    {
      question: "How much gas does an ETH transfer use?",
      answer:
        "A plain ETH transfer to an address without code uses exactly 21,000 gas. Transfers to contracts, ERC-20 transfers and swaps use more, and the amount depends on the contract.",
    },
    {
      question: "Does this gas estimator use live gas prices or ETH prices?",
      answer:
        "No. You type the gas price and the ETH price yourself; the defaults of 20 gwei and 2,500 USD are only starting values. The tool makes no network request.",
    },
    {
      question: "Do I pay for the whole gas limit?",
      answer:
        "No. You pay for the gas actually used, and the rest of the limit is not charged. If a transaction runs out of gas, it reverts and still pays for the gas it consumed.",
    },
  ],
};
