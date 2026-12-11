/**
 * A JSON value as read for ABI encoding. Number literals become exact bigints, so
 * values above 2^53 keep every digit (JSON.parse would round them to a double).
 */
export type AbiJsonValue =
  | string
  | bigint
  | boolean
  | null
  | AbiJsonValue[]
  | { [key: string]: AbiJsonValue };

/** Invalid JSON. `position` is the 0-based character offset of the problem. */
export class AbiJsonSyntaxError extends Error {
  constructor(readonly position: number) {
    super(`Invalid JSON at position ${position}`);
    this.name = "AbiJsonSyntaxError";
  }
}

/**
 * A number literal that is not a whole number, or is far too large for any ABI integer
 * type. No ABI type takes fractions, and rounding one to a double could silently turn
 * it into a valid integer (1.0000000000000000001 would become 1).
 */
export class AbiJsonNumberError extends Error {
  constructor(readonly literal: string) {
    super(`${literal} is not a whole number that fits an ABI integer type`);
    this.name = "AbiJsonNumberError";
  }
}

// int256 and uint256 have at most 78 digits. Longer literals are rejected before the
// bigint is built, so a huge exponent such as 1e999999999 cannot hang the page.
const MAX_DIGITS = 100;

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

/**
 * Converts a JSON number literal to an exact bigint. Exponent and decimal forms are
 * accepted when the value is a whole number (1e18, 2.5e3, 1.0).
 */
function numberLiteral(literal: string): bigint {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(literal);
  if (!match) throw new AbiJsonNumberError(literal);
  const [, sign, whole, fraction = "", exponent = "0"] = match;
  const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, "");
  if (digits === "0") return 0n;
  const scale = Number(exponent) - fraction.length;
  if (digits.length + Math.max(scale, 0) > MAX_DIGITS) throw new AbiJsonNumberError(literal);

  let magnitude: bigint;
  if (scale >= 0) {
    magnitude = BigInt(digits) * 10n ** BigInt(scale);
  } else {
    const dropped = digits.slice(scale);
    // Non-zero digits after the decimal point: not an integer.
    if (/[^0]/.test(dropped)) throw new AbiJsonNumberError(literal);
    magnitude = BigInt(digits.slice(0, scale) || "0");
  }
  return sign ? -magnitude : magnitude;
}

/** Parses JSON text, keeping integer literals exact as bigints. */
export function parseAbiJson(text: string): AbiJsonValue {
  let pos = 0;

  const fail = (): never => {
    throw new AbiJsonSyntaxError(pos);
  };

  const skipWhitespace = () => {
    while (pos < text.length && " \t\n\r".includes(text[pos])) pos++;
  };

  const expect = (literal: string) => {
    if (text.startsWith(literal, pos)) pos += literal.length;
    else fail();
  };

  const parseString = (): string => {
    const start = pos;
    pos++; // opening quote
    while (pos < text.length && text[pos] !== '"') {
      const code = text.charCodeAt(pos);
      if (code < 0x20) fail();
      if (text[pos] === "\\") {
        pos++;
        if (text[pos] === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(pos + 1, pos + 5))) fail();
          pos += 5;
        } else if (pos < text.length && '"\\/bfnrt'.includes(text[pos])) {
          pos++;
        } else {
          fail();
        }
      } else {
        pos++;
      }
    }
    if (pos >= text.length) fail();
    pos++; // closing quote
    // The token is validated above, so JSON.parse decodes the escapes exactly.
    return JSON.parse(text.slice(start, pos)) as string;
  };

  const parseValue = (): AbiJsonValue => {
    skipWhitespace();
    const char = text[pos];
    if (char === "[") {
      pos++;
      const items: AbiJsonValue[] = [];
      skipWhitespace();
      if (text[pos] === "]") {
        pos++;
        return items;
      }
      for (;;) {
        items.push(parseValue());
        skipWhitespace();
        if (text[pos] === ",") pos++;
        else if (text[pos] === "]") {
          pos++;
          return items;
        } else fail();
      }
    }
    if (char === "{") {
      pos++;
      const object: { [key: string]: AbiJsonValue } = {};
      skipWhitespace();
      if (text[pos] === "}") {
        pos++;
        return object;
      }
      for (;;) {
        skipWhitespace();
        if (text[pos] !== '"') fail();
        const key = parseString();
        skipWhitespace();
        expect(":");
        object[key] = parseValue();
        skipWhitespace();
        if (text[pos] === ",") pos++;
        else if (text[pos] === "}") {
          pos++;
          return object;
        } else fail();
      }
    }
    if (char === '"') return parseString();
    if (char === "t") {
      expect("true");
      return true;
    }
    if (char === "f") {
      expect("false");
      return false;
    }
    if (char === "n") {
      expect("null");
      return null;
    }
    NUMBER.lastIndex = pos;
    const match = NUMBER.exec(text);
    if (!match) return fail();
    pos += match[0].length;
    return numberLiteral(match[0]);
  };

  const value = parseValue();
  skipWhitespace();
  if (pos !== text.length) fail();
  return value;
}
