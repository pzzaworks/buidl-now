import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID generator: random v4 UUIDs online",
  features: [
    "Generate random version 4 UUIDs",
    "Bulk generation, 1 to 100 UUIDs at a time",
    "Cryptographically secure randomness via crypto.randomUUID()",
    "One UUID per line, copy all with one click",
  ],
  body: (
    <>
      <Section title="Generate UUIDs">
        <P>
          Enter how many UUIDs you need, from 1 to 100, and press <strong>Generate</strong>. One
          UUID appears in a single field; more appear one per line, ready to paste into code,
          fixtures, seed files or database rows. The copy button copies the whole list. A number
          above 100 is capped at 100, and 0 or an empty field gives one UUID.
        </P>
        <P>
          Every value is a random version 4 UUID from the browser&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>
          , which draws from a cryptographically secure random number generator. The UUIDs are
          created in your browser and are not sent or stored by the tool.
        </P>
      </Section>

      <Section title="What a v4 UUID looks like">
        <P>
          A UUID is 128 bits written as 32 hexadecimal digits in five groups, 8-4-4-4-12, for 36
          characters with the hyphens. In a version 4 UUID only two places are fixed:
        </P>
        <Pre label="Layout">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Parts of a v4 UUID"
          head={["Part", "In the example", "Meaning"]}
          rows={[
            ["First digit of group 3", <C key="v">4</C>, "Version 4: random"],
            [
              "First digit of group 4",
              <C key="y">a</C>,
              "Variant bits 10, so this digit is always 8, 9, a or b",
            ],
            ["The other 30 digits and the low 2 bits of y", "Random hex", "122 random bits"],
          ]}
        />
        <P>
          128 bits minus 4 version bits minus 2 variant bits leaves 122 random bits. Both fields
          are defined in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>, which replaced RFC
          4122 in 2024.
        </P>
      </Section>

      <Section title="Will two UUIDs ever collide?">
        <P>
          In theory yes, in practice no. With 2<sup>122</sup> possible values (about 5.32 ×
          10<sup>36</sup>), the birthday bound says you need roughly the square root of that many
          UUIDs before a repeat becomes likely:
        </P>
        <Pre label="Birthday bound">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          That is about 2.71 quintillion v4 UUIDs for a 50% chance of a single collision, or about
          86 years of generating one billion UUIDs every second. Even 103 trillion UUIDs keep the
          chance of any collision at about one in a billion.
        </P>
        <P>
          These numbers assume a good random source. A weak generator such as{" "}
          <C>Math.random()</C> can repeat far sooner, which is why this tool uses{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4 vs v7 vs v1 for database keys">
        <Table
          caption="UUID versions compared"
          head={["Version", "Built from", "Sorts by time", "Watch out for"]}
          rows={[
            ["v4", "122 random bits", "No", "Random inserts spread across a B-tree index"],
            [
              "v7",
              "48-bit Unix time in milliseconds, then random bits",
              "Yes",
              "Reveals when the ID was created",
            ],
            [
              "v1",
              "60-bit timestamp, clock sequence and node ID",
              "Not as text",
              "The node ID is often the MAC address",
            ],
          ]}
        />
        <P>
          v4 is the safe default for IDs that must reveal nothing. As a primary key in a B-tree
          index (PostgreSQL, MySQL InnoDB), though, each new random value lands on a random page,
          which costs page splits and cache misses on large tables. Version 7 starts with a
          timestamp, so new IDs land next to each other at the end of the index while staying
          unique across machines. RFC 9562 recommends v7 over v1 and v6 for new systems.
          PostgreSQL 18 ships a <C>uuidv7()</C> function and Python 3.14 adds{" "}
          <C>uuid.uuid7()</C>. This tool generates v4 only.
        </P>
      </Section>

      <Section title="UUID vs GUID vs Nano ID">
        <P>
          GUID (globally unique identifier) is Microsoft&apos;s name for the same 128-bit value,
          and RFC 9562 notes that UUIDs are also known as GUIDs. Microsoft tools often print GUIDs in
          uppercase or wrapped in braces, and the Windows <C>GUID</C> structure stores the first
          three groups in little-endian byte order, but the text form identifies the same value.
        </P>
        <P>
          When 36 characters is too long for a URL or a short code, use{" "}
          <ToolLink id="nanoid-generator">shorter URL-safe IDs</ToolLink>: a default Nano ID has
          21 characters from a 64-symbol alphabet, which is 126 random bits. To fingerprint
          content instead of naming it, use a{" "}
          <ToolLink id="hash-generator">hash generator</ToolLink>.
        </P>
      </Section>

      <Section title="Generate a UUID in code">
        <Pre label="JavaScript / TypeScript (browsers, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          In browsers <C>crypto.randomUUID()</C> needs a secure context (HTTPS or localhost).
          Older Node.js versions export it from <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate a UUID online?",
      answer:
        "Leave the count at 1 and press Generate UUID, then copy the value. The UUID is a random version 4 value created in your browser.",
    },
    {
      question: "Are UUID v4 values unique?",
      answer:
        "Not guaranteed, but a collision is extremely unlikely. A v4 UUID has 122 random bits, so you would need about 2.71 quintillion of them for a 50% chance of one duplicate, as long as the random source is cryptographically secure.",
    },
    {
      question: "What is the difference between UUID v4 and v7?",
      answer:
        "v4 is fully random apart from the version and variant bits. v7 starts with a 48-bit Unix timestamp in milliseconds, so v7 IDs sort by creation time and index better as database keys, but they reveal when they were made.",
    },
    {
      question: "Is a UUID the same as a GUID?",
      answer:
        "Yes. GUID is Microsoft's name for the same 128-bit identifier. Microsoft tools may show it in uppercase or in braces, but the value is the same.",
    },
    {
      question: "Can I generate UUIDs in bulk?",
      answer:
        "Yes. Set the count to any number from 1 to 100 and press Generate UUIDs. They appear one per line and the copy button copies the whole list.",
    },
    {
      question: "Is a v4 UUID safe to use as a secret token?",
      answer:
        "Not as your only protection. Values from crypto.randomUUID() are hard to guess, but RFC 9562 warns against assuming UUIDs are hard to guess and against using them as security capabilities. For session tokens or API keys, use a dedicated random token generator and treat the token as a secret.",
    },
  ],
};
