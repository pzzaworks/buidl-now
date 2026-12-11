"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";
import { formatWithPrettier, prettierErrorMessage } from "@/lib/prettier";
import { minifyHtml } from "@/lib/html-minify";

/**
 * Formats HTML with Prettier. It parses the markup, so inline elements, <pre> content
 * and the code inside <script> and <style> are handled by their own rules, and
 * malformed markup is reported as an error.
 */
export function formatHtml(html: string): Promise<string> {
  return formatWithPrettier(html, "html");
}

export function HtmlFormatterTool() {
  const t = useTranslations("toolUI.html-formatter");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"format" | "minify">("format");
  // Formatting is asynchronous; a newer run, a mode switch or Reset makes older results stale.
  const runId = useRef(0);

  const clearResult = () => {
    runId.current++;
    setOutput("");
    setError("");
  };

  const handleConvert = async () => {
    const id = ++runId.current;
    if (!input.trim()) {
      setOutput("");
      setError("");
      return;
    }

    try {
      const result = mode === "format" ? await formatHtml(input) : minifyHtml(input);
      if (id !== runId.current) return;
      setOutput(result);
      setError("");
    } catch (e) {
      if (id !== runId.current) return;
      setError(prettierErrorMessage(e) ?? t("failedToProcess"));
      setOutput("");
    }
  };

  const handleReset = () => {
    setInput("");
    clearResult();
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          variant={mode === "format" ? "primary" : "secondary"}
          onClick={() => {
            setMode("format");
            clearResult();
          }}
          className="flex-1"
        >
          {t("format")}
        </Button>
        <Button
          variant={mode === "minify" ? "primary" : "secondary"}
          onClick={() => {
            setMode("minify");
            clearResult();
          }}
          className="flex-1"
        >
          {t("minify")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "format"
              ? "<div><p>Hello World</p></div>"
              : t("minifyPlaceholder")
          }
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "format" ? t("formatHtml") : t("minifyHtml")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div role="alert" className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-start gap-1 break-words">
            <MdClose className="w-4 h-4 mt-0.5 shrink-0" />
            <span className="min-w-0">{error}</span>
          </div>
        </div>
      )}

      {/* Output Section */}
      {output && !error && (
        <Textarea
          label={mode === "format" ? t("formattedHtml") : t("minifiedHtml")}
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

export const htmlFormatterConfig: ToolConfig = {
  id: "html-formatter",
  name: "HTML Formatter",
  description: "Format and beautify HTML code, or minify it for production",
  category: "formatters",
  component: HtmlFormatterTool,
  sections: [
    {
      title: "What is HTML Formatting?",
      content:
        "HTML formatting restructures HTML code to follow consistent indentation and line break patterns. This makes the code more readable and easier to maintain. Minification removes all unnecessary whitespace and comments to reduce file size for faster page loads.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Formatting parses the markup with Prettier and indents it by nesting level. Inline
            elements such as &lt;a&gt; and &lt;strong&gt; stay inside their line of text,
            &lt;pre&gt; content keeps its exact whitespace, and the code inside &lt;script&gt; and
            &lt;style&gt; is formatted as JavaScript and CSS. Minification removes comments and
            the whitespace a browser does not render, keeping one space between inline elements.
          </p>

          <h4 className="text-base font-semibold mb-2">Format vs Minify</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>
              <strong>Format:</strong> Adds indentation and line breaks for readability
            </li>
            <li>
              <strong>Minify:</strong> Removes comments and unrendered whitespace to reduce file size
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Void Elements</h4>
          <p className="text-sm">
            Elements like &lt;img&gt;, &lt;br&gt;, &lt;hr&gt;, &lt;input&gt;, and &lt;meta&gt; have
            no closing tag and don&apos;t increase the indentation level.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple structure",
      content: "<div><p>Hello World</p></div>",
      type: "code",
    },
    {
      title: "With attributes",
      content: '<div class="container"><a href="https://example.com">Link</a></div>',
      type: "code",
    },
    {
      title: "Complex nesting",
      content:
        '<html><head><title>Page</title></head><body><div><h1>Title</h1><p>Content</p></div></body></html>',
      type: "code",
    },
  ],
  codeSnippet: `// npm install prettier

import { format } from 'prettier/standalone';
import * as htmlPlugin from 'prettier/plugins/html';
import * as babelPlugin from 'prettier/plugins/babel';
import * as estreePlugin from 'prettier/plugins/estree';
import * as postcssPlugin from 'prettier/plugins/postcss';

async function formatHtml(html: string): Promise<string> {
  // The babel, estree and postcss plugins format <script> and <style> contents.
  return format(html, {
    parser: 'html',
    plugins: [htmlPlugin, babelPlugin, estreePlugin, postcssPlugin],
  });
}

// Minify: drop comments and only the whitespace a browser would not render.
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const BLOCK = new Set(['html', 'head', 'body', 'div', 'p', 'ul', 'ol', 'li', 'main',
  'section', 'article', 'header', 'footer', 'nav', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'table', 'tr', 'td', 'th', 'pre', 'form', 'hr']);
// A comment, a declaration, a tag (quoted attribute values may contain '>') or text.
const TOKEN = /<!--[\\s\\S]*?(?:-->|$)|<[!?][^>]*>?|<\\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^>"'])*>?|[^<]+|</y;

type Token = { text: string; tag?: string; block?: boolean };

function minifyHtml(html: string): string {
  const tokens: Token[] = [];
  let i = 0;
  while (i < html.length) {
    TOKEN.lastIndex = i;
    const part = TOKEN.exec(html)![0];
    i += part.length;
    if (part.startsWith('<!--')) continue;
    const name = /^<\\/?([a-zA-Z][^\\s/>]*)/.exec(part)?.[1].toLowerCase();
    const tag = name ?? (/^<[!?]/.test(part) ? '!' : undefined);
    tokens.push({ text: part, tag, block: tag === '!' || BLOCK.has(name ?? '') });
    if (name && !part.startsWith('</') && RAW.has(name)) {
      // Script, style, textarea and title bodies are copied as they are.
      const close = html.toLowerCase().indexOf(\`</\${name}\`, i);
      const end = close === -1 ? html.length : close;
      tokens.push({ text: html.slice(i, end), tag: 'raw' });
      i = end;
    }
  }

  let out = '';
  let pre = 0;
  tokens.forEach((token, index) => {
    if (token.tag === 'pre') pre += token.text.startsWith('</') ? -1 : 1;
    if (token.tag || pre > 0) {
      out += token.text;
      return;
    }
    // Text: collapse whitespace runs, and drop them next to block-level tags.
    const prev = tokens[index - 1];
    const next = tokens[index + 1];
    let text = token.text.replace(/[ \\t\\n\\r\\f]+/g, ' ');
    if (!prev || prev.block) text = text.trimStart();
    if (!next || next.block) text = text.trimEnd();
    out += text;
  });
  return out;
}

// Example usage
const html = '<!-- nav -->\\n<p>\\n  <b>Bold</b> <i>italic</i>\\n</p>\\n<pre>a\\n   b</pre>';

console.log(await formatHtml(html));
// <!-- nav -->
// <p><b>Bold</b> <i>italic</i></p>
// <pre>
// a
//    b</pre>

console.log(minifyHtml(html));
// <p><b>Bold</b> <i>italic</i></p><pre>a
//    b</pre>

console.log(minifyHtml('<script>if (a<b) go()</script>\\n<p>x</p>'));
// <script>if (a<b) go()</script><p>x</p>`,
  references: [
    {
      title: "MDN: HTML Elements Reference",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Element",
    },
    {
      title: "W3C HTML Validator",
      url: "https://validator.w3.org/",
    },
    {
      title: "HTML Best Practices",
      url: "https://www.w3schools.com/html/html5_syntax.asp",
    },
  ],
};
