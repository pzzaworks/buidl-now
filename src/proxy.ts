import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { toolIds } from "./lib/tool-ids";

// Next 16 proxy (formerly middleware). Resolves the locale from the URL prefix
// (no prefix means the default locale; see routing.ts) and rewrites/redirects
// so each request is served under the right [locale] segment.
const handleI18nRouting = createMiddleware(routing);

// `/tools/<id>` and `/<locale>/tools/<id>`, with an optional trailing slash. The
// default locale's prefix is left out: next-intl redirects `/en/...` to the
// unprefixed URL first, and the follow-up request matches here.
const toolPathPattern = new RegExp(
  `^(/(?:${routing.locales.filter((locale) => locale !== routing.defaultLocale).join("|")}))?/tools/([^/]+)/?$`,
);

export default function proxy(request: NextRequest) {
  // Tool pages are static: one for an id that is not a tool would be rendered on
  // request, where the 404 cannot read its locale without request headers and the
  // static page fails. Such a path is served by the [...rest] catch-all instead,
  // which is dynamic and renders the site's own 404 in the right locale. The URL
  // in the address bar stays as it was.
  const match = toolPathPattern.exec(request.nextUrl.pathname);
  if (match && !toolIds.has(match[2])) {
    const locale = match[1]?.slice(1) ?? routing.defaultLocale;
    // The header next-intl sets on its own rewrites, so the 404 reads its locale.
    const headers = new Headers(request.headers);
    headers.set("X-NEXT-INTL-LOCALE", locale);
    return NextResponse.rewrite(new URL(`/${locale}/unknown-tool`, request.url), {
      request: { headers },
    });
  }
  return handleI18nRouting(request);
}

export const config = {
  // Run on everything except API routes, Next internals, and files with an
  // extension (static assets). This keeps sitemap.xml, robots.txt, manifest,
  // and /api handlers on their non-localized paths.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
