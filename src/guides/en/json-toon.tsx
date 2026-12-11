import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON to TOON converter for LLM prompts",
  features: [
    "Convert JSON to TOON as you type, following the TOON specification",
    "Arrays of objects with the same keys written as one header plus data rows",
    "Convert any TOON document back to JSON, with length and row checks",
    "Keeps key order and keeps quoted values such as \"007\" as strings",
    "Swap button to turn the output into the input and convert the other way",
  ],
  body: (
    <>
      <Section title="Convert JSON to TOON">
        <P>
          Paste JSON into the <strong>JSON</strong> field and the <strong>TOON</strong> field
          below fills in as you type. The reverse also works: type TOON into the lower field and
          the JSON is rebuilt, pretty printed with 2 spaces. The round <strong>Swap</strong> button
          flips the direction: the TOON moves to the top as the input, and the JSON below it is
          converted again from that TOON. Under the fields, <strong>About TOON Format</strong>{" "}
          sums up the idea behind the format.
        </P>
        <P>
          The biggest saving comes from arrays of objects that all share the same keys. Instead of
          repeating every key in every object, the keys are declared once, followed by one row of
          values per object:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> is the number of rows and <C>{`{id,name,role}`}</C> lists the fields. The
          JSON above is 84 characters even minified; the TOON version is 50. Tokens are not
          characters, but for a language model the repeated keys, quotes and braces of JSON cost
          tokens on every row, which is what TOON removes.
        </P>
      </Section>

      <Section title="What TOON is">
        <P>
          TOON, Token-Oriented Object Notation, is a text encoding of the JSON data model meant for
          passing structured data to large language models. It combines YAML-like indentation for
          objects with CSV-like rows for uniform arrays. The format is described in the{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON specification</Ext>
          , and this tool converts with its reference implementation,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, which follows
          version 4.4 of the specification.
        </P>
        <P>
          The savings depend on the shape of the data. Long arrays of flat records with the same
          keys shrink the most. Deeply nested objects or arrays where every item has different
          keys gain little, and for those plain minified JSON can be just as compact.
        </P>
      </Section>

      <Section title="How JSON becomes TOON">
        <P>
          The form of each value follows from its shape, as the specification requires. Keys keep
          the order they have in the JSON, and table columns follow the key order of the first
          object:
        </P>
        <Pre label="Top-level array">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON shapes and the TOON this tool writes"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: then - a: 1 and - b: 2`}</C>],
          ]}
        />
        <P>
          Nested objects are indented by 2 spaces, like YAML. An array whose objects have different
          keys becomes a list with one <C>- </C> item per element, the first field on the dash
          line:
        </P>
        <Pre label="Objects with different keys">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Two more table forms save space on structured records. When a column holds objects that
          all have the same keys, those keys go into the header and the row stays flat. An object
          whose values are uniform objects becomes a keyed table, marked by the colon in{" "}
          <C>[2:]</C>, with the entry key at the start of each row:
        </P>
        <Pre label="Nested fields and keyed rows">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Strings are quoted only when they would otherwise be read as something else: empty
            strings, strings that look like a number, <C>true</C>, <C>false</C> or <C>null</C>,
            strings with a comma, colon, quote, bracket or brace, and strings starting with{" "}
            <C>-</C> or <C>#</C>. So <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C>{" "}
            gives the rows <C>&quot;007&quot;,&quot;a, b&quot;</C> and{" "}
            <C>&quot;008&quot;,&quot;&quot;</C>, and <C>{`{"flag":"true"}`}</C> gives{" "}
            <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            An empty JSON object gives an empty TOON document, as the specification requires.
          </Item>
        </List>
      </Section>

      <Section title="Converting TOON back to JSON">
        <P>
          The TOON field reads any TOON document: key-value lines such as <C>name: Ada</C>,
          nested objects, inline arrays, lists and both table forms. Unquoted numbers,{" "}
          <C>true</C>, <C>false</C> and <C>null</C> become their JSON types; everything else stays
          a string.
        </P>
        <Pre label="TOON to JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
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
  ]
}`}</Pre>
        <List>
          <Item>
            Quoted values stay strings, and so do numbers with a leading zero: the rows{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> and <C>008,</C> give{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> and <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            The reader is strict, as the specification requires by default. Rows rely on 2-space
            indentation, and the declared lengths and row widths are checked.
          </Item>
        </List>
        <Table
          caption="TOON input that fails and the message it gives"
          head={["Input", "Message"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: with 2 rows</C>,
              <C key="m">Failed to parse TOON: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x under users[2]{"{id,name}"}:</C>,
              <C key="m">Failed to parse TOON: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada then name: Bob</C>,
              <C key="m">Failed to parse TOON: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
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
        "TOON, Token-Oriented Object Notation, is a compact text encoding of JSON data for language model prompts. It writes arrays of objects with the same keys as one header that lists the fields, such as users[2]{id,name,role}:, followed by one comma-separated row per object.",
    },
    {
      question: "How much smaller is TOON than JSON?",
      answer:
        "It depends on the data. Large arrays of flat objects with identical keys shrink the most because the keys are written only once. In the example on this page, 84 characters of minified JSON become 50 characters of TOON. Nested or irregular data saves much less.",
    },
    {
      question: "Can I convert TOON back to JSON?",
      answer:
        "Yes. Type or paste TOON into the TOON field and the JSON appears above it. The reader follows the TOON specification in strict mode, so a wrong row count, a row with too many cells or a repeated key shows an error with the line number.",
    },
    {
      question: "Is the output compatible with other TOON parsers?",
      answer:
        "Yes. The tool uses the reference implementation of the TOON specification, version 4.4, so the output uses the standard header form, keeps key order and writes arrays of plain values inline, such as tags[2]: math,poetry.",
    },
  ],
};
