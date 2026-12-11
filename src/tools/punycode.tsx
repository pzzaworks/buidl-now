"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

// Punycode constants
const BASE = 36;
const TMIN = 1;
const TMAX = 26;
const SKEW = 38;
const DAMP = 700;
const INITIAL_BIAS = 72;
const INITIAL_N = 128;
const DELIMITER = "-";

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  delta = firstTime ? Math.floor(delta / DAMP) : Math.floor(delta / 2);
  delta += Math.floor(delta / numPoints);
  let k = 0;
  while (delta > ((BASE - TMIN) * TMAX) / 2) {
    delta = Math.floor(delta / (BASE - TMIN));
    k += BASE;
  }
  return k + Math.floor(((BASE - TMIN + 1) * delta) / (delta + SKEW));
}

function encodeDigit(d: number): string {
  return String.fromCharCode(d + (d < 26 ? 97 : 22));
}

function decodeDigit(cp: number): number {
  if (cp >= 48 && cp <= 57) return cp - 22;
  if (cp >= 65 && cp <= 90) return cp - 65;
  if (cp >= 97 && cp <= 122) return cp - 97;
  return BASE;
}

function encodePunycode(input: string): string {
  const output: string[] = [];
  const inputArray = Array.from(input);

  // Handle basic code points
  for (const char of inputArray) {
    if (char.charCodeAt(0) < 128) {
      output.push(char);
    }
  }

  const basicLength = output.length;
  let handledCpCount = basicLength;

  if (basicLength > 0) {
    output.push(DELIMITER);
  }

  let n = INITIAL_N;
  let delta = 0;
  let bias = INITIAL_BIAS;

  while (handledCpCount < inputArray.length) {
    let m = Infinity;
    for (const char of inputArray) {
      const cp = char.codePointAt(0)!;
      if (cp >= n && cp < m) {
        m = cp;
      }
    }

    delta += (m - n) * (handledCpCount + 1);
    n = m;

    for (const char of inputArray) {
      const cp = char.codePointAt(0)!;
      if (cp < n) {
        delta++;
      }
      if (cp === n) {
        let q = delta;
        for (let k = BASE; ; k += BASE) {
          const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
          if (q < t) break;
          output.push(encodeDigit(t + ((q - t) % (BASE - t))));
          q = Math.floor((q - t) / (BASE - t));
        }
        output.push(encodeDigit(q));
        bias = adapt(delta, handledCpCount + 1, handledCpCount === basicLength);
        delta = 0;
        handledCpCount++;
      }
    }
    delta++;
    n++;
  }

  return output.join("");
}

type PunycodeErrorCode =
  | "errorNonAsciiBasic"
  | "errorUnexpectedEnd"
  | "errorInvalidDigit"
  | "errorOverflow"
  | "errorAsciiOnly"
  | "errorNotCanonical"
  | "errorDisallowedChar"
  | "errorNoHost";

// A conversion error; `code` is the catalog key of its message, `label` the
// domain label it concerns and `codePoint` the offending character, if any.
export class PunycodeError extends Error {
  constructor(
    readonly code: PunycodeErrorCode,
    readonly label?: string,
    readonly codePoint?: string,
  ) {
    super(code);
  }
}

const MAX_CODE_POINT = 0x10ffff;

function decodePunycode(input: string): string {
  const output: number[] = [];

  let basicEnd = input.lastIndexOf(DELIMITER);
  if (basicEnd < 0) basicEnd = 0;

  for (let i = 0; i < basicEnd; i++) {
    const cp = input.charCodeAt(i);
    if (cp >= 128) {
      throw new PunycodeError("errorNonAsciiBasic");
    }
    output.push(cp);
  }

  let n = INITIAL_N;
  let i = 0;
  let bias = INITIAL_BIAS;

  for (let inputIdx = basicEnd > 0 ? basicEnd + 1 : 0; inputIdx < input.length; ) {
    const oldi = i;
    let w = 1;

    for (let k = BASE; ; k += BASE) {
      if (inputIdx >= input.length) {
        throw new PunycodeError("errorUnexpectedEnd");
      }
      const digit = decodeDigit(input.charCodeAt(inputIdx++));
      if (digit >= BASE) {
        throw new PunycodeError("errorInvalidDigit");
      }
      i += digit * w;
      // RFC 3492 section 6.2: the delta must stay a safe integer and decode to a code point.
      if (i > Number.MAX_SAFE_INTEGER) throw new PunycodeError("errorOverflow");
      const t = k <= bias ? TMIN : k >= bias + TMAX ? TMAX : k - bias;
      if (digit < t) break;
      w *= BASE - t;
    }

    bias = adapt(i - oldi, output.length + 1, oldi === 0);
    n += Math.floor(i / (output.length + 1));
    if (n > MAX_CODE_POINT) throw new PunycodeError("errorOverflow");
    i = i % (output.length + 1);

    output.splice(i, 0, n);
    i++;
  }

  return String.fromCodePoint(...output);
}

const ACE_PREFIX = "xn--";
const isAscii = (text: string) => /^[\x00-\x7F]*$/.test(text);

/**
 * Characters no domain label may contain: controls (U+0080 is what `xn--a`
 * decodes to), whitespace, lone surrogates, private-use and unassigned code points.
 */
function findDisallowed(label: string): string | undefined {
  const match = label.match(/[\p{Cc}\p{Cs}\p{Co}\p{Cn}\p{White_Space}]/u);
  if (!match) return undefined;
  return match[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
}

function encodeLabel(label: string): string {
  if (isAscii(label)) return label;
  const codePoint = findDisallowed(label);
  if (codePoint) throw new PunycodeError("errorDisallowedChar", label, codePoint);
  return ACE_PREFIX + encodePunycode(label.toLowerCase());
}

/**
 * Decodes one xn-- label and checks the result is a valid IDNA A-label: it must
 * contain non-ASCII text, no disallowed characters, and re-encode to the input.
 */
function decodeLabel(label: string): string {
  if (!label.toLowerCase().startsWith(ACE_PREFIX)) return label;
  const encoded = label.slice(ACE_PREFIX.length).toLowerCase();
  let decoded: string;
  try {
    decoded = decodePunycode(encoded);
  } catch (e) {
    if (e instanceof PunycodeError) throw new PunycodeError(e.code, label);
    throw e;
  }
  const codePoint = findDisallowed(decoded);
  if (codePoint) throw new PunycodeError("errorDisallowedChar", label, codePoint);
  if (isAscii(decoded)) throw new PunycodeError("errorAsciiOnly", label);
  if (encodePunycode(decoded) !== encoded) throw new PunycodeError("errorNotCanonical", label);
  return decoded;
}

/**
 * Splits one line into the parts around its hostname, so a full URL such as
 * https://user@münchen.de:8080/path converts only `münchen.de`. The scheme,
 * user info, port, path, query and fragment are kept exactly as typed.
 */
function splitHost(line: string): { before: string; host: string; after: string } {
  const match = line.match(/^([a-z][a-z0-9+.-]*:\/\/)?([^@/?#]*@)?([^:/?#]*)([\s\S]*)$/i)!;
  return { before: (match[1] ?? "") + (match[2] ?? ""), host: match[3], after: match[4] };
}

function convertHosts(input: string, convertLabel: (label: string) => string): string {
  return input
    .split("\n")
    .map((rawLine) => {
      const line = rawLine.trim();
      if (!line) return line;
      const { before, host, after } = splitHost(line);
      if (!host) throw new PunycodeError("errorNoHost");
      return before + host.split(".").map(convertLabel).join(".") + after;
    })
    .join("\n");
}

/** Converts every non-ASCII label of each hostname to its xn-- form. */
export function toASCII(input: string): string {
  return convertHosts(input, encodeLabel);
}

/** Converts every xn-- label of each hostname back to Unicode, rejecting invalid labels. */
export function toUnicode(input: string): string {
  return convertHosts(input, decodeLabel);
}

export function PunycodeTool() {
  const t = useTranslations("toolUI.punycode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [error, setError] = useState("");

  const handleConvert = () => {
    setError("");
    if (!input) {
      setOutput("");
      return;
    }

    try {
      if (mode === "encode") {
        setOutput(toASCII(input));
      } else {
        setOutput(toUnicode(input));
      }
    } catch (e) {
      if (e instanceof PunycodeError) {
        const reason =
          e.code === "errorDisallowedChar" ? t(e.code, { codePoint: e.codePoint ?? "" }) : t(e.code);
        setError(e.label ? t("labelError", { label: e.label, reason }) : reason);
      } else {
        setError(t("conversionFailed"));
      }
      setOutput("");
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex gap-2">
        <Button
          variant={mode === "encode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("encode");
            setOutput("");
            setError("");
          }}
          className="flex-1"
        >
          {t("encodeTab")}
        </Button>
        <Button
          variant={mode === "decode" ? "primary" : "secondary"}
          onClick={() => {
            setMode("decode");
            setOutput("");
            setError("");
          }}
          className="flex-1"
        >
          {t("decodeTab")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">
          {mode === "encode" ? t("unicodeDomainLabel") : t("punycodeDomainLabel")}
        </Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === "encode"
              ? t("unicodePlaceholder")
              : t("punycodePlaceholder")
          }
          rows={4}
          className="text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleConvert} variant="primary" className="flex-1">
            {mode === "encode" ? t("encodeButton") : t("decodeButton")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div
          role="alert"
          className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]"
        >
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* Output Section */}
      {output && (
        <Textarea
          label={mode === "encode" ? t("punycodeDomainLabel") : t("unicodeDomainLabel")}
          value={output}
          readOnly
          showCopy
          className="bg-[var(--color-gray-0)] text-sm"
          rows={4}
        />
      )}
    </div>
  );
}

export const punycodeConfig: ToolConfig = {
  id: "punycode",
  name: "Punycode Encoder/Decoder",
  description:
    "Encode and decode Punycode for internationalized domain names (IDN)",
  category: "encoders-decoders",
  component: PunycodeTool,
  sections: [
    {
      title: "What is Punycode?",
      content:
        "Punycode is a way to represent Unicode characters using only the limited ASCII subset (letters, digits, and hyphens) permitted in domain names. It allows internationalized domain names (IDNs) containing non-ASCII characters like Chinese, Arabic, or accented letters to be used in the DNS system.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">The ACE Prefix</h4>
          <p className="text-sm mb-4">
            Punycode-encoded labels are identified by the ASCII Compatible
            Encoding (ACE) prefix &quot;xn--&quot;. For example, the German city
            &quot;München&quot; becomes &quot;xn--mnchen-3ya&quot; in Punycode.
          </p>

          <h4 className="text-base font-semibold mb-2">Encoding Process</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>ASCII characters are kept as-is at the beginning</li>
            <li>
              Non-ASCII characters are encoded using a variable-length encoding
            </li>
            <li>A delimiter (-) separates ASCII from encoded portions</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Registering internationalized domain names</li>
            <li>Converting Unicode URLs for email or DNS</li>
            <li>Debugging IDN-related issues</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "German domain",
      content: "münchen.de -> xn--mnchen-3ya.de",
      type: "code",
    },
    {
      title: "Chinese domain",
      content: "example.中国 -> example.xn--fiqs8s",
      type: "code",
    },
    {
      title: "Japanese domain",
      content: "日本.jp -> xn--wgv71a.jp",
      type: "code",
    },
  ],
  codeSnippet: `// Punycode encoding/decoding for internationalized domains

function toASCII(domain: string): string {
  // Convert each label of the domain
  return domain.split('.').map(label => {
    // If already ASCII, return as-is
    if (/^[\\x00-\\x7F]*$/.test(label)) {
      return label;
    }
    // Otherwise encode with xn-- prefix
    return 'xn--' + encodePunycode(label.toLowerCase());
  }).join('.');
}

function toUnicode(domain: string): string {
  return domain.split('.').map(label => {
    if (label.toLowerCase().startsWith('xn--')) {
      return decodePunycode(label.slice(4));
    }
    return label;
  }).join('.');
}

// Example usage
const unicodeDomain = "münchen.de";
const punycode = toASCII(unicodeDomain);
console.log(\`Encoded: \${punycode}\`); // xn--mnchen-3ya.de

const decoded = toUnicode(punycode);
console.log(\`Decoded: \${decoded}\`); // münchen.de

// International examples
console.log(toASCII("example.中国")); // example.xn--fiqs8s
console.log(toASCII("café.fr")); // xn--caf-dma.fr`,
  references: [
    {
      title: "RFC 3492 - Punycode",
      url: "https://datatracker.ietf.org/doc/html/rfc3492",
    },
    {
      title: "Wikipedia: Punycode",
      url: "https://en.wikipedia.org/wiki/Punycode",
    },
    {
      title: "ICANN: IDN Guidelines",
      url: "https://www.icann.org/resources/pages/idn-guidelines-2012-02-28-en",
    },
  ],
};
