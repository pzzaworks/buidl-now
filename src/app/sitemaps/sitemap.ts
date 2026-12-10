import type { MetadataRoute } from "next";
import { notFound } from "next/navigation";
import { findSitemapChild, sitemapChildren, sitemapEntries } from "@/lib/sitemaps";

// Child sitemaps, served at /sitemaps/sitemap/<id>.xml and listed by the sitemap index
// at /sitemap.xml (src/app/sitemap.xml/route.ts). How the URLs are split and
// dated lives in `src/lib/sitemaps.ts`.
export async function generateSitemaps() {
  return sitemapChildren.map(({ id }) => ({ id }));
}

export default async function sitemap({
  id,
}: {
  id: Promise<string>;
}): Promise<MetadataRoute.Sitemap> {
  const child = findSitemapChild(await id);
  if (!child) {
    notFound();
  }
  return sitemapEntries(child);
}
