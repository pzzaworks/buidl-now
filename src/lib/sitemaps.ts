import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools-list";
import { defaultLocale, locales, type Locale } from "@/i18n/locales";
import { toolCategories, type ToolCategory } from "@/types/tools";
import { baseUrl, languageAlternates, localeUrl } from "@/lib/site";
import { lastModifiedOf } from "@/lib/lastmod";
import { categoryHub } from "@/lib/hubs";
import { guideSourceFile } from "@/guides";

// The sitemap is split into an index (`/sitemap.xml`, src/app/sitemap.xml/route.ts)
// and small child sitemaps (`/sitemaps/sitemap/<id>.xml`, src/app/sitemaps/sitemap.ts): one for
// the home page in every language, plus one per tool category per locale. Search
// Console and Bing then report indexed vs submitted per child, so a tool group
// or a language that search engines reject shows up on its own.

// Each URL's lastmod is the real modification date of the files that render
// its content: the home page component for "/", the tool's own component and
// the locale's guide for "/tools/<id>", the hub page for a category hub. Dates come from the lastmod manifest (see
// `src/lib/lastmod.ts`) because the Docker build has no git history; a URL
// without a known date carries no lastmod instead of a build-time stamp.
const homeSource = "src/app/[locale]/page.tsx";
const toolSource = (id: string) => `src/tools/${id}.tsx`;

function latestDate(dates: (Date | undefined)[]): Date | undefined {
  let latest: Date | undefined;
  for (const date of dates) {
    if (date && (!latest || date > latest)) latest = date;
  }
  return latest;
}

// A tool page in a locale changes when its component or that locale's guide
// (src/guides/<locale>/<id>.tsx) changes.
function toolLastModified(locale: Locale, id: string): Date | undefined {
  const guide = guideSourceFile(locale, id);
  return latestDate([
    lastModifiedOf(toolSource(id)),
    guide ? lastModifiedOf(guide) : undefined,
  ]);
}

// hreflang alternates for a page that exists only in some locales; x-default
// goes to the default locale when it has the page, else to the first one.
function alternatesFor(pathname: string, pageLocales: readonly string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of pageLocales) {
    map[locale] = localeUrl(locale, pathname);
  }
  const fallback = pageLocales.includes(defaultLocale) ? defaultLocale : pageLocales[0];
  if (fallback) {
    map["x-default"] = localeUrl(fallback, pathname);
  }
  return map;
}

export type SitemapChild =
  | { id: string; kind: "home" }
  | { id: string; kind: "tools"; category: ToolCategory; locale: Locale };

// Categories in display order, skipping any that has no tools so no child
// sitemap is ever empty.
const populatedCategories = toolCategories
  .map((category) => category.id)
  .filter((category) => tools.some((tool) => tool.category === category));

export const sitemapChildren: SitemapChild[] = [
  { id: "home", kind: "home" },
  ...populatedCategories.flatMap((category) =>
    locales.map(
      (locale): SitemapChild => ({
        // Ids are looked up, never split: both categories ("encoders-decoders")
        // and locales ("pt-BR") contain hyphens.
        id: `${category}-${locale}`,
        kind: "tools",
        category,
        locale,
      }),
    ),
  ),
];

export function findSitemapChild(id: string): SitemapChild | undefined {
  return sitemapChildren.find((child) => child.id === id);
}

/**
 * Absolute URL a child sitemap is served at: Next serves generateSitemaps ids as
 * <segment>/sitemap/<id>.xml. The children live under /sitemaps because
 * /sitemap.xml itself is the index route.
 */
export function sitemapChildUrl(child: SitemapChild): string {
  return `${baseUrl}/sitemaps/sitemap/${child.id}.xml`;
}

// One locale's URL for a logical route. Every entry carries the full hreflang
// alternates map so crawlers can pair the language variants, even though each
// child only lists the URLs of its own locale.
function entryFor(
  locale: Locale,
  pathname: string,
  lastModified: Date | undefined,
  changeFrequency: "weekly" | "monthly",
  priority: number,
): MetadataRoute.Sitemap[number] {
  return {
    url: localeUrl(locale, pathname),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
    alternates: { languages: languageAlternates(pathname) },
  };
}

export function sitemapEntries(child: SitemapChild): MetadataRoute.Sitemap {
  if (child.kind === "home") {
    const lastModified = lastModifiedOf(homeSource);
    return locales.map((locale) => entryFor(locale, "", lastModified, "weekly", 1));
  }

  // The category hub, where this locale has one, leads its category's child.
  const hub = categoryHub(child.locale, child.category);
  const hubLastModified = hub ? latestDate(hub.sources.map(lastModifiedOf)) : undefined;
  const hubEntries: MetadataRoute.Sitemap = hub
    ? [
        {
          url: localeUrl(child.locale, hub.path),
          ...(hubLastModified ? { lastModified: hubLastModified } : {}),
          changeFrequency: "weekly",
          priority: 0.9,
          alternates: { languages: alternatesFor(hub.path, hub.locales) },
        },
      ]
    : [];

  return [
    ...hubEntries,
    ...tools
      .filter((tool) => tool.category === child.category)
      .map((tool) =>
        entryFor(child.locale, tool.path, toolLastModified(child.locale, tool.id), "monthly", 0.8),
      ),
  ];
}

/** Latest lastmod among a child's URLs, used as that child's <lastmod> in the index. */
export function sitemapChildLastModified(child: SitemapChild): Date | undefined {
  let latest: Date | undefined;
  for (const entry of sitemapEntries(child)) {
    const { lastModified } = entry;
    if (!(lastModified instanceof Date)) continue;
    if (!latest || lastModified > latest) latest = lastModified;
  }
  return latest;
}
