"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";
import { formatWithPrettier, prettierErrorMessage } from "@/lib/prettier";
import { minifyCss } from "@/lib/css-minify";

/** Formats CSS with Prettier, which parses it first and reports syntax errors. */
export function formatCss(css: string): Promise<string> {
  return formatWithPrettier(css, "css");
}

export function CssFormatterTool() {
  const t = useTranslations("toolUI.css-formatter");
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
      const result = mode === "format" ? await formatCss(input) : minifyCss(input);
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
        <Label className="mb-2 block text-sm">{t("cssInputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "format"
              ? t("formatPlaceholder")
              : t("minifyPlaceholder")
          }
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "format" ? t("format") : t("minify")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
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
          label={mode === "format" ? t("formattedLabel") : t("minifiedLabel")}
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

export const cssFormatterConfig: ToolConfig = {
  id: "css-formatter",
  name: "CSS Formatter/Minifier",
  description: "Format or minify CSS stylesheets",
  category: "formatters",
  component: CssFormatterTool,
  sections: [
    {
      title: "What is CSS?",
      content:
        "CSS (Cascading Style Sheets) is a stylesheet language used to describe the presentation of HTML documents. It controls layout, colors, fonts, and overall visual appearance of web pages.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Formatting parses the stylesheet with Prettier and prints it again with one
            declaration per line, nested blocks indented by two spaces and a space after each
            colon. Strings, url() values and comments are kept as written, and invalid CSS is
            reported with the line and column of the error. Minifying walks the stylesheet token
            by token, removing comments and the whitespace CSS ignores, while strings, url()
            values and meaningful spaces such as the descendant combinator stay intact.
          </p>

          <h4 className="text-base font-semibold mb-2">Format vs Minify</h4>
          <p className="text-sm">
            Formatting makes CSS more readable by adding proper indentation and line breaks. Minifying removes comments and unneeded whitespace to reduce file size for production.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple CSS rule",
      content: "body { margin: 0; padding: 0; font-family: Arial; }",
      type: "code",
    },
    {
      title: "Multiple selectors",
      content: ".container { width: 100%; max-width: 1200px; } .header { background: blue; }",
      type: "code",
    },
    {
      title: "With comments",
      content: "/* Main styles */ body { color: #333; } /* Footer */ .footer { margin-top: 20px; }",
      type: "code",
    },
  ],
  codeSnippet: `// npm install prettier

import { format } from 'prettier/standalone';
import * as postcssPlugin from 'prettier/plugins/postcss';

async function formatCss(css: string): Promise<string> {
  // Parses the stylesheet first, so syntax errors are reported, not formatted.
  return format(css, { parser: 'css', plugins: [postcssPlugin] });
}

// Minify by walking the stylesheet token by token: strings, url() values and
// escapes are copied unchanged, comments are dropped, and whitespace is kept
// only where it separates tokens.
function minifyCss(css: string): string {
  const noSpaceBefore = new Set(['{', '}', ';', ',', ')', '>', '~', '!']);
  // No ':' in noSpaceBefore: '.list :first-child' differs from '.list:first-child'.
  const noSpaceAfter = new Set(['{', '}', ';', ',', '(', ':', '>', '~']);
  const isWord = (ch?: string) =>
    ch !== undefined && (/[\\w\\\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80);
  let out = '';
  let space = false;
  let comment = false;
  let i = 0;

  const emit = (text: string) => {
    const prev = out[out.length - 1];
    if (prev !== undefined) {
      if (space && !noSpaceAfter.has(prev) && !noSpaceBefore.has(text[0])) out += ' ';
      else if (!space && comment && isWord(prev) && isWord(text[0])) out += ' ';
    }
    space = comment = false;
    out += text;
  };

  while (i < css.length) {
    const ch = css[i];
    if (/\\s/.test(ch)) {
      space = true;
      i++;
    } else if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
      comment = true;
    } else if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== ch && css[j] !== '\\n') j += css[j] === '\\\\' ? 2 : 1;
      emit(css.slice(i, j + 1));
      i = j + 1;
    } else if (ch === '\\\\') {
      emit(css.slice(i, i + 2));
      i += 2;
    } else if (/^url\\(\\s*[^\\s"']/i.test(css.slice(i)) && !isWord(css[i - 1])) {
      const close = css.indexOf(')', i);
      const end = close === -1 ? css.length : close;
      emit(\`url(\${css.slice(i + 4, end).trim()})\`);
      i = end + 1;
    } else {
      emit(ch);
      i++;
    }
  }
  return out;
}

// Example usage
const css = '.list :first-child { margin: 0 } a::before { content: "a;b" }';

console.log(await formatCss(css));
// .list :first-child {
//   margin: 0;
// }
// a::before {
//   content: "a;b";
// }

console.log(minifyCss(css));
// .list :first-child{margin:0}a::before{content:"a;b"}`,
  references: [
    {
      title: "MDN: CSS Basics",
      url: "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/CSS_basics",
    },
    {
      title: "W3C CSS Specifications",
      url: "https://www.w3.org/Style/CSS/",
    },
  ],
};
