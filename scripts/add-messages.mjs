// Merges strings into the locale catalogs under a lock, so several edits at once
// cannot overwrite each other. Usage: node scripts/add-messages.mjs <file.json>
// where the file maps locale -> dotted key -> string, for example
// { "en": { "toolUI.cidr-calculator.rangeError": "..." }, "tr": { ... } }.
// Every locale present in src/i18n/messages must be given every key.
import { mkdirSync, readFileSync, readdirSync, rmdirSync, writeFileSync } from "node:fs";

const input = JSON.parse(readFileSync(process.argv[2], "utf8"));
const dir = "src/i18n/messages";
const locales = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
const keys = Object.keys(input.en ?? {});
for (const locale of locales) {
  for (const key of keys) {
    if (typeof input[locale]?.[key] !== "string") throw new Error(`missing ${locale}: ${key}`);
  }
}

const lock = `${dir}/.lock`;
const deadline = Date.now() + 30_000;
for (;;) {
  try {
    mkdirSync(lock);
    break;
  } catch {
    if (Date.now() > deadline) throw new Error("timed out waiting for the messages lock");
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
  }
}
try {
  for (const locale of locales) {
    const file = `${dir}/${locale}.json`;
    const raw = readFileSync(file, "utf8");
    const json = JSON.parse(raw);
    for (const [key, value] of Object.entries(input[locale])) {
      const parts = key.split(".");
      let node = json;
      for (const part of parts.slice(0, -1)) node = node[part] ??= {};
      node[parts.at(-1)] = value;
    }
    writeFileSync(file, JSON.stringify(json, null, 2) + (raw.endsWith("\n") ? "\n" : ""));
  }
} finally {
  rmdirSync(lock);
}
console.log(`merged ${keys.length} keys into ${locales.length} locales`);
