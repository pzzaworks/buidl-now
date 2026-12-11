"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolConfig } from "@/types/tool";

// Latin letters that Unicode does not decompose into a base letter plus accents, so
// stripping combining marks cannot simplify them. Keys are lowercase; capitals are
// looked up through their lowercase form and keep an initial capital.
const TRANSLITERATION_MAP: Record<string, string> = {
  "æ": "ae", "œ": "oe", "ß": "ss",
  "ð": "d", "đ": "d", "þ": "th",
  "ø": "o", "ł": "l", "ı": "i", "ħ": "h", "ŧ": "t", "ŀ": "l", "ŋ": "ng",
};

/**
 * Replaces accented Latin letters with plain ones: NFD splits a letter such as é,
 * ő or the Turkish İ into its base letter and combining marks, the marks are
 * removed, and the few letters without a decomposition come from the table above.
 * Works per code point, so the case of every letter is preserved.
 */
export function transliterateLatin(text: string): string {
  return Array.from(text.normalize("NFD").replace(/\p{M}/gu, ""), (char) => {
    const lower = char.toLowerCase();
    const mapped = TRANSLITERATION_MAP[lower];
    if (!mapped) return char;
    return char === lower ? mapped : mapped.charAt(0).toUpperCase() + mapped.slice(1);
  }).join("");
}

export function SlugGeneratorTool() {
  const t = useTranslations("toolUI.slug-generator");
  const [input, setInput] = useState("");
  const [lowercase, setLowercase] = useState(true);
  const [separator, setSeparator] = useState<"dash" | "underscore">("dash");
  const [transliterate, setTransliterate] = useState(true);
  // Derived on render; syncing it through an effect rendered twice per change.
  const slug = useMemo(() => {
    if (!input) {
      return "";
    }

    let result = input;

    // Apply transliteration if enabled
    if (transliterate) {
      result = transliterateLatin(result);
    }

    // Convert to lowercase if enabled
    if (lowercase) {
      result = result.toLowerCase();
    }

    // Replace spaces and special characters with separator
    const sep = separator === "dash" ? "-" : "_";
    result = result
      .replace(/[^\w\s-]/g, "") // Remove non-word characters except spaces and hyphens
      .replace(/[\s_-]+/g, sep) // Replace spaces, underscores, hyphens with separator
      .replace(new RegExp(`^${sep === "-" ? "\\-" : "_"}+|${sep === "-" ? "\\-" : "_"}+$`, "g"), ""); // Trim separators from ends

    return result;
  }, [input, lowercase, separator, transliterate]);

  const handleReset = () => {
    setInput("");
  };

  return (
    <div className="space-y-6">
      {/* Input */}
      <Textarea
        label={t("inputLabel")}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("inputPlaceholder")}
        className="min-h-[100px]"
      />

      {/* Options */}
      <div className="space-y-4">
        <Label className="text-sm block">{t("options")}</Label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Checkbox
              id="lowercase"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              label={t("lowercase")}
            />
            <Checkbox
              id="transliterate"
              checked={transliterate}
              onChange={(e) => setTransliterate(e.target.checked)}
              label={t("transliterate")}
            />
          </div>

          <div>
            <Label className="mb-2 block text-sm">{t("separator")}</Label>
            <div className="flex gap-2">
              <Button
                variant={separator === "dash" ? "primary" : "secondary"}
                onClick={() => setSeparator("dash")}
                className="flex-1"
                size="sm"
              >
                {t("dash")}
              </Button>
              <Button
                variant={separator === "underscore" ? "primary" : "secondary"}
                onClick={() => setSeparator("underscore")}
                className="flex-1"
                size="sm"
              >
                {t("underscore")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Button */}
      <Button onClick={handleReset} className="w-full sm:w-auto">
        {t("reset")}
      </Button>

      {/* Output */}
      {slug && (
        <Input
          label={t("generatedSlug")}
          value={slug}
          readOnly
          showCopy
          className="font-mono"
        />
      )}
    </div>
  );
}

export const slugGeneratorConfig: ToolConfig = {
  id: "slug-generator",
  name: "Slug Generator",
  description: "Generate URL-friendly slugs from text with transliteration support",
  category: "text",
  component: SlugGeneratorTool,
  sections: [
    {
      title: "What is a URL Slug?",
      content:
        "A URL slug is the part of a web address that identifies a specific page in a user-friendly format. Slugs are typically lowercase, contain only letters, numbers, and hyphens, and are used to create clean, readable URLs that are also SEO-friendly.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Slug Generation Process</h4>
          <p className="text-sm mb-4">
            The generator processes your text through several steps: transliterating special characters (like accented letters), converting to lowercase, removing non-alphanumeric characters, and replacing spaces with your chosen separator.
          </p>

          <h4 className="text-base font-semibold mb-2">Options</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Lowercase: Convert all characters to lowercase for consistency</li>
            <li>Separator: Choose between hyphens (-) or underscores (_)</li>
            <li>Transliteration: Convert accented characters to ASCII equivalents</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Best Practices</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Keep slugs short and descriptive</li>
            <li>Use hyphens for better SEO (Google recommends hyphens over underscores)</li>
            <li>Avoid stop words like &quot;the&quot;, &quot;and&quot;, &quot;or&quot; when possible</li>
            <li>Include relevant keywords for SEO</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Blog post title",
      content: '"How to Build a REST API" → how-to-build-a-rest-api',
      type: "code",
    },
    {
      title: "With special characters",
      content: '"Café & Restaurant Guide" → cafe-restaurant-guide',
      type: "code",
    },
    {
      title: "International text",
      content: '"München Oktoberfest 2024" → munchen-oktoberfest-2024',
      type: "code",
    },
  ],
  codeSnippet: `// Letters with no Unicode decomposition; everything else loses its accents via NFD.
const TRANSLITERATION_MAP: Record<string, string> = {
  'æ': 'ae', 'œ': 'oe', 'ß': 'ss', 'ð': 'd', 'đ': 'd', 'þ': 'th',
  'ø': 'o', 'ł': 'l', 'ı': 'i',
};

function transliterate(text: string): string {
  return Array.from(text.normalize('NFD').replace(/\\p{M}/gu, ''), (char) => {
    const mapped = TRANSLITERATION_MAP[char.toLowerCase()];
    if (!mapped) return char;
    return char === char.toLowerCase() ? mapped : mapped[0].toUpperCase() + mapped.slice(1);
  }).join('');
}

function generateSlug(
  text: string,
  options: {
    lowercase?: boolean;
    separator?: '-' | '_';
    transliterate?: boolean;
  } = {}
): string {
  const { lowercase = true, separator = '-', transliterate: translit = true } = options;

  let result = text;

  // Apply transliteration
  if (translit) {
    result = transliterate(result);
  }

  // Convert to lowercase
  if (lowercase) {
    result = result.toLowerCase();
  }

  // Replace special characters and spaces
  result = result
    .replace(/[^\\w\\s-]/g, '')
    .replace(/[\\s_-]+/g, separator)
    .replace(new RegExp(\`^\${separator}+|\${separator}+$\`, 'g'), '');

  return result;
}

// Example usage
console.log(generateSlug('Hello World!')); // 'hello-world'
console.log(generateSlug('Café au Lait')); // 'cafe-au-lait'
console.log(generateSlug('My Blog Post', { separator: '_' })); // 'my_blog_post'`,
  references: [
    {
      title: "Google URL Structure Guidelines",
      url: "https://developers.google.com/search/docs/crawling-indexing/url-structure",
    },
    {
      title: "Slug (web publishing) - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Clean_URL#Slug",
    },
  ],
};
