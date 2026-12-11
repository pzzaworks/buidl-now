import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON to TOON converter for LLM prompts",
  features: [
    "Convert JSON to a TOON-style notation as you type",
    "Arrays of objects with the same keys written as one header plus data rows",
    "Convert tabular TOON back to JSON",
    "Shows the JSON parser's message for invalid JSON",
    "Swap button to exchange the contents of both fields",
  ],
  body: (
    <>
      <Section title="Convert JSON to TOON">
        <P>
          Paste JSON into the <strong>JSON</strong> field and the <strong>TOON</strong> field
          below fills in as you type. The reverse also works for tabular data: type TOON into the
          lower field and the JSON is rebuilt, pretty printed with 2 spaces. The round{" "}
          <strong>Swap</strong> button exchanges the raw text of both fields without converting
          it. Under the fields, <strong>About TOON Format</strong> sums up the idea behind the
          format.
        </P>
        <P>
          The biggest saving comes from arrays of objects that all share the same keys. Instead of
          repeating every key in every object, the keys are declared once, followed by one row of
          values per object:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users: [2]{id,name,role}:
     1,Ada,admin
     2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> is the number of rows and <C>{`{id,name,role}`}</C> lists the fields. The
          JSON above is 84 characters even minified; the TOON version is 58. Tokens are not
          characters, but for a language model the repeated keys, quotes and braces of JSON cost
          tokens on every row, which is what TOON removes.
        </P>
      </Section>

      <Section title="What TOON is">
        <P>
          TOON, Token-Oriented Object Notation, is a text encoding of the JSON data model meant for
          passing structured data to large language models. It combines YAML-like indentation for
          objects with CSV-like rows for uniform arrays. The format is described in the{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON specification</Ext>{" "}
          and the reference implementation lives at{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>.
        </P>
        <P>
          The savings depend on the shape of the data. Long arrays of flat records with the same
          keys shrink the most. Deeply nested objects or arrays where every item has different
          keys gain little, and for those plain minified JSON can be just as compact.
        </P>
      </Section>

      <Section title="How this tool writes TOON">
        <P>
          The output follows the TOON idea but not every detail of the specification. Know these
          differences before you rely on another TOON parser to read it:
        </P>
        <Table
          caption="Differences between this tool's output and the TOON specification"
          head={["Topic", "This tool", "TOON specification"]}
          rows={[
            [
              "Array header under a key",
              <C key="t">users: [2]{"{id,name,role}"}:</C>,
              <C key="s">users[2]{"{id,name,role}"}:</C>,
            ],
            ["Field order", "Sorted alphabetically", "Key order of the first object"],
            ["Row indentation", "Varies with nesting depth", "One indentation level below the header"],
            [
              "Array of plain values",
              "A dash list, one item per line",
              <C key="s">tags[2]: math,poetry</C>,
            ],
          ]}
        />
        <P>A top-level array shows the sorted field order:</P>
        <Pre label="Top-level array">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{price,qty,sku}:
 9.99,2,A1
 14.5,1,B2`}</Pre>
        <List>
          <Item>
            Strings that contain a comma, a colon or a line break, start or end with whitespace, or
            are empty are put in double quotes: <C>&quot;a, b&quot;</C>, <C>&quot;&quot;</C>.
          </Item>
          <Item>
            Objects become indented <C>key: value</C> lines, like YAML.
          </Item>
          <Item>
            An array whose objects have different keys is written as a dash list:{" "}
            <C>{`[{"a":1},{"b":2}]`}</C> becomes one <C>- </C> line per item, as below.
          </Item>
        </List>
        <Pre label="Objects with different keys">{`-   a: 1
-   b: 2`}</Pre>
      </Section>

      <Section title="Converting TOON back to JSON">
        <P>
          The TOON field only reads tabular data in two shapes: a top-level table such as{" "}
          <C>{`[2]{id,name,role}:`}</C> followed by its rows, or a single key holding one,
          written as <C>{`users: [2]{id,name,role}:`}</C>. Numbers, <C>true</C>, <C>false</C> and{" "}
          <C>null</C> in the rows are converted to their JSON types.
        </P>
        <Pre label="TOON to JSON">{`[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

[
  {
    "id": 1,
    "name": "Ada",
    "role": "admin"
  },
  {
    "id": 2,
    "name": "Bob",
    "role": "user"
  }
]`}</Pre>
        <List>
          <Item>
            Anything else shows <C>Invalid TOON format</C>, including plain lines such as{" "}
            <C>name: Ada</C> and the specification&apos;s own header form{" "}
            <C>{`users[2]{id,name,role}:`}</C> without a space.
          </Item>
          <Item>
            Strings that look like numbers lose their type: the row <C>007,&quot;a, b&quot;</C>{" "}
            gives <C>&quot;id&quot;: 7</C>.
          </Item>
          <Item>
            An empty last cell is dropped, so the row <C>008,</C> gives an object with only{" "}
            <C>id</C>.
          </Item>
        </List>
        <P>
          Treat the reverse direction as a quick check of tabular data, not as a general TOON
          parser.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          The conversion runs in your browser and makes no network request, so the data you are
          preparing for a prompt is not sent anywhere until you paste it into a model yourself.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> validates and minifies JSON, the
            baseline to compare TOON against.
          </Item>
          <Item>
            <ToolLink id="csv-json">CSV to JSON</ToolLink> turns spreadsheet exports into the
            arrays of objects that TOON compresses best.
          </Item>
          <Item>
            <ToolLink id="json-yaml">JSON to YAML</ToolLink> is the indentation-based alternative
            for nested data.
          </Item>
          <Item>
            <ToolLink id="text-analyzer">Text analyzer</ToolLink> counts characters and words in
            the result.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "What is TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, is a compact text encoding of JSON data for language model prompts. It writes arrays of objects with the same keys as one header that lists the fields, followed by one comma-separated row per object.",
    },
    {
      question: "How much smaller is TOON than JSON?",
      answer:
        "It depends on the data. Large arrays of flat objects with identical keys shrink the most because the keys are written only once. In the example on this page, 84 characters of minified JSON become 58 characters of TOON. Nested or irregular data saves much less.",
    },
    {
      question: "Can I convert TOON back to JSON?",
      answer:
        "Only tabular TOON: a top-level table like [2]{id,name,role}: with its rows, or one key holding such a table, written as users: [2]{id,name,role}:. Other input shows Invalid TOON format.",
    },
    {
      question: "Is the output compatible with other TOON parsers?",
      answer:
        "Not fully. This tool sorts fields alphabetically, puts a space between a key and the array length, and writes arrays of plain values as dash lists, which differs from the TOON specification. Check the output with the parser you plan to use.",
    },
  ],
};
