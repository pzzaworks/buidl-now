import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./locales";

// `as-needed` keeps the default-locale (English) URLs unprefixed - buidl.pzza.works/
// and /tools/<id> stay exactly as they are today - while every other language
// is served under its own prefix (/es, /fr, /zh-Hant, ...). This preserves the
// existing indexed English URLs and avoids a sitewide redirect on launch.
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  // Every URL serves one fixed language: "/" is always English (the x-default),
  // never a redirect chosen from Accept-Language or a cookie, as Google
  // recommends for multilingual sites. Visitors switch with the language
  // switcher, and search engines find the other languages through hreflang.
  // With detection off a locale cookie would never be read, so none is set.
  localeDetection: false,
  localeCookie: false,
});
