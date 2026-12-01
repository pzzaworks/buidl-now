import manifest from "./lastmod-manifest.json";

// Real modification dates for sitemap <lastmod>, from the manifest that
// `scripts/sitemap-lastmod.mjs` maintains (run before every build). Files whose
// date is unknown carry no `modified`, so the sitemap omits <lastmod> for them
// rather than guessing.

interface ManifestEntry {
  modified?: string;
  sha256: string;
}

const entries: Record<string, ManifestEntry | undefined> = manifest;

/** Modification date of one file (path relative to the project root). */
export function lastModifiedOf(file: string): Date | undefined {
  const modified = entries[file]?.modified;
  return modified ? new Date(modified) : undefined;
}
