"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";
import { formatWithPrettier, prettierErrorMessage } from "@/lib/prettier";

/**
 * Formats JavaScript or TypeScript with Prettier. The TypeScript parser also reads
 * plain JavaScript and JSX; Babel is the fallback for syntax only it knows, such as
 * Flow annotations. When both fail, the TypeScript parser's error is reported.
 */
export async function formatJs(code: string): Promise<string> {
  try {
    return await formatWithPrettier(code, "typescript");
  } catch (typescriptError) {
    try {
      return await formatWithPrettier(code, "babel");
    } catch {
      throw typescriptError;
    }
  }
}

/**
 * Minifies JavaScript with Terser's default, safe settings: comments and whitespace
 * are removed, local names are shortened and simple expressions are compressed.
 * Top-level names are kept, so the result can still be used from other scripts.
 *
 * Terser is pinned to 5.49: 5.50 added experimental TypeScript stripping, and with it
 * switched off the parser loops forever on input such as `type X`; switched on, it
 * misreads valid JavaScript such as `a < b > (c)` as a generic call. TypeScript is
 * therefore rejected here with a syntax error.
 */
export async function minifyJs(code: string): Promise<string> {
  const { minify } = await import("terser");
  try {
    const result = await minify(code);
    return result.code ?? "";
  } catch (error) {
    // Terser's parse errors carry a 1-based line and a 0-based column.
    if (error instanceof Error && "line" in error && "col" in error) {
      const { line, col } = error;
      if (typeof line === "number" && typeof col === "number") {
        throw new Error(`${error.message} (${line}:${col + 1})`);
      }
    }
    throw error;
  }
}

export function JsFormatterTool() {
  const t = useTranslations("toolUI.js-formatter");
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
      const result = mode === "format" ? await formatJs(input) : await minifyJs(input);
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
              ? "const greeting = 'Hello'; function sayHello() { console.log(greeting); }"
              : t("minifyPlaceholder")
          }
          rows={10}
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "format" ? t("formatCode") : t("minifyCode")}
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
          label={mode === "format" ? t("formattedCode") : t("minifiedCode")}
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

export const jsFormatterConfig: ToolConfig = {
  id: "js-formatter",
  name: "JavaScript/TypeScript Formatter",
  description: "Format and beautify JavaScript or TypeScript code, or minify it for production",
  category: "formatters",
  component: JsFormatterTool,
  sections: [
    {
      title: "What is JavaScript/TypeScript Formatting?",
      content:
        "JavaScript and TypeScript formatting restructures code to follow consistent style guidelines. It adds proper indentation, line breaks, and spacing to make code more readable. Minification does the opposite, removing all unnecessary characters to reduce file size for production.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Formatting parses your code with Prettier and prints it again in Prettier&apos;s
            default style. Minification parses it with Terser, which removes comments and
            whitespace, shortens local variable names and compresses simple expressions. Both
            read strings, template literals, regular expressions and semicolon-free code
            correctly, and both report syntax errors with their line and column.
          </p>

          <h4 className="text-base font-semibold mb-2">Format vs Minify</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>
              <strong>Format:</strong> Makes JavaScript, TypeScript or JSX readable with consistent
              indentation and spacing
            </li>
            <li>
              <strong>Minify:</strong> Produces the smallest equivalent JavaScript for production
              deployment
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Best Practices</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Use formatting during development for readability</li>
            <li>Use minification for production builds</li>
            <li>Consistent formatting improves code reviews</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple function",
      content: "function greet(name){return 'Hello, '+name+'!';}",
      type: "code",
    },
    {
      title: "Arrow function with object",
      content: "const user={name:'John',age:30};const getUser=()=>user;",
      type: "code",
    },
    {
      title: "Class definition",
      content:
        "class Person{constructor(name){this.name=name;}greet(){console.log('Hello, '+this.name);}}",
      type: "code",
    },
  ],
  codeSnippet: `// npm install prettier terser

import { format } from 'prettier/standalone';
import * as typescriptPlugin from 'prettier/plugins/typescript';
import * as estreePlugin from 'prettier/plugins/estree';
import { minify } from 'terser';

async function formatJs(code: string): Promise<string> {
  // The TypeScript parser also reads plain JavaScript and JSX.
  return format(code, {
    parser: 'typescript',
    plugins: [typescriptPlugin, estreePlugin],
  });
}

async function minifyJs(code: string): Promise<string> {
  // Default options: remove comments and whitespace, shorten local names,
  // compress simple expressions, keep top-level names.
  const result = await minify(code);
  return result.code ?? '';
}

// Example usage
const code = 'function greet(name){return "Hello, "+name+"!";}';

console.log(await formatJs(code));
// function greet(name) {
//   return "Hello, " + name + "!";
// }

console.log(await minifyJs(code));
// function greet(e){return"Hello, "+e+"!"}`,
  references: [
    {
      title: "Prettier - Code Formatter",
      url: "https://prettier.io/",
    },
    {
      title: "Terser - JavaScript minifier",
      url: "https://terser.org/",
    },
    {
      title: "MDN: JavaScript Guide",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    },
  ],
};
