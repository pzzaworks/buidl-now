import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON to CSV: turn a JSON array into a table",
  features: [
    "Convert a JSON array of objects to comma-separated CSV",
    "Header row built from every key found in any object",
    "Missing keys and null values written as empty cells",
    "Values containing commas, double quotes or line breaks are quoted and escaped",
    "Nested arrays and objects written as JSON text, plain values as a value column",
    "Shows the JSON parser's error message for invalid input",
    "Copy the CSV with one click",
  ],
  body: (
    <>
      <Section title="Convert a JSON array to CSV">
        <P>
          Paste a JSON array of objects into <strong>JSON Array</strong> and press{" "}
          <strong>Convert to CSV</strong>. Each object becomes one row and each key becomes one
          column. The result appears in <strong>CSV Output</strong> with a copy button, ready to
          paste into a spreadsheet, a database import or a ticket. <strong>Reset</strong> clears
          both fields.
        </P>
        <P>
          The header row is the union of the keys of all objects, in the order they first appear.
          An object that lacks a key gets an empty cell in that column, so records with different
          shapes still line up:
        </P>
        <Pre label="JSON Array">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV Output">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada has no <C>field</C> and Alan has no <C>languages</C>, so both rows end up with one
          empty cell. The value <C>English, French</C> contains a comma, so it is wrapped in double
          quotes to stay in one column.
        </P>
      </Section>

      <Section title="How values are written">
        <P>
          The output follows the common CSV conventions described in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: fields are separated
          by commas, a field that contains a comma, a double quote, a line break or spaces at
          either end is enclosed in double quotes, and a double quote inside such a field is
          doubled. Header names follow the same rule. Rows are separated by a single line feed.
        </P>
        <Table
          caption="How JSON values appear in the CSV output"
          head={["JSON value", "CSV cell"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Empty cell"],
            ["Key missing from the object", "Empty cell"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Quoted, with the line break kept inside the quotes</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Numbers and booleans are written as text, so a spreadsheet decides how to read them when
          you import the file. Strings are written without surrounding quotes unless they need
          them.
        </P>
      </Section>

      <Section title="Errors and edge cases">
        <List>
          <Item>
            <strong>Not an array.</strong> A single object such as <C>{`{"name":"Ada"}`}</C>{" "}
            shows <C>Input must be a JSON array</C>. Wrap it in square brackets to get a one-row
            table.
          </Item>
          <Item>
            <strong>Empty array.</strong> <C>[]</C> shows <C>Array is empty</C>, because there is
            no row to build a header from.
          </Item>
          <Item>
            <strong>Invalid JSON.</strong> The tool shows the browser&apos;s own parser message.
            For <C>{`[{"name": "Ada",}]`}</C> Chromium-based browsers report{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Run it through the <ToolLink id="json-formatter">JSON formatter</ToolLink> first if the
            cause is not obvious.
          </Item>
          <Item>
            <strong>Nested objects and arrays.</strong> The tool does not split nested data into
            extra columns. Each nested value is written as compact JSON text in its cell, so
            nothing is lost and a program can parse it back. To get a nested field as its own
            column, pull it out first with <ToolLink id="json-path">JSON path</ToolLink>.
          </Item>
          <Item>
            <strong>Line breaks inside values.</strong> A string with a newline is quoted, so the
            line break stays inside one cell when a spreadsheet or CSV parser reads the file.
          </Item>
          <Item>
            <strong>Commas in keys.</strong> Header names are quoted like values, so{" "}
            <C>{`[{"city, country":"London, UK"}]`}</C> gives the header{" "}
            <C>&quot;city, country&quot;</C> and the row <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Arrays of plain values.</strong> An array such as <C>[1,2,3]</C> gives a
            single <C>value</C> column with one row per item. In a mixed array such as{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, objects fill their own columns and plain values
            go into the <C>value</C> column: <C>name,value</C>, then <C>Ada,</C> and{" "}
            <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Nested values, quotes and a line break">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Array of plain values">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Opening the CSV in a spreadsheet">
        <P>
          The output is always comma-separated. Excel in locales that use a comma as the decimal
          separator, such as much of Europe, expects semicolons when you open a <C>.csv</C> file
          directly. In that case use the import dialog (Data, From Text/CSV) and pick the comma
          delimiter, or convert with <ToolLink id="csv-json">CSV to JSON</ToolLink>, which can
          write semicolon- or tab-separated output from the same JSON.
        </P>
        <P>
          Google Sheets and LibreOffice detect the comma automatically when you paste or import
          the text.
        </P>
      </Section>

      <Section title="Runs in your browser">
        <P>
          Parsing and conversion happen in your browser with the built-in <C>JSON.parse</C>. The
          tool makes no network request with your data and does not store it, so it is fine for
          exports that contain customer records or internal fields, on a device you trust.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="csv-json">CSV to JSON</ToolLink> converts in both directions and lets you
            choose comma, semicolon or tab.
          </Item>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> validates and pretty prints the
            input before you convert it.
          </Item>
          <Item>
            <ToolLink id="json-yaml">JSON to YAML</ToolLink> and{" "}
            <ToolLink id="json-toon">JSON to TOON</ToolLink> convert the same data to other text
            formats.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert JSON to CSV?",
      answer:
        "Paste a JSON array of objects into the JSON Array field and press Convert to CSV. Each object becomes a row and every key found in any object becomes a column. Copy the result from CSV Output.",
    },
    {
      question: "Why does the tool say Input must be a JSON array?",
      answer:
        "The input parsed as JSON but is not an array, usually a single object. Wrap it in square brackets, for example [{\"name\":\"Ada\"}], or pick the array out of a larger response first.",
    },
    {
      question: "What happens to nested objects and arrays?",
      answer:
        "They are written as compact JSON text in one cell, for example {\"x\":1}, quoted and with the inner quotes doubled. Nothing is lost, but they are not split into separate columns; extract nested fields first if you need them as their own columns.",
    },
    {
      question: "What if my objects have different keys?",
      answer:
        "The header contains every key that appears in any object, in order of first appearance. Rows that lack a key get an empty cell in that column, and null values are written as empty cells too.",
    },
  ],
};
