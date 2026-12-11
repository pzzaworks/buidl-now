import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML to JSON converter, and JSON back to TOML",
  features: [
    "TOML to JSON as you type, indented with 2 spaces",
    "JSON to TOML as you type, with tables and arrays of tables",
    "Parser errors with row, column and the offending line",
    "Swap button to exchange the contents of the two fields",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert TOML and JSON both ways">
        <P>
          Paste TOML into the <strong>TOML</strong> field and the <strong>JSON</strong> field below
          fills in as you type, indented with 2 spaces. It works the other way too: edit the JSON
          and the TOML is rewritten. The round <strong>Swap</strong> button exchanges the two texts
          without converting them. When the text you are typing does not parse, the error appears
          between the fields and the other side keeps its last good result.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Each <C>[table]</C> header becomes a nested JSON object and inline tables such as{" "}
          <C>{"{ version = \"1.0\" }"}</C> become objects too. An array of tables, written as
          repeated <C>[[servers]]</C> headers, becomes a JSON array of objects.
        </P>
      </Section>

      <Section title="JSON to TOML">
        <P>
          Simple values come first, then one <C>[section]</C> per nested object, and arrays of
          objects become <C>[[array]]</C> blocks:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8_080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Integers of four digits or more are written with <C>_</C> digit separators, as in{" "}
          <C>8_080</C>. That is valid TOML and reads back as the number 8080, but it may surprise you
          when you diff the file.
        </P>
      </Section>

      <Section title="How TOML types map to JSON">
        <P>
          TOML has more types than JSON, so some values change form on the way out. The parser is{" "}
          <Ext href="https://github.com/iarna/iarna-toml">@iarna/toml</Ext>, which implements{" "}
          <Ext href="https://toml.io/en/v0.5.0">TOML 0.5</Ext>; the current spec is{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>.
        </P>
        <Table
          caption="TOML values and the JSON this tool produces"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Dates become strings, and an offset date-time is normalised to UTC, so the original
          offset is lost. <C>inf</C> and <C>nan</C> have no JSON form and come out as{" "}
          <C>null</C>.
        </P>
      </Section>

      <Section title="Errors and edge cases">
        <P>
          TOML errors name the row and column and quote the line, with a caret under the problem.
          The first line of the message tells you what went wrong:
        </P>
        <Table
          caption="TOML input that fails and the message it gives"
          head={["Input", "Message"]}
          rows={[
            [<C key="i">{`name = "unterminated`}</C>, <C key="m">Unterminated string at row 1, col 23, pos 22</C>],
            [<C key="i">a = 1 then a = 2</C>, <C key="m">{"Can't redefine existing key at row 2, col 6, pos 12"}</C>],
            [
              <C key="i">{`a = [1, "x"]`}</C>,
              <C key="m">Inline lists must be a single type, not a mix of integer and string</C>,
            ],
            [<C key="i">big = 9007199254740993</C>, <C key="m">Do not know how to serialize a BigInt</C>],
          ]}
        />
        <List>
          <Item>
            <strong>Mixed-type arrays.</strong> TOML 1.0 allows them, but this parser follows the
            0.5 rule and rejects them, in both directions: <C>{`{"mixed":[1,"a"]}`}</C> fails with{" "}
            <C>{"Array values can't have mixed types"}</C>.
          </Item>
          <Item>
            <strong>Large integers.</strong> TOML integers are 64-bit. Values above 2^53 are read as
            BigInt, which JSON cannot hold, so the conversion stops. Quote such values as strings.
          </Item>
          <Item>
            <strong>null.</strong> TOML has no null. Keys whose JSON value is <C>null</C> are left
            out: <C>{`{"a":null,"b":1}`}</C> becomes just <C>b = 1</C>.
          </Item>
          <Item>
            <strong>Top level.</strong> A TOML document is always a table, so JSON must be an
            object. <C>[1,2]</C> fails with <C>Can only stringify objects, not array</C>.
          </Item>
          <Item>
            <strong>Floats that look whole.</strong> <C>{`{"n":1.0}`}</C> becomes <C>n = 1</C>, an
            integer, because JSON does not keep the difference between 1.0 and 1.
          </Item>
        </List>
        <P>
          Invalid JSON shows the browser&apos;s own parser message, for example{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. The{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink> helps find the spot.
        </P>
      </Section>

      <Section title="Where TOML shows up">
        <P>
          Rust&apos;s <C>Cargo.toml</C>, Python&apos;s <C>pyproject.toml</C>, Foundry&apos;s{" "}
          <C>foundry.toml</C>, Hugo and Netlify configs are all TOML. Converting one to JSON is a
          quick way to see its real structure, check what a dotted key such as <C>a.b.c = 1</C>{" "}
          expands to, or feed the values to a script that only reads JSON. For YAML configs, use{" "}
          <ToolLink id="json-yaml">JSON to YAML</ToolLink> or check the syntax with the{" "}
          <ToolLink id="yaml-validator">YAML validator</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Parsing and conversion run in your browser. The tool sends nothing over the network and
          keeps nothing, so config files with hostnames or keys stay on your device. Remove real
          secrets from a config before pasting it anywhere you do not control.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert TOML to JSON?",
      answer:
        "Paste the TOML into the TOML field. The JSON appears below as you type, with tables as nested objects and arrays of tables as arrays of objects.",
    },
    {
      question: "Why does my TOML array fail with a mixed types error?",
      answer:
        "The parser follows TOML 0.5, where every value in an array must have the same type. TOML 1.0 lifted that rule, but this tool still rejects arrays such as [1, \"x\"].",
    },
    {
      question: "What happens to null values when converting JSON to TOML?",
      answer:
        "TOML has no null, so keys with a null value are left out of the TOML output. The rest of the object is converted as usual.",
    },
    {
      question: "How are TOML dates converted to JSON?",
      answer:
        "They become strings. An offset date-time such as 1979-05-27T00:32:00-07:00 is converted to UTC, giving 1979-05-27T07:32:00.000Z, and a plain date stays as 1979-05-27.",
    },
    {
      question: "Is my config file sent to a server?",
      answer: "No. The conversion runs in your browser, and the tool does not upload or store your input.",
    },
  ],
};
