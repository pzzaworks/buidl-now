import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML Formatter: pretty-print and check XML online",
  features: [
    "Indent XML with 2 spaces per level",
    "Well-formedness check with the browser's XML parser",
    "Parser error message instead of output for malformed XML",
    "Text, CDATA sections, comments and mixed content kept exactly as written",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Format XML online">
        <P>
          Paste XML into <strong>XML Input</strong> and press <strong>Format XML</strong>. If the
          document is well-formed, the <strong>Formatted XML</strong> box shows it indented with 2
          spaces per level, ready to copy. If it is not, you get the error message from your
          browser&apos;s XML parser instead of output, so a broken document is never silently
          &quot;fixed&quot;.
        </P>
        <P>
          The formatter only changes the whitespace between tags. Each element that contains only
          child elements is broken onto indented lines. An element that holds text, a CDATA section
          or nothing at all is copied exactly as written, on one line, which also keeps mixed
          content such as <C>{"<p>Hello <b>world</b>, again.</p>"}</C> intact. Comments, processing
          instructions, the XML declaration and the DOCTYPE are copied verbatim, attributes keep
          their order and quotes, and entities such as <C>&amp;amp;</C> are not decoded.
        </P>
      </Section>

      <Section title="How to format XML">
        <List ordered>
          <Item>Paste your XML, minified or badly indented, into XML Input.</Item>
          <Item>Press <strong>Format XML</strong>.</Item>
          <Item>
            Copy the result from Formatted XML, or read the error and fix the spot it points to.{" "}
            <strong>Reset</strong> clears both boxes.
          </Item>
        </List>
        <P>A one-line SOAP request, before and after:</P>
        <Pre label="Input">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="Formatted XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="Well-formed vs valid XML">
        <P>
          These two words mean different things in the{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML specification</Ext>, and this tool checks only
          the first one.
        </P>
        <SubSection title="What 'well-formed' means">
          <P>
            A well-formed document follows the XML syntax rules: exactly one root element, every
            start tag closed by a matching end tag in the right order (or written as an empty tag
            like <C>{"<item/>"}</C>), attribute values in quotes, no attribute repeated on one tag,
            and <C>&amp;</C> and <C>&lt;</C> escaped in text. The tool checks this with the
            browser&apos;s built-in <C>DOMParser</C> before formatting.
          </P>
        </SubSection>
        <SubSection title="What schema validation (XSD/DTD) adds">
          <P>
            A valid document is well-formed and also matches a schema, an XSD or a DTD, that
            defines which elements and attributes may appear, in what order and with what data
            types. This tool does not validate against an XSD or DTD: a well-formed{" "}
            <C>{"<price>cheap</price>"}</C> passes even if your schema demands a decimal. Use a
            schema-aware validator, such as <C>xmllint --schema</C> or your IDE, for that step.
          </P>
        </SubSection>
      </Section>

      <Section title="Common XML errors and how to fix them">
        <P>
          The error text comes from your browser&apos;s XML parser, so the wording differs between
          browsers. A mismatched tag, for example, is reported as &quot;mismatched tag&quot; in
          some browsers and as an &quot;opening and ending tag mismatch&quot; in others, while
          &quot;not well-formed&quot; is a generic message for a character the parser cannot
          accept at that point, often an unescaped <C>&amp;</C> or <C>&lt;</C>. Most messages
          include a line and column; look there and just before it.
        </P>
        <Table
          caption="Common XML errors, their cause and the fix"
          head={["Error", "Example", "Fix"]}
          rows={[
            [
              "Mismatched or unclosed tag",
              <C key="e">{"<a><b></a>"}</C>,
              "Close inner elements before outer ones, in reverse order of opening",
            ],
            [
              "Unescaped ampersand",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Write <C>&amp;amp;</C>
              </>,
            ],
            [
              "Unescaped less-than sign",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Write <C>&amp;lt;</C> or wrap the text in a CDATA section
              </>,
            ],
            [
              "HTML entity",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML only predefines 5 entities; use a numeric reference such as{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Missing single root",
              <C key="e">{"<a/><b/>"}</C>,
              "Wrap everything in one root element",
            ],
            [
              "Attribute without quotes",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Quote every value: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Duplicate attribute",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Keep one of them",
            ],
            [
              "Text before the XML declaration",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "The declaration must be the very first thing; delete any space or line before it",
            ],
          ]}
        />
      </Section>

      <Section title="Examples">
        <P>Each input below is one line; the output is exactly what Format XML returns.</P>
        <Pre label="Simple XML document">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML with attributes">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Nested structure">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>An RSS item. The HTML inside the CDATA section is left untouched:</P>
        <Pre label="RSS item">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>A Maven-style build file. The comment gets its own indented line:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Convert XML to JSON or YAML">
        <P>
          Once the XML is well-formed, you can{" "}
          <ToolLink id="xml-json">convert XML to JSON</ToolLink>, then turn that JSON into YAML
          with <ToolLink id="json-yaml">JSON to YAML</ToolLink>. If you work with JSON directly,
          the <ToolLink id="json-formatter">JSON formatter</ToolLink> formats and validates it the
          same way. To see what changed between two versions of a file, format both and{" "}
          <ToolLink id="diff-viewer">diff two XML files line by line</ToolLink>: with the same
          indentation on both sides, only real changes show up.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Parsing and formatting run in your browser with the built-in <C>DOMParser</C> and plain
          JavaScript. The tool makes no network request with your XML and does not store it, so it
          is fine for configs, SOAP payloads or build files that contain internal hostnames, as long
          as you trust the device you are on.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I format XML online?",
      answer:
        "Paste your XML into XML Input and press Format XML. If it is well-formed, the Formatted XML box shows it with 2-space indentation and a copy button; if not, you see the parser's error message.",
    },
    {
      question: "Does this XML formatter validate against an XSD?",
      answer:
        "No. It checks that the XML is well-formed using the browser's XML parser, but it does not validate against an XSD or DTD schema. Use a schema-aware validator such as xmllint or your IDE for that.",
    },
    {
      question: "What is the difference between well-formed and valid XML?",
      answer:
        "Well-formed XML follows the syntax rules: one root, matching and properly nested tags, quoted attributes and escaped special characters. Valid XML is well-formed and also matches a schema (XSD or DTD) that defines the allowed elements, attributes and types.",
    },
    {
      question: "Why do I get 'mismatched tag' or 'not well-formed' errors?",
      answer:
        "A mismatched tag means an end tag does not match the most recently opened element, usually because tags are closed in the wrong order or one is missing. Not well-formed usually points to a character the parser cannot accept there, most often an unescaped & or < in text; write &amp; and &lt; instead.",
    },
    {
      question: "Is my XML uploaded anywhere?",
      answer:
        "No. The XML is parsed and formatted by your browser. The tool does not send it to a server or store it.",
    },
    {
      question: "How do I convert XML to JSON?",
      answer:
        "Format and check the XML here first, then paste it into the XML to JSON converter. From JSON you can continue to YAML with the JSON to YAML tool.",
    },
  ],
};
