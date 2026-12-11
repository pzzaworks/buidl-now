import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape and unescape strings for JavaScript, JSON and code",
  features: [
    "Escape backslashes, double quotes, single quotes, newlines, carriage returns and tabs",
    "Unescape \\n, \\r, \\t, \\\", \\' and \\\\ back to real characters",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Escape or unescape a string">
        <P>
          Paste text into <strong>Input Text</strong>, then press <strong>Escape</strong> to turn
          special characters into backslash sequences, or <strong>Unescape</strong> to turn those
          sequences back into real characters. The result appears in <strong>Output</strong> with a
          copy button. <strong>Reset</strong> clears both fields.
        </P>
        <P>
          Escaping is what you need before you put text inside a quoted string literal: a
          multi-line message in a JavaScript constant, a log line in a JSON fixture, or a Windows
          path in a config value. Unescaping is the reverse, for when you copy a string out of
          source code, a JSON file or a log and want to read it with its real line breaks.
        </P>
        <Pre label="Input Text">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Output (Escape)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          The line break became <C>\n</C>, the tab at the start of the second line became{" "}
          <C>\t</C>, both kinds of quote got a backslash and the single backslash in the path was
          doubled.
        </P>
      </Section>

      <Section title="The six sequences it handles">
        <Table
          caption="Characters and their escape sequences"
          head={["Character", "Escaped as", "Notes"]}
          rows={[
            ["Backslash", <C key="e">\\</C>, "Escaped first, so the backslashes added for other characters are not doubled"],
            ["Double quote", <C key="e">\&quot;</C>, "Needed inside \"...\" strings"],
            ["Single quote", <C key="e">\&apos;</C>, "Needed inside '...' strings in JavaScript, not valid in JSON"],
            ["Line feed (newline)", <C key="e">\n</C>, "U+000A"],
            ["Carriage return", <C key="e">\r</C>, "U+000D, the first half of a Windows line ending"],
            ["Tab", <C key="e">\t</C>, "U+0009"],
          ]}
        />
        <P>
          These are the common escapes defined for JavaScript string literals in{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext> and,
          apart from <C>\&apos;</C>, for strings in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">JSON (RFC 8259)</Ext>. Other
          characters pass through unchanged: <C>café 🚀 `tick`</C> escapes to exactly the same
          text.
        </P>
        <Pre label="Input Text (Unescape)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Output">{`
Line 1
Line 2	"quoted"
`}</Pre>
      </Section>

      <Section title="Limits and edge cases">
        <List>
          <Item>
            <strong>Single quotes and JSON.</strong> Escape always adds <C>\&apos;</C>. JavaScript
            accepts it, but JSON does not, so a JSON parser rejects a string that contains{" "}
            <C>{"it\\'s"}</C>. For JSON, remove those backslashes or build the string with{" "}
            <C>JSON.stringify</C>.
          </Item>
          <Item>
            <strong>Other sequences.</strong> Unescape only knows the six sequences above.{" "}
            <C>\u00e9</C>, <C>\x41</C>, <C>\0</C>, <C>\b</C> and <C>\f</C> are left as they are.
            Use the <ToolLink id="unicode-escape">Unicode escape encoder</ToolLink> for{" "}
            <C>\uXXXX</C> sequences.
          </Item>
          <Item>
            <strong>Backslash before n, r or t.</strong> Unescape replaces the sequences one kind
            at a time, starting with <C>\n</C>. In text that contains an escaped backslash followed
            by one of those letters, the letter pair wins: escaping <C>C:\new</C> gives{" "}
            <C>C:\\new</C>, but unescaping <C>C:\\new</C> gives <C>C:\</C>, a line break and{" "}
            <C>ew</C>, not <C>C:\new</C>. Check Windows paths and regex patterns by eye after
            unescaping.
          </Item>
          <Item>
            <strong>Not for HTML or URLs.</strong> Backslash escapes mean nothing to a browser. For
            markup use the <ToolLink id="html-encoder">HTML encoder</ToolLink>, and for query
            strings the <ToolLink id="url-encoder">URL encoder</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          To check that a JSON document with escaped strings is valid, paste it into the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink>. To look at the raw bytes of a
          string, including invisible characters, convert it with{" "}
          <ToolLink id="hex-text">hex to text</ToolLink>, and to encode a whole string for
          transport use <ToolLink id="base64-text">Base64 text</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Escaping and unescaping are plain string replacements done in your browser. The tool does
          not send or store your text, so log lines and config values with internal details stay
          on your device.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I escape a string for JavaScript?",
      answer:
        "Paste the text into Input Text and press Escape. Backslashes are doubled, both kinds of quote get a backslash, and newlines, carriage returns and tabs become \\n, \\r and \\t, so the result can sit inside a quoted string literal.",
    },
    {
      question: "How do I turn \\n into real line breaks?",
      answer:
        "Paste the escaped text and press Unescape. The tool replaces \\n, \\r, \\t, \\\", \\' and \\\\ with the characters they stand for.",
    },
    {
      question: "Can I use the escaped output in JSON?",
      answer:
        "Mostly. The escapes for backslash, double quote, newline, carriage return and tab are valid JSON, but the \\' escape added for single quotes is not, so remove it before using the text in a JSON string.",
    },
    {
      question: "Does it handle \\u Unicode escapes?",
      answer:
        "No. Sequences such as \\u00e9 and \\x41 are left unchanged by Unescape, and non-ASCII characters are not escaped. Use the Unicode escape encoder for those.",
    },
  ],
};
