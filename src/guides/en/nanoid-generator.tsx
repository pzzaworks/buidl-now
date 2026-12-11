import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Nano ID generator: short URL-safe unique IDs",
  features: [
    "Nano IDs from the 64-character URL-safe alphabet",
    "Length from 1 to 128 characters, 21 by default",
    "Bulk generation, 1 to 100 IDs at a time",
    "Live collision estimate for the chosen length",
    "Cryptographically secure randomness via crypto.getRandomValues",
    "One ID per line, copy all with one click",
  ],
  body: (
    <>
      <Section title="Generate Nano IDs">
        <P>
          Set <strong>Length (1-128)</strong>, set <strong>Number of IDs (1-100)</strong> and
          press <strong>Generate Nanoid</strong> (the button reads{" "}
          <strong>Generate Nanoids</strong> when you ask for more than one). A single ID appears in
          one field; several appear one per line, and the copy button copies the whole list.
        </P>
        <P>
          Both fields take whole numbers only. A length of 0, an empty field, a decimal or a
          value above 128 shows <strong>Length must be a whole number from 1 to 128.</strong>{" "}
          under the field, and the count shows{" "}
          <strong>Number of IDs must be a whole number from 1 to 100.</strong> in the same way.
          While a field is invalid, pressing the button generates nothing and clears any earlier
          output.
        </P>
      </Section>

      <Section title="The alphabet and the randomness">
        <P>
          Every character comes from the same 64-symbol alphabet that the{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> library uses by default:{" "}
          <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>_</C> and <C>-</C>. That is the base64url set
          from <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, and all
          of it is in the unreserved set of{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, so an ID
          can go into a URL path or query string without percent-encoding.
        </P>
        <P>
          The tool has its own small implementation rather than loading the package. It fills a
          byte array from{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          and keeps the low 6 bits of each byte. Because 256 is an exact multiple of 64, every
          character is equally likely and there is no modulo bias. Each character carries exactly
          6 bits, so a 21-character ID has 126 random bits.
        </P>
      </Section>

      <Section title="How long should an ID be?">
        <P>
          The question is how many IDs you will create before two of them clash. Under the{" "}
          <strong>Length</strong> field the tool shows the answer for the length you entered,
          worked out from the alphabet size and the length. For the default 21 characters it reads:
        </P>
        <Pre label="Collision estimate at length 21">{`
About 1.3 × 10¹⁸ IDs give a 1% chance of a collision. At 1 million IDs per second, that takes 41.4 thousand years.
`}</Pre>
        <P>
          It uses the same birthday-bound formula as the{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext>: the
          number of IDs for a 1% chance of at least one collision is the square root of 2 ×
          2<sup>bits</sup> × ln(1 / 0.99). The estimate updates as you change the length:
        </P>
        <Table
          caption="Nano ID length, random bits and the tool's collision estimate"
          head={["Length", "Random bits", "IDs for a 1% chance of one collision", "Time at 1 million IDs per second"]}
          rows={[
            ["8", "48", "2.38 million", "2 seconds"],
            ["10", "60", "152 million", "3 minutes"],
            ["12", "72", "9.74 billion", "3 hours"],
            ["16", "96", "39.9 trillion", "1.26 years"],
            ["21 (default)", "126", "1.3 × 10¹⁸", "41.4 thousand years"],
            ["32", "192", "1.1 × 10²⁸", "356 trillion years"],
          ]}
        />
        <P>
          Short IDs clash quickly: 8 characters looks random but reaches a 1% collision chance
          after a few million IDs, so a short ID used as a database key needs a unique constraint
          and a retry on conflict. The calculator linked above also takes other alphabets and
          generation rates.
        </P>
      </Section>

      <Section title="Things to watch for">
        <List>
          <Item>
            <strong>IDs can start with <C>-</C> or <C>_</C>.</strong> An ID like{" "}
            <C>-abc…</C> passed to a command-line tool may be read as an option, so quote it or
            put it after <C>--</C>.
          </Item>
          <Item>
            <strong>Case matters.</strong> <C>aBc</C> and <C>abc</C> are different IDs. A
            case-insensitive column collation or file system folds them together and quietly cuts
            the number of possible values.
          </Item>
          <Item>
            <strong>Word selection.</strong> Many editors and terminals stop a double-click
            selection at <C>-</C>, so you may copy only half an ID. Use the copy button.
          </Item>
          <Item>
            <strong>Not sortable.</strong> Nano IDs are random, so they say nothing about creation
            order and spread inserts across a B-tree index, like UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID vs UUID">
        <P>
          A UUID v4 is 36 characters with hyphens and carries 122 random bits. A default Nano ID
          is 21 characters and carries 126, because each character holds 6 bits instead of a hex
          digit&apos;s 4. Pick a UUID when a database column, API or library expects that format,
          and a Nano ID when the value shows up in URLs, file names or anything a person reads.
          The <ToolLink id="uuid-generator">UUID generator</ToolLink> makes v4 UUIDs, and the{" "}
          <ToolLink id="random-string-generator">random string generator</ToolLink> covers other
          alphabets such as hex or digits only.
        </P>
        <Pre label="JavaScript (nanoid package)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Private by default">
        <P>
          IDs are generated in your browser. The tool does not send them anywhere or store them,
          and they are gone when you reload the page, so copy what you need first.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is a Nano ID?",
      answer:
        "A short random ID made of URL-safe characters: A-Z, a-z, 0-9, underscore and hyphen. The default length is 21 characters, which holds 126 random bits.",
    },
    {
      question: "Is a Nano ID shorter than a UUID?",
      answer:
        "Yes. A default Nano ID is 21 characters against 36 for a UUID with hyphens, and it has slightly more randomness: 126 bits against 122 for a UUID v4.",
    },
    {
      question: "How likely is a Nano ID collision?",
      answer:
        "At the default 21 characters you need about 1.3 × 10¹⁸ IDs for a 1% chance of a single collision, which takes 41.4 thousand years at 1 million IDs per second. Shorter IDs collide much sooner: at 8 characters the same 1% chance comes after about 2.38 million IDs. The tool shows this estimate under the Length field for whatever length you enter.",
    },
    {
      question: "Can I use a Nano ID in a URL?",
      answer:
        "Yes. Every character is in the unreserved set of RFC 3986, so the ID needs no percent-encoding in a path or query string.",
    },
    {
      question: "Can I generate many Nano IDs at once?",
      answer:
        "Yes. Set Number of IDs to any value from 1 to 100 and press Generate Nanoids. The IDs appear one per line and one copy button copies them all.",
    },
  ],
};
