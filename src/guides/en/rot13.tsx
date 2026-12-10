import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 decoder and encoder",
  features: [
    "Decode ROT13 text",
    "Encode text with ROT13",
    "Keeps upper and lower case",
    "Leaves digits, punctuation, spaces and line breaks unchanged",
    "Copy the result with one click",
  ],
  body: (
    <>
      <Section title="Decode or encode ROT13">
        <P>
          Paste your text and press <strong>Convert (ROT13)</strong>. The same button decodes and
          encodes, because applying ROT13 twice gives back the original text: <C>Uryyb</C> turns
          into <C>Hello</C>, and <C>Hello</C> turns into <C>Uryyb</C>.
        </P>
        <P>
          Only the 26 Latin letters A-Z and a-z move. Each one shifts 13 places and keeps its case.
          Digits, punctuation, spaces and line breaks stay exactly where they are, and so do
          accented letters and other scripts: <C>café</C> becomes <C>pnsé</C>. The conversion runs
          in your browser; the tool does not send or store your text.
        </P>
      </Section>

      <Section title="How ROT13 works">
        <P>
          ROT13 means &quot;rotate by 13 places&quot;. Write the alphabet in a circle and replace
          every letter with the one 13 steps further on. Since the alphabet has 26 letters, 13 is
          exactly half the circle, so A and N swap, B and O swap, and so on:
        </P>
        <Table
          caption="ROT13 substitution table"
          head={["Letter", "Becomes", "Letter", "Becomes"]}
          rows={alphabetRows}
        />
        <P>
          Lowercase letters follow the same table. A worked example: <C>Hello, World!</C> becomes{" "}
          <C>Uryyb, Jbeyq!</C>. H moves to U, e to r, both l&apos;s to y, o to b, and the comma,
          the space and the exclamation mark are copied through unchanged.
        </P>
      </Section>

      <Section title="How to recognize ROT13 text">
        <P>ROT13 keeps word lengths, spacing and punctuation, so English text still looks like sentences, just with odd spelling. Look for these clues:</P>
        <List>
          <Item>
            Short words that recur: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). A line like <C>Gur dhvpx oebja sbk</C> decodes to{" "}
            <C>The quick brown fox</C>.
          </Item>
          <Item>The name itself encoded: <C>EBG13</C> is ROT13.</Item>
          <Item>
            Numbers and symbols that make sense while the letters do not, such as a date, a price
            or a URL structure around unreadable words.
          </Item>
          <Item>
            Doubled letters in odd places: English &quot;ll&quot; becomes <C>yy</C> and
            &quot;ee&quot; becomes <C>rr</C>.
          </Item>
        </List>
        <P>
          If you are unsure, convert it once. Real ROT13 turns into readable text immediately;
          anything else stays scrambled.
        </P>
      </Section>

      <Section title="ROT13 vs Caesar cipher vs ROT47">
        <P>
          ROT13 is a Caesar cipher with a fixed shift of 13. A general{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">Caesar cipher</Ext> can use any
          shift from 1 to 25, and then decoding needs the opposite shift. Only 13 is its own
          inverse, which is why one button is enough here.
        </P>
        <P>
          ROT47 rotates the 94 printable ASCII characters from <C>!</C> (33) to <C>~</C> (126) by
          47 places, so digits and punctuation change too. ROT5 rotates only the digits 0-9 by 5,
          and ROT18 combines ROT13 for letters with ROT5 for digits. This tool does ROT13 only: it
          leaves digits and symbols as they are.
        </P>
      </Section>

      <Section title="Is ROT13 encryption?">
        <P>
          No. There is no key, and anyone can reverse it in one step, so ROT13 gives no secrecy at
          all. It hides text from a casual glance, which is what it is used for: spoilers and
          punchlines on Usenet, puzzle and geocache hints, and warm-up challenges in CTF
          competitions.
        </P>
        <P>
          To protect data, use real encryption from a vetted library. To fingerprint or compare
          data without storing it, use a hash, for example with the{" "}
          <ToolLink id="hash-generator">hash generator</ToolLink>. For other playful encodings,
          try the <ToolLink id="morse-code">Morse code translator</ToolLink> or the{" "}
          <ToolLink id="binary-text">binary decoder</ToolLink>.
        </P>
      </Section>

      <Section title="Examples">
        <Table
          caption="ROT13 examples"
          head={["Case", "Input", "Output"]}
          rows={[
            ["Simple text", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["With numbers and symbols", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Double conversion returns original", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I decode ROT13?",
      answer:
        "Paste the ROT13 text and press Convert (ROT13). Decoding and encoding are the same operation, so the output is the original text, for example Uryyb, Jbeyq! becomes Hello, World!.",
    },
    {
      question: "Why do two ROT13 encryptions cancel each other?",
      answer:
        "The alphabet has 26 letters and ROT13 shifts by 13, so two shifts add up to 26, a full circle back to the starting letter. That makes ROT13 its own inverse.",
    },
    {
      question: "What is the difference between ROT13 and the Caesar cipher?",
      answer:
        "ROT13 is a Caesar cipher with the shift fixed at 13. A Caesar cipher can use any shift, and only a shift of 13 decodes with the same step that encoded it.",
    },
    {
      question: "How do I recognize ROT13 text?",
      answer:
        "Look for normal word lengths and punctuation with odd spelling, and for common words like gur (the), naq (and) and vf (is). Converting it once settles it: real ROT13 becomes readable text.",
    },
    {
      question: "Is ROT13 secure?",
      answer:
        "No. It has no key and anyone can reverse it instantly. Use it to hide spoilers or puzzle answers, never to protect passwords or private data.",
    },
    {
      question: "What is ROT47?",
      answer:
        "ROT47 rotates all 94 printable ASCII characters from ! to ~ by 47 places, so digits and symbols change as well as letters. This tool applies ROT13 only and leaves digits and symbols unchanged.",
    },
  ],
};
