import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode escape and unescape: \\u, \\U, CSS and HTML",
  features: [
    "Escape text as JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX or HTML &#x...; sequences",
    "Decode the same four formats back to text",
    "Emoji and other characters above U+FFFF handled, as surrogate pairs in JavaScript",
    "Option to escape every character, ASCII included",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Escape or unescape Unicode text">
        <P>
          Choose <strong>Encode</strong> or <strong>Decode</strong>, pick an{" "}
          <strong>Escape Format</strong> (<strong>Javascript</strong>, <strong>Python</strong>,{" "}
          <strong>Css</strong> or <strong>Html</strong>), paste your text and press the{" "}
          <strong>Encode</strong> or <strong>Decode</strong> button under the input. The line
          below the format buttons shows the syntax of the selected format. The result appears
          in <strong>Escaped Output</strong> or <strong>Decoded Text</strong> with a copy button.
        </P>
        <P>
          When encoding, printable ASCII characters (space to <C>~</C>, U+0020 to U+007E) stay as
          they are and everything else is escaped, including line breaks and tabs. Tick{" "}
          <strong>Encode all characters (including ASCII)</strong> to escape every character.
        </P>
        <Table
          caption="The text café 😀 followed by a line break, escaped in each format"
          head={["Format", "Escaped Output"]}
          rows={[
            ["Javascript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["Css", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["Html", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          With Encode all ticked, <C>Hi!</C> becomes <C>{"\\u0048\\u0069\\u0021"}</C> in
          JavaScript, <C>{"\\48 \\69 \\21 "}</C> in CSS and <C>{"&#x48;&#x69;&#x21;"}</C> in
          HTML.
        </P>
      </Section>

      <Section title="The four formats">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> and exactly four hex digits, the syntax
            of{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript string literals
            </Ext>{" "}
            and of JSON strings (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). A
            character above U+FFFF does not fit in four digits, so it is written as its UTF-16
            surrogate pair: 😀 (U+1F600) becomes <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> with four digits for the Basic Multilingual
            Plane and <C>{"\\U"}</C> with eight digits above it, as described in{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              Python&apos;s escape sequences
            </Ext>
            . 😀 becomes <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: a backslash and one to six hex digits, followed by a space that
            ends the escape, per{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            That space belongs to the escape and is not displayed. In <C>café 😀</C>, the{" "}
            <C>{"\\e9"}</C> escape is therefore followed by two spaces in the tool&apos;s output:
            one ends the escape and one is the space from the text.
          </Item>
          <Item>
            <strong>HTML</strong>: a hexadecimal numeric character reference,{" "}
            <C>{"&#x"}</C>, the code point and <C>;</C>, as defined in the{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML standard
            </Ext>
            .
          </Item>
        </List>
        <P>All four formats write hex digits in lowercase when encoding and accept either case when decoding.</P>
      </Section>

      <Section title="What Decode accepts">
        <Table
          caption="Decoding examples"
          head={["Format", "Escaped Input", "Decoded Text"]}
          rows={[
            ["Javascript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["Css", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["Html", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Surrogate pairs in JavaScript input are joined back into one character. The HTML mode
          reads both hexadecimal (<C>{"&#x48;"}</C>) and decimal (<C>{"&#105;"}</C>) references.
          Anything the selected format does not recognize is left unchanged:
        </P>
        <List>
          <Item>
            JavaScript&apos;s <C>{"\\u{1F600}"}</C> and <C>{"\\x41"}</C> forms, and escapes such
            as <C>{"\\n"}</C>.
          </Item>
          <Item>
            Python&apos;s named escapes such as <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Named HTML entities such as <C>{"&amp;"}</C> or <C>{"&eacute;"}</C>; use the{" "}
            <ToolLink id="html-encoder">HTML entity decoder</ToolLink> for the common ones.
          </Item>
        </List>
        <P>
          A sequence that names a code point beyond U+10FFFF, such as the CSS escape{" "}
          <C>{"\\110000"}</C>, cannot be decoded and the output shows{" "}
          <C>Error: Invalid input</C>.
        </P>
      </Section>

      <Section title="Typical uses">
        <List>
          <Item>
            <strong>Finding invisible characters.</strong> Encode a string that refuses to match
            and a zero-width space shows up as <C>{"\\u200b"}</C>, a non-breaking space as{" "}
            <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>ASCII-only source files.</strong> Some build tools, Java properties files and
            older systems need non-ASCII text written as <C>{"\\uXXXX"}</C> escapes.
          </Item>
          <Item>
            <strong>CSS icons and content.</strong> Icon fonts and the <C>content</C> property
            often refer to characters by code point, such as <C>{'content: "\\2192"'}</C> for →.
          </Item>
          <Item>
            <strong>Reading logs and JSON.</strong> Serializers often escape non-ASCII text; decode
            it to read the original.
          </Item>
        </List>
        <P>
          Encoding only escapes characters outside printable ASCII. It does not escape quotes or
          backslashes, so the output is not a complete string literal by itself; for that, use
          the <ToolLink id="escape-unescape">escape and unescape tool</ToolLink> as well.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Escaping and unescaping run in your browser. The tool sends nothing over the network and
          stores nothing.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="url-encoder">URL encoder</ToolLink> for percent-encoded UTF-8 bytes.
          </Item>
          <Item>
            <ToolLink id="punycode">Punycode converter</ToolLink> for internationalized domain
            names.
          </Item>
          <Item>
            <ToolLink id="hex-text">Text to hex</ToolLink> and{" "}
            <ToolLink id="binary-text">text to binary</ToolLink> for byte-level views.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert text to \\u escape sequences?",
      answer:
        "Choose Encode and the Javascript format, paste the text and press Encode. Characters outside printable ASCII become \\uXXXX, for example é becomes \\u00e9.",
    },
    {
      question: "How are emoji escaped in JavaScript?",
      answer:
        "As a UTF-16 surrogate pair of two \\u escapes, because \\u takes exactly four hex digits. 😀 (U+1F600) becomes \\ud83d\\ude00. In Python it is \\U0001f600.",
    },
    {
      question: "How do I decode \\u0048\\u0069?",
      answer:
        "Choose Decode and the Javascript or Python format, paste the escaped text and press Decode. \\u0048\\u0069 decodes to Hi.",
    },
    {
      question: "Why does the CSS output have a space after each escape?",
      answer:
        "In CSS a hex escape can be up to six digits long, and a single space after it ends the escape. The space is part of the escape and is not shown on the page.",
    },
  ],
};
