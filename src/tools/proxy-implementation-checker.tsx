"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MdClose } from "react-icons/md";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { createPublicClient, getAddress, http, type Address } from "viem";
import {
  detectProxy,
  explorerFor,
  implementationSlot,
  type ProxyDetection,
  type ProxyKind,
  type ProxyReader,
} from "@/lib/web3/proxy-detection";
import { externalLinkRel } from "@/lib/seo";
import { ToolConfig } from "@/types/tool";

// A public, keyless Ethereum mainnet endpoint as the starting value; any other
// EVM chain works by pasting that chain's RPC URL. Requests go from the browser
// straight to the URL in the field.
const defaultRpcUrl = "https://eth.llamarpc.com";

const implementationAbi = [
  {
    name: "implementation",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },
] as const;

// Standard names of the detected patterns (not translated: they are spec names).
// The custom implementation() pattern has no spec name, so its label and the
// clone note on ERC-1167 come from the catalog (see `kindLabel` in the tool).
const kindLabels: Record<ProxyKind, string> = {
  erc1167: "ERC-1167 minimal proxy",
  eip1967: "EIP-1967 proxy",
  "eip1967-beacon": "EIP-1967 beacon proxy",
  eip1822: "EIP-1822 (UUPS, legacy PROXIABLE slot)",
  "implementation-function": "",
  "not-a-proxy": "",
  "no-code": "",
};

interface CheckResult extends ProxyDetection {
  proxy: Address;
  chainId: number;
}

export function ProxyImplementationCheckerTool() {
  const t = useTranslations("toolUI.proxy-implementation-checker");
  const kindLabel = (kind: ProxyKind): string => {
    if (kind === "implementation-function") return t("kindCustomProxy");
    if (kind === "erc1167") return `${kindLabels.erc1167} (${t("kindCloneNote")})`;
    return kindLabels[kind];
  };
  const [proxyAddress, setProxyAddress] = useState("");
  const [rpcUrl, setRpcUrl] = useState(defaultRpcUrl);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const checkProxy = async () => {
    if (!proxyAddress.trim() || !rpcUrl.trim()) {
      setError(t("errorMissingInput"));
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const proxy = getAddress(proxyAddress.trim());
      const url = new URL(rpcUrl.trim());
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error(t("errorRpcUrl"));
      }

      const client = createPublicClient({ transport: http(url.toString()) });
      const reader: ProxyReader = {
        getCode: (address) => client.getCode({ address }),
        getStorageAt: (address, slot) => client.getStorageAt({ address, slot }),
        callImplementation: async (address) => {
          try {
            return await client.readContract({ address, abi: implementationAbi, functionName: "implementation" });
          } catch {
            return undefined;
          }
        },
      };

      const [chainId, detection] = await Promise.all([client.getChainId(), detectProxy(reader, proxy)]);

      if (detection.kind === "no-code") {
        throw new Error(t("errorNoCode"));
      }
      if (detection.kind === "not-a-proxy") {
        throw new Error(t("errorNotProxy"));
      }
      setResult({ ...detection, proxy, chainId });
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorCheckFailed"));
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setProxyAddress("");
    setResult(null);
    setError("");
  };

  const explorer = result ? explorerFor(result.chainId) : undefined;
  const explorerLinks = result
    ? [
        { label: t("viewProxyOn", { explorer: explorer?.name ?? "" }), address: result.proxy },
        result.implementation
          ? { label: t("viewImplementationOn", { explorer: explorer?.name ?? "" }), address: result.implementation }
          : undefined,
        result.admin ? { label: t("viewAdminOn", { explorer: explorer?.name ?? "" }), address: result.admin } : undefined,
        result.beacon ? { label: t("viewBeaconOn", { explorer: explorer?.name ?? "" }), address: result.beacon } : undefined,
      ].filter((link) => link !== undefined)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <Label className="mb-2 block text-sm">{t("proxyAddressLabel")}</Label>
        <Input
          value={proxyAddress}
          onChange={(e) => setProxyAddress(e.target.value)}
          placeholder="0x1234567890abcdef1234567890abcdef12345678"
          className="font-mono text-sm mb-4"
        />

        <Label className="mb-2 block text-sm">RPC URL</Label>
        <Input
          value={rpcUrl}
          onChange={(e) => setRpcUrl(e.target.value)}
          placeholder={defaultRpcUrl}
          className="font-mono text-sm mb-1"
        />
        <div className="text-xs text-muted-foreground mb-4">{t("rpcNote")}</div>

        <div className="flex gap-2">
          <Button onClick={checkProxy} variant="primary" className="flex-1" disabled={loading}>
            {loading ? t("checking") : t("checkProxy")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1 break-words">
            <MdClose className="inline shrink-0" /> {error}
          </div>
        </div>
      )}

      {result && (
        <>
          <div className="p-4 rounded-[12px] border border-green-500/30 bg-[var(--color-green-50)]">
            <Label className="mb-2 block text-sm font-semibold text-[var(--color-green-500)]">
              {t("proxyTypeDetected")}
            </Label>
            <div className="text-sm font-mono">{kindLabel(result.kind)}</div>
            {result.kind === "eip1967" && (
              <div className="mt-2 text-xs text-muted-foreground">
                {result.admin ? t("adminSetHint") : t("adminEmptyHint")}
              </div>
            )}
            <div className="mt-2 text-xs text-muted-foreground">
              {t("chainIdLabel")} {result.chainId}
            </div>
          </div>

          {result.implementation ? (
            <Input
              label={t("implementationAddressLabel")}
              value={result.implementation}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          ) : (
            <div className="text-sm text-[var(--color-red-500)]">{t("beaconNoImplementation")}</div>
          )}

          {result.admin && (
            <Input
              label={t("adminAddressLabel")}
              value={result.admin}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}

          {result.beacon && (
            <Input
              label={t("beaconAddressLabel")}
              value={result.beacon}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}

          {result.slotsRead.length > 0 && (
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-3 block text-sm">{t("storageSlotsLabel")}</Label>
              <div className="space-y-3 text-xs font-mono">
                {result.slotsRead.map((read) => (
                  <div key={read.slot} className="break-all">
                    <div className="text-muted-foreground">{read.name}: {read.slot}</div>
                    <div>{read.value ?? "0x"}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {explorer && (
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-3 block text-sm">{t("explorerLinksLabel")}</Label>
              <div className="space-y-2">
                {explorerLinks.map((link) => (
                  <a
                    key={link.label}
                    href={`${explorer.url}/address/${link.address}`}
                    target="_blank"
                    rel={externalLinkRel}
                    className="block text-sm text-blue-400 hover:text-blue-300 underline"
                  >
                    {link.label} →
                  </a>
                ))}
              </div>
            </div>
          )}

          {result.kind !== "erc1167" && (
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-2 block text-sm">{t("readImplementationLabel")}</Label>
              <Code language="javascript">
                {`import { createPublicClient, http } from 'viem';

const client = createPublicClient({ transport: http('${rpcUrl.trim()}') });

// EIP-1967 implementation slot
const word = await client.getStorageAt({
  address: '${result.proxy}',
  slot: '${implementationSlot}',
});

console.log('Implementation:', '0x' + word.slice(-40));`}
              </Code>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const proxyImplementationCheckerConfig: ToolConfig = {
  id: "proxy-implementation-checker",
  name: "Proxy Implementation Checker",
  description: "Detect proxy type and find implementation address for upgradeable smart contracts",
  category: "web3",
  component: ProxyImplementationCheckerTool,
  codeSnippet: `// npm install viem

import { createPublicClient, http, getAddress } from 'viem';
import { mainnet } from 'viem/chains';

// EIP-1967 slots: bytes32(uint256(keccak256('eip1967.proxy.<label>')) - 1)
const IMPLEMENTATION_SLOT = '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc';
const ADMIN_SLOT = '0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103';
const BEACON_SLOT = '0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50';

const client = createPublicClient({ chain: mainnet, transport: http() });

async function readAddressSlot(proxy: \`0x\${string}\`, slot: \`0x\${string}\`) {
  const word = await client.getStorageAt({ address: proxy, slot });
  if (!word || BigInt(word) === 0n) return undefined;
  return getAddress('0x' + word.slice(-40));
}

async function inspectProxy(proxy: \`0x\${string}\`) {
  return {
    implementation: await readAddressSlot(proxy, IMPLEMENTATION_SLOT),
    admin: await readAddressSlot(proxy, ADMIN_SLOT),
    beacon: await readAddressSlot(proxy, BEACON_SLOT),
  };
}`,
  sections: [
    {
      title: "What are Proxy Contracts?",
      content:
        "A proxy keeps the state and the address and forwards every call with delegatecall to an implementation contract that holds the logic. Upgrading means pointing the proxy at a new implementation, so the address users and integrations know stays the same.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Detection Process</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm mb-4">
            <li>Read the code: an ERC-1167 minimal proxy carries its implementation address in the bytecode</li>
            <li>Read the EIP-1967 implementation and admin slots</li>
            <li>Read the EIP-1967 beacon slot and call implementation() on the beacon</li>
            <li>Read the legacy EIP-1822 PROXIABLE slot</li>
            <li>Call implementation() on the contract itself</li>
          </ol>
        </>
      ),
    },
  ],
  references: [
    {
      title: "EIP-1967: Proxy Storage Slots",
      url: "https://eips.ethereum.org/EIPS/eip-1967",
    },
    {
      title: "EIP-1822: Universal Upgradeable Proxy Standard",
      url: "https://eips.ethereum.org/EIPS/eip-1822",
    },
    {
      title: "ERC-1167: Minimal Proxy Contract",
      url: "https://eips.ethereum.org/EIPS/eip-1167",
    },
    {
      title: "OpenZeppelin Contracts: Proxies",
      url: "https://docs.openzeppelin.com/contracts/5.x/api/proxy",
    },
  ],
};
