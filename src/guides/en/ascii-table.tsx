import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "String terminator in C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tab"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Line ending on Linux and macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Paired with LF (CR LF) on Windows and in HTTP headers"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Starts terminal color and cursor sequences"],
  ["127", "0x7F", "DEL", "", "Delete"],
];

export const guide: ToolGuide = {
  heading: "ASCII table: decimal, hex, octal and binary codes",
  features: [
    "All 128 ASCII characters with decimal, hex, octal and 8-bit binary values",
    "Names and abbreviations for the 33 control characters",
    "Search by decimal, hex, character or description",
    "Filter by decimal range",
    "Show only printable or only control characters",
  ],
  body: (
    <>
      <Section title="Find a character code">
        <P>
          The table lists all 128 ASCII characters, one per row, with the columns{" "}
          <strong>Dec</strong>, <strong>Hex</strong>, <strong>Oct</strong>, <strong>Binary</strong>,{" "}
          <strong>Char</strong> and <strong>Description</strong>. Narrow it down in three ways,
          which you can combine:
        </P>
        <List>
          <Item>
            <strong>Search</strong> matches the decimal value, the hex value, the character and
            the names of control characters, ignoring case. Hex, octal and binary values with a
            prefix such as <C>0x41</C> are looked up exactly.
          </Item>
          <Item>
            <strong>Filter by Range (Decimal)</strong> keeps the rows from Start to End,
            inclusive. 48 to 57 gives the ten digits.
          </Item>
          <Item>
            <strong>All (128)</strong>, <strong>Printable (95)</strong> and{" "}
            <strong>Control (33)</strong> switch between character groups.{" "}
            <strong>Reset</strong> clears every filter.
          </Item>
        </List>
        <P>A search for <C>65</C> returns two rows, because 65 is a decimal value and a hex value:</P>
        <Table
          caption="Search result for 65"
          head={["Dec", "Hex", "Oct", "Binary", "Char", "Description"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Character 'A'"],
            ["101", "0x65", "145", "01100101", "e", "Character 'e'"],
          ]}
        />
      </Section>

      <Section title="Search tips">
        <List>
          <Item>
            <strong>Prefixed numbers are exact.</strong> <C>0x41</C> or <C>\x41</C> (hex),{" "}
            <C>0o101</C> (octal) and <C>0b1000001</C> (binary) each return just the row for 65,{" "}
            <C>A</C>.
          </Item>
          <Item>
            <strong>Bare numbers match anywhere in Dec or Hex.</strong> <C>41</C> finds both 41
            (<C>)</C>) and 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>A single character finds that character.</strong> <C>a</C> (or{" "}
            <C>&apos;a&apos;</C> with quotes) returns <C>A</C> and <C>a</C>, as the search ignores
            case. A single digit also matches the code with that decimal value: <C>5</C> returns
            ENQ (5) and the digit <C>5</C> (53).
          </Item>
          <Item>
            <strong>Search control characters by name.</strong> <C>LF</C> finds line feed (10),{" "}
            <C>del</C> finds 127, and <C>esc</C> finds both ESC (27) and DLE (16), whose name is
            Data Link Escape. The &quot;Character &apos;X&apos;&quot; label of printable rows is not
            searched, so a word like <C>character</C> finds nothing.
          </Item>
          <Item>
            <strong>Spaces around the query are ignored.</strong> Pasting <C> 65 </C> works the
            same as <C>65</C>.
          </Item>
          <Item>
            <strong>Start must be lower than End.</strong> A range such as 90 to 65 shows no rows.
          </Item>
        </List>
      </Section>

      <Section title="How ASCII is laid out">
        <P>
          ASCII is a 7-bit code: 128 values, 0 to 127, standardized as ANSI X3.4 and described
          for network use in <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. The
          tool shows the binary column with 8 digits, as the value sits in one byte with the top
          bit clear.
        </P>
        <Table
          caption="ASCII ranges"
          head={["Range (decimal)", "Hex", "Contents"]}
          rows={[
            ["0-31 and 127", "0x00-0x1F, 0x7F", "Control characters (33)"],
            ["32", "0x20", "Space, shown as ␣ in the Char column"],
            ["48-57", "0x30-0x39", "Digits 0-9"],
            ["65-90", "0x41-0x5A", "Uppercase A-Z"],
            ["97-122", "0x61-0x7A", "Lowercase a-z"],
            ["Rest of 33-126", "", "Punctuation and symbols"],
          ]}
        />
        <P>The layout has a few useful properties:</P>
        <List>
          <Item>
            An uppercase letter and its lowercase form differ by 32 (<C>0x20</C>, a single bit):{" "}
            <C>A</C> is 65 and <C>a</C> is 97, so flipping that bit changes the case.
          </Item>
          <Item>
            A digit&apos;s value is its code minus 48: <C>7</C> is 55.
          </Item>
          <Item>
            The Printable group (32 to 126) includes the space. The Control group is 0 to 31 plus
            127 (DEL), which is why it has 33 entries.
          </Item>
        </List>
      </Section>

      <Section title="Control characters you will meet">
        <Table
          caption="Common control characters"
          head={["Dec", "Hex", "Name", "Escape", "Where you see it"]}
          rows={controlRows}
        />
        <P>
          Line endings are the usual source of trouble: a file written on Windows ends each line
          with CR LF (13 10), while Unix tools expect LF alone. A stray <C>\r</C> at the end of a
          line breaks shell scripts and string comparisons. The{" "}
          <ToolLink id="hex-text">Hex Encoder/Decoder</ToolLink> shows the raw bytes of a text, so
          you can spot <C>0d 0a</C> pairs.
        </P>
      </Section>

      <Section title="ASCII in code">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Beyond 127">
        <P>
          The table stops at 127 because ASCII does. Values 128 to 255 are not ASCII: the
          so-called extended ASCII tables are separate code pages, such as ISO-8859-1 or Windows
          1252, that disagree with each other. Today text is almost always{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, which keeps 0 to 127
          exactly as ASCII and encodes every other character as two to four bytes, each 128 or
          higher. Any ASCII file is therefore also valid UTF-8.
        </P>
        <P>
          For non-ASCII characters, use the{" "}
          <ToolLink id="unicode-escape">Unicode Escape Encoder</ToolLink>; to convert whole strings,
          the <ToolLink id="binary-text">Binary Encoder/Decoder</ToolLink>; and for single values
          in any base, the <ToolLink id="number-base">Number Base Converter</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          The table is generated in your browser and searching never leaves the page. Nothing you
          type is sent to a server.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is the ASCII code of A?",
      answer:
        "Uppercase A is 65 in decimal, 0x41 in hex, 101 in octal and 01000001 in binary. Lowercase a is 97 (0x61), exactly 32 higher, which holds for every letter.",
    },
    {
      question: "How many ASCII characters are there?",
      answer:
        "128, numbered 0 to 127. 95 of them are printable (32 to 126, including the space) and 33 are control characters (0 to 31, plus 127 for DEL).",
    },
    {
      question: "What is the difference between LF and CR?",
      answer:
        "LF (line feed, 10, \\n) ends a line on Linux and macOS. CR (carriage return, 13, \\r) is used together with LF as CR LF on Windows and in protocols such as HTTP. Mixing them is a common cause of broken scripts and failed text comparisons.",
    },
    {
      question: "How do I look up a character by its hex code?",
      answer:
        "Type the code with its prefix, such as 0x41 or \\x41, and the table shows exactly that row (65, A). Without the prefix, 41 is matched anywhere in the decimal and hex columns, so it returns both 41 and 0x41. Octal (0o101) and binary (0b1000001) prefixes work the same way.",
    },
    {
      question: "Is extended ASCII (128 to 255) included?",
      answer:
        "No. ASCII only defines 0 to 127. Values above that belong to other encodings such as ISO-8859-1, Windows 1252 or UTF-8, and mean different characters in each, so the table does not list them.",
    },
  ],
};
