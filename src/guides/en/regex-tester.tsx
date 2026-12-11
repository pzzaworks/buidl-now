import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Regex tester: test JavaScript regular expressions online",
  features: [
    "Test a pattern against text with the browser's own JavaScript regex engine",
    "Flags g, i, m, s, u and the others JavaScript supports",
    "Every match with its position and capture groups",
    "Engine error message for invalid patterns or flags",
    "Copy all matches as text",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Test a regular expression">
        <P>
          Type a pattern into <strong>Regular Expression Pattern</strong> without the surrounding
          slashes, set the <strong>Flags</strong> (it starts with <C>g</C>) and paste your text
          into <strong>Test String</strong>. The results refresh as soon as any of the three
          fields changes, whether you type, paste or delete.
        </P>
        <P>
          Under <strong>Matches</strong> you get the count and one entry per match: the matched
          text, its <strong>Position</strong> (a zero-based character index into the test string)
          and, when the pattern has capture groups, the <strong>Groups</strong> as <C>$1</C>,{" "}
          <C>$2</C> and so on. When nothing matches you see <strong>No matches found</strong>.
        </P>
        <Pre label="Pattern, flags and test string">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Matches (2)">{`
Match 1: "alice@example.com"
Position: 0
Groups: $1="alice", $2="example"
Match 2: "bob@test.com"
Position: 19
Groups: $1="bob", $2="test"
`}</Pre>
        <P>
          The copy button next to the count puts the whole list on your clipboard, one match per
          line:
        </P>
        <Pre label="Copied text">{`
Match 1: "alice@example.com" (Position: 0) [Groups: $1="alice", $2="example"]
Match 2: "bob@test.com" (Position: 19) [Groups: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flags">
        <P>
          The pattern is compiled with JavaScript&apos;s <C>RegExp</C>, so the syntax and flags are
          those of{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            JavaScript regular expressions
          </Ext>
          , defined in the{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript specification
          </Ext>
          . A pattern that works here works the same in Node.js and in browser code.
        </P>
        <Table
          caption="Regex flags and their effect, with results from this tool"
          head={["Flag", "Effect", "Example"]}
          rows={[
            [
              <C key="f">g</C>,
              "Find every match. Without it, only the first match is listed.",
              "The email pattern above gives 2 matches with g and 1 without.",
            ],
            [
              <C key="f">i</C>,
              "Ignore case.",
              <span key="e">
                <C>error</C> with <C>gi</C> matches Error, error and ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> and <C>$</C> match at every line break, not only at the start and end.
              </span>,
              <span key="e">
                <C>^\w+</C> on two lines: 1 match with <C>g</C>, 2 with <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> also matches line breaks.
              </span>,
              <span key="e">
                <C>a.c</C> finds <C>a</C>, newline, <C>c</C> only with <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Unicode mode: code points, \\u{...} escapes and property escapes like \\p{L}.", "-"],
          ]}
        />
        <P>
          The engine also accepts <C>y</C> (sticky), <C>d</C> (match indices) and <C>v</C>{" "}
          (the newer Unicode sets mode) in browsers that support them. Letters it does not know
          produce an error.
        </P>
      </Section>

      <Section title="Errors and surprises">
        <Table
          caption="Invalid patterns and flags and the message shown"
          head={["Input", "Message (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          The message comes from the browser, so Firefox and Safari word it differently. A few
          other things worth knowing:
        </P>
        <List>
          <Item>
            <strong>Named groups are numbered.</strong> <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C>{" "}
            on <C>v2024-05 and 2025-11</C> lists <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; the
            names are not shown.
          </Item>
          <Item>
            <strong>Groups that did not take part</strong> are marked <C>(not matched)</C>:{" "}
            <C>(a)(b)?</C> on <C>a ab</C> gives <C>$1=&quot;a&quot;, $2 (not matched)</C> for the
            first match and <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> for the second. A group that
            matched an empty string shows as <C>&quot;&quot;</C>, so the two cases stay apart.
          </Item>
          <Item>
            <strong>Escape once.</strong> Type the pattern as you would between slashes:{" "}
            <C>\d+</C>, not the doubled <C>\\d+</C> you need inside a string in source code.
          </Item>
          <Item>
            <strong>Empty matches are listed.</strong> Patterns that can match nothing, such as{" "}
            <C>a*</C> or <C>^</C>, also match the empty string between characters. The tool moves
            one character on after each empty match, as <C>String.prototype.matchAll</C> does, so{" "}
            <C>a*</C> on <C>baac</C> gives 4 matches: <C>&quot;&quot;</C> at 0, <C>&quot;aa&quot;</C>{" "}
            at 1, <C>&quot;&quot;</C> at 3 and <C>&quot;&quot;</C> at 4. With <C>u</C> or <C>v</C> it
            moves by a whole code point, so an emoji is never split.
          </Item>
          <Item>
            <strong>Long results are capped.</strong> The count covers every match, but only the
            first 1,000 are listed and copied, with a note saying so.
          </Item>
        </List>
      </Section>

      <Section title="Patterns for Web3 data">
        <P>
          A quick way to pull hex values out of logs, traces or explorer pages is a fixed-length
          character class. <C>0x[0-9a-fA-F]{"{40}"}</C> finds EVM addresses:
        </P>
        <Pre label="Test String">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Matches (1)">{`
Match 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Position: 3
`}</Pre>
        <P>
          Use <C>{"0x[0-9a-fA-F]{64}"}</C> for transaction hashes and storage slots, and{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> for function selectors. A regex only checks the shape: to
          verify an address&apos;s checksum, use the{" "}
          <ToolLink id="address-checksum">address checksum tool</ToolLink>.
        </P>
      </Section>

      <Section title="Related tools and privacy">
        <P>
          Need a starting pattern for emails, URLs or dates? The{" "}
          <ToolLink id="regex-generator">regex generator</ToolLink> builds common ones with an
          explanation. To clean up the lines you matched, sort and deduplicate them with the{" "}
          <ToolLink id="line-sorter">line sorter</ToolLink>.
        </P>
        <P>
          Patterns and test strings are evaluated by the JavaScript engine in your browser. The
          tool makes no network request with them and stores nothing, so you can test against
          real log lines.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Which regex flavor does this tester use?",
      answer:
        "JavaScript. The pattern is compiled with the browser's RegExp, so syntax, flags and error messages are the same as in browser JavaScript and Node.js. Lookbehind, named groups and Unicode property escapes work in current browsers.",
    },
    {
      question: "Why does my regex only find the first match?",
      answer:
        "The g flag is missing. Without g, only the first match is listed. The Flags field starts with g, so check that it was not removed.",
    },
    {
      question: "How do I match across multiple lines?",
      answer:
        "Add m so that ^ and $ match at the start and end of each line, and add s so that the dot also matches line breaks.",
    },
    {
      question: "What does Position mean in the results?",
      answer:
        "It is the zero-based index of the first character of the match in the test string. Position 0 is the very first character.",
    },
    {
      question: "Are my test strings sent to a server?",
      answer:
        "No. Matching runs in your browser with its own regex engine, and the tool does not send or store what you type.",
    },
  ],
};
