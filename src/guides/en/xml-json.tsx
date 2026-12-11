import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML to JSON converter, and JSON back to XML",
  features: [
    "Convert XML to JSON as you type, using the browser's XML parser",
    "Attributes mapped to an @attributes object, text next to attributes to #text",
    "Repeated child elements grouped into arrays",
    "Convert JSON back to indented XML",
    "Shows the parser's report for malformed XML",
    "Swap button to exchange the contents of both fields",
  ],
  body: (
    <>
      <Section title="Convert XML to JSON">
        <P>
          Paste XML into the <strong>XML</strong> field and the <strong>JSON</strong> field below
          fills in as you type, pretty printed with 2 spaces. It also works the other way: edit
          the JSON and the XML is rebuilt. The round <strong>Swap</strong> button between the
          fields exchanges their raw text without converting it.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="How XML maps to JSON">
        <P>
          XML and JSON do not have the same data model: XML has attributes, mixed text and
          ordered elements with repeated names, while JSON has objects, arrays and typed values.
          There is no single standard mapping between them. This tool uses the following rules:
        </P>
        <Table
          caption="XML to JSON mapping rules"
          head={["XML", "JSON"]}
          rows={[
            ["Root element", "An object with one key, the root's name"],
            ["Element with only text", <span key="t">A string: <C>{`"title": "Dune"`}</C></span>],
            ["Empty element", <span key="e">An empty string: <C>{`<b/>`}</C> gives <C>{`"b": ""`}</C></span>],
            ["Attributes", <span key="a">An <C>@attributes</C> object of strings</span>],
            ["Text in an element that has attributes", <span key="x">A <C>#text</C> key</span>],
            ["Child element that appears once", "A key holding its value"],
            ["Child element that repeats", "A key holding an array of values"],
          ]}
        />
        <Pre label="Text next to attributes">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Every value is a string, including numbers such as <C>&quot;9.99&quot;</C> and{" "}
          <C>&quot;42&quot;</C>, because XML has no number type. Convert them in your own code if
          you need numbers.
        </P>
      </Section>

      <Section title="Edge cases to watch">
        <List>
          <Item>
            <strong>One item or many.</strong> A child that appears once is a value, the same
            child appearing twice is an array. Code that reads the JSON should accept both, or a
            feed with a single <C>&lt;tag&gt;</C> will break it.
          </Item>
          <Item>
            <strong>Mixed content.</strong> Text between child elements is dropped:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> becomes <C>{`{"p": {"b": "world"}}`}</C>. This
            mapping suits data XML, not documents such as XHTML.
          </Item>
          <Item>
            <strong>Comments and CDATA.</strong> Comments are ignored. CDATA content is kept as
            plain text: <C>{`<a><![CDATA[x < y]]></a>`}</C> gives <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Whitespace.</strong> Text is trimmed at both ends.
          </Item>
          <Item>
            <strong>Namespaces.</strong> Prefixed names such as <C>soap:Body</C> are kept as
            written, and <C>xmlns</C> declarations show up as ordinary attributes.
          </Item>
          <Item>
            <strong>Malformed XML.</strong> The message starts with <C>Invalid XML:</C> followed by
            the browser&apos;s own report, which names the problem, such as an unclosed tag. The
            wording differs between Chrome, Firefox and Safari.
          </Item>
        </List>
        <P>
          The parser is the browser&apos;s{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          in XML mode, which enforces well-formedness as defined in{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. To find the exact line of a syntax
          error, run the document through the{" "}
          <ToolLink id="xml-formatter">XML formatter</ToolLink>.
        </P>
      </Section>

      <Section title="Convert JSON to XML">
        <P>
          Typing into the JSON field rebuilds the XML with 2-space indentation, using the same
          rules in reverse: <C>@attributes</C> becomes attributes, <C>#text</C> becomes the text,
          an array becomes repeated elements and <C>null</C> becomes a self-closing tag.
        </P>
        <Pre label="JSON to XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <List>
          <Item>
            Only the first top-level key is used, because XML has a single root element:{" "}
            <C>{`{"a":1,"b":2}`}</C> gives <C>{`<a>1</a>`}</C> and <C>b</C> is dropped.
          </Item>
          <Item>
            Special characters are not escaped. <C>{`{"note":{"text":"x < y & z"}}`}</C> produces{" "}
            <C>{`<text>x < y & z</text>`}</C>, which is not well-formed XML. Replace <C>&amp;</C>,{" "}
            <C>&lt;</C> and <C>&gt;</C> in the JSON values with <C>&amp;amp;</C>,{" "}
            <C>&amp;lt;</C> and <C>&amp;gt;</C> first, or use the{" "}
            <ToolLink id="html-encoder">HTML encoder</ToolLink>.
          </Item>
          <Item>Keys must be valid XML names; a key with a space produces an invalid tag.</Item>
        </List>
      </Section>

      <Section title="Runs in your browser">
        <P>
          Both directions run in your browser; XML is parsed by the browser&apos;s built-in parser
          and nothing is sent to a server or stored.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            <ToolLink id="xml-formatter">XML formatter</ToolLink> indents XML and checks that it is
            well-formed.
          </Item>
          <Item>
            <ToolLink id="json-formatter">JSON formatter</ToolLink> validates the JSON side, and{" "}
            <ToolLink id="json-path">JSON path</ToolLink> pulls single values out of the result.
          </Item>
          <Item>
            <ToolLink id="json-yaml">JSON to YAML</ToolLink> and{" "}
            <ToolLink id="csv-json">CSV to JSON</ToolLink> cover other data formats.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert XML to JSON?",
      answer:
        "Paste the XML into the XML field and the JSON appears below as you type. Attributes go into an @attributes object, repeated elements become arrays and text-only elements become strings.",
    },
    {
      question: "How are XML attributes represented in JSON?",
      answer:
        "Under an @attributes key on the element's object, as strings. If the element also has text, the text goes under a #text key next to it.",
    },
    {
      question: "Why are numbers strings in the JSON output?",
      answer:
        "XML has no data types for element content or attributes, so every value is text. The converter keeps them as strings rather than guessing which ones are numbers.",
    },
    {
      question: "Why is a field sometimes an array and sometimes not?",
      answer:
        "A child element that appears once becomes a single value, and one that appears more than once becomes an array. Code that reads the JSON should handle both shapes.",
    },
    {
      question: "Can I convert JSON back to XML?",
      answer:
        "Yes. Type or paste JSON into the JSON field. Only the first top-level key becomes the root element, and special characters such as & and < are not escaped, so check the result before using it.",
    },
  ],
};
