"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";
import { MdContentCopy, MdCheck } from "react-icons/md";

interface PickedColor {
  hex: string;
  rgb: string;
  hsl: string;
}

export interface DominantColor {
  r: number;
  g: number;
  b: number;
  /** Number of sampled pixels that fell into this color group. */
  count: number;
}

/** Pixels with an alpha below this are mostly see-through and are not counted. */
export const MIN_ALPHA = 128;
/** Upper bound on sampled pixels, so large photos stay fast. */
const MAX_SAMPLES = 250_000;
/** Color groups closer than this (Euclidean distance in RGB, 0-255) are merged. */
export const MERGE_DISTANCE = 24;
/** Only this many groups are formed; rarer colors join the nearest group or are dropped. */
const MAX_GROUPS = 64;

/**
 * Finds the most common colors of an RGBA pixel buffer.
 *
 * 1. Samples a regular grid of pixels (every pixel for images up to 250,000 pixels).
 * 2. Skips mostly transparent pixels, which would otherwise count as the black or
 *    white their RGB channels happen to store.
 * 3. Buckets the rest at 5 bits per channel, then merges buckets whose average colors
 *    are within MERGE_DISTANCE, so near-identical shades from noise, anti-aliasing
 *    and compression count as one color.
 * 4. Returns the average color of each group, most frequent first.
 */
export function findDominantColors(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  limit = 5,
): DominantColor[] {
  const step = Math.max(1, Math.ceil(Math.sqrt((width * height) / MAX_SAMPLES)));
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < MIN_ALPHA) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.r += r;
        bucket.g += g;
        bucket.b += b;
        bucket.count++;
      } else {
        buckets.set(key, { r, g, b, count: 1 });
      }
    }
  }

  // Merge from the largest bucket down, so each group grows around its most common shade.
  const groups: { r: number; g: number; b: number; count: number }[] = [];
  const maxDistance = MERGE_DISTANCE * MERGE_DISTANCE;
  for (const bucket of [...buckets.values()].sort((a, b) => b.count - a.count)) {
    const br = bucket.r / bucket.count;
    const bg = bucket.g / bucket.count;
    const bb = bucket.b / bucket.count;
    let nearest: (typeof groups)[number] | undefined;
    let nearestDistance = Infinity;
    for (const group of groups) {
      const dr = group.r / group.count - br;
      const dg = group.g / group.count - bg;
      const db = group.b / group.count - bb;
      const distance = dr * dr + dg * dg + db * db;
      if (distance < nearestDistance) {
        nearest = group;
        nearestDistance = distance;
      }
    }
    if (nearest && nearestDistance <= maxDistance) {
      nearest.r += bucket.r;
      nearest.g += bucket.g;
      nearest.b += bucket.b;
      nearest.count += bucket.count;
    } else if (groups.length < MAX_GROUPS) {
      groups.push({ ...bucket });
    }
  }

  return groups
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((group) => ({
      r: Math.round(group.r / group.count),
      g: Math.round(group.g / group.count),
      b: Math.round(group.b / group.count),
      count: group.count,
    }));
}

export function ImageColorPickerTool() {
  const t = useTranslations("toolUI.image-color-picker");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageDimensions, setImageDimensions] = useState({
    height: 1,
    width: 1,
  });
  const [pickedColor, setPickedColor] = useState<PickedColor | null>(null);
  const [dominantColors, setDominantColors] = useState<PickedColor[]>([]);
  const [error, setError] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const rgbToHex = (r: number, g: number, b: number): string => {
    return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
  };

  const rgbToHsl = (r: number, g: number, b: number): string => {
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

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  };

  const createColorObject = (r: number, g: number, b: number): PickedColor => {
    return {
      hex: rgbToHex(r, g, b),
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: rgbToHsl(r, g, b),
    };
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(t("errorInvalidFile"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(t("errorFileSize"));
      return;
    }

    setError("");
    setSelectedFile(file);
    setPickedColor(null);
    setDominantColors([]);

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setImageUrl(url);

      const image = new window.Image();
      image.onload = () => {
        setImageDimensions({
          height: image.naturalHeight || 1,
          width: image.naturalWidth || 1,
        });
      };
      image.src = url;
    };
    reader.readAsDataURL(file);
  };

  const handleImageClick = (event: React.MouseEvent<HTMLImageElement>) => {
    if (!imageRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      setError(t("errorCanvas"));
      return;
    }

    const rect = imageRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const scaleX = imageRef.current.naturalWidth / rect.width;
    const scaleY = imageRef.current.naturalHeight / rect.height;

    const actualX = Math.floor(x * scaleX);
    const actualY = Math.floor(y * scaleY);

    try {
      canvas.width = imageRef.current.naturalWidth;
      canvas.height = imageRef.current.naturalHeight;
      ctx.drawImage(imageRef.current, 0, 0);

      const imageData = ctx.getImageData(actualX, actualY, 1, 1);
      const [r, g, b] = imageData.data;

      setError("");
      setPickedColor(createColorObject(r, g, b));
    } catch {
      setError(t("errorCanvas"));
    }
  };

  const copyColor = async (hex: string, index: number) => {
    await navigator.clipboard.writeText(hex);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const extractDominantColors = () => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;

    setError("");
    setIsExtracting(true);
    // Let the "Extracting..." state paint before the synchronous pixel work starts.
    setTimeout(() => {
      try {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          setError(t("errorCanvas"));
          return;
        }
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        ctx.drawImage(image, 0, 0);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const colors = findDominantColors(data, canvas.width, canvas.height);
        if (colors.length === 0) setError(t("errorNoVisiblePixels"));
        setDominantColors(colors.map(({ r, g, b }) => createColorObject(r, g, b)));
      } catch {
        // getImageData throws when the browser cannot allocate or read the pixels.
        setError(t("errorCanvas"));
      } finally {
        setIsExtracting(false);
      }
    }, 0);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImageUrl("");
    setPickedColor(null);
    setDominantColors([]);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {/* File Upload Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("selectImageLabel")}</Label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="block w-full text-sm text-[var(--color-gray-600)] file:mr-4 file:py-2.5 file:px-4 file:rounded-[var(--radius-10)] file:border file:border-[var(--color-gray-200)] file:text-sm file:font-medium file:bg-[var(--color-gray-0)] file:text-[var(--color-gray-950)] hover:file:bg-[var(--color-gray-50)] file:cursor-pointer file:transition-colors"
        />
        <p className="mt-2 text-xs text-[var(--color-gray-600)]">
          {t("uploadHint")}
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-[var(--color-red-50)] border border-[var(--color-red-200)] rounded-[12px] text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {/* Image Preview */}
      {imageUrl && (
        <div className="space-y-4">
          <div>
            <Label className="mb-2 block text-sm">
              {t("clickToPick")}
            </Label>
            <div className="border border-[var(--color-gray-200)] rounded-[12px] p-4 bg-[var(--color-gray-0)] flex items-center justify-center">
              <img
                ref={imageRef}
                src={imageUrl}
                alt={t("imageAlt")}
                width={imageDimensions.width}
                height={imageDimensions.height}
                onClick={handleImageClick}
                className="max-w-full max-h-96 object-contain cursor-crosshair"
              />
            </div>
          </div>

          {/* Extract Dominant Colors Button */}
          <Button
            onClick={extractDominantColors}
            variant="primary"
            className="w-full"
            disabled={isExtracting}
          >
            {isExtracting ? t("extracting") : t("extractDominant")}
          </Button>

          {/* Picked Color Display */}
          {pickedColor && (
            <div className="space-y-3">
              <Label className="text-sm">{t("pickedColor")}</Label>
              <div className="border border-[var(--color-gray-200)] rounded-[12px] overflow-hidden">
                <div
                  className="h-24 w-full"
                  style={{ backgroundColor: pickedColor.hex }}
                />
                <div className="p-3 bg-[var(--color-gray-0)] space-y-2">
                  <Input
                    label="HEX"
                    value={pickedColor.hex}
                    readOnly
                    showCopy
                    className="font-mono text-sm"
                  />
                  <Input
                    label="RGB"
                    value={pickedColor.rgb}
                    readOnly
                    showCopy
                    className="font-mono text-sm"
                  />
                  <Input
                    label="HSL"
                    value={pickedColor.hsl}
                    readOnly
                    showCopy
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Dominant Colors Display */}
          {dominantColors.length > 0 && (
            <div className="space-y-3">
              <Label className="text-sm">{t("dominantColors")}</Label>
              <div className="grid gap-3">
                {dominantColors.map((color, index) => (
                  <div
                    key={index}
                    className="border border-[var(--color-gray-200)] rounded-[12px] overflow-hidden"
                  >
                    <div
                      className="h-16 w-full"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="p-2 bg-[var(--color-gray-0)] flex items-center justify-between">
                      <div className="space-y-0.5">
                        <code className="text-xs font-mono block">{color.hex}</code>
                        <code className="text-xs font-mono text-[var(--color-gray-600)] block">{color.rgb}</code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyColor(color.hex, index)}
                        className="w-8 h-8 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
                        title={copiedIndex === index ? t("copied") : t("copyToClipboard")}
                      >
                        {copiedIndex === index ? (
                          <MdCheck style={{ width: 16, height: 16, color: 'var(--color-green-500)' }} />
                        ) : (
                          <MdContentCopy style={{ width: 16, height: 16 }} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reset Button */}
          <Button onClick={handleReset} className="w-full">
            {t("reset")}
          </Button>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

export const imageColorPickerConfig: ToolConfig = {
  id: "image-color-picker",
  name: "Image Color Picker",
  description: "Pick colors from images and extract dominant color palettes",
  category: "graphic",
  component: ImageColorPickerTool,
  sections: [
    {
      title: "What is an Image Color Picker?",
      content:
        "An image color picker tool allows you to extract exact color values from any point in an image. It's useful for web design, graphic design, and creating color palettes from existing images or photographs.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Features</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><strong>Point-and-click:</strong> Click anywhere on the image to pick that exact color</li>
            <li><strong>Multiple formats:</strong> Get color values in HEX, RGB, and HSL formats</li>
            <li><strong>Dominant colors:</strong> Extract the most common colors from the entire image</li>
            <li><strong>Copy values:</strong> Easily copy color values for use in your designs</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">How to use this tool?</h4>
          <p className="text-sm">
            Upload an image (max 5MB). Click anywhere on the image to pick the color at that specific point. The tool will display the color values in multiple formats. Use the &apos;Extract Dominant Colors&apos; button to find the most prevalent colors in the image.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Web Design",
      content: "Extract brand colors from a company logo to use in website design",
      type: "text",
    },
    {
      title: "Color Matching",
      content: "Pick colors from a photo to create matching design elements",
      type: "text",
    },
    {
      title: "Palette Creation",
      content: "Extract dominant colors to build a cohesive color scheme",
      type: "text",
    },
  ],
  codeSnippet: `// npm install canvas
// npm install @types/node --save-dev

import { createCanvas, loadImage } from 'canvas';
import * as fs from 'fs';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

async function pickColorFromImage(imagePath: string, x: number, y: number): Promise<RGB> {
  const image = await loadImage(imagePath);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');

  ctx.drawImage(image, 0, 0);
  const imageData = ctx.getImageData(x, y, 1, 1);
  const [r, g, b] = imageData.data;

  return { r, g, b };
}

async function extractDominantColors(imagePath: string, count: number = 5): Promise<RGB[]> {
  const image = await loadImage(imagePath);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');

  ctx.drawImage(image, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  // Group similar shades: 5 bits per channel, averaging the pixels in each group.
  // Mostly transparent pixels are skipped, since their RGB values are not visible.
  const groups = new Map<number, { r: number; g: number; b: number; count: number }>();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const group = groups.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
    group.r += r;
    group.g += g;
    group.b += b;
    group.count++;
    groups.set(key, group);
  }

  // Get top N colors
  return [...groups.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, count)
    .map((group) => ({
      r: Math.round(group.r / group.count),
      g: Math.round(group.g / group.count),
      b: Math.round(group.b / group.count),
    }));
}

// Example usage
async function main() {
  const imagePath = './sample-image.jpg'; // Replace with your image path

  // Pick color at specific coordinates
  const color = await pickColorFromImage(imagePath, 100, 50);
  console.log('Color at (100, 50):', rgbToHex(color.r, color.g, color.b));
  console.log(\`RGB: rgb(\${color.r}, \${color.g}, \${color.b})\`);

  // Extract 5 dominant colors
  console.log('\\nExtracting dominant colors...');
  const dominantColors = await extractDominantColors(imagePath, 5);
  dominantColors.forEach((c, i) => {
    console.log(\`Color \${i + 1}: \${rgbToHex(c.r, c.g, c.b)} - rgb(\${c.r}, \${c.g}, \${c.b})\`);
  });
}

main().catch(console.error);

// Output:
// Color at (100, 50): #FF5733
// RGB: rgb(255, 87, 51)
//
// Extracting dominant colors...
// Color 1: #3498DB - rgb(52, 152, 219)
// Color 2: #E74C3C - rgb(231, 76, 60)
// Color 3: #2ECC71 - rgb(46, 204, 113)
// Color 4: #F39C12 - rgb(243, 156, 18)
// Color 5: #9B59B6 - rgb(155, 89, 182)`,
  references: [
    {
      title: "Color Theory Basics",
      url: "https://www.canva.com/colors/color-wheel/",
    },
    {
      title: "HTML Canvas API",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API",
    },
  ],
};
