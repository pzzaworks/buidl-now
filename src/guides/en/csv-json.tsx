import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV to JSON converter, and JSON back to CSV",
  features: [
    "Convert CSV to a JSON array of objects as you type",
    "Convert a JSON array of objects back to CSV",
    "Comma, semicolon or tab delimiter",
    "First row as headers, or generated column1, column2 names",
    "Quoted fields with delimiters, doubled quotes and line breaks",
    "Swap button to reverse the direction",
  ],
  body: (
    <>
      <Section title="Convert CSV to JSON">
        <P>
          Paste CSV into the <strong>CSV</strong> field and a JSON array appears in the{" "}
          <strong>JSON</strong> field as you type, one object per row, pretty printed with 2
          spaces. Editing the JSON field converts the other way. Two option groups sit above the
          fields:
        </P>
        <List>
          <Item>
            <strong>Delimiter</strong>: <strong>Comma (,)</strong>, <strong>Semicolon (;)</strong>{" "}
            or <strong>Tab</strong>. It applies to both directions.
          </Item>
          <Item>
            <strong>First Row</strong>: <strong>Contains Headers</strong> uses the first line as
            property names; <strong>No Headers</strong> treats it as data and names the columns{" "}
            <C>column1</C>, <C>column2</C> and so on.
          </Item>
        </List>
        <P>
          Changing an option reconverts from the field you edited last. The round{" "}
          <strong>Swap</strong> button reverses the direction: the field that was below moves on
          top as the source and is converted again, so the field below always matches the one
          above. Swapping <C>{`name,note`}</C> and <C>{`Ada," hi, there "`}</C> puts the JSON
          array on top and writes the same two CSV lines back below it.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV quoting rules">
        <P>
          CSV has no strict standard, but most tools follow{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: a field that contains
          the delimiter or a double quote is wrapped in double quotes, and a quote inside it is
          written twice. The converter reads and writes fields that way, as the example above
          shows: <C>&quot;Turing, Alan&quot;</C> stays one value and{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> becomes <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          The semicolon option is for files from spreadsheets in locales that use a comma as the
          decimal separator. With <strong>Semicolon (;)</strong> selected, decimal commas stay
          inside their values:
        </P>
        <Pre label="Semicolon (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Edge cases">
        <Table
          caption="How the converter handles unusual CSV"
          head={["Input", "Result"]}
          rows={[
            ["Every value", <span key="s">A string, including numbers: <C>&quot;1815&quot;</C></span>],
            ["Spaces around an unquoted value", "Trimmed"],
            ["Spaces inside a quoted value", <span key="q">Kept: <C>&quot; Ada &quot;</C> stays <C>&quot; Ada &quot;</C></span>],
            ["Row with fewer cells than the header", <span key="f">Missing cells become <C>&quot;&quot;</C></span>],
            ["Row with more cells than the header", <span key="m">Kept under <C>column3</C>, <C>column4</C> and so on, after their position</span>],
            ["Line break inside a quoted field", "Kept inside the value"],
            ["Blank lines and Windows (CRLF) line endings", "Blank lines are skipped, CRLF works like LF"],
            ["A quote that is never closed", <C key="u">Unclosed quote: the quoted field that starts on line 2 never ends</C>],
            ["Empty or whitespace-only input", <C key="e">CSV input is empty</C>],
          ]}
        />
        <P>
          Line breaks matter for exports with free-text columns such as comments or addresses. A
          quoted field can span several lines and still gives one value:
        </P>
        <Pre label="Quoted line break">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Cells beyond the header are not dropped. The row <C>1,2,3</C> under the header{" "}
          <C>a,b</C> gives <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, so a row with an
          unquoted delimiter stands out instead of silently losing data. If a quote opens a field
          and never closes, the converter stops with the line where the quote started rather than
          reading the rest of the file as one value.
        </P>
      </Section>

      <Section title="Convert JSON to CSV">
        <P>
          Paste a JSON array of objects into the JSON field. The header row lists every key found
          in any object, in order of first appearance, and objects without a key get an empty
          cell. Values that contain the delimiter, a double quote, a line break or spaces at either
          end are quoted, so reading the CSV back gives the same strings.
        </P>
        <Pre label="JSON to CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Nested arrays and objects are written as compact JSON text in one cell, so no data is
          lost; reading that CSV back gives the JSON text as a string. Array items that are not
          objects, such as <C>[1,&quot;two&quot;,null]</C>, go into a <C>value</C> column with one
          row each, and an empty value in a single-column file is written as <C>&quot;&quot;</C>{" "}
          so the row is not mistaken for a blank line. With <strong>Tab</strong> selected,{" "}
          <C>{`[{"name":"Ada","born":1815}]`}</C> gives a tab-separated header <C>name</C>,{" "}
          <C>born</C> and the row <C>Ada</C>, <C>1815</C>, which pastes straight into spreadsheet
          cells.
        </P>
        <P>
          A JSON value that is not an array shows <C>JSON must be an array of objects</C>, an
          empty array shows <C>JSON array is empty</C>, and invalid JSON shows the browser&apos;s
          parser message.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Parsing and conversion run in your browser. The tool does not upload or store the data,
          so it is suitable for exports with customer records or internal figures, on a device you
          trust.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-to-table">JSON to CSV</ToolLink> is a one-way converter with a
            Convert button and comma output.
          </Item>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> validates JSON before you
            convert it, and <ToolLink id="json-path">JSON path</ToolLink> extracts the array from a
            larger response.
          </Item>
          <Item>
            <ToolLink id="json-yaml">JSON to YAML</ToolLink> and{" "}
            <ToolLink id="json-toon">JSON to TOON</ToolLink> write the same records in other
            formats.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates">Remove duplicates</ToolLink> and{" "}
            <ToolLink id="line-sorter">line sorter</ToolLink> clean up a column of values.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert CSV to JSON?",
      answer:
        "Paste the CSV into the CSV field. With Contains Headers selected, the first row gives the property names and every following row becomes one object in a JSON array. Pick Semicolon (;) or Tab if your file uses another delimiter.",
    },
    {
      question: "Why are numbers strings in the JSON output?",
      answer:
        "CSV has no data types, so the converter keeps every value as a string, for example \"1815\". Convert the fields you need to numbers in your own code.",
    },
    {
      question: "What if my CSV has no header row?",
      answer:
        "Select No Headers. The first row is then treated as data and the properties are named column1, column2 and so on, up to the widest row.",
    },
    {
      question: "Does the converter handle commas and quotes inside values?",
      answer:
        "Yes. A value wrapped in double quotes can contain the delimiter, and two double quotes inside it stand for one. A quoted value can also span several lines and still stays one value.",
    },
    {
      question: "Can I convert JSON to CSV here too?",
      answer:
        "Yes. Paste a JSON array of objects into the JSON field. The header lists every key from any object, missing values are empty, nested arrays and objects are written as JSON text, and the selected delimiter is used. Swap puts the JSON field on top.",
    },
  ],
};
