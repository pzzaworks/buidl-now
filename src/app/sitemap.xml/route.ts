import {
  sitemapChildLastModified,
  sitemapChildUrl,
  sitemapChildren,
} from "@/lib/sitemaps";

// Sitemap index at /sitemap.xml, the URL robots.txt, llms.txt and the search
// consoles already point at. Next's metadata API has no sitemap index, so this
// route lists the child sitemaps that src/app/sitemaps/sitemap.ts generates.
export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function GET(): Response {
  const entries = sitemapChildren.map((child) => {
    const lastModified = sitemapChildLastModified(child);
    return [
      "<sitemap>",
      `<loc>${escapeXml(sitemapChildUrl(child))}</loc>`,
      lastModified ? `<lastmod>${lastModified.toISOString()}</lastmod>` : "",
      "</sitemap>",
    ].join("");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</sitemapindex>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
