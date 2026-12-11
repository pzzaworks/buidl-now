"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

type Unit = "px" | "%" | "rem";

/** Root font size used to convert between px and rem (the browser default). */
const ROOT_FONT_SIZE = 16;
const UNIT_MAX: Record<Unit, number> = { px: 100, "%": 100, rem: 10 };
const UNIT_STEP: Record<Unit, number> = { px: 1, "%": 1, rem: 0.125 };

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Converts one radius between units so the corner keeps its size. A percentage is
 * relative to the element, so % is converted against the square preview box
 * (boxSize px wide and high) and capped at the 100% slider maximum.
 */
function convertRadius(value: number, from: Unit, to: Unit, boxSize: number): number {
  if (from === to) return value;
  const px =
    from === "px" ? value : from === "rem" ? value * ROOT_FONT_SIZE : (value / 100) * boxSize;
  if (to === "px") return round(px, 2);
  if (to === "rem") return round(px / ROOT_FONT_SIZE, 4);
  return round(Math.min((px / boxSize) * 100, UNIT_MAX["%"]), 2);
}

interface Preset {
  unit: Unit;
  /** Top left, top right, bottom right, bottom left. */
  corners: [number, number, number, number];
}

// Every preset sets its own unit. Pill uses a huge length rather than 50%: browsers
// scale overlapping radii down until they fit, which gives half-circle ends at any width,
// while 50% turns a wide element into an ellipse.
const PRESETS = {
  none: { unit: "px", corners: [0, 0, 0, 0] },
  sm: { unit: "px", corners: [4, 4, 4, 4] },
  md: { unit: "px", corners: [8, 8, 8, 8] },
  lg: { unit: "px", corners: [12, 12, 12, 12] },
  xl: { unit: "px", corners: [16, 16, 16, 16] },
  "2xl": { unit: "px", corners: [24, 24, 24, 24] },
  full: { unit: "px", corners: [9999, 9999, 9999, 9999] },
  pill: { unit: "px", corners: [9999, 9999, 9999, 9999] },
  "blob-1": { unit: "%", corners: [30, 70, 30, 70] },
  "blob-2": { unit: "%", corners: [60, 40, 60, 40] },
  ticket: { unit: "px", corners: [8, 8, 0, 0] },
  leaf: { unit: "%", corners: [0, 50, 0, 50] },
} satisfies Record<string, Preset>;

type PresetName = keyof typeof PRESETS;
const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];

export function BorderRadiusGeneratorTool() {
  const t = useTranslations("toolUI.border-radius-generator");
  const [topLeft, setTopLeft] = useState(12);
  const [topRight, setTopRight] = useState(12);
  const [bottomRight, setBottomRight] = useState(12);
  const [bottomLeft, setBottomLeft] = useState(12);
  const [linked, setLinked] = useState(true);
  const [unit, setUnit] = useState<Unit>("px");
  const [previewBg, setPreviewBg] = useState("#3b82f6");
  const [previewSize, setPreviewSize] = useState(150);

  const setCorners = ([tl, tr, br, bl]: [number, number, number, number]) => {
    setTopLeft(tl);
    setTopRight(tr);
    setBottomRight(br);
    setBottomLeft(bl);
  };

  const updateRadius = (corner: string, value: number) => {
    if (linked) {
      setCorners([value, value, value, value]);
    } else {
      switch (corner) {
        case "topLeft":
          setTopLeft(value);
          break;
        case "topRight":
          setTopRight(value);
          break;
        case "bottomRight":
          setBottomRight(value);
          break;
        case "bottomLeft":
          setBottomLeft(value);
          break;
      }
    }
  };

  const changeUnit = (next: Unit) => {
    const convert = (value: number) => convertRadius(value, unit, next, previewSize);
    setCorners([convert(topLeft), convert(topRight), convert(bottomRight), convert(bottomLeft)]);
    setUnit(next);
  };

  const generateCSS = (): string => {
    const tl = `${topLeft}${unit}`;
    const tr = `${topRight}${unit}`;
    const br = `${bottomRight}${unit}`;
    const bl = `${bottomLeft}${unit}`;

    if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
      return `${topLeft}${unit}`;
    }

    if (topLeft === bottomRight && topRight === bottomLeft) {
      return `${tl} ${tr}`;
    }

    if (topRight === bottomLeft) {
      return `${tl} ${tr} ${br}`;
    }

    return `${tl} ${tr} ${br} ${bl}`;
  };

  // A preset sets its own unit and values. It leaves Link all corners as the user set it,
  // except for shapes with unequal corners, which switch it off so the next slider move
  // adjusts one corner instead of flattening the shape.
  const applyPreset = (name: PresetName) => {
    const preset: Preset = PRESETS[name];
    setUnit(preset.unit);
    setCorners(preset.corners);
    if (new Set(preset.corners).size > 1) setLinked(false);
  };

  const maxValue = UNIT_MAX[unit];
  const step = UNIT_STEP[unit];
  const cssValue = generateCSS();

  return (
    <div className="space-y-6">
      {/* Unit Selector */}
      <div>
        <Label className="mb-2 block text-sm">{t("unit")}</Label>
        <div className="grid grid-cols-3 gap-2">
          {(["px", "%", "rem"] as const).map((u) => (
            <Button
              key={u}
              variant={unit === u ? "primary" : "secondary"}
              onClick={() => changeUnit(u)}
              className="w-full"
            >
              {u}
            </Button>
          ))}
        </div>
      </div>

      {/* Presets */}
      <div>
        <Label className="mb-2 block text-sm">{t("presets")}</Label>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {PRESET_NAMES.map((preset) => (
            <Button
              key={preset}
              onClick={() => applyPreset(preset)}
              size="sm"
              className="capitalize text-xs"
            >
              {preset}
            </Button>
          ))}
        </div>
      </div>

      {/* Linked Toggle */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={linked}
            onChange={(e) => setLinked(e.target.checked)}
            className="w-4 h-4 accent-[var(--color-blue-500)]"
          />
          {t("linkAllCorners")}
        </label>
      </div>

      {/* Corner Controls */}
      <div className="grid grid-cols-2 gap-4">
        {/* Top Left */}
        <div>
          <Label className="mb-1 block text-xs">{t("topLeft")}: {topLeft}{unit}</Label>
          <input
            type="range"
            min="0"
            max={maxValue}
            step={step}
            value={topLeft}
            onChange={(e) => updateRadius("topLeft", Number(e.target.value))}
            className="w-full h-2 bg-[var(--color-gray-100)] rounded-[12px] appearance-none cursor-pointer accent-[var(--color-blue-500)]"
          />
        </div>

        {/* Top Right */}
        <div>
          <Label className="mb-1 block text-xs">{t("topRight")}: {topRight}{unit}</Label>
          <input
            type="range"
            min="0"
            max={maxValue}
            step={step}
            value={topRight}
            onChange={(e) => updateRadius("topRight", Number(e.target.value))}
            className="w-full h-2 bg-[var(--color-gray-100)] rounded-[12px] appearance-none cursor-pointer accent-[var(--color-blue-500)]"
          />
        </div>

        {/* Bottom Left */}
        <div>
          <Label className="mb-1 block text-xs">{t("bottomLeft")}: {bottomLeft}{unit}</Label>
          <input
            type="range"
            min="0"
            max={maxValue}
            step={step}
            value={bottomLeft}
            onChange={(e) => updateRadius("bottomLeft", Number(e.target.value))}
            className="w-full h-2 bg-[var(--color-gray-100)] rounded-[12px] appearance-none cursor-pointer accent-[var(--color-blue-500)]"
          />
        </div>

        {/* Bottom Right */}
        <div>
          <Label className="mb-1 block text-xs">{t("bottomRight")}: {bottomRight}{unit}</Label>
          <input
            type="range"
            min="0"
            max={maxValue}
            step={step}
            value={bottomRight}
            onChange={(e) => updateRadius("bottomRight", Number(e.target.value))}
            className="w-full h-2 bg-[var(--color-gray-100)] rounded-[12px] appearance-none cursor-pointer accent-[var(--color-blue-500)]"
          />
        </div>
      </div>

      {/* Preview Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="mb-2 block text-sm">{t("previewColor")}</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={previewBg}
              onChange={(e) => setPreviewBg(e.target.value)}
              className="w-10 h-10 rounded-[8px] cursor-pointer border border-[var(--color-gray-200)]"
            />
            <Input
              value={previewBg}
              onChange={(e) => setPreviewBg(e.target.value)}
              className="font-mono text-sm flex-1"
            />
          </div>
        </div>
        <div>
          <Label className="mb-2 block text-sm">{t("previewSize")}: {previewSize}px</Label>
          <input
            type="range"
            min="50"
            max="250"
            value={previewSize}
            onChange={(e) => setPreviewSize(parseInt(e.target.value))}
            className="w-full h-2 bg-[var(--color-gray-100)] rounded-[12px] appearance-none cursor-pointer accent-[var(--color-blue-500)] mt-3"
          />
        </div>
      </div>

      {/* Preview */}
      <div>
        <Label className="mb-2 block text-sm">{t("preview")}</Label>
        <div className="h-64 w-full rounded-[12px] border border-[var(--color-gray-200)] bg-[var(--color-gray-50)] flex items-center justify-center">
          <div
            style={{
              width: previewSize,
              height: previewSize,
              backgroundColor: previewBg,
              borderRadius: `${topLeft}${unit} ${topRight}${unit} ${bottomRight}${unit} ${bottomLeft}${unit}`,
              transition: "border-radius 0.2s ease",
            }}
          />
        </div>
      </div>

      {/* CSS Output */}
      <Input
        label={t("cssCode")}
        value={`border-radius: ${cssValue};`}
        readOnly
        showCopy
        className="font-mono text-sm bg-[var(--color-gray-0)]"
      />

      {/* Individual Properties */}
      <div>
        <Label className="mb-2 block text-sm">{t("individualProperties")}</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Input
            value={`border-top-left-radius: ${topLeft}${unit};`}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
          <Input
            value={`border-top-right-radius: ${topRight}${unit};`}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
          <Input
            value={`border-bottom-left-radius: ${bottomLeft}${unit};`}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
          <Input
            value={`border-bottom-right-radius: ${bottomRight}${unit};`}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
        </div>
      </div>

      {/* Tailwind Class */}
      <Input
        label={t("tailwindClass")}
        value={topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft
          ? `rounded-[${topLeft}${unit}]`
          : `rounded-tl-[${topLeft}${unit}] rounded-tr-[${topRight}${unit}] rounded-br-[${bottomRight}${unit}] rounded-bl-[${bottomLeft}${unit}]`
        }
        readOnly
        showCopy
        className="font-mono text-sm bg-[var(--color-gray-0)]"
      />
    </div>
  );
}

export const borderRadiusGeneratorConfig: ToolConfig = {
  id: "border-radius-generator",
  name: "Border Radius Generator",
  description: "Create CSS border-radius with visual controls for each corner",
  category: "generators",
  component: BorderRadiusGeneratorTool,
  sections: [
    {
      title: "What is CSS Border Radius?",
      content:
        "The CSS border-radius property rounds the corners of an element's outer border edge. You can set all four corners to the same value, or specify different values for each corner to create unique shapes.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Border radius can be specified with 1 to 4 values. With 1 value, all corners are the same. With 2 values, the first applies to top-left/bottom-right and the second to top-right/bottom-left. With 3 values: top-left, top-right/bottom-left, bottom-right. With 4 values: top-left, top-right, bottom-right, bottom-left (clockwise).
          </p>

          <h4 className="text-base font-semibold mb-2">Units</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li><strong>px:</strong> Fixed pixel values (most common)</li>
            <li><strong>%:</strong> Percentage of element dimensions</li>
            <li><strong>rem:</strong> Relative to root font size</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "All corners equal",
      content: "border-radius: 12px;",
      type: "code",
    },
    {
      title: "Pill shape",
      content: "border-radius: 9999px;",
      type: "code",
    },
    {
      title: "Different corners",
      content: "border-radius: 10px 20px 30px 40px;",
      type: "code",
    },
  ],
  codeSnippet: `// No external dependencies needed - generates CSS border-radius strings

interface BorderRadius {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
  unit: 'px' | '%' | 'rem';
}

function generateBorderRadius(radius: BorderRadius): string {
  const { topLeft, topRight, bottomRight, bottomLeft, unit } = radius;

  // All corners equal
  if (topLeft === topRight && topRight === bottomRight && bottomRight === bottomLeft) {
    return \`\${topLeft}\${unit}\`;
  }

  // Opposite corners equal (2-value shorthand)
  if (topLeft === bottomRight && topRight === bottomLeft) {
    return \`\${topLeft}\${unit} \${topRight}\${unit}\`;
  }

  // Top-right and bottom-left equal (3-value shorthand)
  if (topRight === bottomLeft) {
    return \`\${topLeft}\${unit} \${topRight}\${unit} \${bottomRight}\${unit}\`;
  }

  // All different (4-value)
  return \`\${topLeft}\${unit} \${topRight}\${unit} \${bottomRight}\${unit} \${bottomLeft}\${unit}\`;
}

function getIndividualProperties(radius: BorderRadius): string[] {
  const { topLeft, topRight, bottomRight, bottomLeft, unit } = radius;
  return [
    \`border-top-left-radius: \${topLeft}\${unit};\`,
    \`border-top-right-radius: \${topRight}\${unit};\`,
    \`border-bottom-right-radius: \${bottomRight}\${unit};\`,
    \`border-bottom-left-radius: \${bottomLeft}\${unit};\`,
  ];
}

// Preset shapes
const presets = {
  none: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0, unit: 'px' as const },
  small: { topLeft: 4, topRight: 4, bottomRight: 4, bottomLeft: 4, unit: 'px' as const },
  medium: { topLeft: 8, topRight: 8, bottomRight: 8, bottomLeft: 8, unit: 'px' as const },
  large: { topLeft: 16, topRight: 16, bottomRight: 16, bottomLeft: 16, unit: 'px' as const },
  pill: { topLeft: 9999, topRight: 9999, bottomRight: 9999, bottomLeft: 9999, unit: 'px' as const },
  circle: { topLeft: 50, topRight: 50, bottomRight: 50, bottomLeft: 50, unit: '%' as const },
};

// Example usage
console.log('Medium rounded:');
console.log(\`border-radius: \${generateBorderRadius(presets.medium)};\`);

console.log('\\nPill shape:');
console.log(\`border-radius: \${generateBorderRadius(presets.pill)};\`);

console.log('\\nCircle (50%):');
console.log(\`border-radius: \${generateBorderRadius(presets.circle)};\`);

console.log('\\nCustom shape:');
const custom = { topLeft: 10, topRight: 20, bottomRight: 30, bottomLeft: 40, unit: 'px' as const };
console.log(\`border-radius: \${generateBorderRadius(custom)};\`);

console.log('\\nIndividual properties:');
getIndividualProperties(custom).forEach(prop => console.log(prop));

// Output:
// Medium rounded:
// border-radius: 8px;
//
// Pill shape:
// border-radius: 9999px;
//
// Circle (50%):
// border-radius: 50%;
//
// Custom shape:
// border-radius: 10px 20px 30px 40px;
//
// Individual properties:
// border-top-left-radius: 10px;
// border-top-right-radius: 20px;
// border-bottom-right-radius: 30px;
// border-bottom-left-radius: 40px;`,
  references: [
    {
      title: "MDN: border-radius",
      url: "https://developer.mozilla.org/en-US/docs/Web/CSS/border-radius",
    },
    {
      title: "CSS-Tricks: border-radius",
      url: "https://css-tricks.com/almanac/properties/b/border-radius/",
    },
  ],
};
