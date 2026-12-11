"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdSwapVert } from "react-icons/md";
import { parse as parseToml, stringify as stringifyToml } from "smol-toml";

// smol-toml implements TOML 1.0. Integers beyond 2^53 come back as BigInt ("asNeeded"), so they
// keep every digit instead of being rounded.
const TOML_OPTIONS = { integersAsBigInt: "asNeeded" } as const;

const PAD = "  ";

// JSON.stringify(value, null, 2) with two additions: a BigInt is written as its exact digits
// (JSON.stringify throws on it), and a TOML date or time is written with Date#toISOString, which
// smol-toml's TomlDate overrides to keep the original form (offset, local date, local time).
// NaN and infinities have no JSON form and become null, as with JSON.stringify.
function toJson(value: unknown, depth = 0): string {
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  const inner = PAD.repeat(depth + 1);
  const outer = PAD.repeat(depth);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return `[\n${value.map((item) => inner + toJson(item, depth + 1)).join(",\n")}\n${outer}]`;
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length === 0) return "{}";
    const lines = entries.map(([key, item]) => `${inner}${JSON.stringify(key)}: ${toJson(item, depth + 1)}`);
    return `{\n${lines.join(",\n")}\n${outer}}`;
  }
  return JSON.stringify(value) ?? "null";
}

// JSON.parse rounds integers beyond 2^53. Where the browser passes the source text to the
// reviver (JSON.parse source text access), such integers are read as BigInt so TOML gets every
// digit; elsewhere they keep the rounded value JSON.parse gives.
function parseJson(text: string): unknown {
  return JSON.parse(text, (_key: string, value: unknown, context?: { source?: string }) =>
    typeof value === "number" &&
    !Number.isSafeInteger(value) &&
    context?.source !== undefined &&
    /^-?\d+$/.test(context.source)
      ? BigInt(context.source)
      : value,
  );
}

function formatPath(path: string, key: string | number): string {
  if (typeof key === "number") return `${path}[${key}]`;
  const part = /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
  return path ? `${path}.${part}` : part;
}

// TOML has no null. Returns the path of the first null in the document, or undefined.
function findNull(value: unknown, path = ""): string | undefined {
  if (value === null) return path;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = findNull(value[i], formatPath(path, i));
      if (found !== undefined) return found;
    }
  } else if (typeof value === "object") {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      const found = findNull(item, formatPath(path, key));
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

export function TomlJsonTool() {
  const t = useTranslations("toolUI.toml-json");
  const [tomlInput, setTomlInput] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState("");
  // Each side converts the other as it is typed in, inside the change handler: an effect watching
  // both inputs rendered every keystroke twice.
  const handleTomlChange = (value: string) => {
    setTomlInput(value);
    if (!value) return;
    try {
      setJsonInput(toJson(parseToml(value, TOML_OPTIONS)));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("invalidToml"));
    }
  };

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    if (!value) return;
    try {
      const parsed = parseJson(value);
      // A TOML document is always a table, so only a JSON object can become one.
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        setError(t("notTable"));
        return;
      }
      const nullPath = findNull(parsed);
      if (nullPath !== undefined) {
        setError(t("nullValue", { path: nullPath }));
        return;
      }
      setTomlInput(stringifyToml(parsed));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("invalidJson"));
    }
  };

  const handleSwap = () => {
    const tempToml = tomlInput;
    const tempJson = jsonInput;
    setTomlInput(tempJson);
    setJsonInput(tempToml);
  };

  return (
    <div className="space-y-4">
      {/* TOML Input */}
      <Textarea
        label="TOML"
        value={tomlInput}
        onChange={(e) => handleTomlChange(e.target.value)}
        placeholder='[package]&#10;name = "my-project"&#10;version = "1.0.0"'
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
          {/* TOML errors quote the offending lines with a caret under the column, so keep line breaks and alignment. */}
          <div className="text-sm font-medium font-mono whitespace-pre-wrap">{error}</div>
        </div>
      )}

      {/* JSON Input */}
      <Textarea
        label="JSON"
        value={jsonInput}
        onChange={(e) => handleJsonChange(e.target.value)}
        placeholder='{"package":{"name":"my-project","version":"1.0.0"}}'
        className="font-mono text-sm"
        rows={8}
      />
    </div>
  );
}

export const tomlJsonConfig: ToolConfig = {
  id: "toml-json",
  name: "TOML ⇔ JSON Converter",
  description: "Convert between TOML and JSON formats",
  category: "converters",
  component: TomlJsonTool,
  sections: [
    {
      title: "What is TOML?",
      content:
        "TOML (Tom's Obvious Minimal Language) is a configuration file format that is easy to read due to its clear semantics. It is commonly used in Rust projects (Cargo.toml), Python (pyproject.toml), and many other applications. JSON (JavaScript Object Notation) is a widely-used data interchange format.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            TOML to JSON conversion parses TOML syntax including tables, arrays, and inline tables into a JavaScript object, then serializes it to JSON. JSON to TOML reverses this process, converting JSON objects into TOML sections and key-value pairs. The converter preserves data types like strings, integers, floats, booleans, dates, and arrays.
          </p>

          <h4 className="text-base font-semibold mb-2">TOML Syntax Basics</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>[section] - Creates a table (object)</li>
            <li>key = &quot;value&quot; - String assignment</li>
            <li>key = 123 - Integer assignment</li>
            <li>key = true - Boolean assignment</li>
            <li>array = [1, 2, 3] - Array assignment</li>
            <li>[[array.of.tables]] - Array of tables</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <p className="text-sm">
            Convert Cargo.toml or pyproject.toml to JSON for programmatic access, or convert JSON configuration to TOML for better readability. Useful for build tools, package managers, and configuration management.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Simple key-value",
      content: 'name = "project" ⇔ {"name":"project"}',
      type: "code",
    },
    {
      title: "Table section",
      content: '[package]\nname = "app" ⇔ {"package":{"name":"app"}}',
      type: "code",
    },
    {
      title: "Array",
      content: 'ports = [8080, 8081] ⇔ {"ports":[8080,8081]}',
      type: "code",
    },
  ],
  codeSnippet: `// npm install smol-toml

import { parse, stringify } from 'smol-toml';

function tomlToJson(toml: string, pretty: boolean = true): string {
  // TOML 1.0. By default an integer above 2^53 is rejected, since a JS number cannot hold it
  // exactly; { integersAsBigInt: 'asNeeded' } returns BigInt, which JSON.stringify cannot write.
  const parsed = parse(toml);
  return JSON.stringify(parsed, null, pretty ? 2 : 0);
}

function jsonToToml(json: string): string {
  // TOML has no null, and a TOML document must be a table (a JSON object).
  const parsed = JSON.parse(json);
  return stringify(parsed);
}

// Example usage
console.log('=== TOML to JSON ===');
const tomlInput = \`
[package]
name = "my-project"
version = "1.0.0"
authors = ["Developer <dev@example.com>"]

[dependencies]
serde = "1.0"
tokio = { version = "1.0", features = ["full"] }

[[bin]]
name = "my-app"
path = "src/main.rs"

[[bin]]
name = "my-cli"
path = "src/cli.rs"
\`;

const jsonOutput = tomlToJson(tomlInput);
console.log(jsonOutput);

console.log('\\n=== JSON to TOML ===');
const jsonInput = JSON.stringify({
  title: "My Config",
  database: {
    host: "localhost",
    port: 5432,
    enabled: true
  },
  servers: [
    { name: "alpha", ip: "10.0.0.1" },
    { name: "beta", ip: "10.0.0.2" }
  ]
});

const tomlOutput = jsonToToml(jsonInput);
console.log(tomlOutput);

console.log('\\n=== Cargo.toml Example ===');
const cargoToml = \`
[package]
name = "hello_world"
version = "0.1.0"
edition = "2021"

[dependencies]
rand = "0.8"
\`;

console.log(tomlToJson(cargoToml));

// Output:
// === TOML to JSON ===
// {
//   "package": {
//     "name": "my-project",
//     "version": "1.0.0",
//     "authors": ["Developer <dev@example.com>"]
//   },
//   "dependencies": {
//     "serde": "1.0",
//     "tokio": { "version": "1.0", "features": ["full"] }
//   },
//   "bin": [
//     { "name": "my-app", "path": "src/main.rs" },
//     { "name": "my-cli", "path": "src/cli.rs" }
//   ]
// }
//
// === JSON to TOML ===
// title = "My Config"
//
// [database]
// host = "localhost"
// port = 5432
// enabled = true
//
// [[servers]]
// name = "alpha"
// ip = "10.0.0.1"
//
// [[servers]]
// name = "beta"
// ip = "10.0.0.2"`,
  references: [
    {
      title: "TOML Specification",
      url: "https://toml.io/en/",
    },
    {
      title: "TOML on GitHub",
      url: "https://github.com/toml-lang/toml",
    },
    {
      title: "smol-toml",
      url: "https://www.npmjs.com/package/smol-toml",
    },
  ],
};
