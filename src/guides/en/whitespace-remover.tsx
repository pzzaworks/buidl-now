import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

/**
 * The worked example, exported so src/tools/__tests__/whitespace-remover-guide.test.tsx
 * can run the input through the tool and check each output.
 */
export const whitespaceExample = {
  input: "Hello    World  \n\n\tindented\tline  \nlast",
  trimLines: "Hello    World\n\nindented\tline\nlast",
  removeAll: "HelloWorldindentedlinelast",
  normalize: "Hello World\nindented line\nlast",
} as const;

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Whitespace remover: trim, collapse or strip spaces",
  features: [
    "Trim leading and trailing whitespace from every line",
    "Remove all whitespace, including tabs and line breaks",
    "Normalize: collapse runs of whitespace and drop empty lines",
    "Handles tabs and non-breaking spaces",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Three ways to clean up whitespace">
        <P>
          Paste your text into <strong>Input Text</strong> and press one of the three buttons.
          Each one starts from your original input, so you can try them one after another and
          compare. The result appears in <strong>Output</strong> with a copy button;{" "}
          <strong>Reset</strong> clears everything.
        </P>
        <Table
          caption="What each button does"
          head={["Button", "What it changes", "What it keeps"]}
          rows={[
            [
              <strong key="b">Trim Lines</strong>,
              "Removes spaces and tabs at the start and end of every line",
              "Line breaks, empty lines and spacing inside a line",
            ],
            [
              <strong key="b">Remove All</strong>,
              "Deletes every whitespace character: spaces, tabs and line breaks",
              "Only the visible characters, run together",
            ],
            [
              <strong key="b">Normalize</strong>,
              "Trims each line, turns any run of whitespace into one space and removes empty lines",
              "One line per non-empty input line, single-spaced",
            ],
          ]}
        />
      </Section>

      <Section title="An example of each mode">
        <P>
          The input below has a run of four spaces between words, trailing spaces, an empty
          line, and a tab at the start and in the middle of the third line. To make the invisible
          characters visible, <C>·</C> marks a space and <C>→</C> marks a tab:
        </P>
        <Pre label="Input">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Trim Lines">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Remove All">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalize">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Trim Lines left the four spaces and the inner tab alone and kept the empty line.
          Normalize replaced both with a single space and dropped the empty line. Remove All
          joined everything into one word.
        </P>
      </Section>

      <Section title="Which characters count as whitespace">
        <P>
          The tool uses JavaScript&apos;s own definition: <C>trim()</C> for the ends of lines and
          the <C>\s</C> regular expression class for everything else. Both cover the space, tab,
          line feed, carriage return, form feed, vertical tab, the non-breaking space (U+00A0) and
          the other Unicode space separators. The full list is in the{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript white space table</Ext>{" "}
          and on{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN&apos;s character class page
          </Ext>
          .
        </P>
        <P>
          Non-breaking spaces are a common reason why text copied from a web page or a word
          processor will not match: they look like normal spaces but are a different character.
          All three modes treat them as whitespace, so Normalize turns two of them in a row into
          one plain space.
        </P>
        <P>
          The zero-width space (U+200B) is <strong>not</strong> whitespace in JavaScript and is
          left in place by every mode. If a value still fails to match after cleaning, an
          invisible character like this is a likely cause; the{" "}
          <ToolLink id="unicode-escape">Unicode escape tool</ToolLink> makes it visible as{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="When to use which">
        <List>
          <Item>
            <strong>Trim Lines</strong> for lists and config values copied with stray indentation
            or trailing spaces, when the line structure must stay exactly as it is.
          </Item>
          <Item>
            <strong>Normalize</strong> for prose and copied paragraphs: double spaces, tabs and
            blank lines are gone, but words stay apart.
          </Item>
          <Item>
            <strong>Remove All</strong> for values that should never contain whitespace, such as
            a hex string, a Base64 blob or a wallet address split across lines. Do not use it on
            sentences, because the words run together.
          </Item>
        </List>
        <P>
          None of the modes touch code indentation intelligently: Normalize and Trim Lines remove
          leading indentation, which breaks Python or YAML. Use a formatter for code instead.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          All three operations run in your browser. The tool makes no network request with your
          text and does not store it.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="remove-duplicates">Remove duplicate lines</ToolLink> after trimming, so
            lines that differed only by a trailing space collapse into one.
          </Item>
          <Item>
            <ToolLink id="text-analyzer">Count characters and words</ToolLink> before and after
            cleaning.
          </Item>
          <Item>
            <ToolLink id="slug-generator">Turn a title into a URL slug</ToolLink>, which also
            replaces spaces.
          </Item>
          <Item>
            <ToolLink id="case-converter">Change the case</ToolLink> of the cleaned text.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I remove extra spaces between words?",
      answer:
        "Paste the text and press Normalize. Every run of spaces or tabs becomes a single space, each line is trimmed, and empty lines are removed.",
    },
    {
      question: "How do I remove all whitespace including line breaks?",
      answer:
        "Press Remove All. It deletes every whitespace character, including spaces, tabs, line breaks and non-breaking spaces, and joins the rest into one line.",
    },
    {
      question: "Does Trim Lines remove empty lines?",
      answer:
        "No. Trim Lines only removes whitespace at the start and end of each line and keeps empty lines. Normalize removes empty lines.",
    },
    {
      question: "Why does my text still contain an invisible character after cleaning?",
      answer:
        "It is probably a zero-width space (U+200B) or a similar format character. JavaScript does not count those as whitespace, so none of the modes remove them.",
    },
  ],
};
