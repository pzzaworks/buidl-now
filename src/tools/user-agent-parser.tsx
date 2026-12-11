"use client";

import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

type DeviceType = "desktop" | "mobile" | "tablet" | "smartTv";

interface ParsedUserAgent {
  browser: {
    name: string;
    version: string;
  };
  os: {
    name: string;
    version: string;
  };
  device: {
    type: DeviceType;
    vendor: string;
    model: string;
  };
  engine: {
    name: string;
    version: string;
  };
  raw: string;
}

function matchVersion(ua: string, pattern: RegExp): string {
  return ua.match(pattern)?.[1] ?? "";
}

// iPhone, iPad and iPod strings also say "like Mac OS X", so they are checked
// before macOS. Apple requires every browser on them to use WebKit.
function isAppleMobile(ua: string): boolean {
  return /iPhone|iPad|iPod/.test(ua);
}

// Several browsers copy other browsers' tokens, so the order matters: Edge and
// Opera also send Chrome/, Chrome also sends Safari/, and Chrome, Edge and Firefox
// on iOS send CriOS/, EdgiOS/ and FxiOS/ next to a Safari token.
function detectBrowser(ua: string): ParsedUserAgent["browser"] {
  if (ua.includes("Firefox/") || ua.includes("FxiOS/")) {
    return { name: "Firefox", version: matchVersion(ua, /(?:Firefox|FxiOS)\/(\d+\.?\d*)/) };
  }
  if (/Edg(?:A|iOS)?\//.test(ua)) {
    return { name: "Microsoft Edge", version: matchVersion(ua, /Edg(?:A|iOS)?\/(\d+(?:\.\d+){0,3})/) };
  }
  if (ua.includes("OPR/")) {
    return { name: "Opera", version: matchVersion(ua, /OPR\/(\d+(?:\.\d+){0,3})/) };
  }
  if (ua.includes("Opera/")) {
    // Presto-era Opera froze "Opera/9.80" and put the real version in Version/.
    const version = matchVersion(ua, /Version\/(\d+\.?\d*)/) || matchVersion(ua, /Opera\/(\d+\.?\d*)/);
    return { name: "Opera", version };
  }
  if (ua.includes("CriOS/")) {
    return { name: "Chrome", version: matchVersion(ua, /CriOS\/(\d+(?:\.\d+){0,3})/) };
  }
  if (ua.includes("Chrome/")) {
    return { name: "Chrome", version: matchVersion(ua, /Chrome\/(\d+(?:\.\d+){0,3})/) };
  }
  if (ua.includes("Safari/") && !ua.includes("Chrome")) {
    return { name: "Safari", version: matchVersion(ua, /Version\/(\d+\.?\d*\.?\d*)/) };
  }
  if (ua.includes("MSIE") || ua.includes("Trident/")) {
    return { name: "Internet Explorer", version: matchVersion(ua, /(?:MSIE |rv:)(\d+\.?\d*)/) };
  }
  return { name: "", version: "" };
}

function detectOs(ua: string): ParsedUserAgent["os"] {
  if (ua.includes("Windows NT 10")) return { name: "Windows", version: "10/11" };
  if (ua.includes("Windows NT 6.3")) return { name: "Windows", version: "8.1" };
  if (ua.includes("Windows NT 6.2")) return { name: "Windows", version: "8" };
  if (ua.includes("Windows NT 6.1")) return { name: "Windows", version: "7" };
  if (ua.includes("Windows")) return { name: "Windows", version: "" };
  if (isAppleMobile(ua)) {
    return { name: "iOS", version: matchVersion(ua, /OS (\d+[._]\d+[._]?\d*)/).replace(/_/g, ".") };
  }
  if (ua.includes("Mac OS X")) {
    return { name: "macOS", version: matchVersion(ua, /Mac OS X (\d+[._]\d+[._]?\d*)/).replace(/_/g, ".") };
  }
  if (ua.includes("Android")) {
    return { name: "Android", version: matchVersion(ua, /Android (\d+\.?\d*\.?\d*)/) };
  }
  if (ua.includes("Linux")) {
    if (ua.includes("Ubuntu")) return { name: "Ubuntu", version: "" };
    if (ua.includes("Fedora")) return { name: "Fedora", version: "" };
    if (ua.includes("Debian")) return { name: "Debian", version: "" };
    return { name: "Linux", version: "" };
  }
  if (ua.includes("CrOS")) return { name: "Chrome OS", version: "" };
  return { name: "", version: "" };
}

// Android phones send "Mobile" and Android tablets leave it out, which is the
// convention Google documents for telling them apart.
function detectDevice(ua: string): ParsedUserAgent["device"] {
  if (ua.includes("iPad")) return { type: "tablet", vendor: "Apple", model: "iPad" };
  if (ua.includes("iPhone")) return { type: "mobile", vendor: "Apple", model: "iPhone" };
  if (ua.includes("iPod")) return { type: "mobile", vendor: "Apple", model: "iPod" };
  if (ua.includes("TV")) return { type: "smartTv", vendor: "", model: "" };
  if (ua.includes("Android")) {
    const device: ParsedUserAgent["device"] = {
      type: ua.includes("Mobile") ? "mobile" : "tablet",
      vendor: "",
      model: "",
    };
    const match = ua.match(/;\s*([^;]+)\s*Build/);
    if (match) {
      device.model = match[1].trim();
      if (match[1].includes("Samsung") || match[1].includes("SM-")) {
        device.vendor = "Samsung";
      } else if (match[1].includes("Pixel")) {
        device.vendor = "Google";
      } else if (match[1].includes("Xiaomi") || match[1].includes("Redmi")) {
        device.vendor = "Xiaomi";
      }
    }
    return device;
  }
  if (ua.includes("Mobile")) return { type: "mobile", vendor: "", model: "" };
  if (ua.includes("Tablet")) return { type: "tablet", vendor: "", model: "" };
  return { type: "desktop", vendor: "", model: "" };
}

// Chromium browsers (Chrome, Edge, Opera and others) run Blink but still send
// AppleWebKit/537.36, so a Chrome/ token means Blink, and Blink follows the
// Chromium version. On iOS every browser is WebKit, whatever else it says.
function detectEngine(ua: string): ParsedUserAgent["engine"] {
  if (ua.includes("Trident/")) {
    return { name: "Trident", version: matchVersion(ua, /Trident\/(\d+\.?\d*)/) };
  }
  if (ua.includes("Presto/")) {
    return { name: "Presto", version: matchVersion(ua, /Presto\/(\d+\.?\d*)/) };
  }
  const webKitVersion = matchVersion(ua, /AppleWebKit\/(\d+\.?\d*)/);
  if (isAppleMobile(ua) && ua.includes("AppleWebKit/")) {
    return { name: "WebKit", version: webKitVersion };
  }
  if (ua.includes("Gecko/")) {
    return { name: "Gecko", version: matchVersion(ua, /rv:(\d+\.?\d*)/) };
  }
  if (ua.includes("Chrome/")) {
    return { name: "Blink", version: matchVersion(ua, /Chrome\/(\d+(?:\.\d+){0,3})/) };
  }
  if (ua.includes("AppleWebKit/")) {
    return { name: "WebKit", version: webKitVersion };
  }
  return { name: "", version: "" };
}

// Names stay empty when the parser does not recognize them; the UI shows them
// as unknown in the visitor's language.
function parseUserAgent(ua: string): ParsedUserAgent {
  if (!ua) {
    return {
      browser: { name: "", version: "" },
      os: { name: "", version: "" },
      device: { type: "desktop", vendor: "", model: "" },
      engine: { name: "", version: "" },
      raw: ua,
    };
  }
  return {
    browser: detectBrowser(ua),
    os: detectOs(ua),
    device: detectDevice(ua),
    engine: detectEngine(ua),
    raw: ua,
  };
}

// The user agent never changes while the page is open.
function subscribeNever(): () => void {
  return () => {};
}

export function UserAgentParserTool() {
  const t = useTranslations("toolUI.user-agent-parser");
  const deviceTypeLabels: Record<DeviceType, string> = {
    desktop: t("deviceDesktop"),
    mobile: t("deviceMobile"),
    tablet: t("deviceTablet"),
    smartTv: t("deviceSmartTv"),
  };
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<ParsedUserAgent | null>(null);
  // Read from the browser; empty on the server and during hydration (shown as loading).
  const currentUserAgent = useSyncExternalStore(subscribeNever, () => navigator.userAgent, () => "");

  const handleParse = () => {
    if (!input.trim()) {
      setParsed(null);
      return;
    }
    setParsed(parseUserAgent(input.trim()));
  };

  const handleUseCurrentUserAgent = () => {
    setInput(currentUserAgent);
    setParsed(parseUserAgent(currentUserAgent));
  };

  const handleReset = () => {
    setInput("");
    setParsed(null);
  };

  return (
    <div className="space-y-6">
      {/* Current Browser Info */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        <div className="text-sm text-muted-foreground mb-1">{t("currentUaLabel")}</div>
        <div className="font-mono text-xs break-all">{currentUserAgent || t("loading")}</div>
        <Button onClick={handleUseCurrentUserAgent} variant="primary" className="mt-3">
          {t("parseMine")}
        </Button>
      </div>

      {/* Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("uaStringLabel")}</Label>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("uaPlaceholder")}
          className="min-h-[100px] font-mono text-xs"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button onClick={handleParse} variant="primary" className="flex-1">
          {t("parse")}
        </Button>
        <Button onClick={handleReset}>{t("reset")}</Button>
      </div>

      {/* Parsed Results */}
      {parsed && (
        <div className="space-y-4">
          {/* Browser */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("browser")}</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <Label className="text-xs text-muted-foreground">{t("name")}</Label>
                <div className="font-mono">{parsed.browser.name || t("unknown")}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t("version")}</Label>
                <div className="font-mono">{parsed.browser.version || t("na")}</div>
              </div>
            </div>
          </div>

          {/* Operating System */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("operatingSystem")}</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <Label className="text-xs text-muted-foreground">{t("name")}</Label>
                <div className="font-mono">{parsed.os.name || t("unknown")}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t("version")}</Label>
                <div className="font-mono">{parsed.os.version || t("na")}</div>
              </div>
            </div>
          </div>

          {/* Device */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("device")}</div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <Label className="text-xs text-muted-foreground">{t("type")}</Label>
                <div className="font-mono">{deviceTypeLabels[parsed.device.type]}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t("vendor")}</Label>
                <div className="font-mono">{parsed.device.vendor || t("na")}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t("model")}</Label>
                <div className="font-mono">{parsed.device.model || t("na")}</div>
              </div>
            </div>
          </div>

          {/* Engine */}
          <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
            <div className="text-sm font-semibold mb-3">{t("renderingEngine")}</div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <Label className="text-xs text-muted-foreground">{t("name")}</Label>
                <div className="font-mono">{parsed.engine.name || t("unknown")}</div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">{t("version")}</Label>
                <div className="font-mono">{parsed.engine.version || t("na")}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Common User-Agent Examples */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        <div className="text-sm font-semibold mb-3">{t("exampleUas")}</div>
        <div className="space-y-2 text-xs">
          <button
            onClick={() => {
              const ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
              setInput(ua);
              setParsed(parseUserAgent(ua));
            }}
            className="w-full text-left p-2 bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] rounded cursor-pointer transition-colors"
          >
            <div className="font-semibold">{t("exampleOn", { browser: "Chrome", os: "Windows" })}</div>
            <div className="text-muted-foreground truncate">Chrome 120 / Windows 10/11</div>
          </button>
          <button
            onClick={() => {
              const ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
              setInput(ua);
              setParsed(parseUserAgent(ua));
            }}
            className="w-full text-left p-2 bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] rounded cursor-pointer transition-colors"
          >
            <div className="font-semibold">{t("exampleOn", { browser: "Safari", os: "iPhone" })}</div>
            <div className="text-muted-foreground truncate">Safari 17 / iOS 17</div>
          </button>
          <button
            onClick={() => {
              const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
              setInput(ua);
              setParsed(parseUserAgent(ua));
            }}
            className="w-full text-left p-2 bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] rounded cursor-pointer transition-colors"
          >
            <div className="font-semibold">{t("exampleOn", { browser: "Chrome", os: "macOS" })}</div>
            <div className="text-muted-foreground truncate">Chrome 120 / macOS 10.15</div>
          </button>
        </div>
      </div>
    </div>
  );
}

export const userAgentParserConfig: ToolConfig = {
  id: "user-agent-parser",
  name: "User Agent Parser",
  description: "Parse User-Agent strings to extract browser, OS, and device information",
  category: "utilities",
  component: UserAgentParserTool,
  sections: [
    {
      title: "What is a User-Agent?",
      content:
        "A User-Agent is a string that web browsers and other applications send to web servers to identify themselves. It contains information about the browser, operating system, device type, and rendering engine. Web servers use this information to deliver content optimized for the user's device.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <div className="text-base font-semibold mb-2">User-Agent Components</div>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><strong>Browser:</strong> The web browser name and version (Chrome, Firefox, Safari, etc.)</li>
            <li><strong>Operating System:</strong> The OS name and version (Windows, macOS, Android, iOS)</li>
            <li><strong>Device Type:</strong> Whether it&apos;s a desktop, mobile, tablet, or other device</li>
            <li><strong>Rendering Engine:</strong> The engine used to render web pages (WebKit, Gecko, Blink)</li>
          </ul>

          <div className="text-base font-semibold mb-2">Common Use Cases</div>
          <ul className="list-disc list-inside space-y-1">
            <li>Responsive design testing</li>
            <li>Browser compatibility analysis</li>
            <li>Mobile device detection</li>
            <li>Analytics and tracking</li>
            <li>Debugging browser-specific issues</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Chrome on Windows",
      content: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      type: "code",
    },
    {
      title: "Safari on iPhone",
      content: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1",
      type: "code",
    },
    {
      title: "Firefox on Linux",
      content: "Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0",
      type: "code",
    },
  ],
  codeSnippet: `// No external dependencies needed - pure JavaScript/TypeScript

interface ParsedUserAgent {
  browser: { name: string; version: string };
  os: { name: string; version: string };
  device: { type: string };
  engine: { name: string; version: string };
}

function parseUserAgent(ua: string): ParsedUserAgent {
  const result: ParsedUserAgent = {
    browser: { name: 'Unknown', version: '' },
    os: { name: 'Unknown', version: '' },
    device: { type: 'Desktop' },
    engine: { name: 'Unknown', version: '' },
  };

  // Detect Browser (Edge and Opera also send Chrome/, Chrome also sends Safari/)
  if (ua.includes('Firefox/')) {
    result.browser.name = 'Firefox';
    const match = ua.match(/Firefox\\/(\\d+\\.?\\d*)/);
    if (match) result.browser.version = match[1];
  } else if (ua.includes('Edg/')) {
    result.browser.name = 'Edge';
    const match = ua.match(/Edg\\/(\\d+\\.?\\d*)/);
    if (match) result.browser.version = match[1];
  } else if (ua.includes('OPR/')) {
    result.browser.name = 'Opera';
    const match = ua.match(/OPR\\/(\\d+\\.?\\d*)/);
    if (match) result.browser.version = match[1];
  } else if (ua.includes('Chrome/')) {
    result.browser.name = 'Chrome';
    const match = ua.match(/Chrome\\/(\\d+\\.?\\d*)/);
    if (match) result.browser.version = match[1];
  } else if (ua.includes('Safari/') && !ua.includes('Chrome')) {
    result.browser.name = 'Safari';
    const match = ua.match(/Version\\/(\\d+\\.?\\d*)/);
    if (match) result.browser.version = match[1];
  }

  // Detect OS (iPhone and iPad strings say "like Mac OS X", so check them first)
  const isAppleMobile = /iPhone|iPad|iPod/.test(ua);
  if (ua.includes('Windows')) {
    result.os.name = 'Windows';
  } else if (isAppleMobile) {
    result.os.name = 'iOS';
  } else if (ua.includes('Mac OS X')) {
    result.os.name = 'macOS';
  } else if (ua.includes('Android')) {
    result.os.name = 'Android';
  } else if (ua.includes('Linux')) {
    result.os.name = 'Linux';
  }

  // Detect Device Type (Android tablets leave out "Mobile")
  if (ua.includes('iPad')) {
    result.device.type = 'Tablet';
  } else if (ua.includes('Android')) {
    result.device.type = ua.includes('Mobile') ? 'Mobile' : 'Tablet';
  } else if (ua.includes('Mobile') || ua.includes('iPhone')) {
    result.device.type = 'Mobile';
  } else if (ua.includes('Tablet')) {
    result.device.type = 'Tablet';
  }

  // Detect Engine (every iOS browser is WebKit; Chromium browsers are Blink)
  if (isAppleMobile) {
    result.engine.name = 'WebKit';
  } else if (ua.includes('Gecko/')) {
    result.engine.name = 'Gecko';
  } else if (ua.includes('Chrome/')) {
    result.engine.name = 'Blink';
  } else if (ua.includes('AppleWebKit/')) {
    result.engine.name = 'WebKit';
  }

  return result;
}

// Example usage
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36';
const parsed = parseUserAgent(ua);

console.log('Browser:', parsed.browser.name, parsed.browser.version);
console.log('OS:', parsed.os.name);
console.log('Device:', parsed.device.type);
console.log('Engine:', parsed.engine.name);

// Output:
// Browser: Chrome 120.0
// OS: Windows
// Device: Desktop
// Engine: Blink`,
  references: [
    {
      title: "User-Agent - MDN Web Docs",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/User-Agent",
    },
    {
      title: "User Agent String - Wikipedia",
      url: "https://en.wikipedia.org/wiki/User_agent",
    },
  ],
};
