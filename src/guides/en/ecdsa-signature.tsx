import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (even) / 1 (odd)", "personal_sign, EIP-712 and what Solidity's ecrecover expects"],
  ["00 / 01", "0 / 1", "0 (even) / 1 (odd)", "The raw y parity, as in typed (EIP-2930, EIP-1559) transactions"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "EIP-155 legacy transaction on chain 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA signature parser: split r, s and v",
  features: [
    "Splits a 65-byte Ethereum signature into r, s and v",
    "Shows y parity for v of 27/28 and 0/1, and the chain id for EIP-155 v values of 35 and above",
    "Flags any other v value as invalid instead of guessing a chain id",
    "Decodes 64-byte EIP-2098 compact signatures into r, s, v and y parity",
    "Warns about high-s (EIP-2) signatures and shows the equivalent low-s signature",
    "Optional 0x prefix, surrounding whitespace ignored",
    "Parses as you type, without a network request",
  ],
  body: (
    <>
      <Section title="Split a signature into r, s and v">
        <P>
          Paste a signature into <strong>Signature (hex string)</strong>. The tool parses it as you
          type (the <strong>Parse</strong> button runs the same step again) and shows four fields:{" "}
          <strong>Component: r</strong>, <strong>Component: s</strong> and{" "}
          <strong>Component: v</strong>, each as hex, and <strong>Y Parity</strong>.{" "}
          <strong>Reset</strong> clears everything.
        </P>
        <P>
          Here is <C>Hello World!</C> signed with <C>personal_sign</C> by the demo private key{" "}
          <C>{demoKey}</C> (address <C>{demoAddress}</C>). Keys like this one are trivially
          guessable demo keys: anyone can sign with them, so never send funds to their
          addresses.
        </P>
        <Pre label="Input">{signature}</Pre>
        <Pre label="Output">{`
Component: r  ${r}
Component: s  ${s}
Component: v  0x1c (28)
Y Parity      1 (odd)
`}</Pre>
        <P>
          The <C>0x</C> prefix is optional and surrounding spaces and line breaks are ignored. A
          capital <C>0X</C> or any non-hex character gives <C>Invalid hex string</C>; any length
          other than 128 or 130 hex characters gives{" "}
          <C>Signature must be 64 or 65 bytes (128 or 130 hex characters)</C>. The tool checks
          that r and s are between 1 and n - 1 and flags a high s, but it does not check that
          the signature belongs to any message.
        </P>
      </Section>

      <Section title="What r, s and v are">
        <P>
          Ethereum signs with ECDSA on the{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> curve. The signer picks a
          one-time number k, computes the point k·G, and takes its x coordinate (mod n) as{" "}
          <strong>r</strong>. <strong>s</strong> binds r to the message hash and the private key.
          Each is 32 bytes. Given r and s alone, two public keys could have made the signature;{" "}
          <strong>v</strong> says which one, by recording whether the y coordinate of k·G is
          even or odd (the y parity). That is what lets <C>ecrecover</C> return an address from
          a hash and a signature.
        </P>
        <P>The 65-byte form is r, then s, then one v byte. The v byte comes in three styles:</P>
        <Table head={["v byte", "Decimal", "Y Parity shown", "Where you see it"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> sets{" "}
          <C>v = chainId × 2 + 35 + yParity</C> for legacy transactions, so only v of 35 or more
          carries a chain id: <C>chainId = (v - 35) &gt;&gt; 1</C> and the y parity is the lowest
          bit of <C>v - 35</C>. A single byte can only hold chain ids up to 110 (v = 255), so
          EIP-155 values for most networks never appear in a 65-byte signature. Any other v (2 to
          26 and 29 to 34) is not a valid recovery value. The tool shows Y Parity as{" "}
          <C>Unknown (invalid v)</C> and warns, for v = 29:{" "}
          <C>
            v = 29 is not a valid recovery value. Expected 27 or 28, 0 or 1, or an EIP-155 value of
            35 or more (chainId × 2 + 35 + y parity).
          </C>{" "}
          Such a v in a message signature usually means a corrupted or misassembled signature.
        </P>
      </Section>

      <Section title="64-byte compact signatures (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> drops the v byte by
          storing the y parity in the top bit of s, which is always 0 in a canonical (low-s)
          signature. The second 32 bytes are then called <C>yParityAndS</C>. Do not confuse this
          with a v of 0 or 1: that is a 65-byte signature carrying the raw y parity, not a compact
          one. The compact form of the example signature is r followed by:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          The tool decodes 64-byte input as EIP-2098. The top bit of the second word is the y
          parity, and clearing it gives s: here the first hex digit <C>d</C> becomes <C>5</C>, so{" "}
          <strong>Component: s</strong> shows <C>{s}</C>, <strong>Component: v</strong> shows{" "}
          <C>0x1c (28)</C> (27 + y parity, since a compact signature stores no v) and{" "}
          <strong>Y Parity</strong> shows <C>1 (odd)</C>: the same values as the 65-byte
          signature. A note above the fields repeats the raw <C>yParityAndS</C> word.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="Low s and malleability">
        <P>
          For every valid signature (r, s) there is a second one, (r, n − s) with the opposite
          parity, that recovers the same address. Since{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>, transactions must use the
          low value, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, and
          libraries such as OpenZeppelin&apos;s <C>ECDSA</C> reject a high s. Plain{" "}
          <C>ecrecover</C> does not.
        </P>
        <P>
          The tool flags a high s. The flipped twin of the example signature,{" "}
          <C>{highS}</C>, shows s as{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v as{" "}
          <C>0x1b (27)</C> and Y Parity as <C>0 (even)</C>, with the warning{" "}
          <C>
            High s: s is greater than n/2. EIP-2 rejects this form in transactions, and libraries
            such as OpenZeppelin&apos;s ECDSA reject it too. The low-s twin (n - s with the opposite
            y parity) recovers the same signer.
          </C>{" "}
          Below the fields, <strong>Normalized low-s signature</strong> shows the twin in the same
          format as the input, which here is the original signature again. The v byte flips within
          its style: 27 and 28 swap, 0 and 1 swap, and an EIP-155 v moves by one. With an invalid
          v the parity is unknown, so only the warning appears.
        </P>
      </Section>

      <Section title="Common mistakes and related tools">
        <List>
          <Item>
            <strong>Passing 0/1 to ecrecover.</strong> Solidity&apos;s <C>ecrecover</C> expects
            27 or 28; add 27 to a raw y parity first.
          </Item>
          <Item>
            <strong>Wrong byte order.</strong> The Ethereum 65-byte layout is r, s, v. Some APIs
            return the three as separate fields, and Bitcoin-style message signatures put the
            recovery byte first; rebuild the bytes in r, s, v order before pasting.
          </Item>
          <Item>
            <strong>Splitting in the wrong place.</strong> r is hex characters 1 to 64 after{" "}
            <C>0x</C>, s is 65 to 128 and v is 129 to 130. An extra byte anywhere shifts every
            field, which is why the tool rejects other lengths.
          </Item>
          <Item>
            <strong>Expecting the parser to verify.</strong> Parsing only splits bytes. To check
            who signed a message, use the{" "}
            <ToolLink id="signature-verifier">signature verifier</ToolLink>; to compute an
            EIP-712 digest, use the <ToolLink id="eip712-hasher">EIP-712 hash calculator</ToolLink>.
          </Item>
        </List>
        <P>
          The tool runs in your browser and makes no network request. A signature is public data
          that does not reveal the private key, so parsing one here is safe.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I split an Ethereum signature into r, s and v?",
      answer:
        "Take the 65-byte hex signature: r is the first 32 bytes, s the next 32 bytes and v the last byte. Paste it into the tool and it shows the three parts and the y parity. In viem, parseSignature does the same.",
    },
    {
      question: "What is the difference between v = 27/28 and v = 0/1?",
      answer:
        "Both encode the same y parity bit. 27 and 28 are the convention for personal_sign, EIP-712 and Solidity's ecrecover; 0 and 1 are the raw parity used in typed transactions. Add or subtract 27 to convert.",
    },
    {
      question: "What is an EIP-2098 compact signature?",
      answer:
        "A 64-byte signature that stores the y parity in the top bit of s instead of a separate v byte. The tool decodes it: the top bit gives the y parity, clearing it gives s, and v is shown as 27 plus the parity. A v of 0 or 1 in a 65-byte signature is the raw y parity, not EIP-2098.",
    },
    {
      question: "Does this tool check for high-s or invalid signatures?",
      answer:
        "Partly. It warns when s is above n/2 (forbidden by EIP-2) and shows the equivalent low-s signature, flags r or s outside 1 to n - 1, and flags a v that is not 0, 1, 27, 28 or 35 and above. It does not check that the signature matches any message; use the signature verifier for that.",
    },
  ],
};
