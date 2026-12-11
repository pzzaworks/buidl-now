import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 Hash Calculator",
  features: [
    "Keccak-256 hash as used by Ethereum and Solidity's keccak256",
    "Text mode hashes the UTF-8 bytes of the input, even when it looks like hex",
    "Hex mode hashes raw bytes, with or without the 0x prefix, and rejects invalid hex",
    "Hash updates as you type; switching mode re-hashes the same input",
    "Copy the 32-byte hash with one click",
  ],
  body: (
    <>
      <Section title="Hash text or hex with Keccak-256">
        <P>
          Pick <strong>Text</strong> or <strong>Hex</strong> at the top, then type or paste into
          the <strong>Input</strong> box. The 32-byte hash appears in the{" "}
          <strong>Keccak-256 Hash</strong> field as you type, as a <C>0x</C>-prefixed hex string
          with a copy button. <strong>Hash</strong> recalculates, <strong>Reset</strong> clears
          the input and output, and switching between Text and Hex re-hashes what is already in
          the box under the new mode.
        </P>
        <P>
          The hash is computed in your browser with{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem&apos;s keccak256</Ext>, the same
          function Ethereum libraries use. Nothing is sent over the network, so it is safe to hash
          data you would not paste into a website that has a backend.
        </P>
      </Section>

      <Section title="Text mode and Hex mode">
        <P>
          A hash is computed over bytes, so the mode decides which bytes your input stands for.
          Text mode uses the UTF-8 encoding of the characters; Hex mode reads the input as hex
          digits, two per byte. The same eight characters give two different hashes:
        </P>
        <Table
          caption="Example inputs and their Keccak-256 hash"
          head={["Mode", "Input", "Keccak-256"]}
          rows={[
            ["Text", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Text", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Text", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          The second row is where function selectors come from: the first 4 bytes,{" "}
          <C>0xa9059cbb</C>, are the selector of <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Details of the hex parser">
          <List>
            <Item>
              The <C>0x</C> prefix is optional: <C>deadbeef</C> and <C>0xdeadbeef</C> give the same
              hash, and upper-case digits are accepted.
            </Item>
            <Item>
              Spaces and line breaks before and after the hex are ignored, but not inside it.
            </Item>
            <Item>
              Invalid hex is refused with an error and no hash. Something like <C>zz</C> or{" "}
              <C>0xde ad</C> (with a space) shows{" "}
              <em>
                Invalid hex. Use only the digits 0-9 and a-f, with an optional 0x prefix and no
                spaces. To hash this as a string, switch to Text.
              </em>
            </Item>
            <Item>
              An odd number of digits is refused too, because it is not a whole number of bytes:{" "}
              <C>0xabc</C> shows{" "}
              <em>
                Invalid hex: the input has an odd number of digits, so it is not a whole number of
                bytes. Add a leading 0 if you meant one.
              </em>{" "}
              Enter <C>0x0abc</C> to hash the bytes <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Text that looks like hex">
          <P>
            Text mode always hashes the characters you typed. The text <C>0xdeadbeef</C> is 10
            characters, so it gives{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, not the hash
            of the 4 bytes <C>0xd4fd4e18...</C> that Hex mode gives. Watch for this in code: viem&apos;s{" "}
            <C>toBytes</C> reads a string that starts with <C>0x</C> as hex, so use{" "}
            <C>stringToBytes</C> for text.
          </P>
        </SubSection>
        <SubSection title="Hashing empty input">
          <P>
            An empty box shows no hash. To get the hash of zero bytes, enter <C>0x</C>, which
            parses as empty data:
          </P>
          <Pre label="keccak256 of empty input">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            You will meet this value on chain: it is the code hash of an account that exists but
            has no code, as returned by <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 is not SHA3-256">
        <P>
          Ethereum adopted Keccak before NIST finished the SHA-3 standard.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, the final SHA-3,
          kept the{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak permutation</Ext> but changed the
          padding, so SHA3-256 and Keccak-256 return different hashes for the same input. Both are
          256 bits long, which makes the mix-up easy to miss:
        </P>
        <Table
          caption="Keccak-256 and SHA3-256 compared"
          head={["Input", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["empty", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity&apos;s{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          and the EVM&apos;s <C>KECCAK256</C> opcode (once called <C>SHA3</C>) are Keccak-256. A
          library function named <C>sha3_256</C>, or Node&apos;s{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C>, is the FIPS version and will not match
          Ethereum.
        </P>
      </Section>

      <Section title="Where Ethereum uses Keccak-256">
        <List>
          <Item>
            <strong>Function and error selectors</strong>: the first 4 bytes of the hash of the
            signature. The <ToolLink id="function-selector">function selector calculator</ToolLink>{" "}
            does the slicing for you.
          </Item>
          <Item>
            <strong>Event topics</strong>: topic0 of a log is the full hash of the event
            signature; see the <ToolLink id="event-topic">event topic calculator</ToolLink>.
          </Item>
          <Item>
            <strong>Addresses</strong>: an account address is the last 20 bytes of the hash of its
            public key (<ToolLink id="private-key-to-address">private key to address</ToolLink>),
            and the EIP-55 checksum capitalises letters based on the hash of the lower-case address
            (<ToolLink id="address-checksum">address checksum</ToolLink>).
          </Item>
          <Item>
            <strong>Storage slots</strong>: a mapping value lives at the hash of the key and the
            mapping&apos;s slot (<ToolLink id="contract-storage-slot">storage slot calculator</ToolLink>).
          </Item>
          <Item>
            <strong>Signatures and deployments</strong>: EIP-712 typed data (
            <ToolLink id="eip712-hasher">EIP-712 hasher</ToolLink>) and CREATE2 addresses (
            <ToolLink id="create2-address-predictor">CREATE2 predictor</ToolLink>) are built from
            nested Keccak-256 hashes.
          </Item>
        </List>
      </Section>

      <Section title="Reproduce keccak256(abi.encode(...))">
        <P>
          Solidity hashes bytes, so to match <C>keccak256(abi.encode(a, b))</C> you have to hash the
          same bytes the contract does. Encode the values first, then hash the result in Hex mode.
          For example, the storage slot of <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C>{" "}
          for a <C>mapping(address =&gt; uint256)</C> at slot 0:
        </P>
        <List ordered>
          <Item>
            In the <ToolLink id="abi-encoder">ABI encoder</ToolLink>, encode types{" "}
            <C>address,uint256</C> with values{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Paste the encoded data here in Hex mode.</Item>
        </List>
        <Pre label="Encoded key and slot, then the hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> concatenates values without padding, so its bytes and its hash
          differ from <C>abi.encode</C>. Build packed bytes by hand (for a <C>string</C>, Text mode
          gives the same bytes) and watch for collisions: <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C>{" "}
          and <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> are the same bytes and hash.
        </P>
      </Section>

      <Section title="Common mistakes">
        <List>
          <Item>
            <strong>Hashing hex as text.</strong> <C>deadbeef</C> and <C>0xdeadbeef</C> in Text
            mode are 8 and 10 characters, not 4 bytes. Use Hex mode for data that is already
            bytes.
          </Item>
          <Item>
            <strong>Invisible characters.</strong> Case, spaces and a trailing line break all
            change the hash: <C>hello</C> gives <C>0x1c8aff95...</C>, <C>Hello</C> gives{" "}
            <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Compute it in code">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          In ethers v6, <C>id(text)</C> is <C>keccak256(toUtf8Bytes(text))</C>, and{" "}
          <C>keccak256(bytesLike)</C> hashes bytes. In Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          For MD5, SHA-1 and SHA-256 checksums, use the{" "}
          <ToolLink id="hash-generator">hash generator</ToolLink>. More tools for contract work
          are in the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Is Keccak-256 the same as SHA-3?",
      answer:
        "No. Ethereum uses the original Keccak-256, while SHA3-256 from FIPS 202 uses different padding, so the two give different hashes for the same input. For example the hash of empty input is 0xc5d24601...5d85a470 with Keccak-256 and a7ffc6f8...80f8434a with SHA3-256.",
    },
    {
      question: "Should I hash my input as text or as hex?",
      answer:
        "Use Text for strings such as function signatures or messages, which are hashed as UTF-8. Use Hex for data that is already bytes, such as ABI-encoded values or an address, because the hex digits then stand for bytes rather than characters.",
    },
    {
      question: "What is the Keccak-256 hash of an empty string?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. In this tool, an empty box shows nothing, so enter 0x to hash zero bytes. The same value is the code hash of an existing account with no code.",
    },
    {
      question: "How do I match Solidity's keccak256(abi.encode(...)) here?",
      answer:
        "Encode the values with the ABI encoder using the same types the contract uses, then paste the encoded hex into this tool in Hex mode. For abi.encodePacked, build the unpadded bytes instead, because packed and standard encodings hash differently.",
    },
  ],
};
