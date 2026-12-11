import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Text to hex and hex to text converter",
  features: [
    "Encode text as lowercase hexadecimal, two digits per ASCII character",
    "Decode hex back to text",
    "Accepts a 0x prefix and spaces or line breaks between bytes",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert text to hex and back">
        <P>
          Choose <strong>Encode (Text → Hex)</strong> or <strong>Decode (Hex → Text)</strong>,
          paste your input and press <strong>Encode to Hex</strong> or{" "}
          <strong>Decode to Text</strong>. The result appears below with a copy button. Switching
          mode clears the result, and <strong>Reset</strong> clears both boxes.
        </P>
        <Table
          caption="Hex conversion examples"
          head={["Mode", "Input", "Result"]}
          rows={[
            ["Encode", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Encode", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Decode", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Decode", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Decode", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Encoded output is lowercase with no separators and no <C>0x</C> prefix. When decoding,
          spaces, tabs and line breaks are removed first, so a hex dump split into byte pairs or
          lines decodes the same way, and a leading <C>0x</C> is accepted.
        </P>
      </Section>

      <Section title="How hex encoding works">
        <P>
          Hexadecimal is base 16: the digits <C>0-9</C> and the letters <C>a-f</C>. One hex
          digit holds 4 bits, so two digits describe one byte, from <C>00</C> to <C>ff</C>. In
          ASCII every character is one byte: <C>H</C> is 72, which is <C>48</C> in hex, and{" "}
          <C>e</C> is 101, which is <C>65</C>. Writing those bytes one after another gives{" "}
          <C>48656c6c6f</C> for <C>Hello</C>. A space is <C>20</C> and a line feed is{" "}
          <C>0a</C>.
        </P>
        <P>
          The full mapping is in the <ToolLink id="ascii-table">ASCII table</ToolLink>, and{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> is the original ASCII
          standard for network use.
        </P>
      </Section>

      <Section title="ASCII only: what happens with other characters">
        <P>
          The tool converts one character at a time using its JavaScript character code, not its
          UTF-8 bytes. For ASCII the two are the same, so English text, code, JSON and most
          identifiers round-trip exactly. For anything else the result differs from what UTF-8
          tools such as <C>xxd</C>, Node.js or viem produce:
        </P>
        <Table
          caption="Non-ASCII characters compared with UTF-8 hex"
          head={["Input", "This tool", "UTF-8 hex"]}
          rows={[
            [<C key="i">é</C>, <C key="t">e9</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="t">20ac</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="t">d83d</C>, <C key="u">f09f9880</C>],
          ]}
        />
        <P>
          Characters above U+00FF produce four hex digits instead of two, and emoji lose half
          their value, so those results do not decode back to the original. Decoding works the
          same way in reverse: each byte becomes one character, so UTF-8 hex for{" "}
          <C>é</C>, <C>c3a9</C>, decodes to <C>Ã©</C>. Use this tool for ASCII text, and convert
          other text with a UTF-8 aware function in code.
        </P>
      </Section>

      <Section title="Input the decoder rejects">
        <P>Decoding fails and leaves the result empty, without an error message, when:</P>
        <List>
          <Item>
            the hex has an odd number of digits, such as <C>48656c6c6</C>, usually a missing
            leading zero or a copy that was cut off;
          </Item>
          <Item>
            it contains anything other than hex digits and whitespace, such as the colons in{" "}
            <C>48:65</C> or the <C>G</C> in <C>4G</C>;
          </Item>
          <Item>
            the prefix is an uppercase <C>0X</C>; only a lowercase <C>0x</C> is removed.
          </Item>
        </List>
      </Section>

      <Section title="Hex strings in Web3">
        <P>
          Ethereum tooling writes bytes as <C>0x</C>-prefixed hex, so short text often shows up
          as hex in calldata, event data, storage slots and <C>bytes32</C> values. Pasting{" "}
          <C>0x48656c6c6f</C> here shows <C>Hello</C>. In Solidity, <C>bytes(&quot;Hello&quot;)</C>{" "}
          is that same <C>0x48656c6c6f</C>.
        </P>
        <P>
          A <C>bytes32</C> value is right-padded with zero bytes, which decode to invisible NUL
          characters; trim the trailing <C>00</C> pairs first. In code, use a UTF-8 aware helper:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert messages are ABI-encoded, not plain hex text; decode them with the{" "}
          <ToolLink id="revert-reason-decoder">revert reason decoder</ToolLink>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The conversion runs in your browser. The tool sends nothing over the network and stores
          nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="binary-text">Binary to text</ToolLink> shows the same bytes as 0s and 1s,
            with UTF-8 support.
          </Item>
          <Item>
            <ToolLink id="number-base">Number base converter</ToolLink> for single numbers in hex,
            decimal and binary.
          </Item>
          <Item>
            <ToolLink id="base64-text">Base64 encoder</ToolLink> for a more compact text encoding
            of bytes.
          </Item>
          <Item>
            <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> for hashing text or hex input.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert hex to text?",
      answer:
        "Choose Decode (Hex → Text), paste the hex and press Decode to Text. Spaces, line breaks and a leading 0x are accepted, so 0x48656c6c6f and 48 65 6c 6c 6f both decode to Hello.",
    },
    {
      question: "What is Hello in hex?",
      answer: "48656c6c6f. Each ASCII character is one byte, written as two hex digits: 48 65 6c 6c 6f.",
    },
    {
      question: "Why does decoding give strange characters like Ã©?",
      answer:
        "The hex holds UTF-8 bytes for a non-ASCII character, and this tool turns each byte into a separate character. It is exact for ASCII text only.",
    },
    {
      question: "Why is the result empty when I decode?",
      answer:
        "The input has an odd number of hex digits, contains characters other than 0-9, a-f and whitespace, or starts with an uppercase 0X. Fix the input and decode again.",
    },
  ],
};
