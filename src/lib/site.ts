import { defaultLocale, locales } from "@/i18n/locales";

export const baseUrl = "https://buidlnow.com";

// Absolute URL for a path in a given locale. Default-locale URLs stay
// unprefixed (localePrefix: "as-needed"), every other locale is prefixed.
export function localeUrl(locale: string, pathname = ""): string {
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  return `${baseUrl}${prefix}${pathname}`;
}

// hreflang alternates map for a route, covering every locale plus x-default.
// `pathname` is the locale-agnostic path ("" for home, "/tools/abi-encoder").
export function languageAlternates(pathname = ""): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of locales) {
    map[locale] = localeUrl(locale, pathname);
  }
  map["x-default"] = localeUrl(defaultLocale, pathname);
  return map;
}

// The tool the home page shows before the visitor picks one. Shared by the
// home page and the locale layout, which ships that tool's strings with the
// page so the home page renders it without fetching anything.
export const homeToolId = "function-selector";

// The product demo on YouTube, shown on the home page behind a click-to-play
// poster. Its poster path is allowed in `images.remotePatterns` (next.config.ts).
export const demoVideoId = "qeRswYV_3mM";
export const demoVideoDuration = "0:44";
