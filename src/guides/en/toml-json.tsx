import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML to JSON converter, and JSON back to TOML",
  features: [
    "TOML to JSON as you type, indented with 2 spaces",
    "JSON to TOML as you type, with tables and arrays of tables",
    "TOML 1.0 parsing, including mixed-type arrays, local times and 64-bit integers",
    "Parser errors that quote the offending line with a caret under the problem",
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
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Numbers are written as plain digits, so <C>8080</C> stays <C>8080</C>. TOML has no null,
          so a <C>null</C> anywhere in the JSON stops the conversion with a message that names it,
          for example <C>TOML has no null value. Remove servers[0].ip or give it a value.</C>{" "}
          Remove the key or give it a value, such as an empty string.
        </P>
      </Section>

      <Section title="How TOML types map to JSON">
        <P>
          TOML has more types than JSON, so some values change form on the way out. The parser is{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, which implements{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, including arrays that mix types
          such as <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="TOML values and the JSON this tool produces"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Dates and times become strings that keep their original form: an offset date-time keeps
          its offset, and local date-times, dates and times stay local, with milliseconds added.{" "}
          <C>inf</C> and <C>nan</C> have no JSON form and come out as <C>null</C>.
        </P>
        <P>
          TOML integers are 64-bit, so values such as <C>-9223372036854775808</C> are written to
          the JSON with every digit. Many JSON readers, including JavaScript&apos;s{" "}
          <C>JSON.parse</C>, round integers above 2^53, so read such values with a parser that
          keeps big integers or treat them as text.
        </P>
      </Section>

      <Section title="Errors and edge cases">
        <P>
          TOML errors give the problem first, then quote the lines around it with their line
          numbers and a caret under the column:
        </P>
        <Pre label="TOML error">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Defining the same key twice, as in <C>a = 1</C> followed by <C>a = 2</C>, gives{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Top level.</strong> A TOML document is always a table, so JSON must be an
            object. <C>[1,2]</C> gives{" "}
            <C>A TOML document is a table, so the JSON must be an object.</C>
          </Item>
          <Item>
            <strong>Floats that look whole.</strong> <C>{`{"n":1.0}`}</C> becomes <C>n = 1</C>, an
            integer, because JSON does not keep the difference between 1.0 and 1.
          </Item>
          <Item>
            <strong>Dotted keys.</strong> <C>a.b.c = 1</C> expands to nested objects:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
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
      question: "Which TOML version does the converter support?",
      answer:
        "TOML 1.0. Arrays that mix types such as [1, \"x\"], local times such as 07:32:00 and 64-bit integers are all read, and integers above 2^53 keep every digit in the JSON.",
    },
    {
      question: "What happens to null values when converting JSON to TOML?",
      answer:
        "TOML has no null, so the conversion stops with a message that names the first null, such as servers[0].ip. Remove that key or give it a value, then the TOML appears.",
    },
    {
      question: "How are TOML dates converted to JSON?",
      answer:
        "They become strings that keep their original form. An offset date-time such as 1979-05-27T00:32:00-07:00 gives 1979-05-27T00:32:00.000-07:00, and a plain date stays as 1979-05-27.",
    },
    {
      question: "Is my config file sent to a server?",
      answer: "No. The conversion runs in your browser, and the tool does not upload or store your input.",
    },
  ],
};
