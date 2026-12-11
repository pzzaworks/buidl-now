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
    "Quoted fields with delimiters and doubled quotes",
    "Swap button to exchange the contents of both fields",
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
          <strong>Swap</strong> button exchanges the raw text of the two fields without converting
          it.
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
            ["Spaces around a value", "Trimmed"],
            ["Row with fewer cells than the header", <span key="f">Missing cells become <C>&quot;&quot;</C></span>],
            ["Row with more cells than the header", "Extra cells are dropped"],
            ["Line break inside a quoted field", "Not supported: the row is split in two"],
            ["Empty or whitespace-only input", <C key="e">CSV input is empty</C>],
          ]}
        />
        <P>
          The line break case matters for exports with free-text columns such as comments or
          addresses. The tool splits the input into lines before it looks at quotes, so this
          input produces two records:
        </P>
        <Pre label="Quoted line break">{`name,bio
Ada,"line one
line two"

[
  {
    "name": "Ada",
    "bio": "line one"
  },
  {
    "name": "line two",
    "bio": ""
  }
]`}</Pre>
        <P>Replace line breaks inside fields before converting such a file.</P>
      </Section>

      <Section title="Convert JSON to CSV">
        <P>
          Paste a JSON array of objects into the JSON field. The header row lists every key found
          in any object, in order of first appearance, and objects without a key get an empty
          cell. Values that contain the delimiter, a double quote or a line break are quoted.
        </P>
        <Pre label="JSON to CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"math,poetry",,
Alan,,,computing,[object Object]`}</Pre>
        <P>
          Nested data is not flattened: an array turns into its items joined with commas and an
          object into the text <C>[object Object]</C>. With <strong>Tab</strong> selected,{" "}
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
        "Select No Headers. The first row is then treated as data and the properties are named column1, column2 and so on.",
    },
    {
      question: "Does the converter handle commas and quotes inside values?",
      answer:
        "Yes. A value wrapped in double quotes can contain the delimiter, and two double quotes inside it stand for one. Line breaks inside quoted values are not supported and split the row.",
    },
    {
      question: "Can I convert JSON to CSV here too?",
      answer:
        "Yes. Paste a JSON array of objects into the JSON field. The header lists every key from any object, missing values are empty, and the selected delimiter is used.",
    },
  ],
};
