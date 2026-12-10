import type { ToolCategory } from "@/types/tools";

// Category hub pages: server-rendered landing pages that list and explain the
// tools of one category. A hub exists only in the locales its copy is written
// for (it is never machine-translated), so every lookup is per locale.

export interface CategoryHub {
  category: ToolCategory;
  /** Locale-agnostic path of the hub. */
  path: string;
  /** Locales the hub is written in and served for. */
  locales: readonly string[];
  /** Files the hub page renders from (page and copy), for sitemap lastmod. */
  sources: readonly string[];
}

export const categoryHubs: readonly CategoryHub[] = [
  {
    category: "web3",
    path: "/web3",
    locales: ["en"],
    sources: ["src/app/[locale]/web3/page.tsx", "src/lib/web3-hub.ts"],
  },
];

/** The hub of a category in a locale, if that locale has one. */
export function categoryHub(locale: string, category: string): CategoryHub | undefined {
  return categoryHubs.find((hub) => hub.category === category && hub.locales.includes(locale));
}
