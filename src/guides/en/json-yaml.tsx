import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON to YAML converter, and YAML back to JSON",
  features: [
    "Convert JSON to block-style YAML as you type",
    "Convert YAML back to JSON with 2-space indentation",
    "Two-way editing: type in either field",
    "Quotes strings that would otherwise read as numbers, booleans, null or dates",
    "Full YAML 1.2 reading: lists of mappings, flow style, comments, block strings, anchors and merge keys",
    "Error messages with line and column",
    "Swap button to flip the direction and convert",
  ],
  body: (
    <>
      <Section title="Convert between JSON and YAML">
        <P>
          The page has two fields, <strong>JSON</strong> on top and <strong>YAML</strong> below.
          Type or paste into either one and the other updates as you type. JSON becomes YAML with
          2 spaces of indentation per level; YAML becomes JSON pretty printed with 2 spaces.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Objects become indented <C>key: value</C> blocks and arrays become lists with{" "}
          <C>- </C> items. An object inside an array starts on the dash line:
        </P>
        <Pre label="Array of objects">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          The round button between the fields, <strong>Swap</strong>, flips the direction: the
          YAML field moves to the top, and the JSON below it is converted again from that YAML.
          Press it again to put JSON back on top. Both fields stay editable either way.
        </P>
      </Section>

      <Section title="JSON and YAML in short">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> uses braces, brackets and
          quoted strings. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> describes the
          same data with indentation and was designed as a superset of JSON, so most YAML parsers
          also read JSON. Block-style YAML is what people usually write by hand in configuration
          files. The table shows how the main pieces map:
        </P>
        <Table
          caption="JSON and the YAML this tool writes"
          head={["JSON", "YAML written by the tool"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Strings keep their type">
        <P>
          Plain strings are written without quotes. A string that a YAML parser would read as
          something else, or that contains YAML syntax, is written in single quotes so it stays a
          string when the YAML is read back:
        </P>
        <Pre label="Strings that need quotes">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> would otherwise be the number 1, and <C>&apos;yes&apos;</C>{" "}
            and <C>&apos;2024-01-01&apos;</C> are quoted because YAML 1.1 parsers, still used by
            many tools, read them as a boolean and a date.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> is quoted because a colon followed by a space would start a
            new mapping.
          </Item>
          <Item>
            Empty strings, arrays and objects are written as <C>&apos;&apos;</C>, <C>[]</C> and{" "}
            <C>{`{}`}</C>, so they do not turn into <C>null</C>.
          </Item>
        </List>
        <P>A string with line breaks becomes a literal block:</P>
        <Pre label="Multi-line string">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Invalid JSON shows the browser&apos;s parser message, for example{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          for <C>{`{"name": "Ada",}`}</C> in Chromium-based browsers.
        </P>
      </Section>

      <Section title="Reading YAML">
        <P>
          The YAML to JSON direction uses a complete YAML 1.2 parser (js-yaml with the core
          schema). Lists of mappings, flow collections and comments after a value all work:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Block strings, anchors and merge keys">
          <P>
            <C>|</C> keeps line breaks and <C>&gt;</C> folds lines into one, so{" "}
            <C>folded: &gt;</C> over the lines <C>one</C> and <C>two</C> gives{" "}
            <C>&quot;one two\n&quot;</C> while <C>literal: |</C> gives{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Anchors, aliases and <C>&lt;&lt;</C> merge keys, common
            in Docker Compose and CI files, are resolved:
          </P>
          <Pre label="Merge key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="How values are typed">
          <List>
            <Item>
              Quotes are removed only around a whole value, so{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> gives <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Unquoted numbers are numbers: <C>version: 1.10</C> gives <C>1.1</C>. Quote it,{" "}
              <C>&quot;1.10&quot;</C>, to keep the text.
            </Item>
            <Item>
              The YAML 1.2 core schema is used, so <C>yes</C>, <C>no</C>, <C>on</C> and{" "}
              <C>off</C> stay strings, and dates such as <C>2024-01-01</C> stay strings instead of
              being converted to timestamps.
            </Item>
            <Item>
              <C>.inf</C> and <C>.nan</C> have no JSON equivalent and become <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Errors">
          <P>
            Syntax errors name the line and column, with the offending lines printed below. A key
            repeated in the same mapping is an error, as the YAML specification requires:{" "}
            <C>a: 1</C> followed by <C>a: 2</C> gives{" "}
            <C>Line 2, column 1: duplicated mapping key</C>. The JSON field holds one value, so a
            file with several documents separated by <C>---</C> gives{" "}
            <C>expected a single document in the stream, but found more</C>; the{" "}
            <ToolLink id="yaml-validator">YAML validator</ToolLink> reads such files as an
            array.
          </P>
        </SubSection>
      </Section>

      <Section title="Private by default">
        <P>
          Both directions run in your browser. The tool makes no network request with your input
          and does not store it, so config files with hostnames or internal settings stay on your
          device. Still, take secrets such as API keys out of a file before pasting it anywhere on
          a shared computer.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> validates and pretty prints the
            JSON side.
          </Item>
          <Item>
            <ToolLink id="yaml-validator">YAML validator</ToolLink> checks a YAML file, including
            files with several documents.
          </Item>
          <Item>
            <ToolLink id="toml-json">TOML to JSON</ToolLink> covers the other common config format.
          </Item>
          <Item>
            <ToolLink id="xml-json">XML to JSON</ToolLink> and{" "}
            <ToolLink id="csv-json">CSV to JSON</ToolLink> convert data from other formats.
          </Item>
          <Item>
            <ToolLink id="text-comparer">Text comparer</ToolLink> shows what changed between two
            versions of a config.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert JSON to YAML?",
      answer:
        "Paste the JSON into the JSON field. The YAML field fills in as you type, with 2-space indentation, objects as key: value blocks and arrays as dash lists. Strings that would change type, such as \"1.0\" or \"yes\", are quoted.",
    },
    {
      question: "Can I convert YAML to JSON with this tool?",
      answer:
        "Yes. Type or paste YAML into the YAML field, or press Swap to put it on top. The tool uses a full YAML 1.2 parser, so lists of mappings, flow style like [a, b], comments, | and > block strings, anchors and merge keys all work. Duplicate keys and syntax errors are reported with their line and column.",
    },
    {
      question: "Why is my string quoted in the YAML?",
      answer:
        "Without quotes a YAML parser would read it as another type or as YAML syntax: \"1.0\" as a number, \"yes\" as a boolean in YAML 1.1, \"2024-01-01\" as a date, \"a: b\" as a nested mapping. The quotes keep it a string when the YAML is read back.",
    },
    {
      question: "Is YAML a superset of JSON?",
      answer:
        "YAML 1.2 was designed so that valid JSON is also valid YAML, so most YAML parsers can read JSON directly. Converting to block-style YAML is mainly about readability.",
    },
  ],
};
