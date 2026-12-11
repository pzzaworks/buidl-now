"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdSwapVert } from "react-icons/md";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type JsonObject = { [key: string]: JsonValue };

const ATTRIBUTES_KEY = "@attributes";
const TEXT_KEY = "#text";
// Element used when the JSON has no single top-level key to serve as the XML root.
const WRAPPER_ROOT = "root";
const WRAPPER_ITEM = "item";

// The browser parser rejected the XML; `detail` is its own (untranslated) report.
class XmlParseError extends Error {
  constructor(readonly detail: string) {
    super(detail);
  }
}

function isJsonObject(value: JsonValue): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// XML to JSON: attributes go under @attributes, repeated children become arrays and text
// next to attributes or child elements goes under #text.
function xmlToJson(xml: string): string {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xml, "text/xml");

  // Check for parsing errors
  const parserError = xmlDoc.querySelector("parsererror");
  if (parserError) {
    throw new XmlParseError(parserError.textContent ?? "");
  }

  function parseNode(node: Element): JsonValue {
    const obj: JsonObject = {};

    // Handle attributes
    if (node.attributes.length > 0) {
      const attributes: JsonObject = {};
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        attributes[attr.name] = attr.value;
      }
      obj[ATTRIBUTES_KEY] = attributes;
    }

    // Handle child nodes
    const children = Array.from(node.children);
    if (children.length === 0) {
      // Leaf node with text content
      const text = node.textContent?.trim() || "";
      if (Object.keys(obj).length === 0) {
        return text;
      }
      if (text) {
        obj[TEXT_KEY] = text;
      }
      return obj;
    }

    // Mixed content: keep the text between child elements (text and CDATA nodes, trimmed
    // and joined with a space) instead of dropping it.
    const text = Array.from(node.childNodes)
      .filter((child) => child.nodeType === Node.TEXT_NODE || child.nodeType === Node.CDATA_SECTION_NODE)
      .map((child) => child.textContent?.trim() ?? "")
      .filter(Boolean)
      .join(" ");
    if (text) {
      obj[TEXT_KEY] = text;
    }

    // Group children by tag name
    const childGroups: Record<string, JsonValue[]> = {};
    children.forEach((child) => {
      const tagName = child.tagName;
      if (!childGroups[tagName]) {
        childGroups[tagName] = [];
      }
      childGroups[tagName].push(parseNode(child));
    });

    // Convert groups to object or array
    Object.entries(childGroups).forEach(([tagName, items]) => {
      obj[tagName] = items.length === 1 ? items[0] : items;
    });

    return obj;
  }

  const result = parseNode(xmlDoc.documentElement);
  const rootName = xmlDoc.documentElement.tagName;

  return JSON.stringify({ [rootName]: result }, null, 2);
}

function escapeXmlText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeXmlAttribute(value: string): string {
  return escapeXmlText(value).replace(/"/g, "&quot;");
}

function scalarText(value: JsonValue): string {
  return value === null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
}

// JSON to XML: the reverse of the mapping above, indented with 2 spaces.
function jsonToXml(json: string): string {
  const data = JSON.parse(json) as JsonValue;

  function elementToXml(value: JsonValue, key: string, level: number): string {
    const spaces = "  ".repeat(level);

    if (value === null) {
      return `${spaces}<${key} />\n`;
    }

    if (Array.isArray(value)) {
      // An array becomes the same element repeated once per item.
      return value.map((item) => elementToXml(item, key, level)).join("");
    }

    if (!isJsonObject(value)) {
      return `${spaces}<${key}>${escapeXmlText(String(value))}</${key}>\n`;
    }

    // Handle attributes
    const attributeSource = value[ATTRIBUTES_KEY];
    const attributes = isJsonObject(attributeSource)
      ? Object.entries(attributeSource)
          .map(([name, attr]) => ` ${name}="${escapeXmlAttribute(scalarText(attr))}"`)
          .join("")
      : "";

    const text = value[TEXT_KEY] === undefined ? "" : scalarText(value[TEXT_KEY]);
    const contentKeys = Object.keys(value).filter((k) => k !== ATTRIBUTES_KEY && k !== TEXT_KEY);

    // Empty or attribute-only elements
    if (contentKeys.length === 0 && !text) {
      return `${spaces}<${key}${attributes} />\n`;
    }

    // Text only stays on one line
    if (contentKeys.length === 0) {
      return `${spaces}<${key}${attributes}>${escapeXmlText(text)}</${key}>\n`;
    }

    // Child elements, with any #text written before them on its own line
    let result = `${spaces}<${key}${attributes}>\n`;
    if (text) {
      result += `${spaces}  ${escapeXmlText(text)}\n`;
    }
    contentKeys.forEach((childKey) => {
      result += elementToXml(value[childKey], childKey, level + 1);
    });
    result += `${spaces}</${key}>\n`;
    return result;
  }

  // XML has exactly one root element. A single top-level key that holds one element is that
  // root; anything else (several keys, an array, a plain value) is wrapped in <root>.
  let xml: string;
  if (isJsonObject(data)) {
    const keys = Object.keys(data);
    xml =
      keys.length === 1 && !Array.isArray(data[keys[0]])
        ? elementToXml(data[keys[0]], keys[0], 0)
        : elementToXml(data, WRAPPER_ROOT, 0);
  } else if (Array.isArray(data)) {
    xml = elementToXml({ [WRAPPER_ITEM]: data }, WRAPPER_ROOT, 0);
  } else {
    xml = elementToXml(data, WRAPPER_ROOT, 0);
  }

  return xml.trim();
}

export function XmlJsonTool() {
  const t = useTranslations("toolUI.xml-json");
  const [xmlInput, setXmlInput] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState("");
  // Which field is the source on top: XML to JSON, or JSON to XML after a swap.
  const [xmlFirst, setXmlFirst] = useState(true);
  // Each side converts the other inside its change handler; an effect on both inputs rendered
  // every keystroke twice.

  const convertXml = (value: string) => {
    try {
      setJsonInput(xmlToJson(value));
      setError("");
    } catch (e) {
      setError(
        e instanceof XmlParseError
          ? t("errorInvalidXmlDetail", { detail: e.detail })
          : e instanceof Error
            ? e.message
            : t("errorInvalidXml"),
      );
    }
  };

  const convertJson = (value: string) => {
    try {
      setXmlInput(jsonToXml(value));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorInvalidJson"));
    }
  };

  const handleXmlChange = (value: string) => {
    setXmlInput(value);
    if (value) convertXml(value);
  };

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    if (value) convertJson(value);
  };

  // Reverses the direction: the field that was below moves on top as the new source and is
  // converted, so the field below always holds the conversion of the one above.
  const handleSwap = () => {
    setXmlFirst(!xmlFirst);
    const source = xmlFirst ? jsonInput : xmlInput;
    if (!source) {
      setError("");
    } else if (xmlFirst) {
      convertJson(source);
    } else {
      convertXml(source);
    }
  };

  const xmlField = (
    <Textarea
      key="xml"
      label="XML"
      value={xmlInput}
      onChange={(e) => handleXmlChange(e.target.value)}
      placeholder='<person><name>John</name><age>30</age></person>'
      className="font-mono text-sm"
      rows={8}
    />
  );

  const jsonField = (
    <Textarea
      key="json"
      label="JSON"
      value={jsonInput}
      onChange={(e) => handleJsonChange(e.target.value)}
      placeholder='{"person":{"name":"John","age":"30"}}'
      className="font-mono text-sm"
      rows={8}
    />
  );

  return (
    <div className="space-y-4">
      {xmlFirst ? xmlField : jsonField}

      {/* Swap Button */}
      <div className="flex justify-center">
        <button
          onClick={handleSwap}
          className="w-10 h-10 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
          title={t("swap")}
        >
          <MdSwapVert className="w-5 h-5" />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {xmlFirst ? jsonField : xmlField}
    </div>
  );
}

export const xmlJsonConfig: ToolConfig = {
  id: "xml-json",
  name: "XML ⇔ JSON Converter",
  description: "Convert between XML and JSON formats",
  category: "converters",
  component: XmlJsonTool,
  sections: [
    {
      title: "What is XML/JSON conversion?",
      content:
        "XML/JSON conversion is the process of transforming data between two popular structured data formats. XML (eXtensible Markup Language) uses tag-based markup, while JSON (JavaScript Object Notation) uses key-value pairs. Converting between them enables interoperability across different systems and APIs.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">The converter parses XML using a DOM parser, traversing the document tree to extract elements, attributes, and text content. It maps XML elements to JSON objects, attributes to &apos;@attributes&apos; properties, and repeated elements to arrays. The reverse process builds XML tags from JSON keys and handles special properties like &apos;@attributes&apos; and &apos;#text&apos;.</p>

          <h4 className="text-base font-semibold mb-2">XML vs JSON</h4>
          <p className="text-sm mb-4">XML (eXtensible Markup Language) uses tags and attributes to structure data, while JSON (JavaScript Object Notation) uses key-value pairs with braces and brackets. Both are popular for data exchange, with XML being more verbose but supporting attributes and namespaces.</p>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <p className="text-sm mb-4">XML is commonly used in legacy systems, configuration files, and SOAP APIs. JSON is preferred for modern REST APIs and web applications due to its lighter weight and native JavaScript support.</p>

          <h4 className="text-base font-semibold mb-2">Conversion Notes</h4>
          <p className="text-sm">When converting from XML to JSON, attributes are stored under &apos;@attributes&apos; and text content under &apos;#text&apos;. Arrays are created for repeated elements. Some XML features like namespaces and processing instructions may not be fully preserved.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple element",
      content: `<name>John</name>
⇔ {"name":"John"}`,
      type: "code",
    },
    {
      title: "Element with attributes",
      content: `<person id="1">John</person>
⇔ {"person":{"@attributes":{"id":"1"},"#text":"John"}}`,
      type: "code",
    },
    {
      title: "Nested structure",
      content: `<user><name>John</name><age>30</age></user>
⇔ {"user":{"name":"John","age":"30"}}`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install xml-js
// npm install @types/node --save-dev

import * as convert from 'xml-js';

function xmlToJson(xml: string, pretty: boolean = true): string {
  const result = convert.xml2js(xml, {
    compact: true,
    spaces: pretty ? 2 : 0
  });
  return JSON.stringify(result, null, pretty ? 2 : 0);
}

function jsonToXml(json: string, pretty: boolean = true): string {
  const obj = JSON.parse(json);
  const xml = convert.js2xml(obj, {
    compact: true,
    spaces: pretty ? 2 : 0
  });
  return xml;
}

function readFile(path: string): string {
  const fs = require('fs');
  return fs.readFileSync(path, 'utf8');
}

function writeFile(path: string, content: string): void {
  const fs = require('fs');
  fs.writeFileSync(path, content, 'utf8');
  console.log(\`File saved to \${path}\`);
}

// Example usage
console.log('=== XML to JSON ===');
const xmlInput = \`<?xml version="1.0" encoding="UTF-8"?>
<person id="1">
  <name>John</name>
  <age>30</age>
  <skills>
    <skill>JavaScript</skill>
    <skill>TypeScript</skill>
  </skills>
</person>\`;

const jsonOutput = xmlToJson(xmlInput);
console.log(jsonOutput);

console.log('\\n=== JSON to XML ===');
const jsonInput = JSON.stringify({
  user: {
    _attributes: { id: '2' },
    name: { _text: 'Jane' },
    age: { _text: '25' },
    city: { _text: 'London' }
  }
});

const xmlOutput = jsonToXml(jsonInput);
console.log(xmlOutput);

console.log('\\n=== Complex Example ===');
const complexXml = \`<?xml version="1.0"?>
<catalog>
  <book id="bk101">
    <author>Gambardella, Matthew</author>
    <title>XML Developer's Guide</title>
    <price>44.95</price>
  </book>
  <book id="bk102">
    <author>Ralls, Kim</author>
    <title>Midnight Rain</title>
    <price>5.95</price>
  </book>
</catalog>\`;

const complexJson = xmlToJson(complexXml);
console.log(complexJson);

// Uncomment to save files:
// writeFile('output.json', jsonOutput);
// writeFile('output.xml', xmlOutput);

// Output:
// === XML to JSON ===
// {
//   "_declaration": { "_attributes": { "version": "1.0", "encoding": "UTF-8" } },
//   "person": {
//     "_attributes": { "id": "1" },
//     "name": { "_text": "John" },
//     "age": { "_text": "30" },
//     "skills": {
//       "skill": [
//         { "_text": "JavaScript" },
//         { "_text": "TypeScript" }
//       ]
//     }
//   }
// }
//
// === JSON to XML ===
// <user id="2">
//   <name>Jane</name>
//   <age>25</age>
//   <city>London</city>
// </user>`,
  references: [
    {
      title: "XML Tutorial - MDN",
      url: "https://developer.mozilla.org/en-US/docs/Web/XML/XML_introduction",
    },
    {
      title: "JSON.org",
      url: "https://www.json.org/",
    },
    {
      title: "XML vs JSON",
      url: "https://www.w3schools.com/js/js_json_xml.asp",
    },
  ],
};
