import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

/**
 * The tool's real output for "Hi" in three fonts, exported so
 * src/tools/__tests__/ascii-art-guide.test.tsx can check them against the tool.
 */
export const asciiArtExamples = {
  standard: "  _   _ _ \n | | | (_)\n | |_| | |\n |  _  | |\n |_| |_|_|\n          ",
  small: "  _  _ _ \n | || (_)\n | __ | |\n |_||_|_|\n         ",
  mini: "       \n |_| o \n | | | \n       ",
} as const;

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "ASCII art text generator",
  features: [
    "Turn text into ASCII art banners as you type",
    "10 FIGlet fonts: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block and Lean",
    "Plain-text output to copy into code, READMEs and terminals",
    "Dark preview panel",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Make ASCII art from text">
        <P>
          Type a word or a short line into <strong>Text Input</strong> and pick a font under{" "}
          <strong>Font Style</strong>. The art appears as you type in{" "}
          <strong>ASCII Art Output</strong>, which has a copy button, and again in a{" "}
          <strong>Preview</strong> panel with light text on a dark background, roughly how it
          looks in a terminal. <strong>Reset</strong> clears the text and switches back to the
          Standard font.
        </P>
        <P>
          The output is plain text made of ordinary keyboard characters such as <C>_</C>,{" "}
          <C>|</C>, <C>/</C> and <C>#</C>, so it pastes anywhere that shows a monospaced font.
          Here is <C>Hi</C> in the Standard font, pasted into a JavaScript comment:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>The same word in Small and Mini, as shell comments:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="The fonts">
        <P>
          The art is drawn by{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, a JavaScript port of{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext>, the program that has made text banners
          since 1991. Each font is a FIGlet font file that defines every character as a small
          block of rows, plus rules for how neighbouring letters may overlap. The tool uses each
          font&apos;s own default spacing.
        </P>
        <Table
          caption="The ten fonts and the height of their output"
          head={["Font", "Look", "Lines for Hi"]}
          rows={[
            ["Standard", "The classic FIGlet look, drawn with | and _", "6"],
            ["Small", "A compact version of Standard", "5"],
            ["Mini", "Two rows of strokes, the smallest font here", "4"],
            ["Big", "A taller version of Standard", "8"],
            ["Doom", "Tall letters like Big, with angled corners", "8"],
            ["Slant", "Italic letters leaning to the right, drawn with / and _", "6"],
            ["Banner", "Letters drawn with # characters", "8"],
            ["Block", "Letters drawn with _| strokes", "8"],
            ["Lean", "Slanted letters drawn with _/ strokes", "8"],
            ["Script", "Thin, handwriting-style letters", "7"],
          ]}
        />
        <P>
          The line counts include the blank padding rows some fonts add above or below the
          letters. Every font is wider than plain text, so check the width of long text before
          pasting it into a terminal that wraps at 80 columns.
        </P>
      </Section>

      <Section title="Characters that do not render">
        <P>
          FIGlet fonts cover the printable ASCII characters, and some add a few accented letters.
          Characters a font does not define are skipped without an error:
        </P>
        <List>
          <Item>
            Emoji disappear: in <C>Hello 😀 World</C> only the two words and the spaces around
            the emoji are drawn.
          </Item>
          <Item>
            Symbols outside ASCII, such as <C>€</C> in the Standard font, give no output at all
            when they are the only input.
          </Item>
          <Item>Non-Latin scripts such as Cyrillic, Greek or Chinese are not drawn.</Item>
        </List>
        <P>
          Each line of art also needs a monospaced font to line up. In proportional fonts, such as
          most chat apps and word processors, the letters fall apart. Wrap the art in a code block
          (three backticks in Markdown) when you paste it into a README, an issue or a chat.
        </P>
      </Section>

      <Section title="Where ASCII banners are used">
        <List>
          <Item>
            <strong>CLI tools and servers</strong> print one at startup with the name and version.
          </Item>
          <Item>
            <strong>Source files</strong> use them as section headers in long config files or as
            a signature at the top of a contract or script.
          </Item>
          <Item>
            <strong>READMEs</strong> use them as a text logo that works without images.
          </Item>
          <Item>
            <strong>Logs</strong> use them to mark the start of a deploy or a test run so it is
            easy to find when scrolling.
          </Item>
        </List>
        <P>
          Rendering happens in your browser with fonts bundled into the page; the text is not
          sent anywhere.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="ascii-table">ASCII table</ToolLink> to look up character codes.
          </Item>
          <Item>
            <ToolLink id="readme-generator">README generator</ToolLink> to build the rest of the
            README around your banner.
          </Item>
          <Item>
            <ToolLink id="morse-code">Morse code translator</ToolLink> and{" "}
            <ToolLink id="binary-text">binary text converter</ToolLink> for other ways to write
            text.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I make ASCII art from text?",
      answer:
        "Type your text, choose one of the 10 fonts and copy the result from ASCII Art Output. The art updates as you type.",
    },
    {
      question: "What is FIGlet?",
      answer:
        "FIGlet is a program from 1991 that draws large letters out of ordinary characters using font files. This tool uses figlet.js, a JavaScript port, with 10 bundled FIGlet fonts.",
    },
    {
      question: "Why do some characters not show up?",
      answer:
        "FIGlet fonts only define printable ASCII and a few extra letters. Emoji, most symbols outside ASCII and non-Latin scripts are skipped without an error.",
    },
    {
      question: "Why does my ASCII art look broken after pasting?",
      answer:
        "ASCII art needs a monospaced font. Paste it into a code block or a terminal; in proportional fonts the columns no longer line up.",
    },
  ],
};
