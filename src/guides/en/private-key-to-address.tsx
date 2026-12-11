import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Private key to Ethereum address",
  features: [
    "Derives the checksummed Ethereum address of a secp256k1 private key",
    "Accepts 64 hex characters with or without the 0x prefix",
    "Masked key field",
    "Generates a random 32-byte key with crypto.getRandomValues",
    "Explains invalid format and out-of-range keys",
    "Runs in the browser without a network request",
  ],
  body: (
    <>
      <Section title="Get the address of a private key">
        <P>
          Paste a private key into <strong>Private Key (hex)</strong> and press{" "}
          <strong>Convert to Address</strong>. The address appears in{" "}
          <strong>Public Address</strong>, in EIP-55 checksum form and with a copy button. The key
          field is a password field, so the key is masked on screen.
        </P>
        <P>
          <strong>Generate Random</strong> fills the field with 32 random bytes from the
          browser&apos;s <C>crypto.getRandomValues</C>. It does not convert them: press{" "}
          <strong>Convert to Address</strong> to see the address. <strong>Reset</strong> clears
          the key and the result.
        </P>
        <P>
          Try it with the demo key 1, the smallest valid private key. It is a trivially guessable
          demo key: anyone can sign with it and bots empty any funds sent to its address within
          seconds, so it must never hold funds. Use it only to learn and test.
        </P>
        <Pre label="Demo key 1 (never send funds to it)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="How the address is derived">
        <P>
          An Ethereum private key is a 256-bit number <C>k</C> with <C>1 ≤ k &lt; n</C>, where{" "}
          <C>n</C> is the order of the{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> curve (SEC 2). The address
          follows in three steps:
        </P>
        <List ordered>
          <Item>
            <strong>Public key.</strong> Multiply the curve&apos;s generator point by <C>k</C>.
            The result is a point (x, y), usually written uncompressed as <C>0x04</C> followed by
            the 32-byte x and the 32-byte y.
          </Item>
          <Item>
            <strong>Hash.</strong> Take Keccak-256 of the 64 bytes of x and y, without the{" "}
            <C>0x04</C> prefix.
          </Item>
          <Item>
            <strong>Address.</strong> Keep the last 20 bytes of the hash and write them with the{" "}
            <ToolLink id="address-checksum">EIP-55 checksum</ToolLink>.
          </Item>
        </List>
        <Pre label="Key 1 step by step">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          With <C>k = 1</C> the public key is the generator point itself, which is why its x
          coordinate, <C>79be667e...</C>, appears in the secp256k1 specification.
        </P>
        <P>
          Each step is one-way. You can go from key to address, but not back: an address reveals
          neither the public key (until the account signs something) nor the private key. The tool
          does all three steps with viem&apos;s <C>privateKeyToAddress</C>.
        </P>
      </Section>

      <Section title="What the tool accepts and the errors it shows">
        <Table
          head={["Input", "Result"]}
          rows={[
            ["64 hex characters, with or without 0x, lowercase or uppercase digits", "The address"],
            ["Empty field", <C key="e">Error: Please enter a private key</C>],
            [
              "Wrong length, a non-hex character, a capital 0X prefix or a leading space",
              <C key="e">
                Error: Invalid private key format. Must be 64 hex characters (with or without 0x
                prefix)
              </C>,
            ],
            ["Zero, or a number at or above the curve order n", "The library's range error, below"],
          ]}
        />
        <P>
          Not every 64-character hex string is a key. All zeros, or any value from <C>n</C> up to{" "}
          <C>0xff...ff</C>, is rejected with the error from the underlying secp256k1 library, which
          prints n in decimal:
        </P>
        <Pre label="Key 0x00...00">{`
Error: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          In hex, n is{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. A random 32-byte
          value lands outside the range with a probability of about 1 in 2<sup>128</sup>, so in
          practice only hand-made values hit this error.
        </P>
        <SubSection title="What it does not accept">
          <P>
            The tool takes a raw key only. A seed phrase goes through BIP-32 derivation first; use
            the <ToolLink id="multi-chain-address-deriver">multi-chain address deriver</ToolLink>{" "}
            for that. Encrypted keystore JSON files, Bitcoin WIF keys and extended keys (
            <C>xprv</C>) are not supported, and the tool shows the address only, not the public
            key.
          </P>
        </SubSection>
      </Section>

      <Section title="Private key safety">
        <List>
          <Item>
            Whoever has the key controls the account on every EVM chain. There is no reset and no
            support line.
          </Item>
          <Item>
            Never paste a key that holds real funds into a website you have not audited, this one
            included. The tool runs in your browser and sends nothing, but browser extensions,
            clipboard managers and malware can read what you paste.
          </Item>
          <Item>
            For a real key, derive the address offline: in code with a library such as viem, on a
            machine you trust, with the key read from the environment rather than written in the
            source.
          </Item>
          <Item>
            A key typed into a web page, a chat, a screenshot or a git commit should be treated as
            leaked: move the funds to a new account.
          </Item>
          <Item>
            Keys from <strong>Generate Random</strong> are fine for test accounts, but they exist
            only in this page; nothing saves them.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Privacy and related tools">
        <P>
          The derivation runs entirely in your browser. The tool makes no network request, does
          not store the key and does not look the address up on any chain.
        </P>
        <P>
          To sign and check messages with a test account, see the{" "}
          <ToolLink id="signature-verifier">signature verifier</ToolLink>. To make a test seed
          phrase, use the <ToolLink id="mnemonic-generator">BIP39 mnemonic generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I get an Ethereum address from a private key?",
      answer:
        "Compute the secp256k1 public key of the private key, hash its 64 bytes with Keccak-256 and keep the last 20 bytes. The tool does this when you paste a 64-character hex key and press Convert to Address, and it writes the result in EIP-55 checksum form.",
    },
    {
      question: "Is it safe to paste my private key into this tool?",
      answer:
        "The tool runs in your browser and makes no network request, but you should still never paste a key that holds real funds into any website you have not audited. Use test keys here and derive real addresses offline with a library on a trusted machine.",
    },
    {
      question: "Why is my private key rejected?",
      answer:
        "The tool expects exactly 64 hex characters with an optional lowercase 0x prefix and no spaces. A key of all zeros or a value at or above the secp256k1 curve order is also rejected, because it is not a valid private key.",
    },
    {
      question: "Can I get the private key back from an address?",
      answer:
        "No. The address is the end of a chain of one-way steps: elliptic-curve multiplication and a Keccak-256 hash. Neither can be reversed in practice.",
    },
  ],
};
