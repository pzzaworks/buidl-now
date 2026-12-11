import { type Tool, toolCategories } from "@/types/tools";

export const externalLinkRel = "nofollow noopener noreferrer";

export function getToolCategoryLabel(category: Tool["category"]): string {
  const match = toolCategories.find((entry) => entry.id === category);
  return match?.name ?? category;
}

export function getToolCategoryKindLabel(category: Tool["category"]): string {
  return categoryLabels[category];
}

const minimumMetaDescriptionLength = 120;
const maximumMetaDescriptionLength = 160;

// Reserved length for the brand suffix appended by the title template
// (" | Buidl Now!"). The page-specific title part should stay short enough
// that the full rendered <title> stays within ~60 characters.
const titleBrandSuffixLength = " | Buidl Now!".length;
const maximumTitlePartLength = 60 - titleBrandSuffixLength;

const categoryLabels: Record<Tool["category"], string> = {
  converters: "converter",
  text: "text",
  "encoders-decoders": "encoder and decoder",
  formatters: "formatter",
  generators: "generator",
  web3: "Web3",
  utilities: "developer",
};

// Search-intent qualifier appended to the tool name in the page title.
// Primary qualifier leads with the angle a user would search for; the
// fallback is used when the primary noun already appears in the tool name
// (avoids "Generator ... Generator" style duplication) or when the primary
// qualifier would push the title past the length budget.
const titleQualifiers: Record<
  Tool["category"],
  { primary: string; primaryNoun: string; fallback: string }
> = {
  converters: {
    primary: "Online Converter Tool",
    primaryNoun: "converter",
    fallback: "Free Online Tool",
  },
  text: {
    primary: "Online Text Tool",
    primaryNoun: "text",
    fallback: "Free Online Tool",
  },
  "encoders-decoders": {
    primary: "Online Encoder & Decoder",
    primaryNoun: "encod",
    fallback: "Free Online Tool",
  },
  formatters: {
    primary: "Online Formatter Tool",
    primaryNoun: "format",
    fallback: "Free Online Tool",
  },
  generators: {
    primary: "Free Online Generator",
    primaryNoun: "generat",
    fallback: "Free Online Tool",
  },
  web3: {
    primary: "Online Web3 Tool",
    primaryNoun: "web3",
    fallback: "Online Ethereum Tool",
  },
  utilities: {
    primary: "Free Online Tool",
    primaryNoun: "qwertyx", // no natural overlap; keep primary
    fallback: "Online Developer Tool",
  },
};

/**
 * Builds an intent-optimized page title that leads with the tool name plus a
 * short qualifier matching how users search for it. The brand suffix is added
 * separately by the Next.js title template, so this returns only the page part.
 */
export function buildToolSeoTitle(tool: Tool): string {
  const name = tool.name.trim();
  const qualifier = titleQualifiers[tool.category];
  const nameLower = name.toLowerCase();

  const primaryFits =
    `${name} - ${qualifier.primary}`.length <= maximumTitlePartLength;
  const primaryDuplicates = nameLower.includes(qualifier.primaryNoun);

  let chosen: string | null = null;
  if (!primaryDuplicates && primaryFits) {
    chosen = qualifier.primary;
  } else if (
    `${name} - ${qualifier.fallback}`.length <= maximumTitlePartLength
  ) {
    chosen = qualifier.fallback;
  } else if (`${name} - Free Online Tool`.length <= maximumTitlePartLength) {
    chosen = "Free Online Tool";
  }

  return chosen ? `${name} - ${chosen}` : name;
}

function normalizeDescription(value: string): string {
  return value.replace(/\s+/g, " ").trim().replace(/\.+$/, "");
}

// Locales whose sentences end with a full-width "。" and follow each other
// without a space.
const fullWidthStopLocales = new Set(["ja", "zh-Hans", "zh-Hant"]);

// Joins two sentences with the punctuation of the locale: "One. Two" in most
// languages, "一。二" in Japanese and Chinese.
function joinSentences(locale: string, first: string, second: string): string {
  if (fullWidthStopLocales.has(locale)) {
    return `${first.replace(/[。.]+$/, "")}。${second}`;
  }
  return `${first}. ${second}`;
}

// Sentence terminators: ASCII ones count only when followed by whitespace (so
// "v1.2" or "e.g" inside a word do not), full-width CJK ones always do.
const sentenceEndPattern = /[.!?](?=\s)|[。！？]/g;

// Closes a sentence with a period unless it already ends in a terminator
// (e.g. a CJK "。"), so descriptions never end in "。.".
function endSentence(text: string): string {
  return /[.!?。！？]$/.test(text) ? text : `${text}.`;
}

/**
 * Length-guards a description without leaving half a sentence behind: it keeps
 * as many whole sentences as fit, and only when even the first sentence is too
 * long does it cut at the last word boundary.
 */
export function truncateAtBoundary(value: string, maxLength: number): string {
  const text = normalizeDescription(value);

  // The closing period counts toward the limit.
  const whole = endSentence(text);
  if (whole.length <= maxLength) {
    return whole;
  }

  let lastSentenceEnd = -1;
  for (const match of text.matchAll(sentenceEndPattern)) {
    if (match.index >= maxLength) break;
    lastSentenceEnd = match.index;
  }
  if (lastSentenceEnd > 0) {
    return text.slice(0, lastSentenceEnd + 1);
  }

  const truncated = text.slice(0, maxLength - 1);
  const lastSpace = truncated.lastIndexOf(" ");
  const clean =
    lastSpace > Math.floor(maxLength * 0.65)
      ? truncated.slice(0, lastSpace)
      : truncated;

  return endSentence(clean.replace(/[.,;:!?-]+$/g, ""));
}

// Tools that send network requests (to an RPC URL, a URL the visitor gives, or a
// Buidl Now! server route), so the "runs in your browser, no data leaves your
// device" closing would be false for them. Kept in step with web3NetworkUse in
// src/lib/network-tools.ts (checked by a test).
const networkToolIds: ReadonlySet<string> = new Set([
  "proxy-implementation-checker",
  "revert-reason-decoder",
  "trace-visualizer",
  "bytecode-differ",
  "nft-metadata-validator",
  "ens-resolver",
  "access-control-visualizer",
]);

/** Whether a tool makes network requests (its meta description must not claim otherwise). */
export function isNetworkTool(toolId: string): boolean {
  return networkToolIds.has(toolId);
}

// Click-through closings of the English tool meta descriptions, longest first.
// In-browser tools:
const localClosings = [
  "Free online tool that runs in your browser with no signup and no data leaving your device.",
  "Free online tool that runs entirely in your browser, no signup and no upload required.",
  "100% free, runs in your browser, no signup or installs and your data never leaves the page.",
  "Free, fast, and private, running fully in your browser with no signup required.",
  "Free online developer tool, runs in your browser with no signup.",
  "Free, fast, and runs entirely in your browser, no signup required.",
  "Free and runs in your browser, no signup required.",
  "Free, in-browser, no signup.",
  "Free online developer tool.",
];

// Tools that read live data over the network: no claim that nothing leaves the device.
const networkClosings = [
  "Free online tool with no signup; it only sends the read-only requests needed to fetch live data.",
  "Free with no signup; it only sends read-only requests for the live data it shows.",
  "Free, no signup, read-only requests for live data.",
  "Free, no signup required.",
  "Free online developer tool.",
];

export function buildToolSeoDescription(
  tool: Tool,
  preferredDescription?: string,
): string {
  const baseDescription = normalizeDescription(
    preferredDescription || tool.description,
  );

  // A long, hand-written override is already meta-ready; just length-guard it.
  if (baseDescription.length >= minimumMetaDescriptionLength) {
    return truncateAtBoundary(baseDescription, maximumMetaDescriptionLength);
  }

  // The tool description already leads with what the tool does ("Compare two
  // texts..."), so it opens the snippet as is. A category prefix such as
  // "Transform and analyze text:" would make dozens of snippets start alike.
  const intent = baseDescription;

  // Click-through angle: free, no signup, in-browser where that is true. Choose the closing that
  // best fills the ideal window without exceeding the max length, so the
  // description is never cut mid-thought.
  // Graduated closings from longest to shortest so a complete closing can
  // always be appended whole without cutting it mid-phrase.
  const closings = isNetworkTool(tool.id) ? networkClosings : localClosings;

  const candidates = closings
    .map((closing) => `${intent}. ${closing}`)
    .sort((a, b) => b.length - a.length);

  // Prefer the longest complete candidate that fits the max length and reaches
  // the minimum, so it lands naturally in the 140-160 window with no mid-phrase
  // truncation.
  const inWindow = candidates.find(
    (candidate) =>
      candidate.length <= maximumMetaDescriptionLength &&
      candidate.length >= minimumMetaDescriptionLength,
  );
  if (inWindow) {
    return `${normalizeDescription(inWindow)}.`;
  }

  // No closing lands in the window. Take the longest complete candidate that
  // still fits the max length (may be under the soft minimum, but reads
  // cleanly and is never cut mid-phrase).
  const longestFitting = candidates.find(
    (candidate) => candidate.length <= maximumMetaDescriptionLength,
  );
  if (longestFitting) {
    return `${normalizeDescription(longestFitting)}.`;
  }

  // The intent alone already exceeds the max; word-safe truncate it.
  return truncateAtBoundary(intent, maximumMetaDescriptionLength);
}

const stopWords = new Set([
  "and",
  "or",
  "the",
  "a",
  "an",
  "to",
  "from",
  "with",
  "for",
  "of",
  "in",
  "on",
  "between",
  "into",
  "your",
  "various",
  "different",
  "etc",
]);

// Per-category keyword angles that match real search phrasing.
const categoryKeywordAngles: Record<Tool["category"], string[]> = {
  converters: ["online converter", "free converter"],
  text: ["online text tool", "text utility"],
  "encoders-decoders": ["online encoder decoder", "encode decode online"],
  formatters: ["online formatter", "beautifier"],
  generators: ["online generator", "free generator"],
  web3: ["ethereum tool", "web3 developer tool", "blockchain tool"],
  utilities: ["developer tool", "online utility"],
};

/**
 * Builds a page-specific keyword set for a tool. Author-provided keywords from
 * the tool config lead (they are hand-tuned for intent), followed by derived
 * terms from the tool's own name and category. The list is de-duplicated
 * case-insensitively and capped so it stays focused and avoids stuffing.
 */
export function buildToolSeoKeywords(
  tool: Tool,
  customKeywords: string[] = [],
): string[] {
  const name = tool.name.trim();
  // Normalize separators (slashes, arrows, dashes, parentheses) to spaces so
  // the full-name keyword reads like a real search phrase, not "a / b" or
  // "a <-> b". Collapse the resulting whitespace.
  const nameLower = name
    .toLowerCase()
    .replace(/[/⇔↔<>()|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Tokenize the tool name into meaningful single words for natural variants.
  const nameTokens = nameLower
    .split(/[\s\-–—]+/)
    .map((token) => token.replace(/[^a-z0-9.+#]/g, ""))
    .filter((token) => token.length > 1 && !stopWords.has(token));

  const derived: string[] = [
    nameLower,
    `${nameLower} online`,
    `${nameLower} free`,
    ...nameTokens,
    ...categoryKeywordAngles[tool.category],
    getToolCategoryLabel(tool.category).toLowerCase(),
  ];

  const ordered = [...customKeywords, ...derived];

  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of ordered) {
    const keyword = raw.trim();
    if (!keyword) continue;
    const key = keyword.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(keyword);
    if (result.length >= 12) break;
  }

  return result;
}

export interface LocalizedToolSeoInput {
  /** Active locale, for language-specific casing rules. */
  locale: string;
  category: Tool["category"];
  /** Localized tool name. */
  name: string;
  /** Localized tool description. */
  description: string;
  /** Localized title qualifiers for the category. */
  qualifierPrimary: string;
  qualifierFallback: string;
  /** Localized click-through closing sentence. */
  closing: string;
  /** Comma-separated localized keyword angles for the category. */
  keywordAngles: string;
  /** Author-provided keywords from the tool config (kept as-is). */
  customKeywords?: string[];
}

/**
 * Locale-aware counterpart to the English SEO builders. It mirrors the same
 * title/description/keyword shape but sources every phrase from the caller
 * (resolved from the active locale's catalog) instead of the English
 * constants, so tool pages get a localized <title>, meta description, and
 * keyword set. Length heuristics are shared; for non-Latin scripts a qualifier
 * that would overflow simply falls back to the plain localized name.
 */
export function buildLocalizedToolSeo(input: LocalizedToolSeoInput): {
  title: string;
  description: string;
  keywords: string[];
} {
  const name = input.name.trim();

  const primaryTitle = `${name} - ${input.qualifierPrimary}`;
  const fallbackTitle = `${name} - ${input.qualifierFallback}`;
  const title =
    primaryTitle.length <= maximumTitlePartLength
      ? primaryTitle
      : fallbackTitle.length <= maximumTitlePartLength
        ? fallbackTitle
        : name;

  const base = normalizeDescription(input.description);
  let description: string;
  if (base.length >= minimumMetaDescriptionLength) {
    description = truncateAtBoundary(base, maximumMetaDescriptionLength);
  } else {
    // Lead with the localized tool description itself, as the English builder
    // does, joined to the closing with the punctuation of the locale.
    const candidate = joinSentences(input.locale, base, input.closing);
    description =
      candidate.length <= maximumMetaDescriptionLength
        ? endSentence(normalizeDescription(candidate))
        : truncateAtBoundary(candidate, maximumMetaDescriptionLength);
  }

  const nameLower = name.toLowerCase();
  const angles = input.keywordAngles
    .split(",")
    .map((angle) => angle.trim())
    .filter(Boolean);
  const ordered = [
    ...(input.customKeywords ?? []),
    nameLower,
    ...angles,
  ];
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const raw of ordered) {
    const keyword = raw.trim();
    if (!keyword) continue;
    const key = keyword.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    keywords.push(keyword);
    if (keywords.length >= 12) break;
  }

  return { title, description, keywords };
}
