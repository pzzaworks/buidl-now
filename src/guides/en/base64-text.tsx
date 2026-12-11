import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Base64 encode and decode text",
  features: [
    "Encode text to standard Base64 as UTF-8",
    "Decode Base64 back to UTF-8 text, including accents, CJK and emoji",
    "Accepts Base64 without padding and with spaces or line breaks",
    "Clear error messages for invalid Base64 and binary data",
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
          Decoding is forgiving: spaces and line breaks are ignored, and missing <C>=</C>{" "}
          padding is accepted, so wrapped Base64 from an email or a PEM file decodes as is.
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

      <Section title="Accents, other scripts and emoji">
        <P>
          Base64 encodes bytes, so text has to be turned into bytes first. The tool uses UTF-8,
          the same as JavaScript&apos;s TextEncoder, Python, Node.js and the <C>base64</C>{" "}
          command, so its output matches theirs:
        </P>
        <Table
          caption="UTF-8 examples"
          head={["Text", "UTF-8 bytes", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Decoding reads the bytes back as UTF-8, so <C>Y2Fmw6k=</C> decodes to <C>café</C> and{" "}
          <C>8J+YgA==</C> to <C>😀</C>. The same conversion in code:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Errors">
        <List>
          <Item>
            <strong>URL-safe Base64.</strong> The base64url variant (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 section 5</Ext>
            ), used in JWTs and many URLs, writes <C>-</C> and <C>_</C> instead of <C>+</C> and{" "}
            <C>/</C>. This tool only accepts the standard alphabet, so <C>PDw_Pz8-Pg==</C> shows
            &quot;Invalid Base64&quot; while <C>PDw/Pz8+Pg==</C> decodes to{" "}
            <C>{"<<???>>"}</C>. Replace the two characters first, or use the{" "}
            <ToolLink id="jwt-decoder">JWT decoder</ToolLink> for tokens.
          </Item>
          <Item>
            <strong>Invalid characters or length.</strong> Characters outside the alphabet, such
            as <C>$</C>, or a length that leaves a single dangling character, such as <C>A</C>,
            show the same &quot;Invalid Base64&quot; message.
          </Item>
          <Item>
            <strong>Binary data.</strong> If the Base64 holds bytes that are not UTF-8 text, such
            as a PNG header (<C>iVBORw0KGgo=</C>) or Latin-1 text (<C>6Q==</C> is <C>é</C> as a
            single byte), the tool says the bytes are not valid UTF-8 text instead of showing
            garbled characters. Use the{" "}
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
      question: "Does it handle accents and emoji?",
      answer:
        "Yes. Text is encoded as UTF-8, so é becomes w6k= and 😀 becomes 8J+YgA==, the same as Node.js, Python and the base64 command. Decoding reads the bytes back as UTF-8; if they are not valid UTF-8, the tool says so instead of showing garbled characters.",
    },
    {
      question: "Does this tool support URL-safe Base64?",
      answer:
        "No. It accepts the standard alphabet with + and /. Replace - with + and _ with / before decoding base64url input.",
    },
  ],
};
