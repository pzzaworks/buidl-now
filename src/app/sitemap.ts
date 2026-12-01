import { MetadataRoute } from "next";
import { tools } from "@/lib/tools-list";
import { locales } from "@/i18n/locales";
import { languageAlternates, localeUrl } from "@/lib/site";
import { lastModifiedOf } from "@/lib/lastmod";

// Each URL's lastmod is the real modification date of the component that
// renders its content: the home page component for "/", the tool's own
// component for "/tools/<id>". Dates come from the lastmod manifest (see
// `src/lib/lastmod.ts`) because the Docker build has no git history; a URL
// without a known date carries no lastmod instead of a build-time stamp.
const homeSource = "src/app/[locale]/page.tsx";
const toolSource = (id: string) => `src/tools/${id}.tsx`;

// Each logical route is emitted once per locale, and every entry carries the
// full hreflang alternates map so crawlers can pair the language variants.
function entriesForPath(
  pathname: string,
  lastModified: Date | undefined,
  changeFrequency: "weekly" | "monthly",
  priority: number,
): MetadataRoute.Sitemap {
  const languages = languageAlternates(pathname);
  return locales.map((locale) => ({
    url: localeUrl(locale, pathname),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entriesForPath("", lastModifiedOf(homeSource), "weekly", 1),
    ...tools.flatMap((tool) =>
      entriesForPath(tool.path, lastModifiedOf(toolSource(tool.id)), "monthly", 0.8),
    ),
  ];
}
