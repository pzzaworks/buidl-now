import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON to YAML converter, and YAML back to JSON",
  features: [
    "Convert JSON to block-style YAML as you type",
    "Convert simple YAML back to JSON with 2-space indentation",
    "Two-way editing: type in either field",
    "Shows the JSON parser's error message for invalid JSON",
    "Swap button to exchange the contents of both fields",
  ],
  body: (
    <>
      <Section title="Convert between JSON and YAML">
        <P>
          The page has two fields, <strong>JSON</strong> on top and <strong>YAML</strong> below.
          Type or paste into either one and the other updates as you type. JSON becomes YAML with
          2 spaces of indentation per level; YAML becomes JSON pretty printed with 2 spaces. The
          round button between them, <strong>Swap</strong>, exchanges the raw text of the two
          fields without converting it.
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
          <C>- </C> items. An array of objects is written with a bare dash on its own line and the
          object indented below it, which is valid YAML:
        </P>
        <Pre label="Array of objects">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  -
    name: Ada
    born: 1815
  -
    name: Alan
    born: 1912`}</Pre>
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
          ]}
        />
      </Section>

      <Section title="Limits of the JSON to YAML direction">
        <P>
          Strings are written without quotes. That keeps simple values readable but changes the
          meaning of some strings when another YAML parser reads them back:
        </P>
        <Pre label="Strings that need care">{`{"version":"1.0","note":"a: b","empty":"","list":[],"obj":{}}

version: 1.0
note: a: b
empty:
list:
obj:`}</Pre>
        <List>
          <Item>
            <C>version: 1.0</C> is read as a number by a standard parser, not as the string{" "}
            <C>&quot;1.0&quot;</C>. The same happens to strings like <C>true</C>, <C>null</C>,{" "}
            <C>yes</C> or <C>0755</C> in YAML 1.1 parsers.
          </Item>
          <Item>
            <C>note: a: b</C> is not valid YAML, because a plain value may not contain a colon
            followed by a space. Quote such values by hand: <C>note: &quot;a: b&quot;</C>.
          </Item>
          <Item>
            Empty strings, empty arrays and empty objects all come out as a key with nothing after
            it, which YAML reads as <C>null</C>. Use <C>&quot;&quot;</C>, <C>[]</C> or{" "}
            <C>{`{}`}</C> if the distinction matters.
          </Item>
        </List>
        <P>
          Invalid JSON shows the browser&apos;s parser message, for example{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          for <C>{`{"name": "Ada",}`}</C> in Chromium-based browsers.
        </P>
      </Section>

      <Section title="Limits of the YAML to JSON direction">
        <P>
          YAML to JSON uses a small line-based reader, not a full YAML parser. It handles nested
          mappings, lists of plain values, comments on their own line and the scalars{" "}
          <C>true</C>, <C>false</C>, <C>null</C> and numbers. The simple example at the top of
          this page converts back to the original JSON. Anything beyond that needs care:
        </P>
        <SubSection title="What it gets wrong">
          <List>
            <Item>
              <strong>Lists of mappings.</strong> <C>users:</C> followed by{" "}
              <C>- name: Ada</C> and <C>born: 1815</C> becomes{" "}
              <C>{`{"users": {"- name": "Ada", "born": 1815}}`}</C>, an object with a key that
              starts with a dash.
            </Item>
            <Item>
              <strong>Flow style.</strong> <C>tags: [a, b]</C> stays the string{" "}
              <C>&quot;[a, b]&quot;</C>.
            </Item>
            <Item>
              <strong>Comments after a value.</strong>{" "}
              <C>url: https://example.com # home</C> keeps <C># home</C> inside the string.
            </Item>
            <Item>
              <strong>Quotes.</strong> Every quote character in a value is removed, including
              apostrophes: <C>title: &quot;It&apos;s fine&quot;</C> becomes{" "}
              <C>&quot;Its fine&quot;</C>. A quoted number such as <C>&quot;8080&quot;</C> does stay
              a string.
            </Item>
            <Item>
              <strong>Numbers.</strong> Anything that looks like a number becomes one, so{" "}
              <C>version: 1.10</C> turns into <C>1.1</C>.
            </Item>
            <Item>
              Multi-line strings (<C>|</C> and <C>&gt;</C>), anchors, aliases, tags and multiple
              documents are not supported.
            </Item>
          </List>
        </SubSection>
        <P>
          For real configuration files, check the YAML with the{" "}
          <ToolLink id="yaml-validator">YAML validator</ToolLink> and compare the result against
          what you expect before relying on the converted JSON.
        </P>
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
        "Paste the JSON into the JSON field. The YAML field fills in as you type, with 2-space indentation, objects as key: value blocks and arrays as dash lists.",
    },
    {
      question: "Can I convert YAML to JSON with this tool?",
      answer:
        "Yes, for simple block-style YAML: nested mappings, lists of plain values, booleans, null and numbers. It does not handle lists of mappings, flow style like [a, b], comments after values, multi-line strings or anchors, and it removes all quote characters from values.",
    },
    {
      question: "Why does my string turn into a number in YAML?",
      answer:
        "The tool writes strings without quotes, so a string such as \"1.0\" is written as version: 1.0, which a YAML parser reads as a number. Add quotes by hand to values that look like numbers, booleans or null.",
    },
    {
      question: "Is YAML a superset of JSON?",
      answer:
        "YAML 1.2 was designed so that valid JSON is also valid YAML, so most YAML parsers can read JSON directly. Converting to block-style YAML is mainly about readability.",
    },
  ],
};
