"use client";

import { type ReactNode, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolConfig } from "@/types/tool";
import { graphemeCount, graphemes } from "@/lib/text-segmentation";

type EllipsisPosition = "end" | "middle" | "start";

export interface TruncateOptions {
  maxLength: number;
  ellipsis: string;
  position: EllipsisPosition;
  wordBoundary: boolean;
}

/**
 * Shortens `input` to at most `maxLength` graphemes, ellipsis included. Lengths are
 * counted in graphemes, so a cut never splits an emoji or a letter from its accent.
 * When the ellipsis alone is as long as the limit or longer, there is no room for
 * text and the ellipsis itself is clipped to the limit, like CSS text-overflow.
 */
export function truncateText(input: string, options: TruncateOptions): string {
  const { maxLength: max, ellipsis, position, wordBoundary } = options;
  const chars = graphemes(input);
  if (chars.length <= max) {
    return input;
  }

  const marker = graphemes(ellipsis);
  if (marker.length >= max) {
    return marker.slice(0, max).join("");
  }
  const available = max - marker.length;

  if (position === "end") {
    let kept = chars.slice(0, available);
    if (wordBoundary) {
      const lastSpace = kept.lastIndexOf(" ");
      if (lastSpace > max * 0.3) {
        kept = kept.slice(0, lastSpace);
      }
    }
    return kept.join("").trimEnd() + ellipsis;
  }

  if (position === "start") {
    let kept = chars.slice(chars.length - available);
    if (wordBoundary) {
      const firstSpace = kept.indexOf(" ");
      if (firstSpace > 0 && firstSpace < kept.length * 0.7) {
        kept = kept.slice(firstSpace + 1);
      }
    }
    return ellipsis + kept.join("").trimStart();
  }

  // Middle: the extra grapheme of an odd budget goes to the start.
  const startLength = Math.ceil(available / 2);
  const endLength = available - startLength;
  let startPart = chars.slice(0, startLength);
  let endPart = endLength > 0 ? chars.slice(chars.length - endLength) : [];

  if (wordBoundary) {
    const lastSpaceStart = startPart.lastIndexOf(" ");
    if (lastSpaceStart > startLength * 0.5) {
      startPart = startPart.slice(0, lastSpaceStart);
    }
    const firstSpaceEnd = endPart.indexOf(" ");
    if (firstSpaceEnd > 0 && firstSpaceEnd < endLength * 0.5) {
      endPart = endPart.slice(firstSpaceEnd + 1);
    }
  }

  return startPart.join("").trimEnd() + ellipsis + endPart.join("").trimStart();
}

// Styles the number inside the translated "<num>#</num> characters" count.
function highlightCount(chunks: ReactNode) {
  return <span className="font-mono font-medium text-foreground">{chunks}</span>;
}

export function StringTruncatorTool() {
  const t = useTranslations("toolUI.string-truncator");
  const [input, setInput] = useState("");
  const [maxLength, setMaxLength] = useState("50");
  const [ellipsisPosition, setEllipsisPosition] = useState<EllipsisPosition>("end");
  const [wordBoundary, setWordBoundary] = useState(true);
  const [customEllipsis, setCustomEllipsis] = useState("...");
  // Derived on render; syncing it through an effect rendered twice per change.
  const output = useMemo(() => {
    if (!input) {
      return "";
    }
    // An empty, zero or negative limit falls back to the default of 50.
    const parsed = parseInt(maxLength, 10);
    return truncateText(input, {
      maxLength: parsed > 0 ? parsed : 50,
      ellipsis: customEllipsis || "...",
      position: ellipsisPosition,
      wordBoundary,
    });
  }, [input, maxLength, ellipsisPosition, wordBoundary, customEllipsis]);

  const handleReset = () => {
    setInput("");
    setMaxLength("50");
    setEllipsisPosition("end");
    setWordBoundary(true);
    setCustomEllipsis("...");
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <Textarea
        label={t("inputLabel")}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("inputPlaceholder")}
        className="min-h-[150px]"
      />

      {/* Stats */}
      {input && (
        <div className="p-3 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
          <div className="text-sm text-muted-foreground">
            {t("inputLength")} {t.rich("charCount", { count: graphemeCount(input), num: highlightCount })}
            {output && (
              <>
                {" | "}
                {t("outputLength")} {t.rich("charCount", { count: graphemeCount(output), num: highlightCount })}
              </>
            )}
          </div>
        </div>
      )}

      {/* Options */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label={t("maxLength")}
            type="number"
            min="1"
            max="10000"
            value={maxLength}
            onChange={(e) => setMaxLength(e.target.value)}
            placeholder="50"
          />
          <Input
            label={t("ellipsisChars")}
            value={customEllipsis}
            onChange={(e) => setCustomEllipsis(e.target.value)}
            placeholder="..."
          />
        </div>

        <div>
          <Label className="mb-2 block text-sm">{t("ellipsisPosition")}</Label>
          <div className="flex gap-2">
            <Button
              variant={ellipsisPosition === "end" ? "primary" : "secondary"}
              onClick={() => setEllipsisPosition("end")}
              className="flex-1"
              size="sm"
            >
              {t("end")}
            </Button>
            <Button
              variant={ellipsisPosition === "middle" ? "primary" : "secondary"}
              onClick={() => setEllipsisPosition("middle")}
              className="flex-1"
              size="sm"
            >
              {t("middle")}
            </Button>
            <Button
              variant={ellipsisPosition === "start" ? "primary" : "secondary"}
              onClick={() => setEllipsisPosition("start")}
              className="flex-1"
              size="sm"
            >
              {t("start")}
            </Button>
          </div>
        </div>

        <Checkbox
          id="wordBoundary"
          checked={wordBoundary}
          onChange={(e) => setWordBoundary(e.target.checked)}
          label={t("wordBoundary")}
        />
      </div>

      {/* Reset Button */}
      <Button onClick={handleReset} className="w-full sm:w-auto">
        {t("reset")}
      </Button>

      {/* Output */}
      {output && (
        <Textarea
          label={t("truncatedLabel")}
          value={output}
          readOnly
          showCopy
          className="min-h-[100px]"
        />
      )}
    </div>
  );
}

export const stringTruncatorConfig: ToolConfig = {
  id: "string-truncator",
  name: "String Truncator",
  description: "Truncate strings with various options for ellipsis position and word boundaries",
  category: "text",
  component: StringTruncatorTool,
  sections: [
    {
      title: "What is String Truncation?",
      content:
        "String truncation is the process of shortening text to fit within a specific character limit while indicating that the text has been shortened, typically using an ellipsis (...). This is commonly used in user interfaces to display previews of longer content.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Truncation Methods</h4>
          <p className="text-sm mb-4">
            This tool offers three truncation methods: end truncation (most common), middle truncation (useful for file paths), and start truncation (for showing the end of text).
          </p>

          <h4 className="text-base font-semibold mb-2">Options</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Max Length: The maximum number of characters in the output (including ellipsis)</li>
            <li>Ellipsis Position: Where to place the ellipsis (end, middle, or start)</li>
            <li>Word Boundary: Avoid cutting words in the middle for better readability</li>
            <li>Custom Ellipsis: Use any character(s) as the truncation indicator</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>UI text previews (blog excerpts, product descriptions)</li>
            <li>File path display (middle truncation)</li>
            <li>Meta descriptions for SEO</li>
            <li>Social media character limits</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "End truncation",
      content: '"The quick brown fox jumps over the lazy dog" → "The quick brown fox..."',
      type: "code",
    },
    {
      title: "Middle truncation (file paths)",
      content: '"/Users/documents/projects/my-app/src/index.ts" → "/Users/.../index.ts"',
      type: "code",
    },
    {
      title: "Start truncation",
      content: '"This is a very long sentence" → "...very long sentence"',
      type: "code",
    },
  ],
  codeSnippet: `type EllipsisPosition = 'end' | 'middle' | 'start';

// Split into user-perceived characters so an emoji is never cut in half.
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const graphemes = (s: string) => Array.from(segmenter.segment(s), (p) => p.segment);

function truncateString(
  text: string,
  maxLength = 50,
  ellipsis = '...',
  position: EllipsisPosition = 'end'
): string {
  const chars = graphemes(text);
  if (chars.length <= maxLength) return text;

  // No room for text: clip the ellipsis itself, like CSS text-overflow.
  const marker = graphemes(ellipsis);
  if (marker.length >= maxLength) return marker.slice(0, maxLength).join('');

  const available = maxLength - marker.length;
  if (position === 'end') {
    return chars.slice(0, available).join('').trimEnd() + ellipsis;
  }
  if (position === 'start') {
    return ellipsis + chars.slice(chars.length - available).join('').trimStart();
  }
  const startLength = Math.ceil(available / 2);
  const endLength = available - startLength;
  return (
    chars.slice(0, startLength).join('') +
    ellipsis +
    (endLength > 0 ? chars.slice(chars.length - endLength).join('') : '')
  );
}

// Example usage
const longText = 'The quick brown fox jumps over the lazy dog';

console.log(truncateString(longText, 20));
// Output: "The quick brown f..."

console.log(truncateString(longText, 20, '...', 'middle'));
// Output: "The quick...lazy dog"

console.log(truncateString('Hi 😀😀😀 there', 7));
// Output: "Hi 😀..."`,
  references: [
    {
      title: "CSS text-overflow Property",
      url: "https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow",
    },
    {
      title: "String Truncation Best Practices",
      url: "https://uxdesign.cc/the-art-of-text-truncation-eb0ef13ce0f8",
    },
  ],
};
