"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import QRCode from "qrcode";

export const QR_SIZE = { min: 128, max: 1024, default: 256 } as const;

// ISO/IEC 18004 asks for a light border (quiet zone) of 4 modules on every side.
export const QUIET_ZONE_MODULES = 4;

export interface QrLayout {
  /** Width and height of one module in whole pixels. */
  modulePixels: number;
  /** Pixels from the image edge to the first module, at least 4 modules wide. */
  offset: number;
}

/**
 * Fits a QR symbol of `moduleCount` modules plus its 4-module quiet zone into
 * an image of exactly `size` pixels. Every module gets the same whole number
 * of pixels, so no module is blurred or wider than its neighbours; pixels left
 * over after the division widen the quiet zone. Returns null when the symbol
 * needs more pixels than `size` (fewer than one pixel per module).
 */
export function qrLayout(moduleCount: number, size: number): QrLayout | null {
  const modulePixels = Math.floor(size / (moduleCount + 2 * QUIET_ZONE_MODULES));
  if (modulePixels < 1) return null;
  return { modulePixels, offset: Math.floor((size - moduleCount * modulePixels) / 2) };
}

/** Smallest image size that gives every module of the symbol one pixel. */
export function qrMinimumSize(moduleCount: number): number {
  return moduleCount + 2 * QUIET_ZONE_MODULES;
}

/**
 * Parses a number field strictly: only a whole number inside [min, max] is
 * accepted, so 0, an empty field or a decimal is reported instead of being
 * replaced by a default.
 */
function parseWholeNumber(value: string, min: number, max: number): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return parsed >= min && parsed <= max ? parsed : null;
}

type RenderResult = { dataUrl: string } | { minimumSize: number };

// Draws the symbol module by module instead of using QRCode.toDataURL, whose
// `width` option is ignored (falling back to 4 px per module) when the symbol
// does not fit and otherwise scales modules by a fractional factor.
function renderQrPng(text: string, size: number): RenderResult {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const layout = qrLayout(modules.size, size);
  if (!layout) return { minimumSize: qrMinimumSize(modules.size) };

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#000000";
  const { modulePixels, offset } = layout;
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) {
        ctx.fillRect(offset + col * modulePixels, offset + row * modulePixels, modulePixels, modulePixels);
      }
    }
  }
  return { dataUrl: canvas.toDataURL("image/png") };
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <div id={id} role="alert" className="text-xs text-[var(--color-red-500)] mt-1">
      {message}
    </div>
  );
}

export function QrCodeGeneratorTool() {
  const t = useTranslations("toolUI.qr-code-generator");
  const idPrefix = useId();
  const [input, setInput] = useState("");
  const [size, setSize] = useState(String(QR_SIZE.default));
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrImageSize, setQrImageSize] = useState<number>(QR_SIZE.default);
  const [error, setError] = useState("");

  const parsedSize = parseWholeNumber(size, QR_SIZE.min, QR_SIZE.max);
  const sizeErrorId = `${idPrefix}-size-error`;

  const handleGenerate = () => {
    if (parsedSize === null) {
      setError("");
      setQrDataUrl("");
      return;
    }

    if (!input.trim()) {
      setError(t("enterTextOrUrl"));
      setQrDataUrl("");
      return;
    }

    try {
      const result = renderQrPng(input, parsedSize);
      if ("minimumSize" in result) {
        setError(t("sizeTooSmall", { min: result.minimumSize }));
        setQrDataUrl("");
        return;
      }
      setQrDataUrl(result.dataUrl);
      setQrImageSize(parsedSize);
      setError("");
    } catch {
      setError(t("failedToGenerate"));
      setQrDataUrl("");
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;

    const link = document.createElement("a");
    link.download = "qrcode.png";
    link.href = qrDataUrl;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Textarea
        label={t("textOrUrl")}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={t("inputPlaceholder")}
        rows={4}
        className="text-sm"
      />

      {/* Size Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("qrCodeSize")}</Label>
        <Input
          type="number"
          min={QR_SIZE.min}
          max={QR_SIZE.max}
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder="256"
          aria-invalid={parsedSize === null}
          aria-describedby={parsedSize === null ? sizeErrorId : undefined}
        />
        {parsedSize === null && (
          <FieldError
            id={sizeErrorId}
            message={t("sizeError", { min: QR_SIZE.min, max: QR_SIZE.max })}
          />
        )}
      </div>

      {/* Generate Button */}
      <Button onClick={handleGenerate} variant="primary" className="w-full">
        {t("generateQrCode")}
      </Button>

      {/* Error Display */}
      {error && (
        <div role="alert" className="p-3 bg-[var(--color-red-50)] border border-[var(--color-red-200)] rounded-[12px] text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {/* QR Code Display */}
      {qrDataUrl && (
        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center p-6 bg-[var(--color-gray-0)] rounded-[12px]">
            <img
              src={qrDataUrl}
              alt={t("qrCodeAlt")}
              width={qrImageSize}
              height={qrImageSize}
              className="max-w-full"
            />
          </div>
          <Button onClick={handleDownload} className="w-full">
            {t("downloadQrCode")}
          </Button>
        </div>
      )}
    </div>
  );
}

export const qrCodeGeneratorConfig: ToolConfig = {
  id: "qr-code-generator",
  name: "QR Code Generator",
  description: "Generate QR codes from text or URLs",
  category: "generators",
  component: QrCodeGeneratorTool,
  sections: [
    {
      title: "What is a QR Code?",
      content:
        "A QR (Quick Response) code is a two-dimensional barcode that can store various types of data including URLs, text, contact information, and more. QR codes can be scanned by smartphones and other devices with cameras.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Using This Tool</h4>
          <p className="text-sm mb-4">Enter any text, URL, or data you want to encode into a QR code. Adjust the size if needed (default is 256px), then click Generate. You can download the generated QR code as a PNG image.</p>

          <h4 className="text-base font-semibold mb-2">Size Guidelines</h4>
          <p className="text-sm mb-4">The recommended minimum size for a QR code is 2x2 cm (0.8x0.8 inches) for reliable scanning. Larger codes are easier to scan from a distance. The tool supports sizes from 128px to 1024px.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "URL",
      content: "https://example.com",
      type: "code",
    },
    {
      title: "Contact Info",
      content: "MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;",
      type: "code",
    },
    {
      title: "WiFi Network",
      content: "WIFI:T:WPA;S:NetworkName;P:password;;",
      type: "code",
    },
  ],
  codeSnippet: `// npm install qrcode
// npm install @types/qrcode --save-dev

import QRCode from 'qrcode';
import * as fs from 'fs';

interface QRCodeOptions {
  width?: number;
  margin?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  color?: {
    dark?: string;
    light?: string;
  };
}

// Generate QR code as Data URL (for browser/base64)
async function generateQRCodeDataURL(
  text: string,
  options: QRCodeOptions = {}
): Promise<string> {
  const defaultOptions = {
    width: 256,
    margin: 4, // ISO/IEC 18004 quiet zone
    errorCorrectionLevel: 'M' as const,
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    }
  };

  const finalOptions = { ...defaultOptions, ...options };

  try {
    const dataUrl = await QRCode.toDataURL(text, finalOptions);
    return dataUrl;
  } catch (error) {
    throw new Error(\`Failed to generate QR code: \${error instanceof Error ? error.message : 'Unknown error'}\`);
  }
}

// Generate QR code and save to file
async function generateQRCodeToFile(
  text: string,
  filePath: string,
  options: QRCodeOptions = {}
): Promise<void> {
  const defaultOptions = {
    width: 512,
    margin: 4, // ISO/IEC 18004 quiet zone
    errorCorrectionLevel: 'M' as const
  };

  const finalOptions = { ...defaultOptions, ...options };

  try {
    await QRCode.toFile(filePath, text, finalOptions);
    console.log(\`QR code saved to \${filePath}\`);
  } catch (error) {
    throw new Error(\`Failed to save QR code: \${error instanceof Error ? error.message : 'Unknown error'}\`);
  }
}

// Generate QR code as terminal output (UTF-8)
async function generateQRCodeTerminal(text: string): Promise<void> {
  try {
    const qrCodeString = await QRCode.toString(text, { type: 'terminal' });
    console.log(qrCodeString);
  } catch (error) {
    throw new Error(\`Failed to generate terminal QR code: \${error instanceof Error ? error.message : 'Unknown error'}\`);
  }
}

// Example usage
async function main() {
  const url = 'https://example.com';

  // Generate Data URL
  console.log('Generating QR code as Data URL...');
  const dataUrl = await generateQRCodeDataURL(url, { width: 300 });
  console.log('Data URL generated (length):', dataUrl.length);

  // Generate and save to file
  console.log('\\nSaving QR code to file...');
  await generateQRCodeToFile(url, './qrcode.png', {
    width: 512,
    errorCorrectionLevel: 'H'
  });

  // Generate terminal QR code
  console.log('\\nQR Code in terminal:');
  await generateQRCodeTerminal(url);

  // Generate QR code for WiFi
  const wifiString = 'WIFI:T:WPA;S:MyNetwork;P:MyPassword;;';
  console.log('\\nGenerating WiFi QR code...');
  await generateQRCodeToFile(wifiString, './wifi-qr.png');

  // Generate QR code for contact (vCard)
  const vcard = \`BEGIN:VCARD
VERSION:3.0
FN:John Doe
TEL:+1234567890
EMAIL:john@example.com
END:VCARD\`;
  console.log('Generating contact QR code...');
  await generateQRCodeToFile(vcard, './contact-qr.png');
}

main().catch(console.error);

// Output:
// Generating QR code as Data URL...
// Data URL generated (length): 1234
//
// Saving QR code to file...
// QR code saved to ./qrcode.png
//
// QR Code in terminal:
// (Terminal ASCII QR code display)
//
// Generating WiFi QR code...
// QR code saved to ./wifi-qr.png
// Generating contact QR code...
// QR code saved to ./contact-qr.png`,
  references: [
    {
      title: "QR Code - Wikipedia",
      url: "https://en.wikipedia.org/wiki/QR_code",
    },
    {
      title: "QR Code Specification",
      url: "https://www.qrcode.com/en/about/",
    },
  ],
};
