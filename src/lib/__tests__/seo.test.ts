import { describe, expect, it } from "vitest";
import { locales, defaultLocale } from "@/i18n/locales";
import { tools } from "@/lib/tools-list";
import { toolSeo } from "@/lib/tool-seo";
import { buildLocalizedToolSeo, buildToolSeoDescription, isNetworkTool, truncateAtBoundary } from "@/lib/seo";
import { web3NetworkUse } from "@/lib/network-tools";

interface SeoCatalog {
  qualifiers: Record<string, { primary: string; fallback: string }>;
  closing: string;
  closingNetwork: string;
  keywordAngles: Record<string, string>;
}

interface Catalog {
  metadata: { description: string };
  seo: SeoCatalog;
  toolMeta?: Record<string, { name?: string; description?: string } | undefined>;
}

const catalogs = Object.fromEntries(
  await Promise.all(
    locales.map(async (locale) => {
      const catalog = (await import(`@/i18n/messages/${locale}.json`)).default as Catalog;
      return [locale, catalog] as const;
    }),
  ),
);

const maximumMetaDescriptionLength = 160;
const sentenceEnding = /[.!?。！？]$/;

function collapse(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

// Mirrors `app/[locale]/tools/[id]/layout.tsx`: English uses the hand-tuned
// builder, every other locale the catalog-driven one.
function describeTool(locale: string, id: string): { description: string; closing?: string } {
  const tool = tools.find((item) => item.id === id);
  if (!tool) throw new Error(`Unknown tool ${id}`);
  if (locale === defaultLocale) {
    return { description: buildToolSeoDescription(tool, toolSeo[id]?.description) };
  }
  const { seo, toolMeta } = catalogs[locale];
  const meta = toolMeta?.[id];
  const { description } = buildLocalizedToolSeo({
    locale,
    category: tool.category,
    name: meta?.name ?? tool.name,
    description: meta?.description ?? tool.description,
    qualifierPrimary: seo.qualifiers[tool.category].primary,
    qualifierFallback: seo.qualifiers[tool.category].fallback,
    closing: isNetworkTool(id) ? seo.closingNetwork : seo.closing,
    keywordAngles: seo.keywordAngles[tool.category],
  });
  return { description, closing: isNetworkTool(id) ? seo.closingNetwork : seo.closing };
}

describe("tool meta descriptions", () => {
  for (const locale of locales) {
    it(`are complete sentences within the length limit (${locale})`, () => {
      const broken: string[] = [];
      for (const tool of tools) {
        const { description, closing } = describeTool(locale, tool.id);
        const fits = description.length <= maximumMetaDescriptionLength;
        const ends = sentenceEnding.test(description);
        // The click-through closing is a sentence of its own: it is either
        // appended whole or left out, never cut off part-way.
        const closingText = closing ? collapse(closing).replace(/[.。]+$/, "") : "";
        const closingWhole =
          !closingText ||
          description.includes(closingText) ||
          !description.includes(closingText.slice(0, 12));
        if (!fits || !ends || !closingWhole) broken.push(`${tool.id}: ${description}`);
      }
      expect(broken).toEqual([]);
    });
  }

  it("never ends a CJK description with a doubled terminator", () => {
    for (const locale of ["ja", "zh-Hans", "zh-Hant", "ko"]) {
      for (const tool of tools) {
        expect(describeTool(locale, tool.id).description).not.toMatch(/[。！？]\.$/);
      }
    }
  });

  it("keeps the German JSON formatter description intact", () => {
    const { description } = describeTool("de", "json-formatter");
    expect(description).not.toMatch(/ohne\.$/);
    expect(description).toMatch(/validieren\.$|verlassen\.$/);
    expect(description).toContain("JSON-Daten");
  });

  it("never lower-cases the first letter of an acronym", () => {
    for (const locale of locales) {
      for (const tool of tools) {
        expect(describeTool(locale, tool.id).description).not.toMatch(/(^|[\s:])\p{Ll}\p{Lu}{2,}/u);
      }
    }
  });
});

describe("network tools", () => {
  const networkIds = tools.map((tool) => tool.id).filter(isNetworkTool);

  it("are the tools web3NetworkUse lists as making network requests", () => {
    expect([...networkIds].sort()).toEqual(web3NetworkUse.map((entry) => entry.id).sort());
  });

  it("never get the in-browser, no-data-leaves closing", () => {
    for (const locale of locales) {
      const inBrowserClosing = collapse(catalogs[locale].seo.closing).replace(/[.。]+$/, "");
      for (const id of networkIds) {
        const { description } = describeTool(locale, id);
        expect(description).not.toContain(inBrowserClosing);
        if (locale === defaultLocale) {
          expect(description).not.toMatch(/browser|leav|never leaves|private/i);
        }
      }
    }
  });
});

describe("site meta description", () => {
  it("fits 160 characters with the tool count filled in, in every locale", () => {
    for (const locale of locales) {
      const description = catalogs[locale].metadata.description.replace("{count}", String(tools.length));
      expect(description.length, locale).toBeLessThanOrEqual(maximumMetaDescriptionLength);
    }
  });

  it("does not claim that everything runs in the browser", () => {
    expect(catalogs.en.metadata.description).not.toMatch(/everything|all tools/i);
  });
});

describe("truncateAtBoundary", () => {
  it("returns short text whole with a closing period", () => {
    expect(truncateAtBoundary("Format JSON", 160)).toBe("Format JSON.");
    expect(truncateAtBoundary("JSON を整形します。", 160)).toBe("JSON を整形します。");
  });

  it("keeps whole sentences instead of cutting one part-way", () => {
    const text = "First sentence here. Second sentence that runs well past the limit";
    expect(truncateAtBoundary(text, 40)).toBe("First sentence here.");
  });

  it("treats full-width terminators as sentence ends", () => {
    expect(truncateAtBoundary("整形します。登録不要で、ブラウザ内で動作する無料ツールです", 12)).toBe("整形します。");
  });

  it("ignores dots inside words when looking for a sentence end", () => {
    const text = "Supports v1.2 and v2.0 payloads with many many extra words after them";
    const result = truncateAtBoundary(text, 40);
    expect(result).toBe("Supports v1.2 and v2.0 payloads with.");
    expect(result.length).toBeLessThanOrEqual(40);
  });

  it("falls back to the last word boundary when one sentence is too long", () => {
    const result = truncateAtBoundary("one two three four five six seven eight nine ten", 20);
    expect(result).toBe("one two three four.");
  });
});
