import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML validator: check YAML and see it as JSON",
  features: [
    "Check YAML 1.2 and show the parsed result as JSON",
    "Mappings, lists, lists of mappings and flow collections",
    "Literal and folded block strings (| and >)",
    "Anchors, aliases and << merge keys",
    "Several documents separated by --- shown as a JSON array",
    "Duplicate keys and syntax errors reported with line and column",
    "Copy the JSON with one click",
  ],
  body: (
    <>
      <Section title="Validate YAML">
        <P>
          Paste YAML into <strong>YAML Input</strong> and press <strong>Validate YAML</strong>.
          A green <strong>Valid YAML</strong> banner means the text was parsed, and the result
          appears below as <strong>Parsed as JSON</strong>, indented with 2 spaces and ready to
          copy. A red <strong>Invalid YAML</strong> banner comes with a message that names the
          line and column, and the lines around the problem. <strong>Reset</strong> clears
          everything.
        </P>
        <Pre label="YAML Input">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Parsed as JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Seeing the JSON is the quickest way to confirm that YAML means what you think: here{" "}
          <C>8080</C> became a number, <C>true</C> a boolean and <C>~</C> a null, and the
          indentation turned <C>host</C>, <C>port</C> and <C>debug</C> into children of{" "}
          <C>server</C>.
        </P>
      </Section>

      <Section title="What the validator understands">
        <P>
          The tool parses with js-yaml, a complete implementation of the{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 specification</Ext>, using the core
          schema plus <C>&lt;&lt;</C> merge keys. That covers what Kubernetes manifests, GitHub
          Actions workflows and Docker Compose files use:
        </P>
        <List>
          <Item>
            <strong>Lists</strong>: <C>hobbies:</C> followed by <C>{"  - reading"}</C> and{" "}
            <C>{"  - coding"}</C> gives <C>{`"hobbies": ["reading", "coding"]`}</C>. Lists of
            mappings, top-level lists and lists written at the same indentation as their key work
            too.
          </Item>
          <Item>
            <strong>Flow collections</strong>: <C>tags: [a, b]</C> gives an array and{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> an object.
          </Item>
          <Item>
            <strong>Comments</strong>: everything from a <C>#</C> after a space to the end of the
            line is skipped, so <C>port: 8080 # comment</C> gives the number <C>8080</C>.
          </Item>
          <Item>
            <strong>Block strings</strong>: <C>|</C> keeps line breaks and <C>&gt;</C> folds
            lines into one, so <C>&gt;</C> over the lines <C>line one</C> and <C>line two</C>{" "}
            gives <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Anchors and merge keys</strong>: <C>&lt;&lt;: *base</C> copies the keys of
            the mapping anchored with <C>&amp;base</C>, and keys written next to it win.
          </Item>
          <Item>
            <strong>Several documents</strong>: a <C>---</C> line starts a new document. One
            document is shown as its JSON value; <C>a: 1</C>, <C>---</C>, <C>b: 2</C> is shown as{" "}
            <C>{`[{"a": 1}, {"b": 2}]`}</C> with the note{" "}
            <C>2 documents, shown as a JSON array</C>.
          </Item>
        </List>
        <P>
          Any YAML value is a valid document, so a plain sentence such as <C>just text</C> is
          valid and parses as the string <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Error messages">
        <P>
          Errors come from the parser and are shown with a 1-based line and column, followed by
          the lines around the problem with a caret under the exact spot. For <C>a: 1</C>{" "}
          followed by <C>a: 2</C>:
        </P>
        <Pre label="Invalid YAML">{`Line 2, column 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Common error messages and their cause"
          head={["Input", "Message"]}
          rows={[
            [
              <>
                <C>a: 1</C>, then <C>a: 2</C>
              </>,
              <C key="m">Line 2, column 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Line 1, column 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, then <C>{" c: 2"}</C>
              </>,
              <C key="m">Line 3, column 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Line 2, column 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Line 2, column 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Line 1, column 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Duplicate keys are rejected because the YAML specification forbids them; many parsers
          silently keep the last value instead, which hides mistakes in long config files. A
          message that points past the end of the input, such as line 2 of a one-line file,
          means the parser reached the end while something was still open, usually a bracket or
          a quote.
        </P>
      </Section>

      <Section title="Type surprises to watch for">
        <P>
          YAML guesses types from how a value looks, and the JSON output makes those guesses
          visible. Unquoted values that look like numbers become numbers, which catches people
          out with values that are really text:
        </P>
        <Table
          caption="Values that change type"
          head={["YAML", "Parsed as", "Fix"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Words such as <C>yes</C>, <C>no</C>, <C>on</C> and <C>off</C> stay strings here, as in
          YAML 1.2, and dates such as <C>2024-01-01</C> stay strings too. Older YAML 1.1
          parsers, still common in some tools, read them as booleans and dates, so quote them if a
          file is shared between tools. Quotes are removed only around a whole value:{" "}
          <C>title: &quot;It&apos;s fine&quot;</C> gives <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Parsing runs in your browser. The YAML is not uploaded or stored, so configuration with
          hostnames, ports or credentials stays on your machine. Even so, remove real secrets
          before pasting a config anywhere.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="json-yaml">JSON to YAML converter</ToolLink> to convert in both
            directions as you type.
          </Item>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> to validate and format the
            JSON output.
          </Item>
          <Item>
            <ToolLink id="toml-json">TOML to JSON converter</ToolLink> for TOML configuration
            files.
          </Item>
          <Item>
            <ToolLink id="xml-formatter">XML formatter</ToolLink> for XML configuration.
          </Item>
          <Item>
            <ToolLink id="text-comparer">Text comparer</ToolLink> to compare two versions of a
            config.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I validate YAML online?",
      answer:
        "Paste the YAML and press Validate YAML. If it parses, the tool shows Valid YAML and the result as JSON; otherwise it shows Invalid YAML with the line and column of the problem and the lines around it.",
    },
    {
      question: "Does the validator support YAML lists?",
      answer:
        "Yes. Block lists with dashes, lists of mappings, top-level lists and flow lists like [a, b] are all parsed and shown as JSON arrays.",
    },
    {
      question: "Does it catch duplicate keys?",
      answer:
        "Yes. A key repeated in the same mapping is reported as duplicated mapping key with its line and column, because the YAML specification does not allow it.",
    },
    {
      question: "Why did my version number change from 1.10 to 1.1?",
      answer:
        "An unquoted 1.10 looks like a number, so it is parsed as the number 1.1. Quote values that are really text, such as versions, ZIP codes and hex strings.",
    },
    {
      question: "Can I validate a file with several YAML documents?",
      answer:
        "Yes. Documents separated by --- are all parsed, and the result is shown as a JSON array with one entry per document.",
    },
  ],
};
