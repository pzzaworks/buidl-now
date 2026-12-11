"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";

interface CidrInfo {
  cidr: string;
  startIp: string;
  endIp: string;
  subnetMask: string;
  totalAddresses: number;
  usableHosts: number;
}

// Usable hosts per prefix for the quick reference (/8 is shown rounded). `note`
// marks /31, whose two addresses are both usable on point-to-point links.
const QUICK_REFERENCE: { prefix: number; hosts: number; note?: boolean }[] = [
  { prefix: 16, hosts: 65534 },
  { prefix: 24, hosts: 254 },
  { prefix: 28, hosts: 14 },
  { prefix: 29, hosts: 6 },
  { prefix: 30, hosts: 2 },
  { prefix: 31, hosts: 2, note: true },
  { prefix: 32, hosts: 1 },
];

// Subnets shown per page when a split produces more rows than fit comfortably.
const SPLIT_PAGE_SIZE = 256;

// Parses a dotted IPv4 address into an unsigned 32-bit number. Each octet must be
// 1 to 3 decimal digits with a value from 0 to 255. Multiplication instead of bit
// shifts keeps addresses at or above 128.0.0.0 positive.
function parseIp(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value;
}

function parsePrefix(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d{1,2}$/.test(trimmed)) return null;
  const prefix = Number(trimmed);
  return prefix <= 32 ? prefix : null;
}

function numberToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join(".");
}

// `x << 32` is `x << 0` in JavaScript, so /0 needs its own case.
function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

// Splits "a.b.c.d/n" and reduces the address to the network of its block.
function parseCidr(cidr: string): { network: number; prefix: number } | null {
  const parts = cidr.split("/");
  if (parts.length !== 2) return null;
  const ip = parseIp(parts[0]);
  const prefix = parsePrefix(parts[1]);
  if (ip === null || prefix === null) return null;
  return { network: (ip & prefixToMask(prefix)) >>> 0, prefix };
}

function blockInfo(network: number, prefix: number): CidrInfo {
  const total = 2 ** (32 - prefix);
  return {
    cidr: `${numberToIp(network)}/${prefix}`,
    startIp: numberToIp(network),
    endIp: numberToIp(network + total - 1),
    subnetMask: numberToIp(prefixToMask(prefix)),
    totalAddresses: total,
    usableHosts: prefix >= 31 ? total : total - 2,
  };
}

function cidrToRange(cidr: string): { start: string; end: string; mask: string; total: number } | null {
  const parsed = parseCidr(cidr);
  if (!parsed) return null;
  const block = blockInfo(parsed.network, parsed.prefix);
  return { start: block.startIp, end: block.endIp, mask: block.subnetMask, total: block.totalAddresses };
}

// The shortest list of aligned blocks that covers start..end exactly: from the
// current address, take the largest block that starts there (the address is a
// multiple of its size) and does not run past the end, then continue after it.
function rangeToCidr(startIp: string, endIp: string): CidrInfo[] {
  const start = parseIp(startIp);
  const end = parseIp(endIp);
  if (start === null || end === null || start > end) return [];

  const blocks: CidrInfo[] = [];
  let current = start;
  while (current <= end) {
    let prefix = 32;
    let size = 1;
    while (prefix > 0 && current % (size * 2) === 0 && current + size * 2 - 1 <= end) {
      size *= 2;
      prefix--;
    }
    blocks.push(blockInfo(current, prefix));
    current += size;
  }
  return blocks;
}

interface SplitPlan {
  network: number;
  newPrefix: number;
  count: number;
}

// Validates a split without building every subnet: a /8 into /30 is over four
// million rows, so the UI computes only the page it shows.
function planSplit(cidr: string, newPrefix: number): SplitPlan | null {
  const parsed = parseCidr(cidr);
  if (!parsed || newPrefix <= parsed.prefix || newPrefix > 32) return null;
  return { network: parsed.network, newPrefix, count: 2 ** (newPrefix - parsed.prefix) };
}

function splitPage(plan: SplitPlan, page: number): CidrInfo[] {
  const size = 2 ** (32 - plan.newPrefix);
  const first = page * SPLIT_PAGE_SIZE;
  const last = Math.min(first + SPLIT_PAGE_SIZE, plan.count);
  const rows: CidrInfo[] = [];
  for (let i = first; i < last; i++) {
    rows.push(blockInfo(plan.network + i * size, plan.newPrefix));
  }
  return rows;
}

export function CidrCalculatorTool() {
  const t = useTranslations("toolUI.cidr-calculator");
  const locale = useLocale();
  // CIDR to Range
  const [cidrInput, setCidrInput] = useState("");
  const [cidrResult, setCidrResult] = useState<{ start: string; end: string; mask: string; total: number } | null>(null);

  // Range to CIDR
  const [rangeStart, setRangeStart] = useState("");
  const [rangeEnd, setRangeEnd] = useState("");
  const [rangeResult, setRangeResult] = useState<CidrInfo[]>([]);

  // Split CIDR
  const [splitInput, setSplitInput] = useState("");
  const [splitPrefix, setSplitPrefix] = useState("");
  const [splitPlan, setSplitPlan] = useState<SplitPlan | null>(null);
  const [splitPageIndex, setSplitPageIndex] = useState(0);
  // The page field keeps its own text so it can be cleared while typing a new number.
  const [splitPageInput, setSplitPageInput] = useState("1");

  const [error, setError] = useState("");

  const splitPageCount = splitPlan ? Math.ceil(splitPlan.count / SPLIT_PAGE_SIZE) : 0;
  const splitRows = splitPlan ? splitPage(splitPlan, splitPageIndex) : [];

  const goToSplitPage = (page: number) => {
    setSplitPageIndex(page);
    setSplitPageInput(String(page + 1));
  };

  const handleSplitPageInput = (value: string) => {
    setSplitPageInput(value);
    const page = Number(value);
    if (/^\d+$/.test(value) && page >= 1 && page <= splitPageCount) {
      setSplitPageIndex(page - 1);
    }
  };

  const handleCidrToRange = () => {
    setError("");
    setCidrResult(null);

    const result = cidrToRange(cidrInput);
    if (!result) {
      setError(t("errInvalidCidr"));
      return;
    }

    setCidrResult(result);
  };

  const handleRangeToCidr = () => {
    setError("");
    setRangeResult([]);

    if (!rangeStart || !rangeEnd) {
      setError(t("errEnterRange"));
      return;
    }

    const result = rangeToCidr(rangeStart, rangeEnd);
    if (result.length === 0) {
      setError(t("errInvalidRange"));
      return;
    }

    setRangeResult(result);
  };

  const handleSplitCidr = () => {
    setError("");
    setSplitPlan(null);
    goToSplitPage(0);

    const prefix = parsePrefix(splitPrefix);
    if (prefix === null) {
      setError(t("errInvalidPrefix"));
      return;
    }

    const plan = planSplit(splitInput, prefix);
    if (!plan) {
      setError(t("errInvalidSplit"));
      return;
    }

    setSplitPlan(plan);
  };

  const handleReset = () => {
    setCidrInput("");
    setCidrResult(null);
    setRangeStart("");
    setRangeEnd("");
    setRangeResult([]);
    setSplitInput("");
    setSplitPrefix("");
    setSplitPlan(null);
    goToSplitPage(0);
    setError("");
  };

  return (
    <div className="space-y-8">
      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* CIDR to Range */}
      <div>
        <div className="text-base font-semibold mb-4">{t("cidrToRangeTitle")}</div>
        <div className="space-y-4">
          <Input
            label={t("cidrNotationLabel")}
            value={cidrInput}
            onChange={(e) => setCidrInput(e.target.value)}
            placeholder="192.168.1.0/24"
            className="font-mono text-sm"
          />
          <Button onClick={handleCidrToRange} variant="primary" className="w-full">
            {t("convertToRange")}
          </Button>

          {cidrResult && (
            <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <Label className="text-xs text-muted-foreground">{t("startIp")}</Label>
                  <div className="font-mono">{cidrResult.start}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{t("endIp")}</Label>
                  <div className="font-mono">{cidrResult.end}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{t("subnetMask")}</Label>
                  <div className="font-mono">{cidrResult.mask}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{t("totalAddresses")}</Label>
                  <div className="font-mono">{cidrResult.total.toLocaleString(locale)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <hr className="border-border" />

      {/* Range to CIDR */}
      <div>
        <div className="text-base font-semibold mb-4">{t("rangeToCidrTitle")}</div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <Input
              label={t("startIp")}
              value={rangeStart}
              onChange={(e) => setRangeStart(e.target.value)}
              placeholder="192.168.1.0"
              className="font-mono text-sm"
            />
            <Input
              label={t("endIp")}
              value={rangeEnd}
              onChange={(e) => setRangeEnd(e.target.value)}
              placeholder="192.168.1.255"
              className="font-mono text-sm"
            />
          </div>
          <Button onClick={handleRangeToCidr} variant="primary" className="w-full">
            {t("convertToCidr")}
          </Button>

          {rangeResult.length > 0 && (
            <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
              <Label className="text-xs text-muted-foreground mb-2 block">
                {t("cidrBlocks")} ({rangeResult.length})
              </Label>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {rangeResult.map((cidr) => (
                  <div key={cidr.cidr} className="font-mono text-sm p-2 bg-[var(--color-gray-50)] rounded">
                    {cidr.cidr} ({t("addressCount", { count: cidr.totalAddresses })})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <hr className="border-border" />

      {/* Split CIDR */}
      <div>
        <div className="text-base font-semibold mb-4">{t("splitTitle")}</div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <Input
              label={t("cidrToSplitLabel")}
              value={splitInput}
              onChange={(e) => setSplitInput(e.target.value)}
              placeholder="10.0.0.0/16"
              className="font-mono text-sm"
            />
            <Input
              label={t("newPrefixLabel")}
              type="number"
              min="0"
              max="32"
              value={splitPrefix}
              onChange={(e) => setSplitPrefix(e.target.value)}
              placeholder="24"
              className="font-mono text-sm"
            />
          </div>
          <Button onClick={handleSplitCidr} variant="primary" className="w-full">
            {t("splitSubnet")}
          </Button>

          {splitPlan && (
            <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
              <Label className="text-xs text-muted-foreground mb-2 block">
                {t("resultingSubnets")} ({splitPlan.count.toLocaleString(locale)})
              </Label>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {splitRows.map((cidr) => (
                  <div key={cidr.cidr} className="font-mono text-xs p-2 bg-[var(--color-gray-50)] rounded">
                    <div className="font-semibold">{cidr.cidr}</div>
                    <div className="text-muted-foreground">
                      {cidr.startIp} - {cidr.endIp} ({cidr.usableHosts.toLocaleString(locale)} {t("usable")})
                    </div>
                  </div>
                ))}
              </div>
              {splitPageCount > 1 && (
                <div className="mt-3 space-y-2">
                  <div className="text-xs text-muted-foreground">
                    {t("showingSubnets", {
                      from: splitPageIndex * SPLIT_PAGE_SIZE + 1,
                      to: splitPageIndex * SPLIT_PAGE_SIZE + splitRows.length,
                      total: splitPlan.count,
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => goToSplitPage(splitPageIndex - 1)}
                      disabled={splitPageIndex === 0}
                    >
                      {t("previousPage")}
                    </Button>
                    <div className="flex items-center gap-2 text-xs">
                      <span>{t("pageLabel")}</span>
                      <input
                        type="number"
                        min={1}
                        max={splitPageCount}
                        value={splitPageInput}
                        onChange={(e) => handleSplitPageInput(e.target.value)}
                        onBlur={() => setSplitPageInput(String(splitPageIndex + 1))}
                        aria-label={t("pageLabel")}
                        className="h-9 w-24 px-2 font-mono text-xs bg-[var(--color-gray-0)] border border-[var(--color-gray-200)]"
                      />
                      <span>{t("pageOf", { pages: splitPageCount })}</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => goToSplitPage(splitPageIndex + 1)}
                      disabled={splitPageIndex >= splitPageCount - 1}
                    >
                      {t("nextPage")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reset Button */}
      <Button onClick={handleReset} className="w-full">
        {t("resetAll")}
      </Button>

      {/* Quick Reference */}
      <div className="p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        <div className="text-sm font-semibold mb-3">{t("quickReference")}</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div>/8 = {t("hostCountMillions", { value: "16.7" })}</div>
          {QUICK_REFERENCE.map(({ prefix, hosts, note }) => (
            <div key={prefix}>
              /{prefix} = {t("hostCount", { count: hosts })}
              {note ? "*" : ""}
            </div>
          ))}
        </div>
        <div className="text-xs text-muted-foreground mt-2">
          {t("note31")}
        </div>
      </div>
    </div>
  );
}

export const cidrCalculatorConfig: ToolConfig = {
  id: "cidr-calculator",
  name: "CIDR Calculator",
  description: "Convert between CIDR notation and IP ranges, calculate hosts, split subnets",
  category: "utilities",
  component: CidrCalculatorTool,
  sections: [
    {
      title: "What is CIDR?",
      content:
        "CIDR (Classless Inter-Domain Routing) is a method for allocating IP addresses and routing. It replaces the old classful network design and allows for more efficient use of IP address space. CIDR notation uses a suffix indicating the number of bits in the network portion (e.g., /24).",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <div className="text-base font-semibold mb-2">CIDR to Range</div>
          <p className="text-sm mb-4">
            Converts CIDR notation to the actual IP range. The prefix length determines how many addresses are in the block. A /24 has 256 addresses (2^8), while a /16 has 65,536 addresses (2^16).
          </p>

          <div className="text-base font-semibold mb-2">Range to CIDR</div>
          <p className="text-sm mb-4">
            Converts an arbitrary IP range into the minimum number of CIDR blocks needed to cover it. Some ranges may require multiple CIDR blocks if they don&apos;t align to power-of-2 boundaries.
          </p>

          <div className="text-base font-semibold mb-2">Subnet Splitting</div>
          <p className="text-sm">
            Divides a larger CIDR block into smaller subnets. For example, splitting a /16 into /24s creates 256 smaller networks. This is useful for network planning and organization.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "CIDR to Range",
      content: "10.0.0.0/8 → 10.0.0.0 - 10.255.255.255 (16,777,216 addresses)",
      type: "code",
    },
    {
      title: "Range to CIDR",
      content: "192.168.0.0 - 192.168.3.255 → 192.168.0.0/22",
      type: "code",
    },
    {
      title: "Split /24 into /26",
      content: "192.168.1.0/24 → 4 x /26 subnets (64 addresses each)",
      type: "code",
    },
  ],
  codeSnippet: `// No external dependencies needed - pure JavaScript/TypeScript

// Multiplying keeps the result unsigned; parts[0] << 24 turns negative from 128.0.0.0 up.
function ipToNumber(ip: string): number {
  return ip.split('.').map(Number).reduce((value, octet) => value * 256 + octet, 0);
}

function numberToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function cidrToRange(cidr: string): { start: string; end: string; total: number } {
  const [ip, prefix] = cidr.split('/');
  const prefixNum = parseInt(prefix);

  const ipNum = ipToNumber(ip);
  const maskNum = prefixNum === 0 ? 0 : (~0 << (32 - prefixNum)) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | (~maskNum >>> 0)) >>> 0;

  return {
    start: numberToIp(networkNum),
    end: numberToIp(broadcastNum),
    total: Math.pow(2, 32 - prefixNum),
  };
}

function splitCidr(cidr: string, newPrefix: number): string[] {
  const [ip, prefix] = cidr.split('/');
  const prefixNum = parseInt(prefix);

  if (newPrefix <= prefixNum) return [cidr];

  const result: string[] = [];
  const numSubnets = Math.pow(2, newPrefix - prefixNum);
  const subnetSize = Math.pow(2, 32 - newPrefix);

  const baseNum = ipToNumber(ip);
  const baseMask = prefixNum === 0 ? 0 : (~0 << (32 - prefixNum)) >>> 0;
  const baseNetwork = (baseNum & baseMask) >>> 0;

  for (let i = 0; i < numSubnets; i++) {
    const networkNum = baseNetwork + i * subnetSize;
    result.push(\`\${numberToIp(networkNum)}/\${newPrefix}\`);
  }

  return result;
}

// Example usage
console.log('=== CIDR to Range ===');
const range = cidrToRange('192.168.1.0/24');
console.log(\`192.168.1.0/24 → \${range.start} - \${range.end} (\${range.total} addresses)\`);

console.log('\\n=== Split /24 into /26 ===');
const subnets = splitCidr('192.168.1.0/24', 26);
subnets.forEach(subnet => console.log(subnet));

// Output:
// === CIDR to Range ===
// 192.168.1.0/24 → 192.168.1.0 - 192.168.1.255 (256 addresses)
//
// === Split /24 into /26 ===
// 192.168.1.0/26
// 192.168.1.64/26
// 192.168.1.128/26
// 192.168.1.192/26`,
  references: [
    {
      title: "CIDR - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Classless_Inter-Domain_Routing",
    },
    {
      title: "RFC 4632 - CIDR",
      url: "https://tools.ietf.org/html/rfc4632",
    },
  ],
};
