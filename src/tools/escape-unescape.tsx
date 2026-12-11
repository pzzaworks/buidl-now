"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

export type EscapeMode = "json" | "js";

export type UnescapeResult =
  | { ok: true; text: string }
  | { ok: false; sequence: string; position: number };

const hex = (code: number, width: number) => code.toString(16).padStart(width, "0");

/**
 * Escapes text for the inside of a JSON string (RFC 8259): backslash, double
 * quote and control characters. Single quotes and other characters are valid
 * JSON as they are, so they stay unchanged.
 */
function escapeJson(input: string): string {
  return JSON.stringify(input).slice(1, -1);
}

const JS_ESCAPES: Record<string, string> = {
  "\\": "\\\\",
  '"': '\\"',
  "'": "\\'",
  "\b": "\\b",
  "\t": "\\t",
  "\n": "\\n",
  "\v": "\\v",
  "\f": "\\f",
  "\r": "\\r",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Escapes text for a JavaScript string literal in either '...' or "..." quotes.
 * Other control characters become \xHH; everything else stays as typed.
 */
function escapeJs(input: string): string {
  return input.replace(/[\\"'\x00-\x1f\x7f\u2028\u2029]/g, (char) =>
    JS_ESCAPES[char] ?? `\\x${hex(char.charCodeAt(0), 2)}`,
  );
}

export function escapeString(input: string, mode: EscapeMode): string {
  return mode === "json" ? escapeJson(input) : escapeJs(input);
}

const JSON_SIMPLE: Record<string, string> = {
  '"': '"',
  "\\": "\\",
  "/": "/",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
};

const JS_SIMPLE: Record<string, string> = {
  "'": "'",
  '"': '"',
  "\\": "\\",
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
  v: "\v",
};

const HEX4 = /^[0-9a-fA-F]{4}$/;
const HEX2 = /^[0-9a-fA-F]{2}$/;

/**
 * Turns escape sequences back into characters in a single left-to-right pass,
 * so `\\n` is a backslash followed by "n", never a line break. Characters that
 * are not escaped, including real line breaks, are kept. A sequence the chosen
 * syntax does not define is reported with its 1-based position.
 */
export function unescapeString(input: string, mode: EscapeMode): UnescapeResult {
  let text = "";
  let i = 0;
  while (i < input.length) {
    const char = input[i];
    if (char !== "\\") {
      text += char;
      i++;
      continue;
    }
    const start = i;
    const next = input[i + 1];
    const fail = (length: number): UnescapeResult => ({
      ok: false,
      sequence: input.slice(start, start + length),
      position: start + 1,
    });
    if (next === undefined) return fail(1);

    const simple = (mode === "json" ? JSON_SIMPLE : JS_SIMPLE)[next];
    if (simple !== undefined) {
      text += simple;
      i += 2;
      continue;
    }

    if (next === "u") {
      if (mode === "js" && input[i + 2] === "{") {
        const close = input.indexOf("}", i + 3);
        const digits = close < 0 ? "" : input.slice(i + 3, close);
        const code = /^[0-9a-fA-F]+$/.test(digits) ? parseInt(digits, 16) : NaN;
        if (!(code <= 0x10ffff)) return fail(close < 0 ? 3 : close - start + 1);
        text += String.fromCodePoint(code);
        i = close + 1;
        continue;
      }
      const digits = input.slice(i + 2, i + 6);
      if (!HEX4.test(digits)) return fail(2 + digits.length);
      text += String.fromCharCode(parseInt(digits, 16));
      i += 6;
      continue;
    }

    if (mode === "json") return fail(2);

    // JavaScript-only sequences.
    if (next === "x") {
      const digits = input.slice(i + 2, i + 4);
      if (!HEX2.test(digits)) return fail(2 + digits.length);
      text += String.fromCharCode(parseInt(digits, 16));
      i += 4;
      continue;
    }
    if (next === "0" && !/[0-9]/.test(input[i + 2] ?? "")) {
      text += "\0";
      i += 2;
      continue;
    }
    // Legacy octal escapes are a syntax error in strict-mode JavaScript.
    if (/[0-9]/.test(next)) return fail(2);
    // A backslash before a line break is a line continuation and adds nothing.
    if (next === "\r" && input[i + 2] === "\n") {
      i += 3;
      continue;
    }
    if (next === "\n" || next === "\r" || next === "\u2028" || next === "\u2029") {
      i += 2;
      continue;
    }
    // Any other escaped character stands for itself, as in "\a" -> "a".
    const escaped = String.fromCodePoint(input.codePointAt(i + 1)!);
    text += escaped;
    i += 1 + escaped.length;
  }
  return { ok: true, text };
}

export function EscapeUnescapeTool() {
  const t = useTranslations("toolUI.escape-unescape");
  const [mode, setMode] = useState<EscapeMode>("json");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<{ sequence: string; position: number } | null>(null);

  const handleEscape = () => {
    setError(null);
    setOutput(escapeString(input, mode));
  };

  const handleUnescape = () => {
    const result = unescapeString(input, mode);
    if (result.ok) {
      setError(null);
      setOutput(result.text);
    } else {
      setOutput("");
      setError({ sequence: result.sequence, position: result.position });
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  const changeMode = (next: EscapeMode) => {
    setMode(next);
    setOutput("");
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Mode */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <Button
            variant={mode === "json" ? "primary" : "secondary"}
            onClick={() => changeMode("json")}
            className="flex-1"
          >
            {t("modeJson")}
          </Button>
          <Button
            variant={mode === "js" ? "primary" : "secondary"}
            onClick={() => changeMode("js")}
            className="flex-1"
          >
            {t("modeJs")}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {mode === "json" ? t("modeJsonHint") : t("modeJsHint")}
        </p>
      </div>

      {/* Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("inputPlaceholder")}
          className="min-h-[150px]"
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button onClick={handleEscape} className="flex-1" variant="primary">
          {t("escape")}
        </Button>
        <Button onClick={handleUnescape} className="flex-1 sm:flex-none">
          {t("unescape")}
        </Button>
        <Button onClick={handleReset} className="sm:flex-none">
          {t("reset")}
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)] text-sm"
        >
          {t("invalidEscape", { sequence: error.sequence, position: error.position })}
        </div>
      )}

      {/* Output */}
      {output && (
        <Textarea
          label={t("output")}
          value={output}
          readOnly
          showCopy
          className="min-h-[150px] bg-[var(--color-gray-0)]"
        />
      )}
    </div>
  );
}

export const escapeUnescapeConfig: ToolConfig = {
  id: "escape-unescape",
  name: "Escape / Unescape",
  description: "Escape or unescape special characters in text",
  category: "text",
  component: EscapeUnescapeTool,
  sections: [
    {
      title: "What are Escape Sequences?",
      content:
        "Escape sequences are special character combinations that represent characters which cannot be directly typed or would have special meaning in text. They start with a backslash (\\) followed by a character code, allowing you to include special characters like newlines, tabs, and quotes in strings.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Escaping replaces special characters with their escape sequence equivalents (e.g., a newline becomes \\n). Unescaping reverses this process, converting escape sequences back into their actual characters. This is essential for programming when you need to include special characters in strings, especially for JSON, JavaScript, or text containing quotes and line breaks.
          </p>

          <h4 className="text-base font-semibold mb-2">Common Escape Sequences</h4>
          <ul className="list-disc list-inside space-y-1 font-mono text-sm">
            <li>\\n: Newline</li>
            <li>\\r: Carriage return</li>
            <li>\\t: Tab</li>
            <li>\\&quot;: Double quote</li>
            <li>\\&apos;: Single quote (JavaScript only, not valid in JSON)</li>
            <li>\\\\: Backslash</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Newline escape",
      content: 'Line 1\nLine 2 → Line 1\\nLine 2',
      type: "code",
    },
    {
      title: "Quote escape",
      content: 'He said "Hello" → He said \\"Hello\\"',
      type: "code",
    },
  ],
  codeSnippet: `// Escape text for the inside of a JSON string
function escapeJson(input: string): string {
  return JSON.stringify(input).slice(1, -1);
}

// Unescape the inside of a JSON string (throws on invalid escapes)
function unescapeJson(input: string): string {
  return JSON.parse(\`"\${input}"\`);
}

// Example usage
const original = \`Line 1
He said "Hello", it's fine\`;

const escaped = escapeJson(original);
console.log('Escaped:', escaped);
// Output: Line 1\\nHe said \\"Hello\\", it's fine

const unescaped = unescapeJson(escaped);
console.log(unescaped === original); // true`,
  references: [
    {
      title: "Escape Sequences - MDN",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String#escape_sequences",
    },
  ],
};
