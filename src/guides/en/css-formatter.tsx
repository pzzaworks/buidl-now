import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS formatter and minifier",
  features: [
    "Format CSS with Prettier: one declaration per line, nested blocks indented",
    "Minify CSS by removing comments and the whitespace CSS ignores",
    "Strings, url() values and meaningful selector spaces kept intact",
    "Syntax errors reported with line and column when formatting",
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
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="How Format works">
        <P>
          Format parses the stylesheet with <Ext href="https://prettier.io/">Prettier</Ext> and
          prints it again: each selector of a list on its own line, each declaration on its own
          line with a space after the colon and a closing semicolon, and every level of nesting
          indented by two more spaces. That includes rules inside <C>@media</C> and{" "}
          <C>@supports</C>, and native CSS nesting:
        </P>
        <Pre label="Formatted CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="Formatted CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Comments are kept. Strings and <C>url()</C> values are left as written, so a semicolon
          inside <C>{`content: "a;b"`}</C> or a data URL stays where it is:
        </P>
        <Pre label="Formatted CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Because the stylesheet is parsed, invalid CSS is reported instead of formatted:{" "}
          <C>{".a { color: red"}</C> shows <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="What Minify removes">
        <P>
          Minify reads the stylesheet token by token. It deletes comments, including license
          comments marked with <C>{"/*!"}</C>, line breaks and indentation, and removes the
          whitespace around <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>, <C>{">"}</C> and{" "}
          <C>~</C>, after <C>:</C> and <C>(</C>, and before <C>)</C> and <C>!</C>. Other runs of
          whitespace become a single space, so values such as <C>4px 8px</C> and the spaces
          that <C>calc()</C> needs around <C>+</C> and <C>-</C> keep their separator.
        </P>
        <Pre label="CSS Input">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="Minified CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Strings, <C>url()</C> values and escaped characters are copied unchanged. A space
          before a colon is kept, because in a selector it is the descendant combinator:{" "}
          <C>.list :first-child</C> (any first child inside <C>.list</C>) is not the same as{" "}
          <C>.list:first-child</C>.
        </P>
        <Pre label="Minified CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minify does not check the syntax and does not rewrite values: colors, units, zeros and
          the last semicolon of a rule stay as written, and duplicate rules are not merged.
          Build tools such as <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> or{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> go further and usually save
          more. Servers compress CSS with gzip or Brotli on top of that, which shrinks repeated
          whitespace well, so minifying matters most for inline styles and size-limited
          environments.
        </P>
      </Section>

      <Section title="How CSS whitespace works">
        <P>
          Outside strings, CSS treats any run of spaces, tabs and line breaks the same as a single
          space, and around braces, semicolons and commas whitespace is optional. That is why
          both modes can change layout freely without changing meaning. The exceptions are the
          descendant combinator, where a space in a selector is itself an operator, and the{" "}
          <C>+</C> and <C>-</C> operators in <C>calc()</C>, which need spaces around them. The
          rules are in{" "}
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
        "Choose Format, paste the CSS and press Format. Prettier puts each declaration on its own line, indents nested blocks by 2 spaces and keeps comments, strings and url() values as written.",
    },
    {
      question: "How do I minify CSS?",
      answer:
        "Choose Minify, paste the CSS and press Minify. Comments, line breaks and the whitespace CSS ignores are removed, while strings, url() values and the space of a descendant selector are kept.",
    },
    {
      question: "Does the formatter validate my CSS?",
      answer:
        "Format does: it parses the stylesheet and shows a syntax error, such as an unclosed block, with its line and column. Minify does not check the syntax.",
    },
    {
      question: "Can minifying break my CSS?",
      answer:
        "It is designed not to. It only removes comments and whitespace that CSS ignores, and keeps strings, url() values, the descendant combinator before a pseudo-class and the spaces calc() needs.",
    },
  ],
};
