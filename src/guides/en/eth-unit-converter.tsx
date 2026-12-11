import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "One ether"],
  ["0.01", "10000000", "10000000000000000", "A small transfer"],
  ["0.00000002", "20", "20000000000", "A gas price of 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21,000 gas at 1 gwei, the fee of a plain transfer"],
  ["0.000000000000000001", "0.000000001", "1", "The smallest amount there is"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH Unit Converter: Wei, Gwei and Ether",
  features: [
    "Convert between wei, gwei and ETH in both directions as you type",
    "Exact integer math on bigint values, with no floating point rounding",
    "Fractions beyond the smallest unit rounded to the nearest wei",
    "No upper limit, up to and beyond the uint256 maximum",
    "Copy button on each field and a Reset button",
  ],
  body: (
    <>
      <Section title="Convert wei, gwei and ETH">
        <P>
          The converter has three fields: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> and{" "}
          <strong>ETH (Ether)</strong>. Type an amount into any of them and the other two update on
          every keystroke; there is no convert button. Each field has a copy button, and{" "}
          <strong>Reset</strong> sets all three back to <C>0</C>. Clearing a field does the same.
        </P>
        <P>
          The math uses viem&apos;s <C>parseEther</C>, <C>parseGwei</C>, <C>formatEther</C> and{" "}
          <C>formatGwei</C>, which work on <C>bigint</C> integers of wei. Results are exact at any
          size and never pick up floating point noise. Everything runs in your browser with no
          network request.
        </P>
      </Section>

      <Section title="Ethereum denominations">
        <P>
          Wei is the smallest unit of ether and the only one the protocol knows: balances, values
          and fees are stored as whole numbers of wei. Gwei and ether are display units, defined on{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          as powers of ten:
        </P>
        <Table
          head={["Unit", "In wei", "In ETH", "Typical use"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Raw values in transactions, contracts and RPC responses"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Gas prices and fees"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Balances and amounts shown to people"],
          ]}
        />
        <P>
          Older names such as szabo (10^12 wei) and finney (10^15 wei) also exist, but they are
          rarely used today and the tool only offers the three units above.
        </P>
        <SubSection title="Common conversions">
          <P>Type any value from one column and the tool fills in the other two:</P>
          <Table head={["ETH", "Gwei", "Wei", "What it is"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="What the fields accept">
        <List>
          <Item>
            <strong>Plain decimal numbers.</strong> The ETH and Gwei fields take a decimal point,
            including partial input such as <C>1.</C> or <C>.5</C> while you type. The Wei field
            takes whole numbers only, because there is nothing smaller than one wei.
          </Item>
          <Item>
            <strong>Rejected input is ignored.</strong> Scientific notation (<C>1e18</C>), thousands
            separators or a decimal comma (<C>1,5</C>), a leading space and a decimal point in the Wei
            field are not accepted; the keystroke is dropped and all three fields keep their previous
            values. There is no error message.
          </Item>
          <Item>
            <strong>Hex in the Wei field.</strong> The Wei field is parsed with JavaScript&apos;s{" "}
            <C>BigInt</C>, which also reads <C>0x</C> hex, so you can paste a hex value from an RPC
            response: <C>0x10</C> becomes 16 wei, or <C>0.000000016</C> gwei. The Wei field keeps
            showing the hex you typed.
          </Item>
          <Item>
            <strong>Too many decimals are rounded to the nearest wei.</strong> ETH has 18 decimal
            places and gwei has 9. Type <C>0.0000000000000000015</C> ETH (19 places) and the Wei
            field shows <C>2</C>; <C>0.0000000000000000014</C> gives <C>1</C>; and{" "}
            <C>0.0000000005</C> gwei gives <C>1</C> wei. The field you typed in keeps your text.
          </Item>
          <Item>
            <strong>Negative values convert too.</strong> <C>-1</C> ETH gives{" "}
            <C>-1000000000000000000</C> wei. On chain, amounts are unsigned, so this is only useful
            for differences.
          </Item>
          <Item>
            <strong>No upper limit.</strong> The largest <C>uint256</C>, 2^256 - 1 wei, converts to{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            without losing a digit.
          </Item>
        </List>
      </Section>

      <Section title="Why wei math needs integers, not floats">
        <P>
          A JavaScript <C>number</C> is a 64-bit float. It holds integers exactly only up to 2^53 -
          1 (<C>9007199254740991</C>), which is about 0.009 ETH in wei. Past that, digits are lost:{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C> is <C>1000000000000000000</C>. Decimal
          fractions are not exact either, so multiplying first and converting afterwards gives wrong
          wei amounts:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Keep amounts as strings for input and display, and as <C>bigint</C> (or <C>uint256</C>{" "}
          in Solidity) for everything else. This is the approach the converter takes, so its output
          is safe to paste into a transaction or a test.
        </P>
      </Section>

      <Section title="Convert units in code">
        <P>
          With <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, the same four
          functions the tool uses:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity has <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            ether unit suffixes
          </Ext>{" "}
          for number literals: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> and <C>1 wei == 1</C>.
          The suffixes <C>finney</C> and <C>szabo</C> were removed in Solidity 0.7.0. With Foundry,{" "}
          <C>cast to-wei 0.01 ether</C> and <C>cast from-wei 21000000000000</C> do the same
          conversions on the command line.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            ERC-20 tokens have their own decimals, often not 18 (USDC uses 6). Use the{" "}
            <ToolLink id="token-decimals-converter">token decimals converter</ToolLink> for them.
          </Item>
          <Item>
            To turn a gas price in gwei into a fee in ETH and USD, use the{" "}
            <ToolLink id="gas-estimator">gas price estimator</ToolLink>.
          </Item>
          <Item>
            To read a hex <C>value</C> or <C>gasPrice</C> from a raw transaction, use the{" "}
            <ToolLink id="transaction-decoder">transaction decoder</ToolLink> or the{" "}
            <ToolLink id="number-base">number base converter</ToolLink>.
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
      question: "How many wei are in one ETH?",
      answer:
        "One ETH is 10^18 wei, which is 1,000,000,000,000,000,000 wei. Wei is the smallest unit of ether, and all amounts on chain are stored as whole numbers of wei.",
    },
    {
      question: "How many gwei are in one ETH?",
      answer:
        "One ETH is 10^9 gwei, or 1,000,000,000 gwei, and one gwei is 10^9 wei. Gwei is the unit gas prices are usually quoted in.",
    },
    {
      question: "What happens if I enter more decimals than the unit allows?",
      answer:
        "The amount is rounded to the nearest wei. For example 0.0000000000000000015 ETH, which has 19 decimal places, converts to 2 wei, and 0.0000000005 gwei converts to 1 wei.",
    },
    {
      question: "Can I use this converter for ERC-20 tokens?",
      answer:
        "Only for tokens with 18 decimals, such as DAI or WETH. Tokens like USDC (6 decimals) or WBTC (8 decimals) need a converter that lets you set the decimals, such as the token decimals converter.",
    },
  ],
};
