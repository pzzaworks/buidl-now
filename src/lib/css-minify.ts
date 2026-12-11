// A whitespace and comment minifier for CSS that works on tokens, so it never edits
// the inside of strings or url() values and only drops whitespace where CSS ignores it.

// Whitespace before these characters is never significant.
const NO_SPACE_BEFORE = new Set(["{", "}", ";", ",", ")", ">", "~", "!"]);
// Whitespace after these characters is never significant. A colon is only listed
// here and not above: in selectors, `.list :first-child` (any descendant that is a
// first child) means something else than `.list:first-child`.
const NO_SPACE_AFTER = new Set(["{", "}", ";", ",", "(", ":", ">", "~"]);

const WHITESPACE = /[ \t\n\r\f]/;
// Characters that would merge into one identifier or number if a removed comment
// left them touching.
const isWordChar = (ch: string | undefined): boolean =>
  ch !== undefined && (/[\w\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80);

function readString(css: string, start: number): number {
  const quote = css[start];
  let i = start + 1;
  while (i < css.length) {
    const ch = css[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    // An unescaped line break ends an unterminated string, as in the CSS tokenizer.
    if (ch === quote || ch === "\n") return i + 1;
    i++;
  }
  return css.length;
}

export function minifyCss(css: string): string {
  let out = "";
  let pendingSpace = false;
  let pendingComment = false;
  let i = 0;

  const emit = (text: string) => {
    const prev = out[out.length - 1];
    if (prev !== undefined) {
      if (pendingSpace && !NO_SPACE_AFTER.has(prev) && !NO_SPACE_BEFORE.has(text[0])) {
        out += " ";
      } else if (!pendingSpace && pendingComment && isWordChar(prev) && isWordChar(text[0])) {
        // `1px/**/solid` must stay two tokens once the comment is gone.
        out += " ";
      }
    }
    pendingSpace = false;
    pendingComment = false;
    out += text;
  };

  while (i < css.length) {
    const ch = css[i];

    if (WHITESPACE.test(ch)) {
      pendingSpace = true;
      i++;
    } else if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      pendingComment = true;
    } else if (ch === '"' || ch === "'") {
      const end = readString(css, i);
      emit(css.slice(i, end));
      i = end;
    } else if (ch === "\\") {
      // An escape such as `\:` belongs to the identifier and is copied as is.
      emit(css.slice(i, i + 2));
      i += 2;
    } else if (
      /^url\(/i.test(css.slice(i, i + 4)) &&
      !isWordChar(css[i - 1]) &&
      !/^\s*["']/.test(css.slice(i + 4))
    ) {
      // An unquoted url() is one token: copy its contents, minus the outer whitespace.
      const close = css.indexOf(")", i + 4);
      if (close === -1) {
        emit(css.slice(i));
        i = css.length;
      } else {
        emit(`${css.slice(i, i + 4)}${css.slice(i + 4, close).trim()})`);
        i = close + 1;
      }
    } else {
      emit(ch);
      i++;
    }
  }

  return out;
}
