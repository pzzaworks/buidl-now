"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

type Conversions = {
  uppercase: string;
  lowercase: string;
  titleCase: string;
  camelCase: string;
  pascalCase: string;
  snakeCase: string;
  kebabCase: string;
  constantCase: string;
};

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/**
 * Splits one line into lowercase words at spaces, underscores, hyphens and case
 * changes: lower or digit to upper (balanceOf, ERC20Token) and the end of a run of
 * capitals followed by a capitalised word (XMLHttpRequest -> XML Http Request).
 */
export function splitWords(line: string): string[] {
  return line
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    .replace(/[_-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word.toLowerCase());
}

/** Applies `convert` to every line and keeps the original line breaks between them. */
function perLine(text: string, convert: (line: string) => string): string {
  return text
    .split(/(\r\n|\r|\n)/)
    .map((part, index) => (index % 2 === 1 ? part : convert(part)))
    .join("");
}

export function convertCase(text: string): Conversions {
  const identifier = (join: (words: string[]) => string) =>
    perLine(text, (line) => join(splitWords(line)));

  return {
    uppercase: text.toUpperCase(),
    lowercase: text.toLowerCase(),
    // Capitalise the first letter of each whitespace-separated word; spacing is kept.
    titleCase: perLine(text, (line) =>
      line
        .toLowerCase()
        .split(/(\s+)/)
        .map((part) => (/\s/.test(part) ? part : capitalize(part)))
        .join("")
    ),
    camelCase: identifier((words) =>
      words.map((word, index) => (index === 0 ? word : capitalize(word))).join("")
    ),
    pascalCase: identifier((words) => words.map(capitalize).join("")),
    snakeCase: identifier((words) => words.join("_")),
    kebabCase: identifier((words) => words.join("-")),
    constantCase: identifier((words) => words.map((w) => w.toUpperCase()).join("_")),
  };
}

const EMPTY: Conversions = {
  uppercase: "",
  lowercase: "",
  titleCase: "",
  camelCase: "",
  pascalCase: "",
  snakeCase: "",
  kebabCase: "",
  constantCase: "",
};

/** A single-line result uses an input; multi-line results need a textarea to keep their breaks. */
function ResultField({ label, value }: { label: string; value: string }) {
  if (!value.includes("\n")) {
    return <Input label={label} value={value} readOnly showCopy className="font-mono text-sm" />;
  }
  return (
    <Textarea
      label={label}
      value={value}
      readOnly
      showCopy
      rows={Math.min(value.split("\n").length, 10)}
      className="font-mono text-sm min-h-0"
    />
  );
}

export function CaseConverterTool() {
  const t = useTranslations("toolUI.case-converter");
  const [text, setText] = useState("");
  // Derived from the text on every render; syncing it through an effect rendered twice per keystroke.
  const conversions = useMemo(() => (text ? convertCase(text) : EMPTY), [text]);

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <Textarea
          label={t("inputLabel")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("inputPlaceholder")}
          className="min-h-[100px]"
        />
      </div>

      {/* Conversions */}
      <div className="space-y-3">
        <div className="text-sm font-medium">{t("conversions")}</div>
        <ResultField label={t("labelUppercase")} value={conversions.uppercase} />
        <ResultField label={t("labelLowercase")} value={conversions.lowercase} />
        <ResultField label={t("labelTitleCase")} value={conversions.titleCase} />
        <ResultField label="camelCase" value={conversions.camelCase} />
        <ResultField label="PascalCase" value={conversions.pascalCase} />
        <ResultField label="snake_case" value={conversions.snakeCase} />
        <ResultField label="kebab-case" value={conversions.kebabCase} />
        <ResultField label="CONSTANT_CASE" value={conversions.constantCase} />
      </div>
    </div>
  );
}

export const caseConverterConfig: ToolConfig = {
  id: "case-converter",
  name: "Case Converter",
  description: "Convert text between different case formats (camelCase, snake_case, kebab-case, etc.)",
  category: "text",
  component: CaseConverterTool,
  sections: [
    {
      title: "What is Case Conversion?",
      content:
        "Case conversion transforms text between different capitalization and word-separation formats. These naming conventions are used across programming languages, with each serving specific purposes in code organization and readability.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            The converter parses each line of the input by detecting word boundaries (spaces, underscores, hyphens, camelCase transitions and acronyms such as XMLHttp). It then applies the selected format&apos;s rules: capitalizing specific letters, adding separators, or removing spaces. Each format follows language-specific conventions.
          </p>

          <h4 className="text-base font-semibold mb-2">Available Formats</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>UPPERCASE - All characters uppercase</li>
            <li>lowercase - All characters lowercase</li>
            <li>Title Case - First letter of each word capitalized</li>
            <li>camelCase - First word lowercase, rest capitalized (no spaces)</li>
            <li>PascalCase - All words capitalized (no spaces)</li>
            <li>snake_case - Lowercase with underscores</li>
            <li>kebab-case - Lowercase with hyphens</li>
            <li>CONSTANT_CASE - Uppercase with underscores</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Common Use Cases</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>camelCase: JavaScript variables and functions</li>
            <li>PascalCase: Class names, React components</li>
            <li>snake_case: Python variables, database columns</li>
            <li>kebab-case: CSS classes, URLs</li>
            <li>CONSTANT_CASE: Environment variables, constants</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Example: hello world",
      content: "camelCase: helloWorld, snake_case: hello_world, kebab-case: hello-world",
      type: "text",
    },
    {
      title: "Example: user profile data",
      content: "camelCase: userProfileData, PascalCase: UserProfileData, CONSTANT_CASE: USER_PROFILE_DATA",
      type: "code",
    },
  ],
  codeSnippet: `type CaseConversions = {
  camelCase: string;
  pascalCase: string;
  snakeCase: string;
  kebabCase: string;
  constantCase: string;
};

function convertCase(text: string): CaseConversions {
  // Split text into words (spaces, underscores, hyphens, camelCase and acronyms)
  const words = text
    .replace(/([\\p{Ll}\\p{N}])(\\p{Lu})/gu, '$1 $2') // balanceOf -> balance Of
    .replace(/(\\p{Lu})(\\p{Lu}\\p{Ll})/gu, '$1 $2') // XMLHttp -> XML Http
    .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
    .split(/\\s+/)
    .filter((word) => word.length > 0)
    .map((word) => word.toLowerCase());

  // camelCase: first word lowercase, rest capitalized
  const camelCase = words
    .map((word, index) => {
      if (index === 0) return word.toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join('');

  // PascalCase: all words capitalized
  const pascalCase = words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');

  // snake_case: lowercase with underscores
  const snakeCase = words.join('_');

  // kebab-case: lowercase with hyphens
  const kebabCase = words.join('-');

  // CONSTANT_CASE: uppercase with underscores
  const constantCase = words.map((w) => w.toUpperCase()).join('_');

  return { camelCase, pascalCase, snakeCase, kebabCase, constantCase };
}

// Example usage
const input = "hello world example";
const conversions = convertCase(input);

console.log(\`camelCase: \${conversions.camelCase}\`);       // helloWorldExample
console.log(\`PascalCase: \${conversions.pascalCase}\`);     // HelloWorldExample
console.log(\`snake_case: \${conversions.snakeCase}\`);      // hello_world_example
console.log(\`kebab-case: \${conversions.kebabCase}\`);      // hello-world-example
console.log(\`CONSTANT_CASE: \${conversions.constantCase}\`); // HELLO_WORLD_EXAMPLE`,
  references: [
    {
      title: "Naming Conventions in Programming",
      url: "https://en.wikipedia.org/wiki/Naming_convention_(programming)",
    },
  ],
};
