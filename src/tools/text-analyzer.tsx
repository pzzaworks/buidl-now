"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { extractWords, graphemeCount, graphemes } from "@/lib/text-segmentation";

type CharFrequency = { char: string; count: number; percentage: number };

type TextStats = {
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  paragraphs: number;
  sentences: number;
  totalWords: number;
  uniqueWords: number;
  avgWordLength: number;
  longestWord: string;
  shortestWord: string;
  avgSentenceLength: number;
  typeTokenRatio: number;
  readingTime: number;
};

const EMPTY_STATS: TextStats = {
  characters: 0,
  charactersNoSpaces: 0,
  lines: 0,
  paragraphs: 0,
  sentences: 0,
  totalWords: 0,
  uniqueWords: 0,
  avgWordLength: 0,
  longestWord: "",
  shortestWord: "",
  avgSentenceLength: 0,
  typeTokenRatio: 0,
  readingTime: 0,
};

const sentenceSegmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });

// Abbreviations whose period does not end a sentence, even before a capital letter.
const ABBREVIATION = /(?:^|[\s("'])(?:mr|mrs|ms|dr|prof|sr|jr|st|mt|vs|cf|fig|no|vol|approx|dept|e\.g|i\.e|u\.s|u\.k)\.$/i;

/**
 * Sentences found by Unicode sentence segmentation, which already keeps decimals
 * (3.14) and lowercase-led abbreviations (e.g. here) inside a sentence. Segments that
 * end in a known abbreviation such as Mr. or Dr. are joined to the next one, and
 * segments without a word (blank lines, stray punctuation) are not counted.
 */
export function countSentences(text: string): number {
  let count = 0;
  let carry = "";
  for (const { segment } of sentenceSegmenter.segment(text)) {
    const sentence = carry + segment;
    if (ABBREVIATION.test(sentence.trimEnd())) {
      carry = sentence;
      continue;
    }
    carry = "";
    if (extractWords(sentence).length > 0) count++;
  }
  if (carry && extractWords(carry).length > 0) count++;
  return count;
}

export function analyzeText(text: string): { stats: TextStats; charFrequency: CharFrequency[] } {
  if (!text) {
    return { stats: EMPTY_STATS, charFrequency: [] };
  }
  // NFC so that é typed as e + combining accent counts the same as precomposed é.
  const normalized = text.normalize("NFC");

  const words = extractWords(normalized).map((word) => word.toLowerCase());
  const totalWords = words.length;
  const uniqueWords = new Set(words).size;

  let longestWord = "";
  let longestLength = 0;
  let shortestWord = "";
  let shortestLength = Infinity;
  let totalLength = 0;
  for (const word of words) {
    const length = graphemeCount(word);
    totalLength += length;
    if (length > longestLength) {
      longestWord = word;
      longestLength = length;
    }
    if (length < shortestLength) {
      shortestWord = word;
      shortestLength = length;
    }
  }

  const sentences = countSentences(normalized);

  // Character frequency: letters and digits, counted as the characters a reader sees.
  const charMap = new Map<string, number>();
  let totalChars = 0;
  for (const char of graphemes(normalized.toLowerCase())) {
    if (/^[\p{L}\p{N}]/u.test(char)) {
      charMap.set(char, (charMap.get(char) || 0) + 1);
      totalChars++;
    }
  }
  const charFrequency = Array.from(charMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([char, count]) => ({ char, count, percentage: (count / totalChars) * 100 }));

  return {
    stats: {
      characters: graphemeCount(normalized),
      charactersNoSpaces: graphemeCount(normalized.replace(/\s/g, "")),
      lines: normalized.split(/\r\n|\r|\n/).length,
      paragraphs: normalized.split(/(?:\r?\n){2,}/).filter((p) => p.trim()).length,
      sentences,
      totalWords,
      uniqueWords,
      avgWordLength: totalWords > 0 ? totalLength / totalWords : 0,
      longestWord,
      shortestWord,
      avgSentenceLength: sentences > 0 ? totalWords / sentences : 0,
      // Unique words / total words: a type-token ratio, not lexical density.
      typeTokenRatio: totalWords > 0 ? (uniqueWords / totalWords) * 100 : 0,
      // 200 words per minute
      readingTime: Math.ceil(totalWords / 200),
    },
    charFrequency,
  };
}

export function TextAnalyzerTool() {
  const t = useTranslations("toolUI.text-analyzer");
  const locale = useLocale();
  const [text, setText] = useState("");
  // Derived from the text on every render; syncing it through an effect rendered twice per keystroke.
  const { stats, charFrequency } = useMemo(() => analyzeText(text), [text]);

  return (
    <div className="space-y-6">
      {/* Input */}
      <div>
        <Textarea
          label={t("inputLabel")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("inputPlaceholder")}
          className="min-h-[200px]"
        />
      </div>

      {/* Statistics */}
      {text && (
        <>
          <div>
            <Label className="text-sm mb-3 block">{t("basicCounts")}</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("characters")}</div>
                <div className="text-lg font-mono">{stats.characters.toLocaleString(locale)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("charactersNoSpaces")}</div>
                <div className="text-lg font-mono">{stats.charactersNoSpaces.toLocaleString(locale)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("lines")}</div>
                <div className="text-lg font-mono">{stats.lines.toLocaleString(locale)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("paragraphs")}</div>
                <div className="text-lg font-mono">{stats.paragraphs.toLocaleString(locale)}</div>
              </div>
            </div>
          </div>

          <div>
            <Label className="text-sm mb-3 block">{t("wordStatistics")}</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("totalWords")}</div>
                <div className="text-lg font-mono">{stats.totalWords.toLocaleString(locale)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("uniqueWords")}</div>
                <div className="text-lg font-mono">{stats.uniqueWords.toLocaleString(locale)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("avgWordLength")}</div>
                <div className="text-lg font-mono">{stats.avgWordLength.toFixed(2)}</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("lexicalDensity")}</div>
                <div className="text-lg font-mono">{stats.typeTokenRatio.toFixed(1)}%</div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("longestWord")}</div>
                <div className="text-lg font-mono truncate">{stats.longestWord || "-"}</div>
                {stats.longestWord && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {t("charCount", { count: graphemeCount(stats.longestWord) })}
                  </div>
                )}
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("shortestWord")}</div>
                <div className="text-lg font-mono">{stats.shortestWord || "-"}</div>
                {stats.shortestWord && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {t("charCount", { count: graphemeCount(stats.shortestWord) })}
                  </div>
                )}
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("avgSentenceLength")}</div>
                <div className="text-lg font-mono">
                  {/* Rounded to one decimal; the message formats the number and picks the
                      plural form for exactly what is shown (5 words, 3.5 words, 3,5 slova). */}
                  {t("wordCount", { count: Math.round(stats.avgSentenceLength * 10) / 10 })}
                </div>
              </div>

              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="text-sm text-muted-foreground mb-1">{t("readingTime")}</div>
                <div className="text-lg font-mono">
                  {t("minuteCount", { count: stats.readingTime })}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {t("readingTimeBasis")}
                </div>
              </div>
            </div>
          </div>

          {/* Character Frequency */}
          {charFrequency.length > 0 && (
            <div>
              <Label className="text-sm mb-3 block">{t("charFreqDist")}</Label>
              <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
                <div className="space-y-2">
                  {charFrequency.map(({ char, count, percentage }, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="text-sm font-mono w-8 text-center bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px]">
                        {char}
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1">
                          <div className="h-2 bg-[var(--color-gray-0)] rounded-[12px] overflow-hidden">
                            <div
                              className="h-full bg-blue-500"
                              style={{
                                width: `${(count / charFrequency[0].count) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                        <div className="text-sm font-mono text-muted-foreground w-16 text-right">
                          {count}
                        </div>
                        <div className="text-sm font-mono text-muted-foreground w-16 text-right">
                          {percentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="p-3 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <Label className="text-sm mb-2 block">{t("aboutMetrics")}</Label>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>
                <strong>{t("lexicalDensityTermLabel")}</strong> {t("lexicalDensityTermDesc")}
              </li>
              <li>
                <strong>{t("charFreqTermLabel")}</strong> {t("charFreqTermDesc")}
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export const textAnalyzerConfig: ToolConfig = {
  id: "text-analyzer",
  name: "Text Analyzer",
  description: "Comprehensive text analysis with word count, character count, reading time, and advanced statistics",
  category: "text",
  component: TextAnalyzerTool,
  sections: [
    {
      title: "What is text analysis?",
      content:
        "Text analysis is the process of examining text to extract meaningful statistics and metrics. This tool provides both basic counts (characters, words, lines, paragraphs) and advanced linguistic metrics (vocabulary richness, word frequency, character distribution, readability measures) to help you understand and optimize your text.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">This tool analyzes your text in real-time, providing comprehensive statistics from basic counts to advanced linguistic metrics. All calculations happen automatically as you type or paste text.</p>

          <h4 className="text-base font-semibold mb-2">Basic Counts</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>Character count (with and without spaces)</li>
            <li>Word count</li>
            <li>Line count</li>
            <li>Paragraph count</li>
            <li>Reading time (based on 200 words/minute)</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Advanced Statistics</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>Total and unique words</li>
            <li>Average word length</li>
            <li>Longest and shortest words</li>
            <li>Type-token ratio - measures vocabulary variety (unique/total words)</li>
            <li>Average sentence length - readability indicator</li>
            <li>Character frequency distribution - most common letters/numbers</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Understanding the Type-Token Ratio</h4>
          <p className="text-sm">The type-token ratio is the number of unique words (types) divided by the total number of words (tokens), expressed as a percentage. Higher values indicate more varied vocabulary, while lower values suggest more repetitive text. The ratio falls as a text gets longer, so compare texts of similar length.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Use Cases",
      content: "Word count for essays, character limits for social media, content analysis for SEO, writing analysis, vocabulary assessment, readability testing, text complexity evaluation",
      type: "text",
    },
  ],
  codeSnippet: `type TextStatistics = {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
  paragraphs: number;
  sentences: number;
  averageWordLength: number;
  readingTime: number;
};

function analyzeText(text: string): TextStatistics {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\\s/g, '').length;
  const lines = text.split('\\n').length;
  const paragraphs = text.split(/\\n\\n+/).filter((p) => p.trim()).length;

  // Extract words with Unicode word segmentation (any script, accents, don't, 3.14)
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
  const words = Array.from(segmenter.segment(text))
    .filter((s) => s.isWordLike)
    .map((s) => s.segment.toLowerCase());

  const wordCount = words.length;

  // Reading time (200 words per minute)
  const readingTime = Math.ceil(wordCount / 200);

  // Average word length
  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  const averageWordLength = wordCount > 0 ? totalLength / wordCount : 0;

  // Sentence count (Unicode sentence segmentation keeps 3.14 in one sentence)
  const sentenceSegmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
  const sentences = Array.from(sentenceSegmenter.segment(text)).filter((s) => s.segment.trim()).length;

  return {
    characters,
    charactersNoSpaces,
    words: wordCount,
    lines,
    paragraphs,
    sentences,
    averageWordLength,
    readingTime,
  };
}

// Example usage
const sampleText = \`Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.\`;

const stats = analyzeText(sampleText);

console.log(\`Characters: \${stats.characters}\`);
console.log(\`Words: \${stats.words}\`);
console.log(\`Lines: \${stats.lines}\`);
console.log(\`Paragraphs: \${stats.paragraphs}\`);
console.log(\`Sentences: \${stats.sentences}\`);
console.log(\`Average word length: \${stats.averageWordLength.toFixed(2)}\`);
console.log(\`Reading time: \${stats.readingTime} minute(s)\`);`,
  references: [
    {
      title: "Average Reading Speed",
      url: "https://en.wikipedia.org/wiki/Words_per_minute#Reading_and_comprehension",
    },
    {
      title: "Type-token ratio",
      url: "https://en.wikipedia.org/wiki/Lexical_diversity",
    },
  ],
};
