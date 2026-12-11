// An HTML minifier that removes comments and only the whitespace a browser would not
// render. It reads the markup as tags, text and raw text, so script and style bodies,
// attribute values and <pre> content are never edited.

type Token =
  | { type: "text"; value: string }
  | { type: "comment" }
  | { type: "declaration"; value: string }
  | { type: "tag"; name: string; closing: boolean; value: string }
  | { type: "raw"; value: string };

// Elements whose content is raw text: a `<` inside them does not start a tag.
const RAW_TEXT = new Set(["script", "style", "textarea", "title", "xmp"]);

// Elements that keep their whitespace exactly as written.
const PRESERVE_WHITESPACE = new Set(["pre", "listing", "plaintext"]);

// Elements a browser lays out as blocks (or that are not rendered at all), so the
// whitespace at their start, end and around their tags never shows. Anything not
// listed, including custom elements, is treated as inline and keeps one space.
const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "body", "caption", "center", "col",
  "colgroup", "dd", "details", "dialog", "dir", "div", "dl", "dt", "fieldset",
  "figcaption", "figure", "footer", "form", "frameset", "h1", "h2", "h3", "h4", "h5",
  "h6", "head", "header", "hgroup", "hr", "html", "legend", "li", "main", "menu", "nav",
  "ol", "optgroup", "option", "p", "pre", "search", "section", "summary", "table",
  "tbody", "td", "tfoot", "th", "thead", "tr", "ul",
]);

const WHITESPACE_RUN = /[ \t\n\r\f]+/g;
const TAG_START = /<(?:[A-Za-z]|\/[A-Za-z]|!|\?)/g;

/** Reads a start or end tag, skipping over `>` inside quoted attribute values. */
function readTag(html: string, start: number): number {
  let quote: string | null = null;
  for (let i = start + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i + 1;
    }
  }
  return html.length;
}

/**
 * Collapses the whitespace between attributes to one space and drops it around `=`
 * and before `>`. Unquoted attribute values cannot contain whitespace, and quoted
 * values are copied unchanged.
 */
function compactTag(tag: string): string {
  let out = "";
  let quote: string | null = null;
  let pendingSpace = false;
  for (const ch of tag) {
    if (quote) {
      out += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (/[ \t\n\r\f]/.test(ch)) {
      pendingSpace = true;
      continue;
    }
    if (pendingSpace && ch !== ">" && ch !== "=" && !out.endsWith("=")) out += " ";
    pendingSpace = false;
    if (ch === '"' || ch === "'") quote = ch;
    out += ch;
  }
  return out;
}

function tokenize(html: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < html.length) {
    TAG_START.lastIndex = i;
    const match = TAG_START.exec(html);
    const next = match ? match.index : html.length;
    if (next > i) {
      tokens.push({ type: "text", value: html.slice(i, next) });
      i = next;
      continue;
    }

    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      tokens.push({ type: "comment" });
      i = end === -1 ? html.length : end + 3;
    } else if (html.startsWith("<![CDATA[", i)) {
      const end = html.indexOf("]]>", i + 9);
      const stop = end === -1 ? html.length : end + 3;
      tokens.push({ type: "declaration", value: html.slice(i, stop) });
      i = stop;
    } else if (html[i + 1] === "!" || html[i + 1] === "?") {
      const end = html.indexOf(">", i);
      const stop = end === -1 ? html.length : end + 1;
      tokens.push({ type: "declaration", value: html.slice(i, stop) });
      i = stop;
    } else {
      const stop = readTag(html, i);
      const value = html.slice(i, stop);
      const closing = value[1] === "/";
      const name = (/^<\/?([^\s/>]+)/.exec(value)?.[1] ?? "").toLowerCase();
      tokens.push({ type: "tag", name, closing, value: compactTag(value) });
      i = stop;

      if (!closing && RAW_TEXT.has(name) && !value.endsWith("/>")) {
        const closeTag = new RegExp(`</${name}(?=[\\s/>]|$)`, "ig");
        closeTag.lastIndex = i;
        const close = closeTag.exec(html);
        const end = close ? close.index : html.length;
        if (end > i) tokens.push({ type: "raw", value: html.slice(i, end) });
        i = end;
      }
    }
  }

  return tokens;
}

function isBoundary(token: Token | undefined): boolean {
  if (!token) return true;
  if (token.type === "declaration") return true;
  return token.type === "tag" && BLOCK.has(token.name);
}

export function minifyHtml(html: string): string {
  // Comments go first, so the text on both sides of one merges into a single run.
  const tokens: Token[] = [];
  for (const token of tokenize(html)) {
    if (token.type === "comment") continue;
    const last = tokens[tokens.length - 1];
    if (token.type === "text" && last?.type === "text") {
      last.value += token.value;
    } else {
      tokens.push(token);
    }
  }

  let out = "";
  let preserveDepth = 0;
  let inHead = false;

  tokens.forEach((token, index) => {
    if (token.type === "tag") {
      if (PRESERVE_WHITESPACE.has(token.name)) {
        preserveDepth = Math.max(0, preserveDepth + (token.closing ? -1 : 1));
      }
      if (token.name === "head") inHead = !token.closing;
      if (token.name === "body") inHead = false;
      out += token.value;
      return;
    }
    if (token.type !== "text") {
      if (token.type !== "comment") out += token.value;
      return;
    }

    if (preserveDepth > 0) {
      out += token.value;
      return;
    }

    let text = token.value.replace(WHITESPACE_RUN, " ");
    // Whitespace between the elements of <head> is never rendered.
    if (inHead && text === " ") return;
    if (isBoundary(tokens[index - 1])) text = text.trimStart();
    if (isBoundary(tokens[index + 1])) text = text.trimEnd();
    out += text;
  });

  return out;
}
