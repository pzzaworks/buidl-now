import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON path finder: extract values with JSONPath",
  features: [
    "Dot and bracket notation for properties",
    "Array indexes, including negative indexes from the end",
    "Wildcards for every element or property",
    "Recursive descent with ..",
    "Array slices with [start:end:step] and unions such as [0,2]",
    "RFC 9535 filter expressions and functions, such as [?@.price < 10]",
    "Clear errors for invalid paths instead of an empty result",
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
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. The tool evaluates
          paths with{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, an implementation of the
          full standard, including unions, slices with a step, filters and the standard filter
          functions:
        </P>
        <Table
          caption="JSONPath syntax, with results for the example document"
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
            [<C key="s">[start:end:step]</C>, "A slice that takes every step-th element", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "A negative step walks backwards", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "A union of several selectors", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "A union of properties", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "The property at any depth", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Elements for which the filter is true", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Use bracket notation for keys that contain dots, spaces or other characters that would
          otherwise end the name, such as <C>$[&apos;content-type&apos;]</C>. Recursive descent
          lists <C>$..price</C> as the three book prices followed by the bicycle&apos;s.
        </P>
      </Section>

      <Section title="Filter expressions">
        <P>
          A filter keeps the array elements, or object member values, for which its condition is
          true. Inside the filter, <C>@</C> is the element being tested. Conditions compare with{" "}
          <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>, <C>&gt;</C> and <C>&gt;=</C>, combine
          with <C>&amp;&amp;</C>, <C>||</C> and <C>!</C>, and may be wrapped in parentheses, so
          the older <C>[?(@.price &lt; 10)]</C> form works too.
        </P>
        <Table
          caption="Filter examples on the example document"
          head={["Path", "Result"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          The standard functions are <C>length()</C>, <C>count()</C>, <C>match()</C> (the whole
          string must match the regular expression), <C>search()</C> (any part may match) and{" "}
          <C>value()</C>. JavaScript expressions are not evaluated, so a path cannot run code in
          the page.
        </P>
      </Section>

      <Section title="Errors and empty results">
        <P>
          A path that does not follow RFC 9535 is rejected with{" "}
          <strong>Invalid path expression:</strong> and the reason, instead of quietly returning
          nothing. Dot notation for array indexes is one example; write <C>$.store.books[0]</C>{" "}
          instead of <C>$.store.books.0</C>, which shows:
        </P>
        <Pre label="Error">{`Invalid path expression: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Unknown functions such as <C>first()</C> give &quot;unknown function
          &apos;first&apos;&quot;, and a function used where a true or false answer is needed,
          such as <C>[?count(@.price)]</C>, gives &quot;result of count() must be compared&quot;.
        </P>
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
        "Two dots are recursive descent: $..price finds every price property at any depth of the document. On the example document it lists the three book prices, then the bicycle's.",
    },
    {
      question: "Does this tool support JSONPath filter expressions?",
      answer:
        "Yes. Filters follow RFC 9535: $.store.books[?@.price < 10].title returns Dune and Neuromancer, and the older [?(@.price < 10)] form with parentheses works too. The standard functions length, count, match, search and value are available. Invalid filters show an error instead of an empty result.",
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
