import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Block number to timestamp converter",
  features: [
    "Estimate the timestamp of a block number",
    "Estimate the block number at a Unix timestamp or a date",
    "Ethereum, Polygon, BSC, Arbitrum and Optimism block times",
    "Built-in recent reference block per chain, or your own reference point",
    "Accepts numbers with thousands separators",
    "Blocks per day for the selected chain",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Estimate a block's time or a time's block">
        <P>
          Pick a chain under <strong>Select Chain</strong>, then a mode:{" "}
          <strong>Block → Timestamp</strong> or <strong>Timestamp → Block</strong>. Enter the{" "}
          <strong>Block Number</strong> (or a <strong>Target Timestamp (Unix)</strong> or{" "}
          <strong>Target Date</strong>) and press <strong>Convert</strong>. The result shows the
          estimated block or Unix timestamp, the date in your browser&apos;s time zone with the
          ISO 8601 UTC form under it, the blocks per day and the block time used.
        </P>
        <P>
          The tool does not query the chain. It multiplies a fixed block time per chain by the
          distance from a reference point, a block whose timestamp is known:
        </P>
        <Pre label="Formulas">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          If you leave <strong>Reference Block</strong> and <strong>Reference Timestamp</strong>{" "}
          empty, the tool uses a recent block of the selected chain whose header timestamp is
          built in, and a note under the result names it. Fill in both fields to use your own
          reference instead; filling in only one is an error.
        </P>
        <Table
          caption="Block times and built-in references"
          head={["Chain", "Block time used", "Blocks per day", "Built-in reference"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "block 26,600,000 at 1796908139"],
            ["Polygon", "1.5 s", "57,600", "block 98,800,000 at 1796905507"],
            ["BSC", "0.45 s", "192,000", "block 138,000,000 at 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "block 530,000,000 at 1796360537"],
            ["Optimism", "2 s", "43,200", "block 160,000,000 at 1795598777"],
          ]}
        />
        <P>
          Number fields accept thousands separators, so <C>20,000,000</C>, <C>20_000_000</C> and{" "}
          <C>20 000 000</C> all mean block 20,000,000. Anything else that is not a whole number,
          such as <C>20abc</C> or <C>1,0000</C>, is rejected with an error. Switching chain or mode
          clears the result but keeps what you typed, including the reference point.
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
          The error grows with the distance to the reference. With the reference fields empty,
          the same timestamp counts back from the built-in block 26,600,000 and lands on block{" "}
          <C>20,969,784</C>, and block 18,000,000 comes out as <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641,244 seconds (about 7.4 days) after its real timestamp{" "}
          <C>1693066895</C>. For old blocks, enter a reference close to your target. The chains
          also drift for their own reasons:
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
            <strong>BNB Smart Chain</strong> and <strong>Polygon</strong> have shortened their
            block intervals in past hard forks (BSC started at 3 seconds, Polygon at about 2), so
            the current block time does not hold for older blocks. Use a reference point close to
            your target.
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
            <strong>Pressing Use Now without the matching block.</strong> <strong>Use Now</strong>{" "}
            fills only the reference timestamp with the current time. The reference block must be
            the chain&apos;s latest block number at that moment, taken from an explorer or a node;
            with only one of the two fields filled, the tool asks for the other.
          </Item>
          <Item>
            <strong>Milliseconds instead of seconds.</strong> Block timestamps are Unix seconds,
            10 digits for current dates. A 13-digit value from JavaScript&apos;s{" "}
            <C>Date.now()</C> is in milliseconds.
          </Item>
          <Item>
            <strong>A reference on another chain.</strong> The reference point must come from the
            chain selected under <strong>Select Chain</strong>; a block number from one chain
            means nothing on another.
          </Item>
        </List>
        <P>
          A <strong>Target Date</strong> is read as midnight UTC: <C>2024-10-19</C> becomes{" "}
          <C>1729296000</C>, which converts to block <C>21,001,216</C> with the block 20,000,000
          reference above. Block estimates are rounded down, and a time before the chain&apos;s
          first block is rejected.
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
        "For an exact answer, read the block header: eth_getBlockByNumber returns its timestamp in Unix seconds. For an estimate, enter the block in this converter; it adds 12 seconds per block on Ethereum, counting from a built-in recent block or from a reference block and timestamp you enter.",
    },
    {
      question: "How many blocks are produced per day?",
      answer:
        "With the block times this tool uses: 7,200 on Ethereum (12 s), 57,600 on Polygon (1.5 s), 192,000 on BSC (0.45 s), 345,600 on Arbitrum (0.25 s) and 43,200 on Optimism (2 s). Real counts differ, because Ethereum misses some slots and Arbitrum creates blocks on demand.",
    },
    {
      question: "Why does the estimate differ from the block explorer?",
      answer:
        "The tool assumes every block takes exactly the chain's block time. Real chains skip slots, produce blocks irregularly or changed their block time in a hard fork, so the error grows with the distance to the reference block. From block 20,000,000 to 21,000,000 on Ethereum the estimate is about 18 hours early.",
    },
    {
      question: "Do I need a reference block?",
      answer:
        "No. Without one, the tool counts from a recent block of the selected chain with a known header timestamp. For blocks or dates far from that block, enter a reference block and its timestamp close to your target for a better estimate.",
    },
    {
      question: "Does the converter call an RPC node?",
      answer:
        "No. It does the arithmetic in your browser from fixed block times and the built-in or typed reference point, and sends nothing over the network.",
    },
  ],
};
