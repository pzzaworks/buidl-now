import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript formatter and minifier",
  features: [
    "Break JavaScript or TypeScript onto lines at braces and semicolons",
    "Indent blocks with 2 spaces",
    "Minify by removing comments, line breaks and spaces around punctuation",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format or minify JavaScript">
        <P>
          Choose <strong>Format</strong> or <strong>Minify</strong>, paste code into{" "}
          <strong>JavaScript / TypeScript Input</strong> and press <strong>Format Code</strong>{" "}
          or <strong>Minify Code</strong>. The result appears in{" "}
          <strong>Formatted Code</strong> or <strong>Minified Code</strong> with a copy button.
          Switching mode clears the result, and <strong>Reset</strong> clears both boxes.
        </P>
        <Pre label="Input">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Formatted Code">{`
const greeting = 'Hello';
function sayHello()  {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Minified Code">{`
const greeting='Hello';function sayHello(){console.log(greeting);}
`}</Pre>
      </Section>

      <Section title="How Format works">
        <P>
          Format is a quick, text-based beautifier for code that arrives on one line, such as a
          snippet from a log, a bookmarklet or a minified config. It collapses all whitespace,
          then:
        </P>
        <List>
          <Item>starts a new line after every <C>{"{"}</C> and before every <C>{"}"}</C>;</Item>
          <Item>
            starts a new line after every <C>;</C>, except inside parentheses, so a{" "}
            <C>for (let i = 0; i &lt; 3; i++)</C> header stays on one line;
          </Item>
          <Item>breaks after commas inside object and array literals;</Item>
          <Item>indents each level of braces by two spaces.</Item>
        </List>
        <Pre label="Formatted Code">{`
const user =  {
  name: "Ada",
  langs: ["en",
  "fr"]
};
for (let i = 0; i < 3; i++)  {
  log(i);
}
`}</Pre>
        <P>
          The formatter does not parse the code, so it treats TypeScript like JavaScript:
          interfaces and type annotations are broken up at braces and semicolons the same way.
          It does not change quotes, add missing semicolons or rewrap long lines, and it leaves
          two spaces before an opening brace that follows a closing parenthesis, as in the
          examples. Code after a closing brace stays on that line:{" "}
          <C>{"} const total = add(1, 2);"}</C>.
        </P>
      </Section>

      <Section title="How Minify works">
        <P>
          Minify removes <C>{"//"}</C> and <C>{"/* */"}</C> comments, replaces line breaks and runs of
          whitespace with single spaces, removes the spaces around punctuation and operators
          such as <C>{"{ } ( ) ; : , = + - * / < > ! & | ?"}</C>, and puts a space back after
          keywords such as <C>const</C>, <C>return</C>, <C>for</C> or <C>else</C>. It does
          not rename variables or remove dead code, so the savings come from whitespace and
          comments only.
        </P>
        <Pre label="Minified Code">{`
function add(a,b){return a+b;}const total=add(1,2);
`}</Pre>
      </Section>

      <Section title="Limitations that can break code">
        <P>
          Neither mode understands strings, template literals, regular expressions or line
          structure, and neither reports errors. Check these cases before you use the output:
        </P>
        <List>
          <Item>
            <strong>
              <C>{"//"}</C> inside a string is taken for a comment by Minify.
            </strong>{" "}
            Everything after it on that line is deleted, so{" "}
            <C>{`const url = "https://example.com/a"; const n = a - -b;`}</C> minifies to just{" "}
            <C>{`const url="https:`}</C>.
          </Item>
          <Item>
            <strong>Code without semicolons breaks when minified.</strong> Line breaks are
            removed without inserting semicolons, so code that relies on{" "}
            <Ext href="https://tc39.es/ecma262/#sec-automatic-semicolon-insertion">
              automatic semicolon insertion
            </Ext>{" "}
            changes: two lines <C>const a = 1</C> and <C>const b = 2</C> become{" "}
            <C>const a=1 const b=2</C>, a syntax error, and <C>a</C> followed by a line{" "}
            <C>++b</C> becomes <C>a++b</C>.
          </Item>
          <Item>
            <strong>Strings are edited too.</strong> Spaces around operators and commas inside
            quotes are removed by Minify (<C>{`"a = b"`}</C> becomes <C>{`"a=b"`}</C>), and both
            modes collapse runs of spaces inside strings.
          </Item>
          <Item>
            <strong>Line comments swallow code in Format.</strong> Because line breaks are
            collapsed first, a <C>{"//"}</C> comment ends up on the same line as the code that
            followed it, which comments that code out.
          </Item>
          <Item>
            <strong>Template literals get split in Format.</strong> The braces of{" "}
            <C>{"${name}"}</C> are treated like block braces, which adds line breaks inside the
            string.
          </Item>
        </List>
        <P>
          For anything you will run or commit, use a parser-based tool:{" "}
          <Ext href="https://prettier.io/">Prettier</Ext> for formatting, and{" "}
          <Ext href="https://esbuild.github.io/">esbuild</Ext> or{" "}
          <Ext href="https://terser.org/">Terser</Ext> for minification. They understand strings
          and semicolon rules, and they also rename local variables, which saves far more than
          whitespace removal.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Formatting and minifying are text replacements that run in your browser. The code is
          not sent to a server, not executed and not stored.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> for JSON, which it parses and
            validates.
          </Item>
          <Item>
            <ToolLink id="css-formatter">CSS formatter</ToolLink> and{" "}
            <ToolLink id="html-formatter">HTML formatter</ToolLink> for the rest of a page.
          </Item>
          <Item>
            <ToolLink id="diff-viewer">Diff viewer</ToolLink> to compare the output with your
            original code.
          </Item>
          <Item>
            <ToolLink id="regex-tester">Regex tester</ToolLink> for the regular expressions in
            your code.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format minified JavaScript?",
      answer:
        "Choose Format, paste the code and press Format Code. Lines are broken after braces and semicolons and blocks are indented with 2 spaces. Check comments, strings and template literals in the result, because the formatter does not parse the code.",
    },
    {
      question: "How do I minify JavaScript?",
      answer:
        "Choose Minify, paste the code and press Minify Code. Comments, line breaks and spaces around punctuation are removed. Code must end statements with semicolons and must not contain // inside strings, or the result breaks.",
    },
    {
      question: "Does the formatter support TypeScript?",
      answer:
        "It accepts TypeScript, but it treats all code as text, so interfaces and types are formatted with the same brace and semicolon rules as JavaScript.",
    },
    {
      question: "Does minifying rename variables?",
      answer:
        "No. This minifier only removes comments and whitespace. Tools such as esbuild or Terser also shorten local variable names and remove unused code.",
    },
  ],
};
