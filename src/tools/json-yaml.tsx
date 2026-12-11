"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdSwapVert } from "react-icons/md";
import { getYamlErrorDetails, parseYamlDocument, stringifyYaml } from "@/lib/yaml";

/** Which field sits on top and acts as the source. Both fields stay editable either way. */
type Direction = "json-to-yaml" | "yaml-to-json";

function jsonToYaml(json: string): string {
  return stringifyYaml(JSON.parse(json));
}

function yamlToJson(text: string): string {
  return JSON.stringify(parseYamlDocument(text), null, 2);
}

export function JsonYamlTool() {
  const t = useTranslations("toolUI.json-yaml");
  const [direction, setDirection] = useState<Direction>("json-to-yaml");
  const [jsonInput, setJsonInput] = useState("");
  const [yamlInput, setYamlInput] = useState("");
  const [error, setError] = useState("");
  const [errorSnippet, setErrorSnippet] = useState("");
  // Each side converts the other inside its change handler; an effect on both inputs rendered
  // every keystroke twice.

  const showError = (e: unknown, fallback: string) => {
    const details = getYamlErrorDetails(e);
    if (details) {
      setError(
        details.line !== undefined && details.column !== undefined
          ? t("errorAt", { line: details.line, column: details.column, reason: details.reason })
          : details.reason,
      );
      setErrorSnippet(details.snippet ?? "");
      return;
    }
    setError(e instanceof Error ? e.message : fallback);
    setErrorSnippet("");
  };

  const clearError = () => {
    setError("");
    setErrorSnippet("");
  };

  const convertJson = (value: string) => {
    if (!value.trim()) {
      setYamlInput("");
      clearError();
      return;
    }
    try {
      setYamlInput(jsonToYaml(value));
      clearError();
    } catch (e) {
      showError(e, t("errorInvalidJson"));
    }
  };

  const convertYaml = (value: string) => {
    if (!value.trim()) {
      setJsonInput("");
      clearError();
      return;
    }
    try {
      setJsonInput(yamlToJson(value));
      clearError();
    } catch (e) {
      showError(e, t("errorInvalidYaml"));
    }
  };

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    convertJson(value);
  };

  const handleYamlChange = (value: string) => {
    setYamlInput(value);
    convertYaml(value);
  };

  // Flips which format is on top and converts from the new top field, which is the
  // previous output, so the field below always holds the conversion of the one above.
  const handleSwap = () => {
    if (direction === "json-to-yaml") {
      setDirection("yaml-to-json");
      convertYaml(yamlInput);
    } else {
      setDirection("json-to-yaml");
      convertJson(jsonInput);
    }
  };

  const jsonField = (
    <Textarea
      label="JSON"
      value={jsonInput}
      onChange={(e) => handleJsonChange(e.target.value)}
      placeholder='{"name":"John","age":30}'
      className="font-mono text-sm"
      rows={8}
    />
  );

  const yamlField = (
    <Textarea
      label="YAML"
      value={yamlInput}
      onChange={(e) => handleYamlChange(e.target.value)}
      placeholder="name: John&#10;age: 30"
      className="font-mono text-sm"
      rows={8}
    />
  );

  return (
    <div className="space-y-4">
      {direction === "json-to-yaml" ? jsonField : yamlField}

      {/* Swap Button */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleSwap}
          className="w-10 h-10 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
          title={t("swap")}
          aria-label={t("swap")}
        >
          <MdSwapVert className="w-5 h-5" />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
          {errorSnippet && (
            <pre className="mt-2 text-xs font-mono whitespace-pre overflow-x-auto">{errorSnippet}</pre>
          )}
        </div>
      )}

      {direction === "json-to-yaml" ? yamlField : jsonField}
    </div>
  );
}

export const jsonYamlConfig: ToolConfig = {
  id: "json-yaml",
  name: "JSON ⇔ YAML Converter",
  description: "Convert between JSON and YAML formats",
  category: "converters",
  component: JsonYamlTool,
  sections: [
    {
      title: "What is JSON and YAML?",
      content:
        "JSON (JavaScript Object Notation) is a lightweight data format using brackets and braces to structure data. YAML (YAML Ain't Markup Language) is a more human-readable format that uses indentation instead of brackets. Both are commonly used for configuration files and data exchange between systems.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            The converter parses the structure of your input format and transforms it to the target format while preserving the data hierarchy. When converting JSON to YAML, brackets are replaced with indentation and colons. When converting YAML to JSON, indentation is analyzed to determine nesting levels and converted to bracket notation. Both conversions maintain data types like strings, numbers, booleans, arrays, and objects.
          </p>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <p className="text-sm">
            JSON is widely used in web APIs and JavaScript applications. YAML is popular for configuration files (Docker Compose, Kubernetes, CI/CD pipelines) due to its readability.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple object",
      content: 'JSON: {"name":"John","age":30} ⇔ YAML: name: John\nage: 30',
      type: "code",
    },
  ],
  codeSnippet: `// npm install js-yaml
// npm install @types/js-yaml --save-dev

import yaml from 'js-yaml';

function jsonToYaml(jsonString: string): string {
  const obj = JSON.parse(jsonString);
  return yaml.dump(obj, {
    indent: 2,
    lineWidth: -1,
    noRefs: true,
  });
}

function yamlToJson(yamlString: string): string {
  const obj = yaml.load(yamlString);
  return JSON.stringify(obj, null, 2);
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
console.log('=== JSON to YAML ===');
const jsonData = {
  name: 'John',
  age: 30,
  skills: ['JavaScript', 'TypeScript', 'React'],
  address: {
    city: 'New York',
    country: 'USA'
  },
  active: true
};

const jsonStr = JSON.stringify(jsonData);
const yamlStr = jsonToYaml(jsonStr);
console.log(yamlStr);

console.log('\\n=== YAML to JSON ===');
const yamlInput = \`
name: Jane
age: 25
skills:
  - Python
  - Django
  - PostgreSQL
address:
  city: London
  country: UK
active: false
\`;

const jsonOutput = yamlToJson(yamlInput);
console.log(jsonOutput);

console.log('\\n=== Complex Example ===');
const complexData = {
  version: '1.0',
  services: [
    { name: 'api', port: 3000, environment: ['NODE_ENV=production'] },
    { name: 'db', port: 5432, environment: ['POSTGRES_DB=myapp'] }
  ],
  metadata: {
    created: '2024-01-01',
    author: 'Developer'
  }
};

const complexYaml = jsonToYaml(JSON.stringify(complexData));
console.log(complexYaml);

// Uncomment to save files:
// writeFile('output.yaml', yamlStr);
// writeFile('output.json', jsonOutput);

// Output:
// === JSON to YAML ===
// name: John
// age: 30
// skills:
//   - JavaScript
//   - TypeScript
//   - React
// address:
//   city: New York
//   country: USA
// active: true
//
// === YAML to JSON ===
// {
//   "name": "Jane",
//   "age": 25,
//   "skills": ["Python", "Django", "PostgreSQL"],
//   "address": { "city": "London", "country": "UK" },
//   "active": false
// }`,
  references: [
    {
      title: "JSON.org",
      url: "https://www.json.org/",
    },
    {
      title: "YAML.org",
      url: "https://yaml.org/",
    },
  ],
};
