"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdCheck, MdClose } from "react-icons/md";

const JSON_WHITESPACE = new Set([" ", "\t", "\n", "\r"]);

/**
 * Re-indents JSON text that `JSON.parse` has already accepted. It works on the
 * source tokens instead of a parse + stringify round trip, so every number,
 * string escape and duplicate key is kept exactly as written: a round trip would
 * round integers above 2^53 (token amounts, uint256 values) and rewrite escapes.
 * With an empty `indent` the result is minified onto one line.
 */
export function reformatJson(source: string, indent: string): string {
  const out: string[] = [];
  const newline = (depth: number) => (indent ? "\n" + indent.repeat(depth) : "");
  let depth = 0;
  let i = 0;

  while (i < source.length) {
    const ch = source[i];

    if (JSON_WHITESPACE.has(ch)) {
      i++;
    } else if (ch === '"') {
      // Copy the string verbatim, skipping over escaped characters.
      let end = i + 1;
      while (end < source.length && source[end] !== '"') {
        end += source[end] === "\\" ? 2 : 1;
      }
      out.push(source.slice(i, end + 1));
      i = end + 1;
    } else if (ch === "{" || ch === "[") {
      const close = ch === "{" ? "}" : "]";
      let next = i + 1;
      while (JSON_WHITESPACE.has(source[next])) next++;
      if (source[next] === close) {
        // Empty object or array stays on one line, like JSON.stringify.
        out.push(ch + close);
        i = next + 1;
      } else {
        depth++;
        out.push(ch + newline(depth));
        i++;
      }
    } else if (ch === "}" || ch === "]") {
      depth--;
      out.push(newline(depth) + ch);
      i++;
    } else if (ch === ",") {
      out.push("," + newline(depth));
      i++;
    } else if (ch === ":") {
      out.push(indent ? ": " : ":");
      i++;
    } else {
      // Number, true, false or null: copy up to the next delimiter.
      let end = i;
      while (end < source.length && !JSON_WHITESPACE.has(source[end]) && !",:]}".includes(source[end])) {
        end++;
      }
      out.push(source.slice(i, end));
      i = end;
    }
  }

  return out.join("");
}

export function JsonFormatterTool() {
  const t = useTranslations("toolUI.json-formatter");
  const [input, setInput] = useState("");
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [parsed, setParsed] = useState("");

  const handleFormat = () => {
    if (!input) {
      setIsValid(null);
      setError("");
      setParsed("");
      return;
    }

    try {
      // JSON.parse validates (and throws the browser's error message);
      // reformatJson then re-indents the accepted text without changing values.
      JSON.parse(input);
      setIsValid(true);
      setError("");
      setParsed(reformatJson(input, "  "));
    } catch (e) {
      setIsValid(false);
      setError(e instanceof Error ? e.message : t("invalidJson"));
      setParsed("");
    }
  };

  const handleMinify = () => {
    if (!input) {
      setIsValid(null);
      setError("");
      setParsed("");
      return;
    }

    try {
      JSON.parse(input);
      setIsValid(true);
      setError("");
      setParsed(reformatJson(input, ""));
    } catch (e) {
      setIsValid(false);
      setError(e instanceof Error ? e.message : t("invalidJson"));
      setParsed("");
    }
  };

  const handleReset = () => {
    setInput("");
    setIsValid(null);
    setError("");
    setParsed("");
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("jsonInputLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='{"name":"John","age":30}'
          className="font-mono min-h-[200px]"
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button onClick={handleFormat} variant="primary" className="flex-1">
          <span className="hidden sm:inline">{t("formatPretty")}</span>
          <span className="sm:hidden">{t("format")}</span>
        </Button>
        <Button onClick={handleMinify} variant="primary" className="flex-1 sm:flex-none">
          {t("minify")}
        </Button>
        <Button onClick={handleReset} className="sm:flex-none">
          {t("reset")}
        </Button>
      </div>

      {/* Validation Result */}
      {isValid !== null && (
        <div
          className={`p-3 rounded-[12px] border ${
            isValid
              ? "bg-[var(--color-green-50)] border-green-500/30 text-[var(--color-green-500)]"
              : "bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]"
          }`}
        >
          <div className="text-sm font-medium flex items-center gap-1">
            {isValid ? <><MdCheck className="w-4 h-4" /> {t("valid")}</> : <><MdClose className="w-4 h-4" /> {t("invalidPrefix")} {error}</>}
          </div>
        </div>
      )}

      {/* Parsed Output */}
      {parsed && (
        <Textarea
          label={t("formattedLabel")}
          value={parsed}
          readOnly
          showCopy
          className="font-mono min-h-[200px] bg-[var(--color-gray-0)]"
        />
      )}
    </div>
  );
}

export const jsonFormatterConfig: ToolConfig = {
  id: "json-formatter",
  name: "JSON Formatter",
  description: "Format, minify, and validate JSON data",
  category: "formatters",
  component: JsonFormatterTool,
  sections: [
    {
      title: "What is JSON?",
      content:
        "JSON (JavaScript Object Notation) is a lightweight data interchange format. It's easy for humans to read and write, and easy for machines to parse and generate. This tool helps you format (prettify), minify, and validate JSON data.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Formatting vs Minifying</h4>
          <p className="text-sm mb-4">
            Formatting (prettifying) makes JSON more readable by adding indentation and line breaks. Minifying removes all unnecessary whitespace to reduce file size. Both operations validate the JSON syntax and report errors if found.
          </p>

          <h4 className="text-base font-semibold mb-2">Common JSON Errors</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>Missing commas between properties</li>
            <li>Trailing commas (not allowed in JSON)</li>
            <li>Single quotes instead of double quotes</li>
            <li>Unquoted property names</li>
            <li>Comments (not allowed in standard JSON)</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">JSON Data Types</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>String: &quot;text&quot;</li>
            <li>Number: 123 or 123.45</li>
            <li>Boolean: true or false</li>
            <li>Null: null</li>
            <li>Array: [1, 2, 3]</li>
            <li>Object: &#123;&quot;key&quot;: &quot;value&quot;&#125;</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple object",
      content: '{"name":"John","age":30,"city":"New York"}',
      type: "code",
    },
    {
      title: "Array",
      content: '[1,2,3,4,5]',
      type: "code",
    },
    {
      title: "Nested structure",
      content: '{"user":{"name":"Jane","profile":{"age":25,"email":"jane@example.com"}}}',
      type: "code",
    },
  ],
  codeSnippet: `// No external dependencies needed - uses built-in JSON methods

interface ValidationResult {
  valid: boolean;
  error?: string;
  formatted?: string;
  minified?: string;
}

function validateAndFormatJson(jsonString: string): ValidationResult {
  try {
    const parsed = JSON.parse(jsonString);
    return {
      valid: true,
      formatted: JSON.stringify(parsed, null, 2),
      minified: JSON.stringify(parsed)
    };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Invalid JSON'
    };
  }
}

function formatJson(jsonString: string, spaces: number = 2): string {
  const parsed = JSON.parse(jsonString);
  return JSON.stringify(parsed, null, spaces);
}

function minifyJson(jsonString: string): string {
  const parsed = JSON.parse(jsonString);
  return JSON.stringify(parsed);
}

function isValidJson(jsonString: string): boolean {
  try {
    JSON.parse(jsonString);
    return true;
  } catch {
    return false;
  }
}

// Example usage
const unformattedJson = '{"name":"John Doe","age":30,"email":"john@example.com","hobbies":["reading","coding"]}';

console.log('Validating JSON...');
const result = validateAndFormatJson(unformattedJson);

if (result.valid) {
  console.log('Valid JSON!');

  console.log('\\nFormatted JSON:');
  console.log(result.formatted);

  console.log('\\nMinified JSON:');
  console.log(result.minified);
} else {
  console.log('Invalid JSON:', result.error);
}

// Example with invalid JSON
const invalidJson = '{"name": "John", age: 30}'; // Missing quotes around age
console.log('\\nValidating invalid JSON...');
console.log('Is valid:', isValidJson(invalidJson));

// Output:
// Validating JSON...
// Valid JSON!
//
// Formatted JSON:
// {
//   "name": "John Doe",
//   "age": 30,
//   "email": "john@example.com",
//   "hobbies": ["reading", "coding"]
// }
//
// Minified JSON:
// {"name":"John Doe","age":30,"email":"john@example.com","hobbies":["reading","coding"]}
//
// Validating invalid JSON...
// Is valid: false`,
  references: [
    {
      title: "JSON.org",
      url: "https://www.json.org/",
    },
    {
      title: "MDN: Working with JSON",
      url: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Objects/JSON",
    },
  ],
};
