import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML validator: check YAML and see it as JSON",
  features: [
    "Check YAML mappings and show the parsed result as JSON",
    "Nested mappings by indentation",
    "Strings, numbers, booleans and null values",
    "Literal and folded block strings (| and >)",
    "Error messages with the line number",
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
          line. <strong>Reset</strong> clears everything.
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
          The tool uses its own lightweight parser for configuration-style YAML, not a complete
          implementation of the{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 specification</Ext>. It reads:
        </P>
        <List>
          <Item>
            <strong>Mappings</strong>: <C>key: value</C> pairs, nested by indentation. A key with
            nothing after the colon opens a nested mapping.
          </Item>
          <Item>
            <strong>Scalars</strong>: <C>true</C> and <C>false</C>; <C>null</C> and <C>~</C>;
            anything JavaScript reads as a number; strings in single or double quotes, with the
            quotes removed; everything else as a plain string.
          </Item>
          <Item>
            <strong>Block strings</strong> after <C>|</C> or <C>&gt;</C>: the indented lines
            that follow are joined with line breaks. Both markers are treated the same, so{" "}
            <C>&gt;</C> does not fold lines into one.
          </Item>
          <Item>
            <strong>Comments</strong> on their own line, starting with <C>#</C>, and blank lines,
            which are skipped.
          </Item>
        </List>
      </Section>

      <Section title="Not supported: lists and other YAML features">
        <P>
          Several common YAML constructs are outside what the parser handles. Valid YAML that
          uses them is reported as invalid or parsed differently from a full YAML parser:
        </P>
        <Table
          caption="Constructs the validator does not handle"
          head={["Construct", "Example lines", "Result in this tool"]}
          rows={[
            [
              "List under a key",
              <>
                <C>hobbies:</C>, then <C>{"  - reading"}</C>
              </>,
              <C key="r">Line 2: Array item without parent key</C>,
            ],
            [
              "Top-level list",
              <>
                <C>- a</C>, then <C>- b</C>
              </>,
              <C key="r">Line 1: Array item without parent key</C>,
            ],
            [
              "Document marker",
              <>
                <C>---</C>, then <C>name: x</C>
              </>,
              <C key="r">Line 1: Array item without parent key</C>,
            ],
            ["Flow list", <C key="y">tags: [a, b]</C>, <C key="r">{`"tags": "[a, b]"`}</C>],
            [
              "Comment after a value",
              <C key="y">port: 8080 # comment</C>,
              <C key="r">{`"port": "8080 # comment"`}</C>,
            ],
            [
              "Duplicate key",
              <>
                <C>a: 1</C>, then <C>a: 2</C>
              </>,
              <C key="r">{`"a": 2`}</C>,
            ],
          ]}
        />
        <P>
          In words: block sequences (lines starting with <C>-</C>) are always rejected, which
          includes lists nested under a key and the <C>---</C> document marker. Flow collections
          in brackets or braces and comments at the end of a line are kept as part of a string.
          Duplicate keys, which the YAML specification forbids, are accepted and the last value
          wins. Anchors, aliases and tags are not interpreted either.
        </P>
        <P>
          For YAML with lists, such as Kubernetes manifests, GitHub Actions workflows or Docker
          Compose files, use a complete parser instead, for example js-yaml in JavaScript or
          yamllint on the command line.
        </P>
      </Section>

      <Section title="Error messages">
        <Table
          caption="Error messages and their usual cause"
          head={["Message", "Usual cause"]}
          rows={[
            [
              <C key="m">Line N: Array item without parent key</C>,
              "A line starting with -, which this parser does not support",
            ],
            [<C key="m">Line N: Missing key before colon</C>, "A line that starts with a colon, such as : value"],
            [
              <C key="m">Line N: Invalid YAML syntax - expected key:value pair or array item</C>,
              "A line with no colon, such as a sentence or a key without its colon",
            ],
          ]}
        />
      </Section>

      <Section title="Type surprises to watch for">
        <P>
          YAML guesses types from how a value looks, and the JSON output makes those guesses
          visible. This tool turns anything that looks like a number into one, which catches
          people out with values that are really text:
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
          YAML 1.2. Older YAML 1.1 parsers, still common in some tools, read them as booleans, so
          quote them if a file is shared between tools.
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
        "Paste the YAML and press Validate YAML. If it parses, the tool shows Valid YAML and the result as JSON; otherwise it shows Invalid YAML with the line number of the problem.",
    },
    {
      question: "Does the validator support YAML lists?",
      answer:
        "No. Its lightweight parser handles mappings, scalars and block strings, but rejects lines that start with a dash, including lists under a key, with the message Array item without parent key. Use a complete YAML parser such as js-yaml for files with lists.",
    },
    {
      question: "Why did my version number change from 1.10 to 1.1?",
      answer:
        "An unquoted 1.10 looks like a number, so it is parsed as the number 1.1. Quote values that are really text, such as versions, ZIP codes and hex strings.",
    },
    {
      question: "Are comments allowed in YAML?",
      answer:
        "Yes, YAML comments start with #. This tool skips comment lines, but a comment after a value on the same line is kept as part of the value.",
    },
  ],
};
