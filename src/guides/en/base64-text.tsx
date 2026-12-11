import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Base64 encode and decode text",
  features: [
    "Encode text to standard Base64",
    "Decode Base64 back to text",
    "Accepts Base64 without padding and with spaces or line breaks",
    "Uses the browser's built-in btoa() and atob()",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Encode or decode Base64">
        <P>
          Choose <strong>Encode</strong> or <strong>Decode</strong> at the top, paste your input
          and press the button under the field, which carries the same name. The result appears
          in the lower box with a copy button. Switching mode clears the result;{" "}
          <strong>Reset</strong> clears both boxes.
        </P>
        <Table
          caption="Base64 examples"
          head={["Mode", "Input", "Result"]}
          rows={[
            ["Encode", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Decode", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Decode, no padding", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Decode, with a space", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          The conversion uses the browser&apos;s own{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Window/btoa">btoa()</Ext>{" "}
          and{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Window/atob">atob()</Ext>{" "}
          functions. Decoding is forgiving: spaces and line breaks are ignored, and missing{" "}
          <C>=</C> padding is accepted, so wrapped Base64 from an email or a PEM file decodes
          as is.
        </P>
      </Section>

      <Section title="How Base64 works">
        <P>
          Base64, defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, writes
          binary data with 64 safe characters: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> and{" "}
          <C>/</C>. It takes the input 3 bytes (24 bits) at a time and writes them as 4 characters
          of 6 bits each. When the input length is not a multiple of 3, the last group is padded
          with one or two <C>=</C> signs.
        </P>
        <P>
          The output is therefore about a third larger than the input. <C>Hello, World!</C> is 13
          bytes and becomes 20 characters: four full groups of 3 bytes, then one leftover byte
          written as 2 characters plus <C>==</C>.
        </P>
        <P>
          Base64 is an encoding, not encryption. Anyone can decode it, so it does not hide
          passwords, API keys or personal data. It exists to carry bytes through channels built
          for text: email attachments (MIME), data URLs, JSON fields, HTTP Basic auth headers and
          PEM certificates.
        </P>
      </Section>

      <Section title="Non-ASCII text: read this first">
        <P>
          <C>btoa()</C> and <C>atob()</C> work on one byte per character. That is exact for plain
          ASCII, which covers English text, code, JSON and most tokens. For other characters the
          tool behaves differently from most programming languages, which encode text as UTF-8
          first:
        </P>
        <List>
          <Item>
            <strong>Latin-1 letters are encoded as one byte.</strong> <C>é</C> becomes{" "}
            <C>6Q==</C> here, while UTF-8 based encoders (JavaScript with TextEncoder, Python,
            Node.js, the <C>base64</C> command) give <C>w6k=</C>.
          </Item>
          <Item>
            <strong>Other characters cannot be encoded.</strong> For text containing <C>€</C>,
            emoji, Cyrillic or CJK characters the result stays empty, without an error message.
          </Item>
          <Item>
            <strong>UTF-8 Base64 decodes to garbled text.</strong> Decoding <C>w6k=</C> shows{" "}
            <C>Ã©</C> instead of <C>é</C>, and <C>Y2Fmw6k=</C> shows <C>cafÃ©</C>. The bytes are
            right, but each one is displayed as its own character.
          </Item>
        </List>
        <P>For UTF-8 text, encode in code instead:</P>
        <Pre label="JavaScript (browser)">{`
const bytes = new TextEncoder().encode("café");
const b64 = btoa(String.fromCharCode(...bytes)); // "Y2Fmw6k="
`}</Pre>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Other common errors">
        <List>
          <Item>
            <strong>URL-safe Base64.</strong> The base64url variant (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 section 5</Ext>
            ), used in JWTs and many URLs, writes <C>-</C> and <C>_</C> instead of <C>+</C> and{" "}
            <C>/</C>. This tool only accepts the standard alphabet, so <C>PDw_Pz8-Pg==</C> gives
            no result while <C>PDw/Pz8+Pg==</C> decodes to <C>{"<<???>>"}</C>. Replace the two
            characters first, or use the <ToolLink id="jwt-decoder">JWT decoder</ToolLink> for
            tokens.
          </Item>
          <Item>
            <strong>Invalid characters or length.</strong> Characters outside the alphabet, such
            as <C>$</C>, or a length that leaves a single dangling character, make decoding fail.
            The result box then stays empty.
          </Item>
          <Item>
            <strong>Binary data.</strong> If the Base64 holds an image, a PDF or compressed data,
            the decoded text is unreadable. Use the{" "}
            <ToolLink id="image-base64">image to Base64 converter</ToolLink> for images.
          </Item>
        </List>
      </Section>

      <Section title="Private by default">
        <P>
          Encoding and decoding run in your browser. The tool sends nothing over the network and
          stores nothing. Base64 often wraps credentials, such as Basic auth headers, so it is
          worth knowing that decoding them here does not expose them, as long as you trust the
          device you are on.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="hex-text">Text to hex</ToolLink> and{" "}
            <ToolLink id="binary-text">text to binary</ToolLink> show the same bytes in other
            notations.
          </Item>
          <Item>
            <ToolLink id="url-encoder">URL encoder</ToolLink> for percent-encoding query values.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder">JWT decoder</ToolLink> for tokens made of base64url
            segments.
          </Item>
          <Item>
            <ToolLink id="hash-generator">Hash generator</ToolLink> when you need a fingerprint
            rather than a reversible encoding.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I decode a Base64 string?",
      answer:
        "Choose Decode, paste the Base64 and press Decode. For example, SGVsbG8sIFdvcmxkIQ== decodes to Hello, World!. Spaces, line breaks and missing padding are accepted.",
    },
    {
      question: "Is Base64 encryption?",
      answer:
        "No. Base64 is a reversible encoding with no key. Anyone can decode it, so it must not be used to protect secrets.",
    },
    {
      question: "Why does Base64 end with = or ==?",
      answer:
        "Base64 encodes 3 bytes as 4 characters. When the input length is not a multiple of 3, the last group is padded with one or two = signs.",
    },
    {
      question: "Why does decoding show characters like Ã©?",
      answer:
        "The Base64 contains UTF-8 text, and this tool shows each decoded byte as a separate character. Plain ASCII decodes correctly; for UTF-8 text with accents or emoji, decode with TextEncoder and TextDecoder in JavaScript or Buffer in Node.js.",
    },
    {
      question: "Does this tool support URL-safe Base64?",
      answer:
        "No. It accepts the standard alphabet with + and /. Replace - with + and _ with / before decoding base64url input.",
    },
  ],
};
