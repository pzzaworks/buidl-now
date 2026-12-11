import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS formatter and minifier",
  features: [
    "Format CSS with one declaration per line and 2-space indentation",
    "Minify CSS by removing comments and unneeded whitespace",
    "Comments removed in both modes",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format or minify CSS">
        <P>
          Choose <strong>Format</strong> or <strong>Minify</strong> at the top, paste your
          stylesheet into <strong>CSS Input</strong> and press the button under it, which has the
          same name as the mode. The result appears in <strong>Formatted CSS</strong> or{" "}
          <strong>Minified CSS</strong> with a copy button. Switching mode clears the result, and{" "}
          <strong>Reset</strong> clears both boxes.
        </P>
        <Pre label="CSS Input">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="Formatted CSS">{`
.nav a:hover,.nav a:focus {
  color:#fff;
  padding:4px 8px
}
`}</Pre>
        <P>
          Format puts the selector and an opening brace on one line, each declaration on its own
          line indented by two spaces, and the closing brace on a line of its own, with a blank
          line between rules. It changes line breaks and indentation only: the declarations keep
          their own spacing, so <C>color:#fff</C> is not rewritten as <C>color: #fff</C>, and a
          selector list stays on one line.
        </P>
      </Section>

      <Section title="What Minify removes">
        <P>
          Minify deletes comments, line breaks and indentation, and removes the spaces around{" "}
          <C>{"{"}</C>, <C>{"}"}</C>, <C>:</C>, <C>;</C> and <C>,</C>. Other runs of whitespace
          become a single space, so values such as <C>4px 8px</C> keep their separator.
        </P>
        <Pre label="CSS Input">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="Minified CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          It does not rewrite values: colors, units, zeros and the last semicolon of a rule stay
          as written, and duplicate rules are not merged. Build tools such as{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> or{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> go further and usually save
          more. Servers compress CSS with gzip or Brotli on top of that, which shrinks repeated
          whitespace well, so minifying matters most for inline styles and size-limited
          environments.
        </P>
      </Section>

      <Section title="Limitations to check before you copy">
        <P>
          The formatter works with text replacements rather than a full CSS parser. It does not
          validate the stylesheet and never reports an error, and a few constructs come out
          wrong:
        </P>
        <List>
          <Item>
            <strong>Nested blocks are not indented.</strong> Rules inside <C>@media</C>,{" "}
            <C>@supports</C> or native CSS nesting are formatted at the same level as their
            parent, so the structure is harder to see.
          </Item>
          <Item>
            <strong>Semicolons inside strings and URLs are split in Format mode.</strong> A
            declaration like <C>{`content: "a;b"`}</C> or a data URL such as{" "}
            <C>{`url("data:image/svg+xml;utf8,...")`}</C> gets a line break inserted after the{" "}
            <C>;</C>, which changes the value. Minify leaves those intact.
          </Item>
          <Item>
            <strong>Minify can change some selectors.</strong> Spaces before a colon are removed
            everywhere, so the selector <C>.list :first-child</C> (any first child inside{" "}
            <C>.list</C>) becomes <C>.list:first-child</C> (a <C>.list</C> that is itself a first
            child). Write such selectors with an explicit <C>*</C>, as in{" "}
            <C>.list *:first-child</C>, before minifying.
          </Item>
          <Item>
            <strong>Comments are always removed</strong>, in both modes, including license
            comments marked with <C>{"/*!"}</C>.
          </Item>
        </List>
        <P>
          For production builds, use the formatter or minifier in your toolchain, such as
          Prettier or the minifier built into your bundler. This page is for quick reads and
          small snippets.
        </P>
      </Section>

      <Section title="How CSS whitespace works">
        <P>
          Outside strings, CSS treats any run of spaces, tabs and line breaks the same as a single
          space, and around braces, colons, semicolons and commas whitespace is optional. That is
          why both modes can change layout freely without changing meaning. The exception is the
          descendant combinator: in selectors, a space is itself an operator, as the example
          above shows. The rules are in{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting and minifying run in your browser. The tool sends nothing over the network
          and stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="html-formatter">HTML formatter</ToolLink> and{" "}
            <ToolLink id="js-formatter">JavaScript formatter</ToolLink> for the rest of the page.
          </Item>
          <Item>
            <ToolLink id="color-converter">Color converter</ToolLink> for HEX, RGB and HSL values.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator">Box shadow generator</ToolLink>,{" "}
            <ToolLink id="gradient-generator">gradient generator</ToolLink> and{" "}
            <ToolLink id="border-radius-generator">border radius generator</ToolLink> to write
            declarations visually.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format CSS online?",
      answer:
        "Choose Format, paste the CSS and press Format. Each declaration goes on its own line with 2-space indentation, and comments are removed.",
    },
    {
      question: "How do I minify CSS?",
      answer:
        "Choose Minify, paste the CSS and press Minify. Comments, line breaks and the spaces around braces, colons, semicolons and commas are removed.",
    },
    {
      question: "Does the formatter validate my CSS?",
      answer:
        "No. It only rearranges whitespace and never reports errors, so invalid CSS is formatted as it is. Check the result in your browser's developer tools.",
    },
    {
      question: "Can minifying break my CSS?",
      answer:
        "In a few cases. This minifier removes the space before a colon, so a selector like .list :first-child changes meaning. Format mode can also split strings and data URLs that contain a semicolon. Check those parts of the output.",
    },
  ],
};
