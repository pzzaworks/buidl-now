import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Random string generator: tokens, hex and API keys",
  features: [
    "Alphanumeric, Hex, Numeric and Custom character sets",
    "Custom set built from lowercase, uppercase, numbers and symbols",
    "Length from 1 to 512 characters, 32 by default",
    "Bulk generation, 1 to 100 strings at a time",
    "Uniform random characters from crypto.getRandomValues, without modulo bias",
  ],
  body: (
    <>
      <Section title="Generate random strings">
        <P>
          Pick a <strong>Character Type</strong>, set <strong>Length (1-512)</strong> and{" "}
          <strong>Number of Strings (1-100)</strong>, then press <strong>Generate String</strong>{" "}
          (or <strong>Generate Strings</strong> when you ask for more than one). One string
          appears in a single field with a copy button; several appear one per line, and the copy
          button copies them all.
        </P>
        <P>
          The length starts at 32. Both fields take whole numbers only: a length of 0, an empty
          field or a value above 512 shows{" "}
          <strong>Length must be a whole number from 1 to 512.</strong> under the field, and the
          count shows <strong>Number of strings must be a whole number from 1 to 100.</strong>{" "}
          the same way. While a field is invalid, pressing the button generates nothing and
          clears any earlier output.
        </P>
      </Section>

      <Section title="Character sets">
        <Table
          caption="Character types, their characters and the entropy per character"
          head={["Character Type", "Characters", "Pool size", "Bits per character"]}
          rows={[
            ["Alphanumeric (default)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numeric", <C key="c">0-9</C>, "10", "3.32"],
            ["Custom, all four ticked", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Custom</strong> shows four checkboxes under <strong>Include Characters</strong>:{" "}
          Lowercase, Uppercase and Numbers start ticked, Symbols does not. The symbol set is the
          26 characters <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. Hex output is lowercase and has no{" "}
          <C>0x</C> prefix.
        </P>
        <P>
          Every character is drawn with{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , and draws that would make some characters more likely than others are rejected and
          redrawn, so each character in the set has exactly the same chance. This is the same
          generator the <ToolLink id="password-generator">password generator</ToolLink> uses.
        </P>
      </Section>

      <Section title="How long should a token be?">
        <P>
          Entropy is length × bits per character. 128 bits is a common target for tokens that
          must not be guessed, and the{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          asks for at least 64 bits in a session ID.
        </P>
        <Table
          caption="Common lengths and their entropy"
          head={["Setting", "Entropy", "Typical use"]}
          rows={[
            ["Numeric, 6 characters", "about 19.9 bits", "One-time codes, only with rate limiting"],
            ["Hex, 32 characters", "128 bits (16 bytes)", "Request IDs, CSRF tokens"],
            ["Alphanumeric, 22 characters", "about 131 bits", "Shortest alphanumeric string above 128 bits"],
            ["Alphanumeric, 32 characters (default)", "about 190.5 bits", "API keys, session tokens"],
            ["Hex, 64 characters", "256 bits (32 bytes)", "Signing secrets, encryption keys in config"],
          ]}
        />
        <P>
          Two hex characters make one byte, so when a library asks for a 32-byte secret in hex,
          generate 64 hex characters.
        </P>
      </Section>

      <Section title="Edge cases">
        <List>
          <Item>
            <strong>Leading zeros.</strong> Numeric and Hex strings can start with <C>0</C>. Store
            them as text; saving <C>000123</C> in an integer column or a spreadsheet turns it into{" "}
            <C>123</C>.
          </Item>
          <Item>
            <strong>Symbols in config files.</strong> <C>$</C>, <C>#</C> and <C>&amp;</C> can be
            read as variables, comments or separators in shells, <C>.env</C> files and URLs.
            Alphanumeric or Hex avoids that.
          </Item>
          <Item>
            <strong>Empty Custom set.</strong> With every box unticked there is nothing to draw
            from, so the tool shows{" "}
            <strong>Select at least one character set to generate a string.</strong> and
            generates nothing until you tick a box.
          </Item>
          <Item>
            <strong>Not unique by construction.</strong> Random strings are unique only in
            practice, and short ones repeat sooner than you expect. For IDs, add a unique
            constraint or use the <ToolLink id="uuid-generator">UUID generator</ToolLink> or the{" "}
            <ToolLink id="nanoid-generator">Nano ID generator</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="The same in code">
        <P>
          When a script or a deploy pipeline needs a secret, create it where it is used instead
          of copying it from a web page:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          Both print 64 hex characters, like the Hex type with a length of 64.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Strings are generated in your browser and are not sent to a server or stored. Reloading
          the page discards them, so copy what you need first. To fingerprint an existing value
          instead of creating a new one, use the{" "}
          <ToolLink id="hash-generator">hash generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate a random API key?",
      answer:
        "Choose Alphanumeric, keep the length at 32 and press Generate String. That gives about 190 bits of entropy. Choose Hex with a length of 64 if the system expects a 32-byte key in hex.",
    },
    {
      question: "Are the strings cryptographically secure?",
      answer:
        "Yes. Each character is drawn with crypto.getRandomValues, the browser's cryptographically secure random source, with rejection sampling so every character in the set is equally likely.",
    },
    {
      question: "How do I include symbols?",
      answer:
        "Choose Custom and tick Symbols. The symbol set is !@#$%^&*()_+-=[]{}|;:,.<>? and can be combined with lowercase, uppercase and numbers.",
    },
    {
      question: "How many strings can I generate at once?",
      answer:
        "Up to 100, each up to 512 characters long. They appear one per line and one copy button copies them all.",
    },
  ],
};
