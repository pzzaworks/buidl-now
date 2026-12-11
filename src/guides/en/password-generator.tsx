import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Password generator: strong random passwords online",
  features: [
    "Length from 4 to 128 characters, 16 by default",
    "Lowercase, uppercase, numbers and symbols, each switchable",
    "Uniform random characters from crypto.getRandomValues, without modulo bias",
    "Copy the password with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Generate a strong password">
        <P>
          Set <strong>Password Length (4-128)</strong>, choose the{" "}
          <strong>Character Types</strong> and press <strong>Generate Password</strong>. The result
          appears under <strong>Generated Password</strong> with a copy button. Each press gives a
          new password.
        </P>
        <P>
          The length starts at 16. Anything below 4, including 0, is raised to 4, anything above
          128 is lowered to 128, and an empty field falls back to 16. If you untick all four
          character types there is nothing to draw from, so no password is shown.
        </P>
        <Table
          caption="Character types and their sizes"
          head={["Option", "Characters", "Count"]}
          rows={[
            ["Lowercase (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Uppercase (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Numbers (0-9)", <C key="c">0123456789</C>, "10"],
            ["Symbols", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["All four (default)", "", "88"],
          ]}
        />
      </Section>

      <Section title="How the characters are picked">
        <P>
          The selected types are joined into one pool and each position is drawn from it
          independently with{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , the browser&apos;s cryptographically secure random source. A plain{" "}
          <C>value % 88</C> on a random 32-bit number would favour some characters very slightly,
          so draws from the incomplete top range are thrown away and drawn again (rejection
          sampling). Every character in the pool has exactly the same chance.
        </P>
        <P>
          Because each position is independent, the tool does not force one character of each
          type. With 16 characters from all 88, about 1 password in 7 (14.5%) has no digit. If a
          site insists on a digit or a symbol and the result has none, generate another one.
        </P>
      </Section>

      <Section title="How long should a password be?">
        <P>
          The strength of a random password is its entropy in bits: length × log₂(pool size).
          Each character from the 88-character pool adds about 6.46 bits, a digit alone only
          3.32, and every extra bit doubles the number of guesses a brute-force attack needs.
        </P>
        <Table
          caption="Bits of entropy by length and character pool"
          head={["Length", "Lowercase (26)", "Lowercase + numbers (36)", "Letters + numbers (62)", "All four (88)"]}
          rows={entropyRows}
        />
        <P>
          Length does more than variety: 16 lowercase letters (75 bits) beat 8 characters from
          all four types (52 bits). The default of 16 characters from all four types gives about
          103 bits. If a site rejects symbols, two extra characters make up for it: 18 letters and
          digits give about 107 bits. These figures only hold for randomly generated passwords; a
          password you make up yourself has far less entropy than its length suggests.
        </P>
        <P>
          NIST&apos;s{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> points the
          same way. It asks services to require at least 15 characters when the password is the
          only factor (8 with a second factor), to accept at least 64, to drop composition rules
          such as &quot;one uppercase and one symbol&quot;, to stop forcing periodic changes, and
          to allow password managers and pasting.
        </P>
      </Section>

      <Section title="Symbols that cause trouble">
        <P>
          The symbol set has no quotes, backslash, backtick, slash or space, which avoids the
          worst escaping problems. A few of its characters still need care when a password ends up
          outside a login form:
        </P>
        <List>
          <Item>
            <C>$</C> expands inside double-quoted shell strings, so wrap the value in single
            quotes on the command line.
          </Item>
          <Item>
            <C>#</C> starts a comment in shell scripts and many <C>.env</C> parsers when the
            value is not quoted.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> and <C>&amp;</C> have meaning in URLs, so a
            password inside a connection string such as <C>postgres://user:pass@host</C> must be
            percent-encoded. The <ToolLink id="url-encoder">URL encoder</ToolLink> does that.
          </Item>
        </List>
        <P>
          For a machine secret that only lives in config files, it is often simpler to untick
          Symbols and add length, or to use the{" "}
          <ToolLink id="random-string-generator">random string generator</ToolLink> with the Hex
          or Alphanumeric set.
        </P>
      </Section>

      <Section title="Is an online password generator safe?">
        <P>
          It depends on where the randomness comes from and where the result goes. Here the
          randomness comes from <C>crypto.getRandomValues</C>, not <C>Math.random</C>, which is
          not designed for secrets. The password is created in your browser; the tool does not
          send it to a server or store it, so if you close the page without copying it, it is
          gone. Paste it straight into your password manager rather than into notes, chats or
          screenshots.
        </P>
        <List>
          <Item>Use a different password for every account, so one leak stays one leak.</Item>
          <Item>Turn on two-factor authentication where the service offers it.</Item>
          <Item>Change a password when there is a reason, such as a reported breach, not on a schedule.</Item>
        </List>
        <P>
          A password is not a wallet backup. To create a recovery phrase for a crypto wallet, use
          the <ToolLink id="mnemonic-generator">BIP39 mnemonic generator</ToolLink>, and to
          fingerprint text rather than protect an account, use the{" "}
          <ToolLink id="hash-generator">hash generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How long should my password be?",
      answer:
        "At least 15 characters when the password is the only thing protecting the account, which is the minimum NIST SP 800-63B-4 asks services to require. The default here, 16 characters from all four types, gives about 103 bits of entropy. With a password manager, 20 or more costs nothing.",
    },
    {
      question: "Does every generated password contain a number and a symbol?",
      answer:
        "Not necessarily. Each character is drawn independently from the pool you choose, so about 1 in 7 passwords of 16 characters has no digit. If a site requires one, generate again.",
    },
    {
      question: "Is this password generator secure?",
      answer:
        "The randomness comes from the browser's cryptographic generator, crypto.getRandomValues, with rejection sampling so every character is equally likely. The password is created in your browser and is not sent anywhere or stored.",
    },
    {
      question: "Should I include symbols?",
      answer:
        "Symbols add entropy per character, but length adds more. If a site or a config file has trouble with symbols, untick them and add two characters: 18 letters and digits give about 107 bits, more than 16 characters with symbols.",
    },
    {
      question: "Are the passwords I generate saved?",
      answer:
        "No. The tool keeps the password only on the page and does not send or store it. Reloading or closing the page loses it, so copy it into your password manager first.",
    },
  ],
};
