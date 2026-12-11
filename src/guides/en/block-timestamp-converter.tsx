import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407) and the real timestamp of block 21,000,000
// (1729345547) are Ethereum mainnet block headers.

export const guide: ToolGuide = {
  heading: "Block number to timestamp converter",
  features: [
    "Estimate the timestamp of a block number",
    "Estimate the block number at a Unix timestamp or a date",
    "Ethereum, Polygon, BSC, Arbitrum and Optimism block times",
    "Optional reference block and timestamp to anchor the estimate",
    "Blocks per day for the selected chain",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Estimate a block's time or a time's block">
        <P>
          Pick a chain under <strong>Select Chain</strong>, then a mode:{" "}
          <strong>Block → Timestamp</strong> or <strong>Timestamp → Block</strong>. Fill in the{" "}
          <strong>Reference Block</strong> and <strong>Reference Timestamp</strong> with a block
          you know, enter the <strong>Block Number</strong> (or a{" "}
          <strong>Target Timestamp (Unix)</strong> or <strong>Target Date</strong>) and press{" "}
          <strong>Convert</strong>. The result shows the estimated block or Unix timestamp, the
          date in your browser&apos;s time zone with the ISO 8601 UTC form under it, the blocks
          per day and the block time used.
        </P>
        <P>
          The tool does not query the chain. It multiplies a fixed block time per chain by the
          distance from your reference point:
        </P>
        <Pre label="Formulas">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <Table
          caption="Block times used by the converter"
          head={["Chain", "Block time used", "Blocks per day"]}
          rows={[
            ["Ethereum", "12 s", "7,200"],
            ["Polygon", "2 s", "43,200"],
            ["BSC", "3 s", "28,800"],
            ["Arbitrum", "0.25 s", "345,600"],
            ["Optimism", "2 s", "43,200"],
          ]}
        />
        <P>
          Everything is computed in your browser, and nothing you enter is sent anywhere.
        </P>
      </Section>

      <Section title="A worked example and how far it drifts">
        <P>
          Ethereum block 20,000,000 has the header timestamp <C>1717281407</C>. With that as the
          reference, block 21,000,000 comes out as:
        </P>
        <Pre label="Block → Timestamp, Ethereum">{`
Reference Block      20000000
Reference Timestamp  1717281407
Block Number         21000000

Unix Timestamp       1729281407
ISO:                 2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          The real timestamp of block 21,000,000 is <C>1729345547</C>, 64,140 seconds (almost 18
          hours) later. Ethereum has a slot every 12 seconds, but some slots get no block, so a
          million blocks take longer than 12 million seconds. Going the other way, the real
          timestamp <C>1729345547</C> converts to block <C>21,005,345</C> instead of 21,000,000.
        </P>
        <P>
          The error grows with the distance to the reference, so pick a reference block close to
          the block or time you care about. The other chains drift for their own reasons:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> produces blocks as transactions arrive, not on a fixed
            clock, so 0.25 seconds is only a rough average. Its{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              block number and time docs
            </Ext>{" "}
            also explain why <C>block.number</C> inside a contract returns an Ethereum block number
            there.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> has shortened its block interval in recent hard forks,
            so the fixed 3 seconds in this tool no longer matches it. Check the current interval
            and use a reference point very close to your target.
          </Item>
          <Item>
            <strong>Ethereum</strong> before The Merge (block 15,537,394) had proof-of-work blocks
            at about 13 seconds on average. Keep the reference on the same side of that block as
            your target.
          </Item>
        </List>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Leaving the reference point empty.</strong> Without one, the tool assumes the
            chain is at block 1,000,000,000 right now. No supported chain is at that height, so the
            result is meaningless: on Ethereum, block 18,000,000 lands on a negative Unix
            timestamp. The yellow note under the result is a reminder of this.
          </Item>
          <Item>
            <strong>Pressing Use Now without the matching block.</strong> <strong>Use Now</strong>{" "}
            fills only the reference timestamp with the current time. The reference block must be
            the chain&apos;s latest block number at that moment, taken from an explorer or a node.
          </Item>
          <Item>
            <strong>Commas in the reference fields.</strong> They are read up to the first
            character that is not a digit, so <C>20,000,000</C> becomes block 20. Type{" "}
            <C>20000000</C>.
          </Item>
          <Item>
            <strong>Milliseconds instead of seconds.</strong> Block timestamps are Unix seconds,
            10 digits for current dates. A 13-digit value from JavaScript&apos;s{" "}
            <C>Date.now()</C> is in milliseconds.
          </Item>
          <Item>
            <strong>Switching modes.</strong> Changing between the two modes clears every field,
            including the reference point.
          </Item>
        </List>
        <P>
          A <strong>Target Date</strong> is read as midnight UTC: <C>2024-10-19</C> becomes{" "}
          <C>1729296000</C>, which converts to block <C>21,001,216</C> with the reference above.
          Block estimates are rounded down.
        </P>
      </Section>

      <Section title="Getting the exact value">
        <P>
          Every block header stores its own timestamp, so when you need the real value rather
          than an estimate, ask a node. The{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          JSON-RPC method returns it as hex, and{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundry&apos;s cast</Ext> has commands for
          both directions:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          The estimate is still useful for planning: how many blocks a 2-day timelock covers, or
          roughly when a governance vote that ends at a given block will close. To turn the Unix
          result into other formats, use the{" "}
          <ToolLink id="epoch-converter">Unix timestamp converter</ToolLink>. For delays measured
          in seconds, the <ToolLink id="timelock-transaction-builder">timelock transaction
          builder</ToolLink> helps you prepare the scheduled call.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert an Ethereum block number to a date?",
      answer:
        "For an exact answer, read the block header: eth_getBlockByNumber returns its timestamp in Unix seconds. For an estimate, enter a nearby reference block and its timestamp in this converter together with the target block; it adds 12 seconds per block on Ethereum.",
    },
    {
      question: "How many blocks are produced per day?",
      answer:
        "With the block times this tool uses: 7,200 on Ethereum (12 s), 43,200 on Polygon and Optimism (2 s), 28,800 on BSC (3 s) and 345,600 on Arbitrum (0.25 s). Real counts differ, because Ethereum misses some slots and Arbitrum creates blocks on demand.",
    },
    {
      question: "Why does the estimate differ from the block explorer?",
      answer:
        "The tool assumes every block takes exactly the chain's average block time. Real chains skip slots or produce blocks irregularly, so the error grows with the distance to the reference block. From block 20,000,000 to 21,000,000 on Ethereum the estimate is about 18 hours early.",
    },
    {
      question: "Do I need a reference block?",
      answer:
        "Yes. Without one, the tool assumes the chain is at block 1,000,000,000 right now, which is not true for any supported chain, so the result is meaningless. Use a recent block number and its timestamp from an explorer or a node.",
    },
    {
      question: "Does the converter call an RPC node?",
      answer:
        "No. It does the arithmetic in your browser from fixed block times and the reference point you type, and sends nothing over the network.",
    },
  ],
};
