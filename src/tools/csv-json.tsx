"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdSwapVert } from "react-icons/md";

type DelimiterType = "comma" | "semicolon" | "tab";

// A conversion error the UI shows in the visitor's language; `code` is its catalog key.
class CsvJsonError extends Error {
  constructor(readonly code: "errorCsvEmpty" | "errorJsonNotArray" | "errorJsonArrayEmpty") {
    super(code);
  }
}

// CSV to JSON converter
function csvToJson(
  csv: string,
  delimiter: DelimiterType,
  hasHeaders: boolean
): string {
  if (!csv.trim()) {
    throw new CsvJsonError("errorCsvEmpty");
  }

  const delimiterChar =
    delimiter === "comma" ? "," : delimiter === "semicolon" ? ";" : "\t";

  const lines = csv.trim().split("\n");
  if (lines.length === 0) {
    throw new CsvJsonError("errorCsvEmpty");
  }

  // Parse a CSV line (handles quoted values)
  function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          current += '"';
          i++; // Skip next quote
        } else {
          // Toggle quote state
          inQuotes = !inQuotes;
        }
      } else if (char === delimiterChar && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  const firstLine = parseCsvLine(lines[0]);
  const headers = hasHeaders
    ? firstLine
    : firstLine.map((_, i) => `column${i + 1}`);

  const dataLines = hasHeaders ? lines.slice(1) : lines;
  const jsonArray = dataLines.map((line) => {
    const values = parseCsvLine(line);
    const obj: Record<string, string> = {};

    headers.forEach((header, index) => {
      obj[header] = values[index] || "";
    });

    return obj;
  });

  return JSON.stringify(jsonArray, null, 2);
}

// JSON to CSV converter
function jsonToCsv(json: string, delimiter: DelimiterType): string {
  const data = JSON.parse(json);

  if (!Array.isArray(data)) {
    throw new CsvJsonError("errorJsonNotArray");
  }

  if (data.length === 0) {
    throw new CsvJsonError("errorJsonArrayEmpty");
  }

  const delimiterChar =
    delimiter === "comma" ? "," : delimiter === "semicolon" ? ";" : "\t";

  // Get all unique keys from all objects
  const allKeys = new Set<string>();
  data.forEach((item) => {
    if (typeof item === "object" && item !== null) {
      Object.keys(item).forEach((key) => allKeys.add(key));
    }
  });

  const headers = Array.from(allKeys);

  // Escape CSV value if needed
  function escapeCsvValue(value: any): string {
    const str = String(value ?? "");
    if (
      str.includes(delimiterChar) ||
      str.includes('"') ||
      str.includes("\n")
    ) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  // Build CSV
  const csvLines: string[] = [];

  // Add headers
  csvLines.push(headers.map(escapeCsvValue).join(delimiterChar));

  // Add data rows
  data.forEach((item) => {
    const row = headers.map((header) => {
      const value = typeof item === "object" ? item[header] : "";
      return escapeCsvValue(value);
    });
    csvLines.push(row.join(delimiterChar));
  });

  return csvLines.join("\n");
}

export function CsvJsonTool() {
  const t = useTranslations("toolUI.csv-json");
  const [csvInput, setCsvInput] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [delimiter, setDelimiter] = useState<DelimiterType>("comma");
  const [hasHeaders, setHasHeaders] = useState(true);
  const [error, setError] = useState("");
  const [lastEdited, setLastEdited] = useState<"csv" | "json" | null>(null);

  // Own validation errors are translated; parser errors (JSON.parse) pass through.
  const conversionError = (e: unknown, fallbackKey: "errorInvalidCsv" | "errorInvalidJson") => {
    if (e instanceof CsvJsonError) return t(e.code);
    return e instanceof Error ? e.message : t(fallbackKey);
  };

  // Converts from the side last typed in, with the given options. Called from the change
  // handlers rather than an effect, which rendered every keystroke and option change twice.
  const convert = (
    side: "csv" | "json" | null,
    csv: string,
    json: string,
    nextDelimiter: DelimiterType,
    nextHasHeaders: boolean
  ) => {
    if (side === "csv" && csv) {
      try {
        setJsonInput(csvToJson(csv, nextDelimiter, nextHasHeaders));
        setError("");
      } catch (e) {
        setError(conversionError(e, "errorInvalidCsv"));
      }
    } else if (side === "json" && json) {
      try {
        setCsvInput(jsonToCsv(json, nextDelimiter));
        setError("");
      } catch (e) {
        setError(conversionError(e, "errorInvalidJson"));
      }
    }
  };

  const handleCsvChange = (value: string) => {
    setCsvInput(value);
    setLastEdited("csv");
    convert("csv", value, jsonInput, delimiter, hasHeaders);
  };

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    setLastEdited("json");
    convert("json", csvInput, value, delimiter, hasHeaders);
  };

  const changeDelimiter = (next: DelimiterType) => {
    setDelimiter(next);
    convert(lastEdited, csvInput, jsonInput, next, hasHeaders);
  };

  const changeHasHeaders = (next: boolean) => {
    setHasHeaders(next);
    convert(lastEdited, csvInput, jsonInput, delimiter, next);
  };

  const handleSwap = () => {
    const tempCsv = csvInput;
    const tempJson = jsonInput;
    setCsvInput(tempJson);
    setJsonInput(tempCsv);
    setLastEdited(null);
  };

  return (
    <div className="space-y-4">
      {/* Options */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-[12px] border border-border bg-card">
        <div className="flex-1">
          <Label className="mb-2 block text-sm">{t("delimiter")}</Label>
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={() => changeDelimiter("comma")}
              variant={delimiter === "comma" ? "primary" : "secondary"}
              size="sm"
            >
              {t("comma")}
            </Button>
            <Button
              onClick={() => changeDelimiter("semicolon")}
              variant={delimiter === "semicolon" ? "primary" : "secondary"}
              size="sm"
            >
              {t("semicolon")}
            </Button>
            <Button
              onClick={() => changeDelimiter("tab")}
              variant={delimiter === "tab" ? "primary" : "secondary"}
              size="sm"
            >
              {t("tab")}
            </Button>
          </div>
        </div>
        <div className="flex-1">
          <Label className="mb-2 block text-sm">{t("firstRow")}</Label>
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={() => changeHasHeaders(true)}
              variant={hasHeaders ? "primary" : "secondary"}
              size="sm"
            >
              {t("containsHeaders")}
            </Button>
            <Button
              onClick={() => changeHasHeaders(false)}
              variant={!hasHeaders ? "primary" : "secondary"}
              size="sm"
            >
              {t("noHeaders")}
            </Button>
          </div>
        </div>
      </div>

      {/* CSV Input */}
      <Textarea
        label="CSV"
        value={csvInput}
        onChange={(e) => handleCsvChange(e.target.value)}
        placeholder="name,age,city&#10;John,30,New York&#10;Jane,25,London"
        className="font-mono text-sm"
        rows={8}
      />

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

      {/* JSON Input */}
      <Textarea
        label="JSON"
        value={jsonInput}
        onChange={(e) => handleJsonChange(e.target.value)}
        placeholder='[{"name":"John","age":"30","city":"New York"}]'
        className="font-mono text-sm"
        rows={8}
      />
    </div>
  );
}

export const csvJsonConfig: ToolConfig = {
  id: "csv-json",
  name: "CSV ⇔ JSON Converter",
  description: "Convert between CSV and JSON formats",
  category: "converters",
  component: CsvJsonTool,
  sections: [
    {
      title: "What is CSV and JSON?",
      content:
        "CSV (Comma-Separated Values) is a simple tabular data format where each line represents a row and values are separated by delimiters. JSON (JavaScript Object Notation) represents data as arrays of objects with named properties, providing more structure and supporting nested data.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            CSV to JSON parses each line into an array, using the first row as property names (if headers enabled). Each subsequent row becomes a JSON object with those properties. JSON to CSV extracts all unique keys as headers, then maps each object&apos;s values to CSV rows, handling quotes for values containing delimiters or newlines.
          </p>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <p className="text-sm mb-4">
            CSV is commonly used for spreadsheet exports, data imports, and bulk data transfers. JSON is preferred for web APIs, configuration files, and modern data interchange. This tool helps convert between the two formats for different use cases.
          </p>

          <h4 className="text-base font-semibold mb-2">Delimiter Options</h4>
          <p className="text-sm">
            Choose the delimiter that matches your CSV file: comma (,) for standard CSV, semicolon (;) for European formats, or tab for TSV files. The first row can be treated as headers or as data.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple CSV",
      content: 'name,age\nJohn,30\nJane,25 ⇔ [{"name":"John","age":"30"},{"name":"Jane","age":"25"}]',
      type: "code",
    },
    {
      title: "CSV with quotes",
      content: 'name,message\nJohn,"Hello, World"\nJane,"She said ""Hi"""',
      type: "text",
    },
    {
      title: "Semicolon delimiter",
      content: "name;age;city\nJohn;30;New York\nJane;25;London",
      type: "text",
    },
  ],
  codeSnippet: `// No npm packages needed - pure Node.js/TypeScript

type DelimiterType = 'comma' | 'semicolon' | 'tab';

function getDelimiterChar(delimiter: DelimiterType): string {
  switch (delimiter) {
    case 'comma': return ',';
    case 'semicolon': return ';';
    case 'tab': return '\\t';
  }
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

function csvToJson(csv: string, delimiter: DelimiterType, hasHeaders: boolean): string {
  const delimiterChar = getDelimiterChar(delimiter);
  const lines = csv.trim().split('\\n');

  if (lines.length === 0) {
    throw new Error('CSV input is empty');
  }

  const firstLine = parseCsvLine(lines[0], delimiterChar);
  const headers = hasHeaders
    ? firstLine
    : firstLine.map((_, i) => \`column\${i + 1}\`);

  const dataLines = hasHeaders ? lines.slice(1) : lines;
  const jsonArray = dataLines.map(line => {
    const values = parseCsvLine(line, delimiterChar);
    const obj: Record<string, string> = {};

    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });

    return obj;
  });

  return JSON.stringify(jsonArray, null, 2);
}

function escapeCsvValue(value: any, delimiter: string): string {
  const str = String(value ?? '');
  if (str.includes(delimiter) || str.includes('"') || str.includes('\\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function jsonToCsv(json: string, delimiter: DelimiterType): string {
  const data = JSON.parse(json);

  if (!Array.isArray(data)) {
    throw new Error('JSON must be an array of objects');
  }

  if (data.length === 0) {
    throw new Error('JSON array is empty');
  }

  const delimiterChar = getDelimiterChar(delimiter);

  // Get all unique keys
  const allKeys = new Set<string>();
  data.forEach(item => {
    if (typeof item === 'object' && item !== null) {
      Object.keys(item).forEach(key => allKeys.add(key));
    }
  });

  const headers = Array.from(allKeys);
  const csvLines: string[] = [];

  // Add headers
  csvLines.push(headers.map(h => escapeCsvValue(h, delimiterChar)).join(delimiterChar));

  // Add data rows
  data.forEach(item => {
    const row = headers.map(header => {
      const value = typeof item === 'object' ? item[header] : '';
      return escapeCsvValue(value, delimiterChar);
    });
    csvLines.push(row.join(delimiterChar));
  });

  return csvLines.join('\\n');
}

// Example usage
console.log('=== CSV to JSON ===');
const csvInput = \`name,age,city
John,30,New York
Jane,25,London
Bob,35,Paris\`;

const jsonResult = csvToJson(csvInput, 'comma', true);
console.log(jsonResult);

console.log('\\n=== JSON to CSV ===');
const jsonInput = JSON.stringify([
  { name: 'Alice', age: 28, city: 'Tokyo' },
  { name: 'Charlie', age: 32, city: 'Berlin' }
]);

const csvResult = jsonToCsv(jsonInput, 'comma');
console.log(csvResult);

console.log('\\n=== CSV with Special Characters ===');
const csvWithQuotes = \`name,message
John,"Hello, World!"
Jane,"She said ""Hi"""\`;

const jsonWithQuotes = csvToJson(csvWithQuotes, 'comma', true);
console.log(jsonWithQuotes);

console.log('\\n=== Semicolon Delimiter ===');
const csvSemicolon = \`name;age;country
John;30;USA
Jane;25;UK\`;

const jsonSemicolon = csvToJson(csvSemicolon, 'semicolon', true);
console.log(jsonSemicolon);

// Output:
// === CSV to JSON ===
// [
//   { "name": "John", "age": "30", "city": "New York" },
//   { "name": "Jane", "age": "25", "city": "London" },
//   { "name": "Bob", "age": "35", "city": "Paris" }
// ]
//
// === JSON to CSV ===
// name,age,city
// Alice,28,Tokyo
// Charlie,32,Berlin`,
  references: [
    {
      title: "CSV Format - RFC 4180",
      url: "https://datatracker.ietf.org/doc/html/rfc4180",
    },
    {
      title: "JSON.org",
      url: "https://www.json.org/",
    },
    {
      title: "CSV vs JSON",
      url: "https://www.geeksforgeeks.org/difference-between-json-and-csv/",
    },
  ],
};
