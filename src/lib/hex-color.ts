// Parses the CSS hexadecimal color forms (#rgb, #rgba, #rrggbb, #rrggbbaa) defined in
// CSS Color Module Level 4. The leading # is optional so a pasted code such as
// "ff0000" is accepted too; surrounding whitespace is ignored.

export interface HexColor {
  r: number;
  g: number;
  b: number;
  /** Alpha from 0 to 1; 1 when the code has no alpha digits. */
  alpha: number;
  /** The digits as typed, with a leading #, ready to write into CSS. */
  css: string;
  /** Lowercase #rrggbb without alpha, the only form an <input type="color"> accepts. */
  rgbHex: string;
}

const HEX_COLOR = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function parseHexColor(input: string): HexColor | null {
  const match = HEX_COLOR.exec(input.trim());
  if (!match) return null;

  const digits = match[1];
  // Short forms repeat each digit: #f80 is #ff8800.
  const full =
    digits.length <= 4
      ? digits
          .split("")
          .map((d) => d + d)
          .join("")
      : digits;

  const channel = (index: number) => parseInt(full.slice(index * 2, index * 2 + 2), 16);
  const rgb = full.slice(0, 6).toLowerCase();

  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    alpha: full.length === 8 ? channel(3) / 255 : 1,
    css: `#${digits}`,
    rgbHex: `#${rgb}`,
  };
}

/** Value for an <input type="color">, which only accepts #rrggbb; black when the text is invalid. */
export function toColorInputValue(input: string): string {
  return parseHexColor(input)?.rgbHex ?? "#000000";
}
