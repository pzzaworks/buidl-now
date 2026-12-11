import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript formatter and minifier",
  features: [
    "Format JavaScript, TypeScript and JSX with Prettier's default style",
    "Minify JavaScript with Terser: comments and whitespace removed, local names shortened",
    "Strings, template literals, comments and semicolon-free code handled correctly",
    "Syntax errors reported with line and column",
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
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Minified Code">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="How Format works">
        <P>
          Format parses the code with <Ext href="https://prettier.io/">Prettier</Ext> and prints
          it again in Prettier&apos;s default style: 2-space indentation, double quotes,
          semicolons at the end of statements, trailing commas where they are allowed and lines
          wrapped at 80 characters. Code that fits on one line stays on one line, and longer
          chains are broken up:
        </P>
        <Pre label="Formatted Code">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Formatted Code">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Because the code is parsed, the text inside strings, template literals and regular
          expressions is never changed, apart from the quote style, and comments stay where you
          wrote them. Code that leaves out semicolons is read the way a JavaScript engine reads
          it, so the formatted version adds them in the right places:
        </P>
        <Pre label="Input">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Formatted Code">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript and JSX are formatted too. The TypeScript parser reads plain JavaScript as
          well, and Babel takes over for syntax only it knows, such as Flow types or proposals
          like the pipeline operator.
        </P>
        <Pre label="Formatted Code">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="How Minify works">
        <P>
          Minify runs <Ext href="https://terser.org/">Terser</Ext> with its default settings.
          It removes comments and whitespace, renames local variables and parameters to short
          names, and rewrites simple code into a shorter equivalent, for example joining
          declarations or inlining a constant that is used once. Names declared at the top level
          are kept, so other scripts can still call them. Block comments that start with{" "}
          <C>{"/*!"}</C> or contain <C>@license</C>, <C>@preserve</C> or <C>@copyright</C> are kept.
        </P>
        <Pre label="Minified Code">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Strings and semicolon rules are respected, so the example with the URL and the missing
          semicolons above minifies to working code:
        </P>
        <Pre label="Minified Code">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minify accepts JavaScript only. TypeScript types are a syntax error there, so format
          TypeScript, or compile it to JavaScript first, then minify the result.
        </P>
      </Section>

      <Section title="Syntax errors">
        <P>
          When the code cannot be parsed, no result is shown. Instead, an error names the
          problem and its line and column, for example <C>Expression expected. (1:11)</C> from
          Format or <C>Unexpected token: punc (;) (1:11)</C> from Minify for{" "}
          <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Prettier and Terser run in your browser. The code is not sent to a server, not
          executed and not stored.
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
        "Choose Format, paste the code and press Format Code. Prettier parses the code and prints it with 2-space indentation, double quotes and semicolons, wrapping lines at 80 characters. Syntax errors are reported with their line and column.",
    },
    {
      question: "How do I minify JavaScript?",
      answer:
        "Choose Minify, paste the code and press Minify Code. Terser removes comments and whitespace, shortens local names and compresses simple expressions. Strings and code without semicolons are handled correctly.",
    },
    {
      question: "Does the formatter support TypeScript?",
      answer:
        "Format does: it uses Prettier's TypeScript parser, which also reads JavaScript and JSX. Minify accepts JavaScript only, so compile TypeScript to JavaScript before minifying it.",
    },
    {
      question: "Does minifying rename variables?",
      answer:
        "Yes, local variables and parameters get short names. Top-level names are kept, so functions and variables that other scripts use keep working.",
    },
  ],
};
