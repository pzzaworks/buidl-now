import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape and unescape strings for JSON and JavaScript",
  features: [
    "JSON string mode: output that JSON.parse accepts, single quotes left alone",
    "JavaScript string mode: output that works inside '...' or \"...\" literals",
    "Unescape is the exact inverse of Escape, so every string round-trips",
    "Unescapes \\uXXXX in both modes, plus \\xHH, \\u{...} and \\0 in JavaScript mode",
    "Clear error with the position of an invalid escape sequence",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Escape or unescape a string">
        <P>
          Choose <strong>JSON string</strong> or <strong>JavaScript string</strong> at the top,
          paste text into <strong>Input Text</strong>, then press <strong>Escape</strong> to turn
          special characters into backslash sequences, or <strong>Unescape</strong> to turn those
          sequences back into real characters. The result appears in <strong>Output</strong> with a
          copy button. Switching mode clears the result; <strong>Reset</strong> clears both
          fields.
        </P>
        <P>
          Escaping is what you need before you put text inside a quoted string: a log line in a
          JSON fixture, a multi-line message in a JavaScript constant, or a Windows path in a
          config value. Unescaping is the reverse, for when you copy a string out of a JSON file,
          source code or a log and want to read it with its real line breaks.
        </P>
        <Pre label="Input Text">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Output (JSON string, Escape)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Output (JavaScript string, Escape)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          The line break became <C>\n</C>, the tab became <C>\t</C>, the double quotes got a
          backslash and the single backslash in the path was doubled. Only JavaScript mode escapes
          the single quote: JSON has no <C>\&apos;</C> escape, and a JSON parser rejects it.
        </P>
      </Section>

      <Section title="The two modes">
        <Table
          caption="What each mode escapes"
          head={["Character", "JSON string", "JavaScript string"]}
          rows={[
            ["Backslash", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Double quote", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Single quote", "unchanged", <C key="s">\&apos;</C>],
            ["Line feed, carriage return, tab", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Backspace, form feed", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Vertical tab", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Other control characters, such as U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Line and paragraph separators (U+2028, U+2029)", "unchanged", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON mode follows{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> and gives
          the same result as <C>JSON.stringify</C> without the surrounding quotes. JavaScript mode
          follows the string literal rules in{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, and
          its output works inside both single and double quotes. In both modes every other
          character passes through unchanged: <C>café 🚀 `tick`</C> escapes to exactly the same
          text. For template literals, backticks and <C>{"${"}</C> are not escaped.
        </P>
      </Section>

      <Section title="Unescaping">
        <P>
          Unescape reads the text once from left to right, so an escaped backslash is always one
          unit. That makes it the exact inverse of Escape: <C>C:\new</C> escapes to{" "}
          <C>C:\\new</C>, and unescaping <C>C:\\new</C> gives back <C>C:\new</C>, not a line
          break. Real line breaks and other unescaped characters in the input are kept.
        </P>
        <Pre label="Input Text (Unescape)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Output">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Both modes decode <C>\uXXXX</C>, so <C>caf\u00e9</C> becomes <C>café</C> and the
          surrogate pair <C>\ud83d\ude80</C> becomes <C>🚀</C>. JavaScript mode also accepts{" "}
          <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> and <C>\&apos;</C>:{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> becomes <C>A é 🚀</C>.
        </P>
        <P>
          A sequence the selected syntax does not define is reported with its position instead
          of being guessed at. In JSON mode, <C>\x41</C> shows{" "}
          <C>Invalid escape sequence \x at position 1.</C> and <C>{"it\\'s"}</C> shows{" "}
          <C>Invalid escape sequence \&apos; at position 3.</C> The same happens for an
          incomplete <C>\u00e</C>, a lone backslash at the end, and legacy octal escapes such as{" "}
          <C>\1</C> in JavaScript mode.
        </P>
      </Section>

      <Section title="Limits">
        <List>
          <Item>
            <strong>Non-ASCII text is not escaped.</strong> Both modes keep accented letters and
            emoji as they are, which is valid in UTF-8 JSON and JavaScript. Use the{" "}
            <ToolLink id="unicode-escape">Unicode escape encoder</ToolLink> to turn them into{" "}
            <C>\uXXXX</C> sequences.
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
          Escaping and unescaping run in your browser. The tool does not send or store your text,
          so log lines and config values with internal details stay on your device.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I escape a string for JSON?",
      answer:
        "Choose JSON string, paste the text into Input Text and press Escape. Backslashes are doubled, double quotes get a backslash and control characters such as newlines become \\n or \\uXXXX. Single quotes stay as they are, so the result is valid inside a JSON string.",
    },
    {
      question: "How do I escape a string for JavaScript?",
      answer:
        "Choose JavaScript string and press Escape. Backslashes, both kinds of quote and control characters are escaped, so the result works inside a single- or double-quoted string literal.",
    },
    {
      question: "How do I turn \\n into real line breaks?",
      answer:
        "Paste the escaped text and press Unescape. Every escape sequence is replaced with the character it stands for, and an escaped backslash followed by n stays a backslash and the letter n.",
    },
    {
      question: "Why does Unescape report an invalid escape sequence?",
      answer:
        "The text contains a backslash sequence the selected mode does not define, such as \\x41 or \\' in JSON mode. Switch to JavaScript string if the text comes from JavaScript source, or fix the sequence at the reported position.",
    },
  ],
};
