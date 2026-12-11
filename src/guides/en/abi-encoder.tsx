import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI Encoder and Decoder",
  features: [
    "Encode values to ABI hex, the same bytes as Solidity's abi.encode",
    "Decode ABI hex back to values, shown as JSON",
    "Static and dynamic types: address, bool, intN, uintN, bytesN, bytes, string",
    "Arrays, fixed-size arrays and tuples, nested in any combination",
    "Optional parameter names in the type list",
    "Error messages for invalid addresses, out-of-range numbers and wrong lengths",
  ],
  body: (
    <>
      <Section title="Encode and decode ABI parameters">
        <P>The page has two independent panels:</P>
        <List>
          <Item>
            <strong>Encode ABI Parameters</strong>: enter the Solidity types in{" "}
            <strong>Types (comma-separated)</strong> and the values in{" "}
            <strong>Values (JSON array format)</strong>, then press <strong>Encode</strong>. The
            result appears under <strong>Encoded Data</strong> with a copy button.
          </Item>
          <Item>
            <strong>Decode ABI Parameters</strong>: enter the types and paste the hex into{" "}
            <strong>Encoded Data (hex)</strong>, then press <strong>Decode</strong>. The values
            appear under <strong>Decoded Values</strong> as JSON.
          </Item>
        </List>
        <P>
          Each panel has its own <strong>Reset</strong>. Encoding and decoding run in your browser
          with viem&apos;s{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> and{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>; no
          network request is made. The output is the standard encoding of the parameters only,
          what Solidity&apos;s <C>abi.encode</C> returns. It has no function selector in front and
          it is not the packed encoding of <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Writing types and values">
        <P>
          Types are written as in Solidity and separated by commas. Spaces and parameter names
          are allowed (<C>address to, uint256 amount</C> encodes the same as{" "}
          <C>address,uint256</C>). Tuples go in parentheses, such as <C>(address,uint256)</C>, and
          arrays use brackets: <C>uint256[]</C>, <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          Values are JSON values separated by commas, in the same order as the types. Do not wrap
          the whole list in brackets: the tool adds the outer <C>[...]</C> itself, so{" "}
          <C>[&quot;0x...&quot;, 1]</C> for <C>address,uint256</C> is read as a single array value and
          fails with <C>ABI encoding params/values length mismatch.</C> Strings need double
          quotes; single quotes are not valid JSON.
        </P>
        <Table
          caption="How to write each value"
          head={["Type", "Value", "Notes"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Checksummed or all lower case. A mixed-case address with a wrong checksum is rejected."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "A JSON number, or a decimal or 0x hex string. Use a string above 2^53. Decimals and 1e18 are rejected."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true or false, without quotes"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Encoded as UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Hex string of any length"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Hex string of exactly N bytes"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "A JSON array; fixed-size arrays need exactly k items"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "A JSON array of the components, in order"],
          ]}
        />
        <SubSection title="Large integers lose precision as JSON numbers">
          <P>
            A JSON number is a JavaScript double, exact only up to 2^53. The unquoted value{" "}
            <C>123456789012345678901</C> for a <C>uint256</C> is encoded as{" "}
            <C>123456789012345683968</C>, with no error. <C>1000000000000000000</C> (10^18) happens
            to survive, but quote big amounts anyway: <C>&quot;1000000000000000000&quot;</C> is
            always exact. For wei and token amounts, the{" "}
            <ToolLink id="eth-unit-converter">ETH unit converter</ToolLink> gives the integer to
            paste.
          </P>
        </SubSection>
      </Section>

      <Section title="How the encoding is laid out">
        <P>
          The{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI specification
          </Ext>{" "}
          encodes every value in 32-byte words. Static types (<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C>, and tuples or fixed arrays of them) sit in place: numbers and
          addresses padded on the left, <C>bytesN</C> on the right. Types <C>address,uint256</C>{" "}
          with values{" "}
          <C>&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;</C>:
        </P>
        <Pre label="Encoded Data, split into words">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Dynamic types (<C>string</C>, <C>bytes</C>, <C>T[]</C>) put an offset in the head that
          points to the tail, where the length and the content are stored. Types{" "}
          <C>string,uint256</C> with values <C>&quot;Hello&quot;, 42</C>:
        </P>
        <Pre label="Encoded Data, split into words">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Signed integers use two&apos;s complement, so <C>int256</C> <C>-1</C> is 32 bytes of{" "}
          <C>ff</C>. A negative value for a <C>uint</C> type is an error.
        </P>
      </Section>

      <Section title="Build calldata for a function call">
        <P>
          Calldata is the 4-byte function selector followed by the encoded arguments, which is
          what <C>abi.encodeWithSelector</C> and <C>abi.encodeWithSignature</C> return. Get the
          selector from the <ToolLink id="function-selector">function selector calculator</ToolLink>{" "}
          (<C>0xa9059cbb</C> for <C>transfer(address,uint256)</C>) and append the Encoded Data
          from the example above without its <C>0x</C>:
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Decoding: what to paste">
        <P>
          Uint and int values come back as decimal strings, addresses with their EIP-55 checksum,
          and tuples and arrays as nested JSON arrays. Decoding the first example gives{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Strip the selector.</strong> Pasting calldata with its first 4 bytes decodes
            every word 4 bytes off without an error: the address above comes back as{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Drop the 8 hex digits after{" "}
            <C>0x</C> first. The same applies to revert data: after removing <C>0x08c379a0</C>, the{" "}
            <C>Error(string)</C> payload decodes with type <C>string</C> to the message.
          </Item>
          <Item>
            <strong>Keep the 0x prefix, and nothing else.</strong> The hex is not cleaned up:
            without <C>0x</C> the decode fails with an out-of-bounds error, and a trailing line
            break or space fails with <C>Invalid byte sequence</C>.
          </Item>
          <Item>
            <strong>Give enough data.</strong> Too few bytes for the types fails with, for{" "}
            <C>uint256</C> and <C>0x1234</C>,{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Decoding does not prove the types.</strong> Any 64 bytes decode as{" "}
            <C>address,uint256</C>. Check that the values make sense, or confirm the signature with
            the <ToolLink id="method-id-finder">method ID finder</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Encoding errors">
        <Table
          caption="Common encoding errors and their causes"
          head={["Types", "Values", "Message (first line)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;, 1]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">&quot;0x123&quot;, 1</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">256</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">&quot;0x1234&quot;</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          The first row is a value count that differs from the type count, often from wrapping the
          values in brackets or a missing value. Invalid JSON, such as single quotes or an
          unquoted <C>0x10</C>, shows your browser&apos;s JSON parse error. A checksum error on an
          address you trust usually means it was retyped; the{" "}
          <ToolLink id="address-checksum">address checksum tool</ToolLink> gives the correct form.
        </P>
      </Section>

      <Section title="The same in code">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          In ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> and{" "}
          <C>.decode(types, data)</C> do the same with an array of type strings. In Solidity,{" "}
          <C>abi.encode(to, amount)</C> and <C>abi.decode(data, (address, uint256))</C>. To hash
          the encoded bytes, as in <C>keccak256(abi.encode(...))</C>, paste them into the{" "}
          <ToolLink id="keccak-hash">Keccak-256 tool</ToolLink> in Hex mode. More tools are in the{" "}
          <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I enter values in the ABI encoder?",
      answer:
        "Type the values as JSON separated by commas, in the order of the types, without outer brackets: for address,uint256 enter \"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", \"1000000000000000000\". Strings and addresses need double quotes, arrays and tuples are JSON arrays, and large integers should be quoted.",
    },
    {
      question: "Is this abi.encode or abi.encodePacked?",
      answer:
        "abi.encode. Every value takes at least one 32-byte word and dynamic types carry offsets and lengths. abi.encodePacked concatenates values without padding and is not supported by this tool.",
    },
    {
      question: "Why does decoding calldata give strange values?",
      answer:
        "The calldata still starts with the 4-byte function selector. The decoder then reads every word 4 bytes off, which gives values such as an address with leading zero bytes, without reporting an error. Remove the first 8 hex digits after 0x and decode again.",
    },
    {
      question: "Why does a large uint256 encode to a different number?",
      answer:
        "Unquoted numbers are parsed as JSON numbers, which are exact only up to 2^53. 123456789012345678901 becomes 123456789012345683968. Enter large integers as quoted decimal strings, for example \"123456789012345678901\".",
    },
    {
      question: "How do I build calldata for a contract call?",
      answer:
        "Encode the arguments here, then put the function's 4-byte selector in front of the encoded hex. For transfer(address,uint256) the selector is 0xa9059cbb, which you can compute with the function selector calculator.",
    },
  ],
};
