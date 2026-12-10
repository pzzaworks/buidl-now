#!/usr/bin/env node
/**
 * Sitemap lastmod manifest.
 *
 * Records, for every file a sitemap URL is built from, the date its content
 * last really changed together with a sha256 of that content. The sitemap
 * reads the dates from this manifest and leaves <lastmod> out for any file
 * without one, so it never publishes a made-up date.
 *
 * With full git history (local or CI) the manifest is rebuilt: a file's date
 * is its last content-changing commit, or its mtime while it has uncommitted
 * edits. The production image is built without git history (.git is not part
 * of the Docker context), so the manifest is committed, and there the script
 * only verifies it: a file whose content no longer matches its recorded hash,
 * or that is new, loses its date instead of keeping a stale one.
 *
 * Usage:  npm run lastmod   (also runs before every build)
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Keep in sync with the files `src/lib/sitemaps.ts` dates its URLs by: the
// home page component, one component per tool, the per-locale tool guides and
// the category hub pages (src/lib/hubs.ts).
const SOURCES = [
  "src/app/[locale]/page.tsx",
  "src/app/[locale]/web3/page.tsx",
  "src/lib/web3-hub.ts",
  "src/guides",
  "src/tools",
];
const OUTPUT = "src/lib/lastmod-manifest.json";
const COMMIT_MARKER = "\u0001";

function git(args) {
  return execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function nulList(output) {
  return output.split("\0").filter(Boolean);
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(path.join(ROOT, file))).digest("hex");
}

function hasFullHistory() {
  try {
    return git(["rev-parse", "--is-shallow-repository"]).trim() === "false";
  } catch {
    return false;
  }
}

// Walks `git log --name-status` output (newest first) and yields each
// commit's date with its status and resulting path per changed file.
function* logEntries(args) {
  let commitDate;
  const log = git(["log", "-M", "--name-status", `--format=${COMMIT_MARKER}%cI`, ...args]);
  for (const line of log.split("\n")) {
    if (line.startsWith(COMMIT_MARKER)) {
      commitDate = line.slice(COMMIT_MARKER.length);
    } else if (line && commitDate) {
      const fields = line.split("\t");
      yield { date: commitDate, status: fields[0], file: fields[fields.length - 1] };
    }
  }
}

// A pure rename (100% similar) moves a file without changing its content.
const isPureRename = (status) => status === "R100";

// Last content-changing commit date per path. The first commit a path shows
// up in is its latest; when that is a pure rename, its history is followed
// back to the last commit that actually edited it.
function lastCommitDates() {
  const dates = new Map();
  const renamed = new Set();
  for (const { date, status, file } of logEntries(["--", ...SOURCES])) {
    if (dates.has(file) || renamed.has(file)) continue;
    if (isPureRename(status)) renamed.add(file);
    else dates.set(file, date);
  }
  for (const file of renamed) {
    for (const { date, status } of logEntries(["--follow", "--", file])) {
      if (!isPureRename(status)) {
        dates.set(file, date);
        break;
      }
    }
  }
  return dates;
}

function buildFromGit() {
  const files = nulList(
    git(["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", ...SOURCES]),
  );
  // Edited or new files have no commit for their current content yet; their
  // mtime is when that content was written.
  const uncommitted = new Set([
    ...nulList(git(["diff", "--name-only", "-z", "HEAD", "--", ...SOURCES])),
    ...nulList(git(["ls-files", "-z", "--others", "--exclude-standard", "--", ...SOURCES])),
  ]);
  const committed = lastCommitDates();

  const manifest = {};
  for (const file of files) {
    let hash;
    try {
      hash = sha256(file);
    } catch {
      continue; // Deleted in the working tree.
    }
    const commitDate = committed.get(file);
    const modified = uncommitted.has(file)
      ? statSync(path.join(ROOT, file)).mtime
      : commitDate
        ? new Date(commitDate)
        : undefined;
    manifest[file] = modified ? { modified: modified.toISOString(), sha256: hash } : { sha256: hash };
  }
  return manifest;
}

function sourceFilesOnDisk() {
  return SOURCES.flatMap((source) => {
    try {
      const absolute = path.join(ROOT, source);
      if (statSync(absolute).isFile()) return [source];
      return readdirSync(absolute, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
        .map((entry) => path.relative(ROOT, path.join(entry.parentPath, entry.name)));
    } catch {
      return [];
    }
  });
}

function verifyCommitted(previous) {
  const manifest = {};
  for (const file of sourceFilesOnDisk()) {
    const hash = sha256(file);
    const entry = previous[file];
    manifest[file] = entry?.modified && entry.sha256 === hash
      ? { modified: entry.modified, sha256: hash }
      : { sha256: hash };
  }
  return manifest;
}

function sortKeys(manifest) {
  return Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

function main() {
  const outputPath = path.join(ROOT, OUTPUT);
  let previousText;
  try {
    previousText = readFileSync(outputPath, "utf8");
  } catch {
    previousText = undefined;
  }

  const fullHistory = hasFullHistory();
  const manifest = sortKeys(
    fullHistory ? buildFromGit() : verifyCommitted(previousText ? JSON.parse(previousText) : {}),
  );
  const next = `${JSON.stringify(manifest, null, 2)}\n`;
  if (next !== previousText) writeFileSync(outputPath, next);

  const entries = Object.values(manifest);
  const dated = entries.filter((entry) => entry.modified).length;
  const mode = fullHistory ? "rebuilt from git history" : "verified without git history";
  console.log(`lastmod: ${mode}, ${dated}/${entries.length} files dated`);
}

try {
  main();
} catch (error) {
  // Dates are best effort: never fail the build over them.
  console.warn(`lastmod: skipped (${error instanceof Error ? error.message : error})`);
}
