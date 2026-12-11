import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "String truncator: shorten text with an ellipsis",
  features: [
    "Truncate text to a maximum length, ellipsis included",
    "Ellipsis at the end, in the middle or at the start",
    "Optional word boundaries, so words are not cut in half",
    "Custom ellipsis characters, such as …",
    "Input and output length shown live",
    "Copy the result with one click",
  ],
  body: (
    <>
      <Section title="Truncate a string">
        <P>
          Paste text into <strong>Text Input</strong> and set <strong>Max Length</strong> (50 by
          default). The result appears in <strong>Truncated Text</strong> as you type, and a line
          above the options shows the input length and the output length in characters. Text that
          already fits is returned unchanged.
        </P>
        <P>The other settings:</P>
        <List>
          <Item>
            <strong>Ellipsis Character(s)</strong>: what marks the cut, <C>...</C> by default. You
            can use the single character <C>…</C> (U+2026) to save two characters, or any other
            marker. An empty field falls back to <C>...</C>.
          </Item>
          <Item>
            <strong>Ellipsis Position</strong>: <strong>End</strong> keeps the beginning,{" "}
            <strong>Start</strong> keeps the end, and <strong>Middle</strong> keeps both ends.
          </Item>
          <Item>
            <strong>Respect word boundaries (avoid cutting words)</strong>, on by default, moves
            the cut to a space so no word is split.
          </Item>
        </List>
        <P>
          The ellipsis counts toward the limit, so a Max Length of 20 always gives at most 20
          characters, marker included. <strong>Reset</strong> clears the text and restores all
          defaults.
        </P>
      </Section>

      <Section title="End, middle and start compared">
        <P>
          All rows below shorten <C>The quick brown fox jumps over the lazy dog</C> (43
          characters) to a Max Length of 20 with the default <C>...</C>:
        </P>
        <Table
          caption="Truncation results by position and word boundary setting"
          head={["Position", "Word boundaries", "Result", "Length"]}
          rows={[
            ["End", "On", <C key="r">The quick brown...</C>, "18"],
            ["End", "Off", <C key="r">The quick brown f...</C>, "20"],
            ["Middle", "On or off", <C key="r">The quick...lazy dog</C>, "20"],
            ["Start", "On", <C key="r">...the lazy dog</C>, "15"],
            ["Start", "Off", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          With word boundaries on, the result can be shorter than the limit: the tool gives up a
          few characters rather than leave <C>f...</C> hanging. It only moves the cut when a space
          is reasonably close. At the end, the last space must lie beyond the first 30% of the
          limit; otherwise the word is cut where the limit falls, so one very long word or URL
          still gets truncated.
        </P>
        <P>
          With <C>…</C> as the ellipsis, the End result becomes <C>The quick brown…</C>, 16
          characters.
        </P>
      </Section>

      <Section title="When to use each position">
        <List>
          <Item>
            <strong>End</strong> for titles, previews, meta descriptions and table cells, where the
            beginning carries the meaning.
          </Item>
          <Item>
            <strong>Middle</strong> for identifiers whose both ends matter, such as file paths,
            transaction hashes and wallet addresses.
          </Item>
          <Item>
            <strong>Start</strong> for values whose end matters most, such as the tail of a long
            path or log line.
          </Item>
        </List>
        <P>
          A 42-character Ethereum address shortened in the middle to 13 characters keeps the{" "}
          <C>0x</C> prefix with three more characters, and the last five:
        </P>
        <Pre label="Address, then Middle at Max Length 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          When showing a shortened address, keep the full value available for copying, and
          compare more than the visible characters before sending funds. Look-alike addresses are
          built to match the first and last few characters.
        </P>
      </Section>

      <Section title="Edge cases">
        <List>
          <Item>
            <strong>Length counts UTF-16 code units.</strong> The counter uses JavaScript&apos;s{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
              String length
            </Ext>
            , where most emoji count as 2. <C>Hi 😀😀😀 there</C> shows as 15 characters. A cut
            can also fall between the two halves of an emoji and leave a broken character, so
            check results that contain emoji, or turn word boundaries on.
          </Item>
          <Item>
            <strong>Keep the limit above the ellipsis length.</strong> With a Max Length smaller
            than the ellipsis (for example 2 with <C>...</C>), or with only one character left for
            text in Middle mode, the tool currently returns a result longer than the limit. Use a
            limit at least a few characters longer than the marker.
          </Item>
          <Item>
            <strong>0 or an empty Max Length means 50.</strong> The field falls back to its
            default rather than producing an empty string.
          </Item>
          <Item>
            <strong>Byte limits are different.</strong> Database columns, SMS segments and some
            APIs limit bytes, not characters. In UTF-8, accented letters take 2 bytes and emoji 4,
            so a 50-character string can be well over 50 bytes.
          </Item>
        </List>
      </Section>

      <Section title="Truncating in code and CSS">
        <P>For display only, CSS can add the ellipsis without changing the text:</P>
        <Pre label="CSS (single line)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          See{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow on MDN
          </Ext>
          . Truncate the string itself when the limit is part of the data, for example a page
          title, a notification or a field with a maximum length.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Truncation runs in your browser as you type. The tool does not send or store your
          text.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="text-analyzer">Count characters, words and lines</ToolLink> before
            choosing a limit.
          </Item>
          <Item>
            <ToolLink id="slug-generator">Generate a URL slug</ToolLink> from a title.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover">Collapse extra whitespace</ToolLink> first, so
            spaces do not use up the limit.
          </Item>
          <Item>
            <ToolLink id="address-checksum">Check an Ethereum address checksum</ToolLink> before
            you shorten it for display.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Does the ellipsis count toward the maximum length?",
      answer:
        "Yes. With Max Length 20 and the default three-dot ellipsis, at most 17 characters of text are kept, so the result is never longer than 20 characters as long as the limit is larger than the ellipsis.",
    },
    {
      question: "How do I truncate without cutting words in half?",
      answer:
        "Keep Respect word boundaries on. The cut moves back to the nearest space, so the result may be a few characters shorter than the limit. The quick brown fox jumps over the lazy dog at 20 characters becomes The quick brown... instead of The quick brown f...",
    },
    {
      question: "How do I shorten a wallet address or hash in the middle?",
      answer:
        "Choose Middle as the ellipsis position and set the length you want. An Ethereum address at Max Length 13 becomes the first five and last five characters with ... between them, for example 0x71C...8976F.",
    },
    {
      question: "Why is the length different from what I count?",
      answer:
        "The tool counts UTF-16 code units, like JavaScript's String length. Most emoji count as two, so text with emoji shows a higher number than the symbols you see.",
    },
  ],
};
