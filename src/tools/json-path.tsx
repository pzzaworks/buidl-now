"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { findAll, JSONPathError, type JSONValue } from "json-p3";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";
import { MdCheck, MdClose } from "react-icons/md";

// RFC 9535 queries start with "$". The tool also accepts a path written without
// it (store.name, [0], ..price) and adds the root before evaluating.
function toJsonPathQuery(path: string): string {
  if (path.startsWith("$")) return path;
  if (path.startsWith("[") || path.startsWith(".")) return `$${path}`;
  return `$.${path}`;
}

export function JsonPathTool() {
  const t = useTranslations("toolUI.json-path");
  const [jsonInput, setJsonInput] = useState("");
  const [pathExpression, setPathExpression] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [matchCount, setMatchCount] = useState<number | null>(null);

  const showError = (message: string) => {
    setError(message);
    setResult("");
    setMatchCount(null);
  };

  const handleExtract = () => {
    if (!jsonInput) {
      showError(t("errEnterJson"));
      return;
    }

    const path = pathExpression.trim();
    if (!path) {
      showError(t("errEnterPath"));
      return;
    }

    let parsed: JSONValue;
    try {
      parsed = JSON.parse(jsonInput);
    } catch (e) {
      showError(e instanceof Error ? e.message : t("invalidJson"));
      return;
    }

    let matches: JSONValue[];
    try {
      // json-p3 evaluates RFC 9535 strictly: a syntax error, an unknown function
      // or a badly typed filter throws instead of quietly matching nothing.
      matches = findAll(toJsonPathQuery(path), parsed);
    } catch (e) {
      // JSONPathError covers syntax, name and type errors as well as documents
      // nested too deeply for recursive descent.
      showError(t("pathError", { detail: e instanceof JSONPathError ? e.message : String(e) }));
      return;
    }

    setMatchCount(matches.length);
    setError("");
    if (matches.length === 0) {
      setResult(t("noMatches"));
    } else if (matches.length === 1) {
      setResult(JSON.stringify(matches[0], null, 2));
    } else {
      setResult(JSON.stringify(matches, null, 2));
    }
  };

  const handleReset = () => {
    setJsonInput("");
    setPathExpression("");
    setResult("");
    setError("");
    setMatchCount(null);
  };

  return (
    <div className="space-y-6">
      {/* JSON Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("jsonDataLabel")}</Label>
        <Textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder='{"store":{"books":[{"title":"Book 1","price":10},{"title":"Book 2","price":15}]}}'
          className="font-mono min-h-[200px]"
        />
      </div>

      {/* Path Expression */}
      <div>
        <Label className="mb-2 block text-sm">{t("pathLabel")}</Label>
        <Input
          value={pathExpression}
          onChange={(e) => setPathExpression(e.target.value)}
          placeholder={t("pathPlaceholder")}
          className="font-mono"
        />
        <p className="text-xs text-muted-foreground mt-1">
          {t("examplesLabel")} {"$.property, $[0], $.array[*], $..recursive, $[0:2], $[0,2], $[?@.price < 10]"}
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button onClick={handleExtract} variant="primary" className="flex-1">
          {t("extract")}
        </Button>
        <Button onClick={handleReset} className="sm:flex-none">
          {t("reset")}
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1">
            <MdClose className="w-4 h-4" /> {error}
          </div>
        </div>
      )}

      {/* Match Count */}
      {matchCount !== null && !error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-green-50)] border-green-500/30 text-[var(--color-green-500)]">
          <div className="text-sm font-medium flex items-center gap-1">
            <MdCheck className="w-4 h-4" /> {t("matchesFound", { count: matchCount })}
          </div>
        </div>
      )}

      {/* Result */}
      {result && !error && (
        <Textarea
          label={t("extractedValues")}
          value={result}
          readOnly
          showCopy
          className="font-mono min-h-[150px] bg-[var(--color-gray-0)]"
        />
      )}
    </div>
  );
}

export const jsonPathConfig: ToolConfig = {
  id: "json-path",
  name: "JSON Path Finder",
  description: "Find and extract values from JSON using path expressions",
  category: "utilities",
  component: JsonPathTool,
  sections: [
    {
      title: "What is JSON Path?",
      content:
        "JSON Path is a query language for JSON, similar to XPath for XML. It allows you to navigate and extract data from JSON documents using path expressions. This tool helps you test and validate your JSON path expressions.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Path Syntax</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">$</code> - Root element</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">.property</code> - Child property</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[0]</code> - Array index</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[*]</code> - All elements</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">..</code> - Recursive descent</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[0:2]</code> - Array slice</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[-1]</code> - Last element</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[0:4:2]</code> - Slice with a step</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[0,2]</code> - Union of several selectors</li>
            <li><code className="bg-[var(--color-gray-100)] px-1 rounded">[?@.price &lt; 10]</code> - Filter expression</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Common Use Cases</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Extract specific fields from API responses</li>
            <li>Query nested data structures</li>
            <li>Test path expressions before using in code</li>
            <li>Debug JSON data extraction</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple property access",
      content: '$.store.name or store.name',
      type: "code",
    },
    {
      title: "Array indexing",
      content: '$.items[0] or $.items[-1] (last item)',
      type: "code",
    },
    {
      title: "Wildcard selection",
      content: '$.books[*].title (all book titles)',
      type: "code",
    },
    {
      title: "Recursive descent",
      content: '$..price (all price fields at any depth)',
      type: "code",
    },
  ],
  codeSnippet: `// npm install json-p3
import { findAll, JSONPathError } from 'json-p3';

const data = {
  store: {
    books: [
      { title: 'Book 1', price: 10 },
      { title: 'Book 2', price: 15 },
      { title: 'Book 3', price: 20 }
    ],
    name: 'My Bookstore'
  }
};

console.log(findAll('$.store.name', data));
// Output: ['My Bookstore']

console.log(findAll('$.store.books[0,2].title', data));
// Output: ['Book 1', 'Book 3']

console.log(findAll('$.store.books[?@.price < 15].title', data));
// Output: ['Book 1']

// Invalid queries throw instead of returning an empty list
try {
  findAll('$.store.books.0', data);
} catch (error) {
  if (error instanceof JSONPathError) console.error(error.message);
}`,
  references: [
    {
      title: "JSONPath - XPath for JSON",
      url: "https://goessner.net/articles/JsonPath/",
    },
    {
      title: "RFC 9535: JSONPath",
      url: "https://www.rfc-editor.org/rfc/rfc9535",
    },
    {
      title: "JMESPath",
      url: "https://jmespath.org/",
    },
  ],
};
