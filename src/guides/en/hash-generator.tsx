import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Hash generator: MD5, SHA-1, SHA-256 and SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 and SHA-512 of the same text at once",
    "Digests update as you type",
    "Text encoded as UTF-8 before hashing",
    "Lowercase hex output with a copy button per algorithm",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Hash text with four algorithms at once">
        <P>
          Type or paste into <strong>Input Text</strong> and the four fields under{" "}
          <strong>Hashes</strong> fill in as you type: MD5, SHA-1, SHA-256 and SHA-512, each as
          lowercase hexadecimal with its own copy button. <strong>Generate</strong> recomputes the
          digests for the current text and <strong>Reset</strong> clears everything. An empty
          input shows no digests at all.
        </P>
        <P>
          The text is encoded as UTF-8 before hashing, which is what most command-line tools and
          programming languages do with a string. The tool hashes text only; it has no file
          upload, so for the checksum of a downloaded file use the commands further down.
        </P>
        <Pre label="Input: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="The four algorithms compared">
        <Table
          caption="Hash algorithms offered by the tool"
          head={["Algorithm", "Digest size", "Hex characters", "Defined in", "Collision resistance"]}
          rows={[
            [
              "MD5",
              "128 bits",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Broken: collisions can be made on ordinary hardware",
            ],
            [
              "SHA-1",
              "160 bits",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Broken: practical collisions have been published",
            ],
            ["SHA-256", "256 bits", "64", "FIPS 180-4 (SHA-2)", "No known practical attack"],
            ["SHA-512", "512 bits", "128", "FIPS 180-4 (SHA-2)", "No known practical attack"],
          ]}
        />
        <P>
          MD5 and SHA-1 are still fine as checksums against accidental corruption, and plenty of
          download pages and older systems publish them. They are not safe where someone could
          craft two different inputs with the same hash, such as signatures or certificates.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> covers the MD5
          weaknesses, and NIST is{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            retiring SHA-1
          </Ext>{" "}
          for all applications. Pick SHA-256 for anything new, or SHA-512 when a format or
          protocol asks for the longer digest.
        </P>
      </Section>

      <Section title="Why your hash does not match">
        <P>
          A hash changes completely when a single byte of input changes, so a mismatch almost
          always means the input is not byte-for-byte the same. Changing one letter is enough:
          the SHA-256 of <C>Hello, world!</C> is <C>315f5bdb76d0…</C>, nothing like the{" "}
          <C>dffd6021bb2b…</C> of <C>Hello, World!</C> above. The usual suspects:
        </P>
        <List>
          <Item>
            <strong>A trailing newline.</strong> <C>echo</C> adds a line break, so it hashes{" "}
            <C>hello\n</C>, not <C>hello</C>. Use <C>printf</C> or <C>echo -n</C> on the command
            line, and check that your editor did not add a line break at the end.
          </Item>
          <Item>
            <strong>Whitespace and case.</strong> A space at the start or end, a tab instead of
            spaces, or different capitalisation all count as different input.
          </Item>
          <Item>
            <strong>Character encoding.</strong> This tool hashes UTF-8, so <C>é</C> is the two
            bytes <C>c3 a9</C>. A program that encodes the same text as Latin-1 or UTF-16 hashes
            different bytes and gets a different digest.
          </Item>
          <Item>
            <strong>Hex case.</strong> Some tools print uppercase hex. <C>2CF24D…</C> and{" "}
            <C>2cf24d…</C> are the same digest, so compare without regard to case.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          The first line matches what the tool shows for <C>hello</C>. The second is the hash of{" "}
          <C>hello</C> plus a newline.
        </P>
      </Section>

      <Section title="Verify a downloaded file">
        <P>
          To check a download against a published checksum, hash the file locally and compare.
          On macOS and Linux run <C>shasum -a 256 file.zip</C> (or <C>sha256sum file.zip</C>),
          and on Windows PowerShell run <C>Get-FileHash file.zip -Algorithm SHA256</C>. A
          checksum from the same server as the file only catches corrupted downloads; a signed
          checksum or a hash published somewhere else also protects against a tampered server.
        </P>
      </Section>

      <Section title="Do not hash passwords with this">
        <P>
          MD5, SHA-1 and the SHA-2 functions are designed to be fast, which is exactly what you
          do not want for stored passwords: an attacker with a leaked table can try billions of
          guesses per second, and an unsalted hash of a common password can be looked up
          directly. Store passwords with a slow, salted password hashing function such as
          Argon2id, scrypt or bcrypt, as the{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          recommends. To create the password itself, use the{" "}
          <ToolLink id="password-generator">password generator</ToolLink>.
        </P>
      </Section>

      <Section title="Hashing in Web3: Keccak-256 is not SHA-256">
        <P>
          Ethereum hashes with Keccak-256, the original Keccak submission. It differs from both
          SHA-256 and the standardised SHA3-256, so none of the digests on this page will match
          an Ethereum hash. Use the <ToolLink id="keccak-hash">Keccak-256 hash tool</ToolLink> for
          that, or the <ToolLink id="function-selector">function selector calculator</ToolLink>{" "}
          and <ToolLink id="event-topic">event topic tool</ToolLink> for the first 4 bytes and the
          full hash of a Solidity signature.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The hashes are computed in your browser with the crypto-js library. Your text is not
          sent to a server or stored. If you need random values rather than fingerprints of known
          input, the <ToolLink id="random-string-generator">random string generator</ToolLink>{" "}
          creates hex or alphanumeric tokens.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I generate a SHA-256 hash online?",
      answer:
        "Type or paste your text into Input Text. The SHA-256 digest appears as you type, together with MD5, SHA-1 and SHA-512, and each one has a copy button.",
    },
    {
      question: "Why does my hash differ from the one my terminal prints?",
      answer:
        "Usually because the input is not exactly the same. echo adds a trailing newline, so use printf or echo -n. Extra spaces, different letter case and a different text encoding also change the hash. This tool hashes the text as UTF-8.",
    },
    {
      question: "Is MD5 or SHA-1 still safe?",
      answer:
        "Both are fine for detecting accidental corruption, but both have practical collision attacks, so do not use them for signatures, certificates or anything an attacker could tamper with. Use SHA-256 or SHA-512 instead.",
    },
    {
      question: "Can I hash a file with this tool?",
      answer:
        "No, it hashes text only. For a file, run shasum -a 256 or sha256sum on macOS and Linux, or Get-FileHash in Windows PowerShell.",
    },
    {
      question: "Can a hash be reversed?",
      answer:
        "Not directly: hash functions are one-way. But short or common inputs, such as simple passwords, can be found by guessing and comparing, which is why plain hashes are not a safe way to store passwords.",
    },
  ],
};
