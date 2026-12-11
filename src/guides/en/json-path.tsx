import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON path finder: extract values with JSONPath",
  features: [
    "Dot and bracket notation for properties",
    "Array indexes, including negative indexes from the end",
    "Wildcards for every element or property",
    "Recursive descent with ..",
    "Array slices with [start:end]",
    "Match count and results as formatted JSON",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Extract values from JSON">
        <P>
          Paste a document into <strong>JSON Data</strong>, type an expression into{" "}
          <strong>Path Expression</strong> and press <strong>Extract Values</strong>. The tool
          reports how many values matched, for example <strong>Found 3 matches</strong>, and
          shows them under <strong>Extracted Values</strong> with a copy button. A single match
          is printed as the value itself; several are printed as a JSON array.{" "}
          <strong>Reset</strong> clears everything.
        </P>
        <P>The examples on this page all use this document:</P>
        <Pre label="JSON Data">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Supported path syntax">
        <P>
          JSONPath started as an informal proposal by Stefan Goessner and was standardized in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. This tool supports
          the most used part of it:
        </P>
        <Table
          caption="JSONPath syntax supported by the tool, with results for the example document"
          head={["Syntax", "Meaning", "Example", "Result"]}
          rows={[
            [<C key="s">$</C>, "The root; optional at the start", <C key="e">$</C>, "The whole document"],
            [<C key="s">.name</C>, "A property", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "A property in bracket notation", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "An array element, counted from 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "An element counted from the end", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Every element or property value", <C key="e">$.store.books[*].title</C>, "3 matches"],
            [<C key="s">[start:end]</C>, "A slice; end is excluded", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "A slice to the end", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">..name</C>, "The property at any depth", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
          ]}
        />
        <P>
          Use bracket notation for keys that contain dots, spaces or other characters that would
          otherwise end the name, such as <C>$[&apos;content-type&apos;]</C>. Recursive descent
          finds matches in document order, so <C>$..price</C> lists the three book prices before
          the bicycle&apos;s.
        </P>
      </Section>

      <Section title="What is not supported">
        <P>
          Some RFC 9535 features are missing, and the tool does not reject them with an error.
          Check the match count when you use them:
        </P>
        <List>
          <Item>
            <strong>Filters</strong> such as <C>$.store.books[?(@.price&lt;10)].title</C> return{" "}
            <strong>Found 0 matches</strong> and <strong>No matches found</strong>. To filter,
            extract the array and filter it in your own code.
          </Item>
          <Item>
            <strong>Unions</strong> such as <C>$.store.books[0,2].title</C> return only the first
            index, <C>&quot;Dune&quot;</C>, instead of two titles.
          </Item>
          <Item>
            <strong>Slices with a step</strong> such as <C>[0:3:2]</C> also return only the
            element at the first index.
          </Item>
          <Item>
            <strong>Dot notation for array indexes</strong>, <C>$.store.books.0</C>, finds
            nothing. Write <C>$.store.books[0]</C>.
          </Item>
        </List>
      </Section>

      <Section title="Errors and empty results">
        <P>
          The JSON is parsed with the browser&apos;s <C>JSON.parse</C>, so invalid input shows the
          parser&apos;s own message. Single quotes, for example, give this in Chromium-based
          browsers:
        </P>
        <Pre label="Error">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Fix the JSON with the <ToolLink id="json-formatter">JSON formatter</ToolLink> first if
          it does not parse. An empty JSON field shows <strong>Please enter JSON data</strong> and
          an empty path shows <strong>Please enter a path expression</strong>. A valid path that
          points at nothing, such as <C>$.missing</C>, is not an error: it shows{" "}
          <strong>Found 0 matches</strong>. Property names are case-sensitive, so{" "}
          <C>$.Store</C> finds nothing in the example.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          Parsing and path evaluation run in your browser. The tool makes no network request
          with your JSON and does not store it, so API responses with tokens, user records or
          internal identifiers stay on your device.
        </P>
      </Section>

      <Section title="Related tools">
        <P>
          To see an array of objects as rows and columns, use{" "}
          <ToolLink id="json-to-table">JSON to table</ToolLink>. Convert the extracted data with{" "}
          <ToolLink id="json-yaml">JSON to YAML</ToolLink> or{" "}
          <ToolLink id="csv-json">CSV to JSON</ToolLink>, or compare two responses with the{" "}
          <ToolLink id="text-comparer">text comparer</ToolLink>. For contract metadata, the{" "}
          <ToolLink id="nft-metadata-validator">NFT metadata validator</ToolLink> checks the
          fields marketplaces read.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I use JSONPath to get a value from JSON?",
      answer:
        "Paste the JSON, enter a path such as $.store.books[0].title and press Extract Values. The tool shows the number of matches and the matched values as formatted JSON.",
    },
    {
      question: "What does $.. mean in JSONPath?",
      answer:
        "Two dots are recursive descent: $..price finds every price property at any depth of the document, in document order.",
    },
    {
      question: "Does this tool support JSONPath filter expressions?",
      answer:
        "No. Filters such as [?(@.price<10)] and unions such as [0,2] are not supported. A filter returns no matches, and a union returns only the first index.",
    },
    {
      question: "Do I need to start the path with $?",
      answer:
        "No. The leading $ is optional, so store.bicycle.color and $.store.bicycle.color give the same result.",
    },
    {
      question: "Is my JSON sent to a server?",
      answer: "No. The JSON is parsed and queried in your browser and is not uploaded or stored.",
    },
  ],
};
