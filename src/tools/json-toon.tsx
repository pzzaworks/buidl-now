"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { decode as decodeToon, encode as encodeToon } from "@toon-format/toon";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdSwapVert, MdInfo } from "react-icons/md";

// Both directions use the reference implementation of the TOON specification (toon-format,
// spec 4.4): key order is kept, uniform arrays of objects become `key[N]{a,b}:` tables, arrays of
// primitives become `key[N]: a,b`, and the decoder runs in strict mode, so declared lengths, row
// widths and duplicate keys are checked.
function jsonToToon(json: string): string {
  const value: unknown = JSON.parse(json);
  return encodeToon(value);
}

function toonToJson(toon: string): string {
  return JSON.stringify(decodeToon(toon), null, 2);
}

type Direction = "json-to-toon" | "toon-to-json";

export function JsonToonTool() {
  const t = useTranslations("toolUI.json-toon");
  const [jsonInput, setJsonInput] = useState("");
  const [toonInput, setToonInput] = useState("");
  const [error, setError] = useState("");
  // Which field is the source: it is shown first, and Swap flips it.
  const [direction, setDirection] = useState<Direction>("json-to-toon");
  // Each side converts the other inside its change handler; an effect on both inputs rendered
  // every keystroke twice.

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    if (!value) {
      setError("");
      return;
    }
    try {
      setToonInput(jsonToToon(value));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorInvalidJson"));
    }
  };

  const handleToonChange = (value: string) => {
    setToonInput(value);
    if (!value) {
      setError("");
      return;
    }
    try {
      setJsonInput(toonToJson(value));
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? t("errorParseToon", { detail: e.message })
          : t("errorInvalidToon"),
      );
    }
  };

  // Swap turns the current output into the source and converts it again, so the other field is
  // rebuilt from it instead of receiving the raw text of the wrong format.
  const handleSwap = () => {
    if (direction === "json-to-toon") {
      setDirection("toon-to-json");
      handleToonChange(toonInput);
    } else {
      setDirection("json-to-toon");
      handleJsonChange(jsonInput);
    }
  };

  const jsonField = (
    <Textarea
      key="json"
      label="JSON"
      value={jsonInput}
      onChange={(e) => handleJsonChange(e.target.value)}
      placeholder='{"key": "value"}'
      className="font-mono text-sm"
      rows={8}
    />
  );

  const toonField = (
    <Textarea
      key="toon"
      label="TOON"
      value={toonInput}
      onChange={(e) => handleToonChange(e.target.value)}
      placeholder="key: value"
      className="font-mono text-sm"
      rows={8}
    />
  );

  return (
    <div className="space-y-4">
      {direction === "json-to-toon" ? jsonField : toonField}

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

      {direction === "json-to-toon" ? toonField : jsonField}

      {/* Info Box */}
      <div className="p-4 rounded-[12px] border bg-[var(--color-blue-50)] border-[var(--color-blue-500)]/30">
        <div className="font-semibold text-sm mb-2 flex items-center gap-2"><MdInfo className="w-5 h-5" /> {t("aboutTitle")}</div>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>{t("aboutTokens")}</li>
          <li>{t("aboutTabular")}</li>
          <li>{t("aboutIndentation")}</li>
          <li>{t("aboutMinimal")}</li>
        </ul>
      </div>
    </div>
  );
}

export const jsonToonConfig: ToolConfig = {
  id: "json-toon",
  name: "JSON to TOON",
  description: "Convert between JSON and TOON (Token-Oriented Object Notation) for efficient LLM communication. TOON reduces token count by 30-60% while maintaining accuracy.",
  category: "converters",
  component: JsonToonTool,
  sections: [
    {
      title: "What is TOON?",
      content:
        "TOON (Token-Oriented Object Notation) is a data format designed to make communication with Large Language Models (LLMs) more accurate and token-efficient. It typically achieves 30-60% fewer tokens on large uniform arrays compared to formatted JSON. TOON uses a tabular format where keys are declared once and values are listed as rows, similar to CSV but with richer type support. This makes it ideal for API responses, database results, and agentic systems where token cost matters.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            TOON optimizes JSON by using a tabular format for uniform arrays. Instead of repeating object keys for each array item, TOON declares the structure once using the format [length]&#123;keys&#125;: followed by comma-separated values. When converting JSON to TOON, uniform arrays are detected and transformed into this compact table format. When converting TOON back to JSON, the table structure is expanded into full JSON objects.
          </p>

          <div className="text-base font-semibold mb-2">Use Cases</div>
          <p className="text-sm mb-4">
            TOON is most effective for large arrays with uniform structure like API responses, database query results, and data tables. A typical shopping cart with 4 items can save 43% in tokens (~520 tokens in JSON vs ~295 in TOON).
          </p>

          <div className="text-base font-semibold mb-2">When NOT to Use</div>
          <p className="text-sm">
            Avoid TOON for deeply nested structures, non-uniform arrays, or small datasets where savings are minimal. Human readability should take priority over token efficiency in documentation and configuration files.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple array conversion",
      content: `JSON: [{"id":1,"name":"Alice"},{"id":2,"name":"Bob"}]
↓
TOON: [2]{id,name}:
  1,Alice
  2,Bob`,
      type: "code"
    },
    {
      title: "Shopping cart (43% token savings)",
      content: `JSON: {"items":[{"id":"A1","name":"iPhone","price":999},{"id":"A2","name":"MacBook","price":1999}]}
↓
TOON: items[2]{id,name,price}:
  A1,iPhone,999
  A2,MacBook,1999`,
      type: "code"
    }
  ],
  codeSnippet: `// npm install @toon-format/toon
// The reference implementation of the TOON specification.

import { encode, decode } from '@toon-format/toon';

function jsonToToon(jsonString: string): string {
  return encode(JSON.parse(jsonString));
}

function toonToJson(toonString: string): string {
  // Strict by default: declared lengths, row widths and duplicate keys are checked.
  return JSON.stringify(decode(toonString), null, 2);
}

// Example usage
const json = '{"users":[{"id":1,"name":"Ada"},{"id":2,"name":"Bob"}],"tags":["a","b"]}';
const toon = jsonToToon(json);
console.log(toon);
// users[2]{id,name}:
//   1,Ada
//   2,Bob
// tags[2]: a,b

console.log(toonToJson(toon));`,
  references: [
    {
      title: "TOON specification",
      url: "https://github.com/toon-format/spec/blob/main/SPEC.md"
    },
    {
      title: "TOON reference implementation",
      url: "https://github.com/toon-format/toon"
    }
  ]
};
