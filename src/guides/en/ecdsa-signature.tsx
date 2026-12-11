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

const vRows = [
  ["1b / 1c", "27 / 28", "0 (even) / 1 (odd)", "personal_sign, EIP-712 and what Solidity's ecrecover expects"],
  ["00 / 01", "0 / 1", "0 (even) / 1 (odd)", "The raw y parity, as in typed (EIP-2930, EIP-1559) transactions"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "EIP-155 legacy transaction on chain 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA signature parser: split r, s and v",
  features: [
    "Splits a 65-byte Ethereum signature into r, s and v",
    "Shows y parity for v of 27/28 and 0/1, and the chain id for EIP-155 v values",
    "Accepts 64-byte signatures and shows their r and s halves",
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
          <C>Signature must be 64 or 65 bytes (128 or 130 hex characters)</C>. The tool only
          slices bytes: it does not check that r and s are valid curve values or that the
          signature belongs to any message.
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
          <C>v = chainId × 2 + 35 + yParity</C> for legacy transactions, and the tool applies
          that formula to every v other than 0, 1, 27 and 28. A single byte can only hold chain
          ids up to 110 (v = 255), so EIP-155 values for most networks never appear in a 65-byte
          signature. For values that are not EIP-155 at all, the formula gives meaningless
          output: v = 29 shows <C>0 (Chain ID: -3)</C> and v = 2 shows{" "}
          <C>1 (Chain ID: -17)</C>. Treat any v outside 0, 1, 27 and 28 in a message signature
          as a sign of a corrupted or misassembled signature.
        </P>
      </Section>

      <Section title="64-byte compact signatures (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> drops the v byte by
          storing the y parity in the top bit of s, which is always 0 in a canonical signature.
          The second 32 bytes are then called <C>yParityAndS</C>. The compact form of the example
          signature is r followed by:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          The tool accepts 64-byte input but does not decode EIP-2098. It shows the second half
          as <strong>Component: s</strong> unchanged, here <C>0xd6bd...</C>, with v as{" "}
          <C>Not present (64-byte signature)</C> and Y Parity as{" "}
          <C>Not present (requires 65-byte signature)</C>. To decode by hand: if the first hex
          digit of that half is 8 or higher, the y parity is 1 and you subtract 8 from that digit
          to get s (<C>d</C> becomes <C>5</C>, giving <C>0x56bd...</C>); otherwise the y parity
          is 0 and s is unchanged. A 64-byte value may also be plain r and s with the v simply
          lost, in which case try both parities.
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
          The tool does not flag a high s. The flipped twin of the example signature parses
          without a warning, showing s as{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v as{" "}
          <C>0x1b (27)</C> and Y Parity as <C>0 (even)</C>. A quick check by eye: an s whose
          first hex digit is 8 or higher is always high.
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
        "A 64-byte signature that stores the y parity in the top bit of s instead of a separate v byte. This tool shows a 64-byte input as r and s halves without decoding that bit; if the first hex digit of s is 8 or higher, the parity is 1 and the real s starts with that digit minus 8.",
    },
    {
      question: "Does this tool check for high-s or invalid signatures?",
      answer:
        "No. It only splits the bytes and interprets v. It does not check that s is in the lower half of the curve order, that r and s are valid, or that the signature matches any message.",
    },
  ],
};
