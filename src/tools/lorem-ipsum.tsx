"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolConfig } from "@/types/tool";

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum"
];

const LOREM_START = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";

export const MIN_COUNT = 1;
export const MAX_COUNT = 100;

/** The count as a whole number from 1 to 100, or null when it is outside that range. */
export function parseCount(value: string): number | null {
  if (value.trim() === "") return null;
  const num = Number(value);
  return Number.isInteger(num) && num >= MIN_COUNT && num <= MAX_COUNT ? num : null;
}

/**
 * Joins words into one fragment that reads as text: the first word capitalized, no
 * trailing comma left over from the classic opening, and a closing period.
 */
export function finishWords(words: string[]): string {
  if (words.length === 0) return "";
  const text = words.join(" ").replace(/,$/, "");
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
}

export function LoremIpsumTool() {
  const t = useTranslations("toolUI.lorem-ipsum");
  const [count, setCount] = useState("3");
  const [type, setType] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [output, setOutput] = useState("");
  const [countError, setCountError] = useState(false);

  const generateWord = () => {
    return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
  };

  const generateSentence = (wordCount?: number) => {
    const numWords = wordCount || Math.floor(Math.random() * 10) + 5; // 5-14 words
    const words: string[] = [];

    for (let i = 0; i < numWords; i++) {
      words.push(generateWord());
    }

    // Capitalize first word
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);

    return words.join(" ") + ".";
  };

  const generateParagraph = (sentenceCount?: number) => {
    const numSentences = sentenceCount || Math.floor(Math.random() * 4) + 3; // 3-6 sentences
    const sentences: string[] = [];

    for (let i = 0; i < numSentences; i++) {
      sentences.push(generateSentence());
    }

    return sentences.join(" ");
  };

  const handleGenerate = () => {
    const num = parseCount(count);
    if (num === null) {
      setCountError(true);
      setOutput("");
      return;
    }
    setCountError(false);
    let result = "";

    if (type === "words") {
      const words: string[] = [];
      if (startWithLorem) {
        // Start with "Lorem ipsum dolor sit amet" (5 words)
        const loremStart = LOREM_START.split(" ").slice(0, Math.min(5, num));
        words.push(...loremStart);

        // Generate remaining words
        for (let i = loremStart.length; i < num; i++) {
          words.push(generateWord());
        }
      } else {
        for (let i = 0; i < num; i++) {
          words.push(generateWord());
        }
      }
      result = finishWords(words);
    } else if (type === "sentences") {
      const sentences: string[] = [];
      if (startWithLorem) {
        sentences.push(LOREM_START + ".");
        for (let i = 1; i < num; i++) {
          sentences.push(generateSentence());
        }
      } else {
        for (let i = 0; i < num; i++) {
          sentences.push(generateSentence());
        }
      }
      result = sentences.join(" ");
    } else {
      // paragraphs
      const paragraphs: string[] = [];
      if (startWithLorem) {
        paragraphs.push(LOREM_START + ". " + generateParagraph(4).split(". ").slice(1).join(". "));
        for (let i = 1; i < num; i++) {
          paragraphs.push(generateParagraph());
        }
      } else {
        for (let i = 0; i < num; i++) {
          paragraphs.push(generateParagraph());
        }
      }
      result = paragraphs.join("\n\n");
    }

    setOutput(result);
  };

  return (
    <div className="space-y-6">
      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label={t("count")}
            type="number"
            min={MIN_COUNT}
            max={MAX_COUNT}
            step={1}
            value={count}
            onChange={(e) => {
              setCount(e.target.value);
              setCountError(false);
            }}
            placeholder="3"
            aria-invalid={countError}
          />
          {countError && (
            <div role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
              {t("countRange", { min: MIN_COUNT, max: MAX_COUNT })}
            </div>
          )}
        </div>

        <div>
          <Label className="mb-2 block text-sm">{t("type")}</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={type === "paragraphs" ? "primary" : "secondary"}
              aria-pressed={type === "paragraphs"}
              onClick={() => setType("paragraphs")}
              className="flex-1"
              size="sm"
            >
              {t("paragraphs")}
            </Button>
            <Button
              variant={type === "sentences" ? "primary" : "secondary"}
              aria-pressed={type === "sentences"}
              onClick={() => setType("sentences")}
              className="flex-1"
              size="sm"
            >
              {t("sentences")}
            </Button>
            <Button
              variant={type === "words" ? "primary" : "secondary"}
              aria-pressed={type === "words"}
              onClick={() => setType("words")}
              className="flex-1"
              size="sm"
            >
              {t("words")}
            </Button>
          </div>
        </div>
      </div>

      {/* Options */}
      <div>
        <Checkbox
          id="startWithLorem"
          checked={startWithLorem}
          onChange={(e) => setStartWithLorem(e.target.checked)}
          label={t("startWithLorem")}
        />
      </div>

      {/* Generate Button */}
      <Button onClick={handleGenerate} variant="primary" className="w-full">
        {t("generate")}
      </Button>

      {/* Output */}
      {output && (
        <Textarea
          label={t("generatedText")}
          value={output}
          readOnly
          showCopy
          className="min-h-[300px]"
        />
      )}
    </div>
  );
}

export const loremIpsumConfig: ToolConfig = {
  id: "lorem-ipsum",
  name: "Lorem Ipsum Generator",
  description: "Generate Lorem Ipsum placeholder text",
  category: "text",
  component: LoremIpsumTool,
  sections: [
    {
      title: "What is Lorem Ipsum?",
      content:
        "Lorem Ipsum is placeholder text commonly used in the graphic, print, and publishing industries for previewing layouts and visual mockups. It helps designers focus on design elements without being distracted by meaningful content.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Generator Functionality</h4>
          <p className="text-sm mb-4">This tool generates Lorem Ipsum text in paragraphs, sentences, or words. You can specify the count and optionally start with the classic &quot;Lorem ipsum dolor sit amet&quot; phrase.</p>

          <h4 className="text-base font-semibold mb-2">Origin</h4>
          <p className="text-sm mb-4">Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of &quot;de Finibus Bonorum et Malorum&quot; (The Extremes of Good and Evil) by Cicero, written in 45 BC. It has been used as dummy text since the 1500s.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Classic start",
      content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
      type: "text",
    },
  ],
  codeSnippet: `const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'
];

const LOREM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit';

function generateWord(): string {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
}

function generateSentence(wordCount?: number): string {
  const numWords = wordCount || Math.floor(Math.random() * 10) + 5; // 5-14 words
  const words: string[] = [];

  for (let i = 0; i < numWords; i++) {
    words.push(generateWord());
  }

  // Capitalize first word
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return words.join(' ') + '.';
}

function generateParagraph(sentenceCount?: number): string {
  const numSentences = sentenceCount || Math.floor(Math.random() * 4) + 3; // 3-6 sentences
  const sentences: string[] = [];

  for (let i = 0; i < numSentences; i++) {
    sentences.push(generateSentence());
  }

  return sentences.join(' ');
}

function generateLoremIpsum(count: number, type: 'paragraphs' | 'sentences' | 'words', startWithLorem = true): string {
  if (type === 'paragraphs') {
    const paragraphs: string[] = [];
    if (startWithLorem && count > 0) {
      paragraphs.push(LOREM_START + '. ' + generateParagraph(4).split('. ').slice(1).join('. '));
      for (let i = 1; i < count; i++) {
        paragraphs.push(generateParagraph());
      }
    } else {
      for (let i = 0; i < count; i++) {
        paragraphs.push(generateParagraph());
      }
    }
    return paragraphs.join('\\n\\n');
  }

  return ''; // Simplified for brevity
}

// Example usage
const loremText = generateLoremIpsum(3, 'paragraphs', true);
console.log(loremText);`,
  references: [
    {
      title: "Lorem Ipsum - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Lorem_ipsum",
    },
  ],
};
