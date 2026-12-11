// Parses the CSS color forms a person is likely to paste: hex (#rgb, #rgba,
// #rrggbb, #rrggbbaa), rgb()/rgba() and hsl()/hsla() in both the comma syntax and
// the space syntax with "/ alpha", and the named colors of CSS Color Module Level 4.
// Channel values may be decimals; out-of-range values are rejected rather than
// clamped so a typo is reported instead of silently changing the color.

import { parseHexColor } from "@/lib/hex-color";

export interface ParsedColor {
  /** Red, green and blue from 0 to 255, not rounded. */
  r: number;
  g: number;
  b: number;
  /** Alpha from 0 to 1. */
  alpha: number;
  /** The hue, saturation and lightness as written, when the input was hsl()/hsla(). */
  hsl?: { h: number; s: number; l: number };
}

/** The 148 named colors of CSS Color Module Level 4, as rrggbb. */
export const CSS_NAMED_COLORS: Record<string, string> = {
  aliceblue: "f0f8ff", antiquewhite: "faebd7", aqua: "00ffff", aquamarine: "7fffd4",
  azure: "f0ffff", beige: "f5f5dc", bisque: "ffe4c4", black: "000000", blanchedalmond: "ffebcd",
  blue: "0000ff", blueviolet: "8a2be2", brown: "a52a2a", burlywood: "deb887",
  cadetblue: "5f9ea0", chartreuse: "7fff00", chocolate: "d2691e", coral: "ff7f50",
  cornflowerblue: "6495ed", cornsilk: "fff8dc", crimson: "dc143c", cyan: "00ffff",
  darkblue: "00008b", darkcyan: "008b8b", darkgoldenrod: "b8860b", darkgray: "a9a9a9",
  darkgreen: "006400", darkgrey: "a9a9a9", darkkhaki: "bdb76b", darkmagenta: "8b008b",
  darkolivegreen: "556b2f", darkorange: "ff8c00", darkorchid: "9932cc", darkred: "8b0000",
  darksalmon: "e9967a", darkseagreen: "8fbc8f", darkslateblue: "483d8b",
  darkslategray: "2f4f4f", darkslategrey: "2f4f4f", darkturquoise: "00ced1",
  darkviolet: "9400d3", deeppink: "ff1493", deepskyblue: "00bfff", dimgray: "696969",
  dimgrey: "696969", dodgerblue: "1e90ff", firebrick: "b22222", floralwhite: "fffaf0",
  forestgreen: "228b22", fuchsia: "ff00ff", gainsboro: "dcdcdc", ghostwhite: "f8f8ff",
  gold: "ffd700", goldenrod: "daa520", gray: "808080", green: "008000", greenyellow: "adff2f",
  grey: "808080", honeydew: "f0fff0", hotpink: "ff69b4", indianred: "cd5c5c", indigo: "4b0082",
  ivory: "fffff0", khaki: "f0e68c", lavender: "e6e6fa", lavenderblush: "fff0f5",
  lawngreen: "7cfc00", lemonchiffon: "fffacd", lightblue: "add8e6", lightcoral: "f08080",
  lightcyan: "e0ffff", lightgoldenrodyellow: "fafad2", lightgray: "d3d3d3",
  lightgreen: "90ee90", lightgrey: "d3d3d3", lightpink: "ffb6c1", lightsalmon: "ffa07a",
  lightseagreen: "20b2aa", lightskyblue: "87cefa", lightslategray: "778899",
  lightslategrey: "778899", lightsteelblue: "b0c4de", lightyellow: "ffffe0", lime: "00ff00",
  limegreen: "32cd32", linen: "faf0e6", magenta: "ff00ff", maroon: "800000",
  mediumaquamarine: "66cdaa", mediumblue: "0000cd", mediumorchid: "ba55d3",
  mediumpurple: "9370db", mediumseagreen: "3cb371", mediumslateblue: "7b68ee",
  mediumspringgreen: "00fa9a", mediumturquoise: "48d1cc", mediumvioletred: "c71585",
  midnightblue: "191970", mintcream: "f5fffa", mistyrose: "ffe4e1", moccasin: "ffe4b5",
  navajowhite: "ffdead", navy: "000080", oldlace: "fdf5e6", olive: "808000",
  olivedrab: "6b8e23", orange: "ffa500", orangered: "ff4500", orchid: "da70d6",
  palegoldenrod: "eee8aa", palegreen: "98fb98", paleturquoise: "afeeee",
  palevioletred: "db7093", papayawhip: "ffefd5", peachpuff: "ffdab9", peru: "cd853f",
  pink: "ffc0cb", plum: "dda0dd", powderblue: "b0e0e6", purple: "800080",
  rebeccapurple: "663399", red: "ff0000", rosybrown: "bc8f8f", royalblue: "4169e1",
  saddlebrown: "8b4513", salmon: "fa8072", sandybrown: "f4a460", seagreen: "2e8b57",
  seashell: "fff5ee", sienna: "a0522d", silver: "c0c0c0", skyblue: "87ceeb",
  slateblue: "6a5acd", slategray: "708090", slategrey: "708090", snow: "fffafa",
  springgreen: "00ff7f", steelblue: "4682b4", tan: "d2b48c", teal: "008080", thistle: "d8bfd8",
  tomato: "ff6347", turquoise: "40e0d0", violet: "ee82ee", wheat: "f5deb3", white: "ffffff",
  whitesmoke: "f5f5f5", yellow: "ffff00", yellowgreen: "9acd32",
};

const NUMBER = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?`;
const NUMBER_ONLY = new RegExp(`^${NUMBER}$`, "i");
const PERCENT = new RegExp(`^(${NUMBER})%$`, "i");
const ANGLE = new RegExp(`^(${NUMBER})(deg|grad|rad|turn)?$`, "i");
const FUNCTION = /\b(rgba?|hsla?)\s*\(([^()]*)\)/i;

/** Splits "a, b, c, d" or "a b c / d" into the three channels and an optional alpha. */
function splitArguments(body: string): { channels: string[]; alpha?: string } | null {
  const text = body.trim();
  if (text.includes(",")) {
    const parts = text.split(",").map((part) => part.trim());
    if (parts.length !== 3 && parts.length !== 4) return null;
    if (parts.some((part) => part === "")) return null;
    return { channels: parts.slice(0, 3), alpha: parts[3] };
  }
  const [main, alpha, ...extra] = text.split("/").map((part) => part.trim());
  if (extra.length > 0 || alpha === "") return null;
  const channels = main.split(/\s+/).filter(Boolean);
  if (channels.length !== 3) return null;
  return { channels, alpha };
}

/** A number, or a percentage scaled so that 100% equals `scale`. */
function numberOrPercent(text: string, scale: number): number | null {
  const percent = PERCENT.exec(text);
  if (percent) return (parseFloat(percent[1]) / 100) * scale;
  return NUMBER_ONLY.test(text) ? parseFloat(text) : null;
}

function parseAlpha(text: string | undefined): number | null {
  if (text === undefined) return 1;
  const alpha = numberOrPercent(text, 1);
  return alpha !== null && alpha >= 0 && alpha <= 1 ? alpha : null;
}

function parseHue(text: string): number | null {
  const match = ANGLE.exec(text);
  if (!match) return null;
  const value = parseFloat(match[1]);
  const unit = (match[2] ?? "deg").toLowerCase();
  const degrees =
    unit === "turn" ? value * 360 : unit === "rad" ? (value * 180) / Math.PI : unit === "grad" ? value * 0.9 : value;
  // Hue is an angle, so any value wraps around the color wheel; 360 is the same as 0.
  return ((degrees % 360) + 360) % 360;
}

/** Saturation or lightness: a percentage, or a bare number read as one (0 to 100). */
function parsePercentage(text: string): number | null {
  const percent = PERCENT.exec(text);
  const value = percent ? parseFloat(percent[1]) : NUMBER_ONLY.test(text) ? parseFloat(text) : null;
  return value !== null && value >= 0 && value <= 100 ? value : null;
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const sat = s / 100;
  const light = l / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = light - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

function parseFunction(name: string, body: string): ParsedColor | null {
  const args = splitArguments(body);
  if (!args) return null;
  const alpha = parseAlpha(args.alpha);
  if (alpha === null) return null;

  if (name.startsWith("rgb")) {
    const [r, g, b] = args.channels.map((channel) => numberOrPercent(channel, 255));
    if ([r, g, b].some((value) => value === null || value < 0 || value > 255)) return null;
    return { r: r as number, g: g as number, b: b as number, alpha };
  }

  const h = parseHue(args.channels[0]);
  const s = parsePercentage(args.channels[1]);
  const l = parsePercentage(args.channels[2]);
  if (h === null || s === null || l === null) return null;
  return { ...hslToRgb(h, s, l), alpha, hsl: { h, s, l } };
}

export function parseCssColor(input: string): ParsedColor | null {
  const text = input.trim();

  const hex = parseHexColor(text);
  if (hex) return { r: hex.r, g: hex.g, b: hex.b, alpha: hex.alpha };

  const name = text.toLowerCase();
  if (name === "transparent") return { r: 0, g: 0, b: 0, alpha: 0 };
  const named = CSS_NAMED_COLORS[name];
  if (named) {
    const channel = (index: number) => parseInt(named.slice(index * 2, index * 2 + 2), 16);
    return { r: channel(0), g: channel(1), b: channel(2), alpha: 1 };
  }

  // rgb()/hsl() may sit inside a longer CSS snippet such as "color: rgb(1, 2, 3);".
  const fn = FUNCTION.exec(text);
  return fn ? parseFunction(fn[1].toLowerCase(), fn[2]) : null;
}
