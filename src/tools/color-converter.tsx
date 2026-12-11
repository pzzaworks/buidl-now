"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { parseCssColor } from "@/lib/css-color";

interface ColorFormats {
  hex: string;
  rgb: string;
  hsl: string;
  hsv: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      })
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / delta + 2) / 6;
        break;
      case b:
        h = ((r - g) / delta + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  const s = max === 0 ? 0 : delta / max;
  const v = max;

  if (delta !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / delta + 2) / 6;
        break;
      case b:
        h = ((r - g) / delta + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

/** Rounds to at most two decimals and drops trailing zeros: 9.5, 0.25, 60. */
function formatNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

export function parseColor(input: string): ColorFormats | null {
  const color = parseCssColor(input);
  if (!color) return null;

  const r = Math.round(color.r);
  const g = Math.round(color.g);
  const b = Math.round(color.b);
  const hsv = rgbToHsv(color.r, color.g, color.b);
  // HSL input is echoed as typed (hue normalized); other inputs are converted.
  const hsl = color.hsl
    ? { h: formatNumber(color.hsl.h), s: formatNumber(color.hsl.s), l: formatNumber(color.hsl.l) }
    : (({ h, s, l }) => ({ h: String(h), s: String(s), l: String(l) }))(rgbToHsl(color.r, color.g, color.b));

  if (color.alpha < 1) {
    const alpha = formatNumber(color.alpha);
    const alphaHex = Math.round(color.alpha * 255).toString(16).padStart(2, "0").toUpperCase();
    return {
      hex: rgbToHex(r, g, b) + alphaHex,
      rgb: `rgba(${r}, ${g}, ${b}, ${alpha})`,
      hsl: `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${alpha})`,
      hsv: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
    };
  }

  return {
    hex: rgbToHex(r, g, b),
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    hsv: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`,
  };
}

export function ColorConverterTool() {
  const t = useTranslations("toolUI.color-converter");
  const [input, setInput] = useState("");
  const [colors, setColors] = useState<ColorFormats | null>(null);
  const [error, setError] = useState("");

  const handleConvert = () => {
    if (!input.trim()) {
      setError(t("errorEmpty"));
      setColors(null);
      return;
    }

    const result = parseColor(input);
    if (result) {
      setColors(result);
      setError("");
    } else {
      setColors(null);
      setError(t("errorInvalid"));
    }
  };

  const handleReset = () => {
    setInput("");
    setColors(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputLabel")}</Label>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., #FF5733, rgb(255, 87, 51), hsl(11, 100%, 60%)"
          className="text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {t("convert")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-[var(--color-red-50)] border border-[var(--color-red-200)] rounded-[12px] text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {/* Color Preview and Output */}
      {colors && (
        <div className="space-y-4">
          {/* Color Preview */}
          <div>
            <Label className="mb-2 block text-sm">{t("previewLabel")}</Label>
            <div
              className="h-32 w-full rounded-[12px] border border-[var(--color-gray-200)]"
              style={{ backgroundColor: colors.hex }}
            />
          </div>

          {/* HEX */}
          <Input
            label="HEX"
            value={colors.hex}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          {/* RGB */}
          <Input
            label="RGB"
            value={colors.rgb}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          {/* HSL */}
          <Input
            label="HSL"
            value={colors.hsl}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          {/* HSV */}
          <Input
            label="HSV"
            value={colors.hsv}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
        </div>
      )}
    </div>
  );
}

export const colorConverterConfig: ToolConfig = {
  id: "color-converter",
  name: "Color Converter",
  description: "Convert colors between HEX, RGB, HSL, and HSV formats",
  category: "converters",
  component: ColorConverterTool,
  sections: [
    {
      title: "What is Color Conversion?",
      content:
        "Different color formats are used in different contexts. HEX is common in web design, RGB is used in digital displays, HSL provides intuitive hue/saturation/lightness controls, and HSV is popular in graphics applications.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Color conversion uses mathematical formulas to transform between color spaces. RGB values (0-255) can be converted to HEX (00-FF). RGB to HSL/HSV involves calculating hue from color ratios, saturation from color spread, and lightness/value from brightness. Each format represents the same color differently for specific use cases.
          </p>

          <h4 className="text-base font-semibold mb-2">Supported Formats</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li><strong>HEX:</strong> Hexadecimal format, 3, 4, 6 or 8 digits (e.g., #FF5733, #F53, #FF573380)</li>
            <li><strong>RGB:</strong> Red, Green, Blue, with optional alpha (e.g., rgb(255, 87, 51), rgba(255, 87, 51, 0.5), rgb(255 87 51 / 50%))</li>
            <li><strong>HSL:</strong> Hue, Saturation, Lightness, with optional alpha (e.g., hsl(11, 100%, 60%), hsla(11, 100%, 60%, 0.5))</li>
            <li><strong>Named colors:</strong> the 148 CSS color names (e.g., tomato, rebeccapurple)</li>
            <li><strong>HSV:</strong> Hue, Saturation, Value, output only (e.g., hsv(11, 80%, 100%))</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "HEX to all formats",
      content: "#FF5733 → rgb(255, 87, 51) / hsl(11, 100%, 60%) / hsv(11, 80%, 100%)",
      type: "code",
    },
    {
      title: "RGB to all formats",
      content: "rgb(52, 152, 219) → #3498DB / hsl(204, 70%, 53%) / hsv(204, 76%, 86%)",
      type: "code",
    },
    {
      title: "HSL to all formats",
      content: "hsl(120, 100%, 50%) → #00FF00 / rgb(0, 255, 0) / hsv(120, 100%, 100%)",
      type: "code",
    },
  ],
  codeSnippet: `// No npm packages needed - pure Node.js/TypeScript

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

interface HSV {
  h: number;
  s: number;
  v: number;
}

function hexToRgb(hex: string): RGB | null {
  const result = /^#?([a-f\\d]{2})([a-f\\d]{2})([a-f\\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b]
    .map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    })
    .join('')
    .toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

    switch (max) {
      case r: h = ((g - b) / delta + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / delta + 2) / 6; break;
      case b: h = ((r - g) / delta + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function rgbToHsv(r: number, g: number, b: number): HSV {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  const s = max === 0 ? 0 : delta / max;
  const v = max;

  if (delta !== 0) {
    switch (max) {
      case r: h = ((g - b) / delta + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / delta + 2) / 6; break;
      case b: h = ((r - g) / delta + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

// Example usage
const hexColor = '#FF5733';
console.log('Converting HEX:', hexColor);

const rgb = hexToRgb(hexColor);
if (rgb) {
  console.log(\`RGB: rgb(\${rgb.r}, \${rgb.g}, \${rgb.b})\`);

  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  console.log(\`HSL: hsl(\${hsl.h}, \${hsl.s}%, \${hsl.l}%)\`);

  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  console.log(\`HSV: hsv(\${hsv.h}, \${hsv.s}%, \${hsv.v}%)\`);

  const hexBack = rgbToHex(rgb.r, rgb.g, rgb.b);
  console.log(\`HEX: \${hexBack}\`);
}

// Output:
// Converting HEX: #FF5733
// RGB: rgb(255, 87, 51)
// HSL: hsl(11, 100%, 60%)
// HSV: hsv(11, 80%, 100%)
// HEX: #FF5733`,
  references: [
    {
      title: "Color Models - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Color_model",
    },
    {
      title: "MDN: CSS Color Values",
      url: "https://developer.mozilla.org/en-US/docs/Web/CSS/color_value",
    },
  ],
};
