"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

// Every pattern validates one whole value, so it is anchored with ^ and $. The
// tester runs it with the m flag, which makes each line of the test text a
// separate value.
const PATTERNS = {
  email: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
  phone: "^\\(?\\d{3}\\)?[- ]?\\d{3}[- ]?\\d{4}$",
  url: "^https?:\\/\\/[\\w\\-\\.]+\\.[a-zA-Z]{2,}(?::\\d{1,5})?(?:[\\/?#]\\S*)?$",
  ipv4: "^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$",
  ipv6: "^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$",
  dateIso: "^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$",
  dateUs: "^(?:0[1-9]|1[0-2])\\/(?:0[1-9]|[12]\\d|3[01])\\/\\d{4}$",
  time: "^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d)?$",
  creditCard: "^(?:\\d{4}[- ]?){3}\\d{4}$",
  hexColor: "^#(?:[0-9a-fA-F]{3}){1,2}$",
  username: "^[a-zA-Z][a-zA-Z0-9_]{2,15}$",
  password: "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$",
  slug: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
  htmlTag: "^<([a-z][a-z0-9]*)\\b([^<>]*)(?:>(.*)<\\/\\1>|\\/>)$",
  zip: "^\\d{5}(?:-\\d{4})?$",
  number: "^\\d+$",
  word: "^\\w+$",
} as const;

interface CommonPattern {
  nameKey: string;
  pattern: string;
  descKey: string;
}

const commonPatterns: CommonPattern[] = [
  { nameKey: "patternEmailName", pattern: PATTERNS.email, descKey: "patternEmailDesc" },
  { nameKey: "patternPhoneName", pattern: PATTERNS.phone, descKey: "patternPhoneDesc" },
  { nameKey: "patternUrlName", pattern: PATTERNS.url, descKey: "patternUrlDesc" },
  { nameKey: "patternIpv4Name", pattern: PATTERNS.ipv4, descKey: "patternIpv4Desc" },
  { nameKey: "patternIpv6Name", pattern: PATTERNS.ipv6, descKey: "patternIpv6Desc" },
  { nameKey: "patternDateIsoName", pattern: PATTERNS.dateIso, descKey: "patternDateIsoDesc" },
  { nameKey: "patternDateUsName", pattern: PATTERNS.dateUs, descKey: "patternDateUsDesc" },
  { nameKey: "patternTimeName", pattern: PATTERNS.time, descKey: "patternTimeDesc" },
  { nameKey: "patternCreditCardName", pattern: PATTERNS.creditCard, descKey: "patternCreditCardDesc" },
  { nameKey: "patternHexColorName", pattern: PATTERNS.hexColor, descKey: "patternHexColorDesc" },
  { nameKey: "patternUsernameName", pattern: PATTERNS.username, descKey: "patternUsernameDesc" },
  { nameKey: "patternPasswordName", pattern: PATTERNS.password, descKey: "patternPasswordDesc" },
  { nameKey: "patternSlugName", pattern: PATTERNS.slug, descKey: "patternSlugDesc" },
  { nameKey: "patternHtmlTagName", pattern: PATTERNS.htmlTag, descKey: "patternHtmlTagDesc" },
  { nameKey: "patternZipName", pattern: PATTERNS.zip, descKey: "patternZipDesc" },
];

// Description keywords, checked in order; the first rule with a match wins.
// A rule matches when every keyword of one of its groups appears as a whole
// word or phrase, so "zip code" no longer hits the "ip" keyword.
const KEYWORD_RULES: { groups: string[][]; pattern: string }[] = [
  { groups: [["email"], ["e mail"]], pattern: PATTERNS.email },
  { groups: [["phone"], ["telephone"]], pattern: PATTERNS.phone },
  { groups: [["url"], ["link"], ["website"]], pattern: PATTERNS.url },
  { groups: [["ipv6"], ["ip", "v6"]], pattern: PATTERNS.ipv6 },
  { groups: [["ipv4"], ["ip"]], pattern: PATTERNS.ipv4 },
  { groups: [["date", "iso"], ["date", "yyyy"]], pattern: PATTERNS.dateIso },
  { groups: [["date"]], pattern: PATTERNS.dateUs },
  { groups: [["time"]], pattern: PATTERNS.time },
  { groups: [["hex"], ["color"]], pattern: PATTERNS.hexColor },
  { groups: [["credit"], ["card"]], pattern: PATTERNS.creditCard },
  { groups: [["zip"], ["zipcode"], ["postal"]], pattern: PATTERNS.zip },
  { groups: [["username"], ["user name"]], pattern: PATTERNS.username },
  { groups: [["password"]], pattern: PATTERNS.password },
  { groups: [["number"], ["digit"]], pattern: PATTERNS.number },
  { groups: [["word"]], pattern: PATTERNS.word },
  { groups: [["slug"]], pattern: PATTERNS.slug },
  { groups: [["html"], ["tag"]], pattern: PATTERNS.htmlTag },
];

function patternForDescription(description: string): string | null {
  const words = description.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const text = ` ${words.join(" ")} `;
  // A keyword also matches its plural ("emails", "addresses").
  const hasKeyword = (keyword: string) =>
    [keyword, `${keyword}s`, `${keyword}es`].some((form) => text.includes(` ${form} `));
  const rule = KEYWORD_RULES.find(({ groups }) => groups.some((group) => group.every(hasKeyword)));
  return rule ? rule.pattern : null;
}

type ExplainKey =
  | "explainStart"
  | "explainEnd"
  | "explainDigit"
  | "explainNonDigit"
  | "explainWord"
  | "explainNonWord"
  | "explainWhitespace"
  | "explainNonWhitespace"
  | "explainWordBoundary"
  | "explainNonWordBoundary"
  | "explainAnyChar"
  | "explainOneOrMore"
  | "explainZeroOrMore"
  | "explainOptional"
  | "explainLazy"
  | "explainExactly"
  | "explainNOrMore"
  | "explainBetween"
  | "explainCharClass"
  | "explainNegatedCharClass"
  | "explainCapturingGroup"
  | "explainNonCapturingGroup"
  | "explainPositiveLookahead"
  | "explainNegativeLookahead"
  | "explainPositiveLookbehind"
  | "explainNegativeLookbehind"
  | "explainBackreference"
  | "explainAlternation"
  | "explainLiteralChars";

interface ExplainLine {
  key: ExplainKey;
  values?: Record<string, string | number>;
  /** Group nesting level, used to indent the line. */
  depth: number;
}

const ESCAPE_CLASSES: Record<string, ExplainKey> = {
  d: "explainDigit",
  D: "explainNonDigit",
  w: "explainWord",
  W: "explainNonWord",
  s: "explainWhitespace",
  S: "explainNonWhitespace",
  b: "explainWordBoundary",
  B: "explainNonWordBoundary",
};

const QUANTIFIERS: Record<string, ExplainKey> = {
  "+": "explainOneOrMore",
  "*": "explainZeroOrMore",
  "?": "explainOptional",
};

const GROUP_OPENERS: [string, ExplainKey][] = [
  ["(?:", "explainNonCapturingGroup"],
  ["(?=", "explainPositiveLookahead"],
  ["(?!", "explainNegativeLookahead"],
  ["(?<=", "explainPositiveLookbehind"],
  ["(?<!", "explainNegativeLookbehind"],
];

/**
 * Walks a JavaScript regex source left to right and returns one explanation
 * line per construct, in order. Runs of literal characters (including escaped
 * ones such as \.) are merged into a single line, except that a quantifier
 * only takes the character right before it.
 */
function explainPattern(pattern: string): ExplainLine[] {
  const lines: ExplainLine[] = [];
  let depth = 0;
  let literals: { token: string; text: string }[] = [];

  const pushLiterals = (pieces: { token: string; text: string }[]) => {
    if (pieces.length === 0) return;
    lines.push({
      key: "explainLiteralChars",
      values: { token: pieces.map((p) => p.token).join(""), text: pieces.map((p) => p.text).join("") },
      depth,
    });
  };
  const flush = () => {
    pushLiterals(literals);
    literals = [];
  };
  const push = (key: ExplainKey, values?: Record<string, string | number>) => {
    flush();
    lines.push({ key, values, depth });
  };
  const pushQuantifier = (key: ExplainKey, values?: Record<string, string | number>) => {
    // The quantifier repeats only the last literal character, so that one gets its own line.
    pushLiterals(literals.slice(0, -1));
    pushLiterals(literals.slice(-1));
    literals = [];
    lines.push({ key, values, depth });
  };

  let i = 0;
  while (i < pattern.length) {
    const char = pattern[i];

    if (char === "\\") {
      const next = pattern[i + 1] ?? "";
      const rest = pattern.slice(i + 1);
      const backreference = /^[1-9]\d*/.exec(rest) ?? /^k<([^>]+)>/.exec(rest);
      const hex = /^(?:x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4})/.exec(rest);
      if (ESCAPE_CLASSES[next]) {
        push(ESCAPE_CLASSES[next]);
        i += 2;
      } else if (backreference) {
        push("explainBackreference", {
          token: `\\${backreference[0]}`,
          group: backreference[1] ?? backreference[0],
        });
        i += 1 + backreference[0].length;
      } else if (hex) {
        literals.push({ token: `\\${hex[0]}`, text: String.fromCharCode(parseInt(hex[0].slice(1), 16)) });
        i += 1 + hex[0].length;
      } else {
        // Any other escape (\. \/ \- \( ...) stands for the character itself.
        literals.push({ token: `\\${next}`, text: next });
        i += 2;
      }
      continue;
    }

    if (char === "[") {
      let end = i + 1;
      while (end < pattern.length && pattern[end] !== "]") {
        end += pattern[end] === "\\" ? 2 : 1;
      }
      const body = pattern.slice(i + 1, end);
      if (body.startsWith("^")) {
        push("explainNegatedCharClass", { chars: body.slice(1) });
      } else {
        push("explainCharClass", { chars: body });
      }
      i = end + 1;
      continue;
    }

    if (char === "(") {
      const opener = GROUP_OPENERS.find(([prefix]) => pattern.startsWith(prefix, i));
      if (opener) {
        push(opener[1]);
        i += opener[0].length;
      } else {
        // Plain "(" and named "(?<name>" groups both capture.
        const named = /^\(\?<([^>]+)>/.exec(pattern.slice(i));
        push("explainCapturingGroup");
        i += named ? named[0].length : 1;
      }
      depth += 1;
      continue;
    }

    if (char === ")") {
      flush();
      depth = Math.max(0, depth - 1);
      i += 1;
      continue;
    }

    const braces = char === "{" ? /^\{(\d+)(,(\d*))?\}/.exec(pattern.slice(i)) : null;
    if (char in QUANTIFIERS || braces) {
      if (braces) {
        const [whole, min, comma, max] = braces;
        if (!comma) {
          pushQuantifier("explainExactly", { count: Number(min) });
        } else if (max === "") {
          pushQuantifier("explainNOrMore", { count: Number(min) });
        } else {
          pushQuantifier("explainBetween", { min: Number(min), max: Number(max) });
        }
        i += whole.length;
      } else {
        pushQuantifier(QUANTIFIERS[char]);
        i += 1;
      }
      if (pattern[i] === "?") {
        push("explainLazy");
        i += 1;
      }
      continue;
    }

    if (char === "^") push("explainStart");
    else if (char === "$") push("explainEnd");
    else if (char === ".") push("explainAnyChar");
    else if (char === "|") push("explainAlternation");
    else literals.push({ token: char, text: char });
    i += 1;
  }

  flush();
  return lines;
}

export function RegexGeneratorTool() {
  const t = useTranslations("toolUI.regex-generator");

  const [description, setDescription] = useState("");
  const [generatedPattern, setGeneratedPattern] = useState("");
  const [testString, setTestString] = useState("");
  const [matches, setMatches] = useState<string[]>([]);
  const [error, setError] = useState("");

  const explanation = generatedPattern ? explainPattern(generatedPattern) : [];

  const handleSelectPattern = (pattern: CommonPattern) => {
    setGeneratedPattern(pattern.pattern);
    setError("");
  };

  const handleGenerateFromDescription = () => {
    if (!description.trim()) {
      setError(t("errorEmptyDescription"));
      return;
    }

    const pattern = patternForDescription(description);
    if (!pattern) {
      setError(t("errorNoPattern"));
      return;
    }

    setGeneratedPattern(pattern);
    setError("");
  };

  const handleTestPattern = () => {
    if (!generatedPattern || !testString) {
      setMatches([]);
      return;
    }

    try {
      // m: ^ and $ match at line breaks, so every line is tested as one value.
      const regex = new RegExp(generatedPattern, "gm");
      const found = testString.match(regex) || [];
      setMatches(found);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorInvalidPattern"));
      setMatches([]);
    }
  };

  const handleReset = () => {
    setDescription("");
    setGeneratedPattern("");
    setTestString("");
    setMatches([]);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Description Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("describeLabel")}</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("describePlaceholder")}
          className="text-sm"
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button onClick={handleGenerateFromDescription} variant="primary" className="flex-1">
          {t("generate")}
        </Button>
        <Button onClick={handleReset} className="sm:flex-none">
          {t("reset")}
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-[var(--color-red-50)] border border-[var(--color-red-200)] rounded-[12px] text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {/* Common Patterns */}
      <div>
        <Label className="mb-2 block text-sm">{t("commonPatternsLabel")}</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[200px] overflow-y-auto p-1">
          {commonPatterns.map((p) => (
            <button
              key={p.nameKey}
              onClick={() => handleSelectPattern(p)}
              className="text-left p-2 text-xs rounded-[8px] border border-[var(--color-gray-200)] hover:border-[var(--color-blue-500)] hover:bg-[var(--color-blue-50)] transition-colors cursor-pointer"
              title={t(p.descKey)}
            >
              {t(p.nameKey)}
            </button>
          ))}
        </div>
      </div>

      {/* Generated Pattern */}
      {generatedPattern && (
        <>
          <Input
            label={t("generatedLabel")}
            value={generatedPattern}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          {/* Explanation */}
          {explanation.length > 0 && (
            <div>
              <Label className="mb-2 block text-sm">{t("explanationLabel")}</Label>
              <div className="p-3 bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] rounded-[12px] space-y-1">
                {explanation.map((line, i) => (
                  <div
                    key={i}
                    className="text-sm font-mono text-[var(--color-gray-600)]"
                    style={{ paddingLeft: `${line.depth * 1.25}rem` }}
                  >
                    {t(line.key, line.values)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Test Section */}
          <div>
            <Label className="mb-2 block text-sm">{t("testStringLabel")}</Label>
            <Textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              placeholder={t("testPlaceholder")}
              className="min-h-[100px]"
            />
          </div>

          <Button onClick={handleTestPattern} variant="primary" className="w-full">
            {t("test")}
          </Button>

          {/* Test Results */}
          {matches.length > 0 && (
            <div>
              <Label className="mb-2 block text-sm">{t("matches", { count: matches.length })}</Label>
              <div className="p-3 bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] rounded-[12px] space-y-1 max-h-[200px] overflow-y-auto">
                {matches.map((match, i) => (
                  <div key={i} className="text-sm font-mono text-[var(--color-green-500)]">
                    {i + 1}. &quot;{match}&quot;
                  </div>
                ))}
              </div>
            </div>
          )}

          {testString && matches.length === 0 && !error && (
            <div className="p-3 rounded-[12px] border bg-yellow-500/10 border-yellow-500/30 text-yellow-600">
              <div className="text-sm font-medium">{t("noMatches")}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const regexGeneratorConfig: ToolConfig = {
  id: "regex-generator",
  name: "Regex Generator",
  description: "Generate regular expressions from descriptions and common patterns",
  category: "generators",
  component: RegexGeneratorTool,
  sections: [
    {
      title: "What is a Regex Generator?",
      content:
        "A regex generator helps you create regular expressions without memorizing complex syntax. Simply describe what you want to match or select from common patterns, and the tool generates the appropriate regex for you.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            This tool provides two ways to generate regex patterns: by description or by selecting common patterns. When you describe what you want to match, it analyzes your description and suggests an appropriate pattern. The tool also explains each part of the generated regex to help you understand how it works.
          </p>

          <h4 className="text-base font-semibold mb-2">Common Use Cases</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Validating email addresses, phone numbers, URLs</li>
            <li>Checking that dates, times and IP addresses are well formed</li>
            <li>Finding values in log files or data (remove the ^ and $ anchors first)</li>
            <li>Form input validation</li>
            <li>Search and replace operations</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Email validation",
      content: PATTERNS.email,
      type: "code",
    },
    {
      title: "US Phone number",
      content: PATTERNS.phone,
      type: "code",
    },
    {
      title: "IPv4 Address",
      content: PATTERNS.ipv4,
      type: "code",
    },
  ],
  codeSnippet: `// No external dependencies needed - uses built-in RegExp

// Anchored with ^ and $, so each pattern checks one whole value
const patterns = {
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/,
  ipv4: /^(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)$/,
  isoDate: /^\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])$/,
  zip: /^\\d{5}(?:-\\d{4})?$/,
};

function isValid(type: keyof typeof patterns, value: string): boolean {
  return patterns[type].test(value);
}

// To find values inside longer text, drop the anchors and add the g flag
function findAll(pattern: RegExp, text: string): string[] {
  const source = pattern.source.replace(/^\\^/, '').replace(/\\$$/, '');
  return text.match(new RegExp(source, 'g')) ?? [];
}

console.log(isValid('email', 'hello@example.com')); // true
console.log(isValid('email', 'Contact hello@example.com')); // false
console.log(isValid('zip', '12345-6789')); // true
console.log(findAll(patterns.email, 'Contact hello@example.com or support@test.org'));
// Output: ['hello@example.com', 'support@test.org']`,
  references: [
    {
      title: "MDN: Regular Expressions",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions",
    },
    {
      title: "RegExr - Learn, Build & Test RegEx",
      url: "https://regexr.com/",
    },
  ],
};
