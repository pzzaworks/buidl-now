import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Token Decimals Converter: Human Amounts to Raw Units",
  features: [
    "Convert human-readable token amounts to raw integer units",
    "Convert raw units back to a human-readable amount",
    "Any decimals value from 0 to 77",
    "Exact bigint conversion with viem's parseUnits and formatUnits, no floating point",
    "Clear errors for invalid input and for more decimal places than the token has",
    "Copy buttons on both results",
  ],
  body: (
    <>
      <Section title="Convert token amounts to raw units and back">
        <P>
          Set <strong>Decimals</strong> to the token&apos;s <C>decimals()</C> value (18 by default),
          then use one of the two directions:
        </P>
        <List ordered>
          <Item>
            <strong>Human Readable → Raw</strong>: type the amount in{" "}
            <strong>Amount (Human Readable)</strong> and press <strong>Convert to Raw</strong>. The
            result appears in <strong>Raw Amount (Wei-like)</strong>.
          </Item>
          <Item>
            <strong>Raw → Human Readable</strong>: press <strong>Convert to Human Readable</strong>. It
            reads the <strong>Raw Amount (Wei-like)</strong> field, which you can also edit or paste
            into directly, for example with a <C>balanceOf</C> result, and writes the result to{" "}
            <strong>Human Readable Amount</strong>.
          </Item>
        </List>
        <P>
          Results do not update on their own when you change the decimals; press the button again.{" "}
          <strong>Reset</strong> empties the amounts and sets the decimals back to 18. The
          conversion uses viem&apos;s <C>parseUnits</C> and <C>formatUnits</C> on <C>bigint</C>{" "}
          values, so it is exact for any length of number. Invalid input shows an error message
          below the button instead of a result. It runs in your browser with no network request.
        </P>
      </Section>

      <Section title="What token decimals are">
        <P>
          ERC-20 contracts store every balance and transfer amount as an unsigned integer. The
          optional <C>decimals()</C> function of{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> tells wallets and apps
          where to put the decimal point when they show that integer. The standard marks it as
          optional and meant for usability; <C>balanceOf</C>, <C>transfer</C> and{" "}
          <C>approve</C> always take and return the raw integer.
        </P>
        <Pre label="Formula">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Decimals of common tokens">
          <P>
            These are the decimals of the main Ethereum mainnet contracts, with a conversion the
            tool gives for each:
          </P>
          <Table head={["Token", "Decimals", "Human amount", "Raw amount"]} rows={tokenRows} />
          <P>
            The other way round, raw <C>1234567</C> with 6 decimals is <C>1.234567</C>, and raw{" "}
            <C>1</C> with 18 decimals is <C>0.000000000000000001</C>. Bridged or re-deployed
            versions of a token on other chains can use different decimals than the original, so
            read <C>decimals()</C> from the exact contract you are working with.
          </P>
        </SubSection>
      </Section>

      <Section title="How the converter handles edge cases">
        <List>
          <Item>
            <strong>Only plain, non-negative decimal numbers.</strong> Use digits and at most one
            dot; partial forms such as <C>1.</C> and <C>.5</C> are fine. Anything else, such as{" "}
            <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> or <C>-0.5</C>, shows the error{" "}
            <C>Enter a non-negative decimal number using only digits and at most one dot, for example 1.5.</C>{" "}
            and leaves the result empty. The raw field takes digits only, so <C>1.5</C>,{" "}
            <C>-1</C> or <C>0x10</C> there show{" "}
            <C>Enter the raw amount as a non-negative whole number using only digits.</C>
          </Item>
          <Item>
            <strong>Extra decimal places are an error, never silently cut.</strong>{" "}
            <C>1.2345678</C> with 6 decimals shows{" "}
            <C>Too many decimal places: this token has 6 decimals. Remove the extra digits; the converter does not round.</C>{" "}
            instead of a result, and so does <C>1.9</C> with 0 decimals. viem&apos;s{" "}
            <C>parseUnits</C> would round the same input to <C>1234568</C>; the converter makes you
            choose the digits yourself. Trailing zeros do not count: <C>1.50000000</C> with 6
            decimals is <C>1500000</C>.
          </Item>
          <Item>
            <strong>Zeros are trimmed.</strong> Converting to human form drops trailing zeros in
            the fraction and leading zeros in the raw value: raw <C>1000000</C> with 6 decimals is{" "}
            <C>1</C>, and raw <C>000123</C> with 2 decimals is <C>1.23</C>.
          </Item>
          <Item>
            <strong>Decimals are whole numbers from 0 to 77.</strong> Anything else, including a
            fraction such as <C>6.5</C>, shows <C>Invalid decimals (0-77)</C>. The limit of 77
            follows from <C>uint256</C>: its maximum, 2^256 - 1, has 78 digits (about 1.16 ×
            10^77), so at 77 decimals a token could hold at most about 1.16 whole tokens.
          </Item>
        </List>
      </Section>

      <Section title="Common mistakes with decimals">
        <List>
          <Item>
            <strong>Assuming 18.</strong> Sending <C>parseEther(&quot;100&quot;)</C> to a USDC
            transfer asks for 100 × 10^12 USDC. Always use the token&apos;s own decimals.
          </Item>
          <Item>
            <strong>Comparing raw amounts of different tokens.</strong> Raw <C>1000000</C> is 1
            USDC but only 0.000000000001 WETH. Bring both to human units, or scale them to the same
            decimals, before you compare or divide them.
          </Item>
          <Item>
            <strong>Floating point.</strong> <C>amount * 10 ** decimals</C> on a JavaScript{" "}
            <C>number</C> loses precision for 18-decimal tokens. Keep amounts as strings and{" "}
            <C>bigint</C>, as this tool and viem do.
          </Item>
          <Item>
            <strong>Dividing too early in Solidity.</strong> Integer division truncates, so
            multiply before you divide when you scale an amount between decimals.
          </Item>
        </List>
      </Section>

      <Section title="Convert in code">
        <P>
          With <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, read the decimals
          from the contract and pass them to <C>parseUnits</C> and <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>In Solidity, scale with the token&apos;s decimals, multiplying first:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            For ETH itself, with wei and gwei side by side, use the{" "}
            <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink>.
          </Item>
          <Item>
            To put a raw amount into calldata, for example for <C>transfer(address,uint256)</C>,
            use the <ToolLink id="abi-encoder">ABI encoder</ToolLink>; to read one back out of a
            transaction, use the <ToolLink id="transaction-decoder">transaction decoder</ToolLink>.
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
      question: "What are ERC-20 token decimals?",
      answer:
        "Decimals tell wallets where to put the decimal point. A token stores amounts as integers, and with 6 decimals the raw value 1000000 is shown as 1 token. The decimals() function only affects display; the contract math always uses the raw integer.",
    },
    {
      question: "How many decimals do USDC, WBTC and DAI have?",
      answer:
        "On Ethereum mainnet, USDC and USDT have 6 decimals, WBTC has 8, and DAI and WETH have 18. Versions on other chains can differ, so read decimals() from the contract you use.",
    },
    {
      question: "How do I convert a token amount to its raw value?",
      answer:
        "Multiply the amount by 10 to the power of the token's decimals. 100 USDC with 6 decimals is 100000000, and 1.5 DAI with 18 decimals is 1500000000000000000. The converter above does this exactly, without floating point errors.",
    },
    {
      question: "What happens if I enter more decimal places than the token has?",
      answer:
        "This converter shows an error instead of a result, so 1.2345678 with 6 decimals is rejected rather than cut to 1234567 or rounded. viem's parseUnits silently rounds the same input to 1234568, so check the digits before you convert.",
    },
  ],
};
