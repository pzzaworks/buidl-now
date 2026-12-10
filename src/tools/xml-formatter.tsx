"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";

type XmlTokenKind = "open" | "close" | "selfClosing" | "text" | "cdata" | "markup";

interface XmlToken {
  kind: XmlTokenKind;
  text: string;
}

/** Index just past `terminator`, searching from `from` (end of input if missing). */
function indexAfter(xml: string, from: number, terminator: string): number {
  const at = xml.indexOf(terminator, from);
  return at === -1 ? xml.length : at + terminator.length;
}

/**
 * Index just past the `>` that closes the tag or declaration starting at `from`,
 * skipping `>` inside quoted attribute values and inside a DOCTYPE internal subset.
 */
function indexAfterTag(xml: string, from: number): number {
  let quote: string | null = null;
  let bracketDepth = 0;
  for (let i = from + 1; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "[") {
      bracketDepth++;
    } else if (ch === "]") {
      bracketDepth--;
    } else if (ch === ">" && bracketDepth <= 0) {
      return i + 1;
    }
  }
  return xml.length;
}

/** Splits XML into tags, text, CDATA sections and other markup, each kept verbatim. */
function tokenizeXml(xml: string): XmlToken[] {
  const tokens: XmlToken[] = [];
  let i = 0;

  while (i < xml.length) {
    if (xml[i] !== "<") {
      const next = xml.indexOf("<", i);
      const end = next === -1 ? xml.length : next;
      tokens.push({ kind: "text", text: xml.slice(i, end) });
      i = end;
      continue;
    }

    let end: number;
    let kind: XmlTokenKind;
    if (xml.startsWith("<!--", i)) {
      end = indexAfter(xml, i + 4, "-->");
      kind = "markup";
    } else if (xml.startsWith("<![CDATA[", i)) {
      end = indexAfter(xml, i + 9, "]]>");
      kind = "cdata";
    } else if (xml.startsWith("<?", i)) {
      end = indexAfter(xml, i + 2, "?>");
      kind = "markup";
    } else {
      end = indexAfterTag(xml, i);
      const tag = xml.slice(i, end);
      kind = tag.startsWith("<!")
        ? "markup"
        : tag.startsWith("</")
          ? "close"
          : tag.endsWith("/>")
            ? "selfClosing"
            : "open";
    }
    tokens.push({ kind, text: xml.slice(i, end) });
    i = end;
  }

  return tokens;
}

/**
 * Pretty-prints well-formed XML. Elements that only contain other elements
 * (and comments or processing instructions) are broken onto indented lines.
 * Elements that hold text or CDATA, or have no children, are copied exactly as
 * written, so text content, CDATA sections and mixed content never change.
 * Comments, processing instructions and the DOCTYPE are copied verbatim too;
 * only whitespace-only text between tags is replaced by the new indentation.
 */
export function formatXml(xml: string, indent = "  "): string {
  if (!xml.trim()) return "";

  const tokens = tokenizeXml(xml);

  // One pass to pair each open tag with its close tag and to note what each
  // element holds directly: non-whitespace text or CDATA, or child nodes.
  const closeIndex = new Map<number, number>();
  const holdsText = new Set<number>();
  const hasChildNodes = new Set<number>();
  const openTags: number[] = [];
  tokens.forEach((token, index) => {
    if (token.kind === "close") {
      const open = openTags.pop();
      if (open !== undefined) closeIndex.set(open, index);
      return;
    }
    const parent = openTags[openTags.length - 1];
    if (parent !== undefined) {
      if (token.kind === "cdata" || (token.kind === "text" && token.text.trim())) {
        holdsText.add(parent);
      } else if (token.kind !== "text") {
        hasChildNodes.add(parent);
      }
    }
    if (token.kind === "open") openTags.push(index);
  });

  const lines: string[] = [];
  let depth = 0;
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];

    if (token.kind === "text") {
      const text = token.text.trim();
      if (text) lines.push(indent.repeat(depth) + text);
      continue;
    }

    if (token.kind === "close") {
      depth = Math.max(depth - 1, 0);
      lines.push(indent.repeat(depth) + token.text);
      continue;
    }

    if (token.kind === "open") {
      const close = closeIndex.get(index);
      if (close !== undefined && (holdsText.has(index) || !hasChildNodes.has(index))) {
        const element = tokens
          .slice(index, close + 1)
          .map((part) => part.text)
          .join("");
        lines.push(indent.repeat(depth) + element);
        index = close;
        continue;
      }
      lines.push(indent.repeat(depth) + token.text);
      depth++;
      continue;
    }

    lines.push(indent.repeat(depth) + token.text);
  }

  return lines.join("\n");
}

export function XmlFormatterTool() {
  const t = useTranslations("toolUI.xml-formatter");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const validateXml = (xml: string): boolean => {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xml, "text/xml");

      // Check for parser errors
      const parserError = xmlDoc.querySelector("parsererror");
      if (parserError) {
        const errorText = parserError.textContent || t("unknownParsingError");
        setError(errorText);
        return false;
      }

      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : t("invalidXml"));
      return false;
    }
  };

  const handleFormat = () => {
    setError("");

    if (!input) {
      setOutput("");
      return;
    }

    if (!validateXml(input)) {
      setOutput("");
      return;
    }

    try {
      const formatted = formatXml(input);
      setOutput(formatted);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("formattingFailed"));
      setOutput("");
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("xmlInputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("placeholder")}
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleFormat} variant="primary" className="flex-1">
            {t("formatXml")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1"><MdClose className="w-4 h-4" /> {error}</div>
        </div>
      )}

      {/* Output Section */}
      {output && (
        <Textarea
          label={t("formattedLabel")}
          value={output}
          readOnly
          showCopy
          className="bg-[var(--color-gray-0)] font-mono text-sm"
          rows={10}
        />
      )}
    </div>
  );
}

export const xmlFormatterConfig: ToolConfig = {
  id: "xml-formatter",
  name: "XML Formatter",
  description: "Format XML with 2-space indentation and check that it is well-formed",
  category: "formatters",
  component: XmlFormatterTool,
  sections: [
    {
      title: "What is XML?",
      content:
        "XML (Extensible Markup Language) is a markup language used to store and transport data. It's both human-readable and machine-readable, commonly used for configuration files, data exchange, and document storage.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">Paste your XML content in the input field and click Format XML. The tool will validate the XML structure and format it with proper indentation for better readability.</p>

          <h4 className="text-base font-semibold mb-2">Validation</h4>
          <p className="text-sm">This tool validates XML syntax and reports errors if the XML is malformed. It checks for proper tag matching, valid structure, and well-formed documents.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple XML document",
      content: '<root><item>Value</item></root>',
      type: "text",
    },
    {
      title: "XML with attributes",
      content: '<person id="1" name="John"><age>30</age></person>',
      type: "code",
    },
    {
      title: "Nested structure",
      content: '<library><book><title>Example</title><author>John Doe</author></book></library>',
      type: "text",
    },
  ],
  codeSnippet: `// No external dependencies needed - uses built-in DOMParser and string manipulation

type Kind = 'open' | 'close' | 'selfClosing' | 'text' | 'cdata' | 'markup';
type Token = { kind: Kind; text: string };

// Index just past the '>' of a tag, ignoring '>' in quotes and in a DOCTYPE [subset]
function afterTag(xml: string, from: number): number {
  let quote = '';
  let brackets = 0;
  for (let i = from + 1; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) { if (ch === quote) quote = ''; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '[') brackets++;
    else if (ch === ']') brackets--;
    else if (ch === '>' && brackets <= 0) return i + 1;
  }
  return xml.length;
}

function after(xml: string, from: number, end: string): number {
  const at = xml.indexOf(end, from);
  return at === -1 ? xml.length : at + end.length;
}

// Tags, text, CDATA, comments and declarations, each kept verbatim
function tokenize(xml: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < xml.length) {
    let end: number;
    let kind: Kind;
    if (xml[i] !== '<') {
      const next = xml.indexOf('<', i);
      end = next === -1 ? xml.length : next;
      kind = 'text';
    } else if (xml.startsWith('<!--', i)) {
      end = after(xml, i + 4, '-->');
      kind = 'markup';
    } else if (xml.startsWith('<![CDATA[', i)) {
      end = after(xml, i + 9, ']]>');
      kind = 'cdata';
    } else if (xml.startsWith('<?', i)) {
      end = after(xml, i + 2, '?>');
      kind = 'markup';
    } else {
      end = afterTag(xml, i);
      const tag = xml.slice(i, end);
      kind = tag.startsWith('<!') ? 'markup'
        : tag.startsWith('</') ? 'close'
        : tag.endsWith('/>') ? 'selfClosing'
        : 'open';
    }
    tokens.push({ kind, text: xml.slice(i, end) });
    i = end;
  }
  return tokens;
}

// Elements that hold text, CDATA or nothing are copied exactly as written;
// elements that only hold other nodes are broken onto indented lines.
function formatXml(xml: string, indent = '  '): string {
  if (!xml.trim()) return '';
  const tokens = tokenize(xml);

  const closeIndex = new Map<number, number>();
  const holdsText = new Set<number>();
  const hasChildNodes = new Set<number>();
  const open: number[] = [];
  tokens.forEach((token, index) => {
    if (token.kind === 'close') {
      const start = open.pop();
      if (start !== undefined) closeIndex.set(start, index);
      return;
    }
    const parent = open[open.length - 1];
    if (parent !== undefined) {
      if (token.kind === 'cdata' || (token.kind === 'text' && token.text.trim())) holdsText.add(parent);
      else if (token.kind !== 'text') hasChildNodes.add(parent);
    }
    if (token.kind === 'open') open.push(index);
  });

  const lines: string[] = [];
  let depth = 0;
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (token.kind === 'text') {
      if (token.text.trim()) lines.push(indent.repeat(depth) + token.text.trim());
    } else if (token.kind === 'close') {
      depth = Math.max(depth - 1, 0);
      lines.push(indent.repeat(depth) + token.text);
    } else if (token.kind === 'open') {
      const close = closeIndex.get(index);
      if (close !== undefined && (holdsText.has(index) || !hasChildNodes.has(index))) {
        lines.push(indent.repeat(depth) + tokens.slice(index, close + 1).map((t) => t.text).join(''));
        index = close;
      } else {
        lines.push(indent.repeat(depth) + token.text);
        depth++;
      }
    } else {
      lines.push(indent.repeat(depth) + token.text);
    }
  }
  return lines.join('\\n');
}

function validateXml(xml: string): { valid: boolean; error?: string } {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, 'text/xml');

    // Check for parser errors
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      return {
        valid: false,
        error: parserError.textContent || 'Unknown XML parsing error'
      };
    }

    return { valid: true };
  } catch (e) {
    return {
      valid: false,
      error: e instanceof Error ? e.message : 'Invalid XML'
    };
  }
}

// Example usage
const unformattedXml = '<root><person id="1"><name>John Doe</name><age>30</age></person></root>';

const validation = validateXml(unformattedXml);
if (validation.valid) {
  console.log('Formatted XML:');
  console.log(formatXml(unformattedXml));
} else {
  console.log('Error:', validation.error);
}

// Output:
// Formatted XML:
// <root>
//   <person id="1">
//     <name>John Doe</name>
//     <age>30</age>
//   </person>
// </root>`,
  references: [
    {
      title: "W3Schools XML Tutorial",
      url: "https://www.w3schools.com/xml/",
    },
    {
      title: "MDN: XML Introduction",
      url: "https://developer.mozilla.org/en-US/docs/Web/XML/XML_introduction",
    },
  ],
};
