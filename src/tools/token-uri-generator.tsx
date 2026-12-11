"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { sha256 } from "viem";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

type StorageType = "ipfs" | "arweave" | "data";

interface GeneratedUris {
  /** The metadata exactly as hashed and encoded: 2-space indented JSON, UTF-8, no trailing newline. */
  formattedJson: string;
  ipfsUri: string;
  ipfsCid: string;
  arweaveUri: string;
  arweaveGateway: string;
  dataUri: string;
  gateways: {
    ipfsIo: string;
    dweb: string;
    pinata: string;
    fourEverland: string;
  };
}

const base32Alphabet = "abcdefghijklmnopqrstuvwxyz234567";

/** RFC 4648 base32, lower case, without padding (the multibase "b" encoding). */
function base32(bytes: Uint8Array): string {
  let output = "";
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += base32Alphabet[(buffer >>> (bits - 5)) & 31];
      bits -= 5;
    }
    buffer &= (1 << bits) - 1;
  }
  if (bits > 0) output += base32Alphabet[(buffer << (5 - bits)) & 31];
  return output;
}

/** Standard base64 of raw bytes (btoa alone only accepts Latin-1 text). */
function base64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

const base64Url = (bytes: Uint8Array) =>
  base64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/**
 * CIDv1 of `bytes` as a single raw block: multibase "b" + base32 of
 * <version 0x01><codec raw 0x55><multihash sha2-256 0x12><length 0x20><digest>.
 * `ipfs add --cid-version=1` returns this CID for a file of up to 256 KiB (one
 * chunk, raw leaves); other settings (CIDv0, UnixFS wrapping, larger chunks)
 * give a different CID for the same file.
 */
export function rawCidV1(bytes: Uint8Array): string {
  const digest = sha256(bytes, "bytes");
  const cid = new Uint8Array(4 + digest.length);
  cid.set([0x01, 0x55, 0x12, 0x20]);
  cid.set(digest, 4);
  return `b${base32(cid)}`;
}

/**
 * An Arweave-format ID (43 base64url characters of a 32-byte hash) derived from
 * the content's SHA-256. A real transaction ID is the hash of the signed upload
 * transaction, so it is only known after uploading.
 */
export function arweaveStyleId(bytes: Uint8Array): string {
  return base64Url(sha256(bytes, "bytes"));
}

/** A data: URI carrying `json` as UTF-8 base64. */
export function jsonDataUri(json: string): string {
  return `data:application/json;base64,${base64(new TextEncoder().encode(json))}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function generateUris(formattedJson: string): GeneratedUris {
  const bytes = new TextEncoder().encode(formattedJson);
  const cid = rawCidV1(bytes);
  const arweaveId = arweaveStyleId(bytes);
  return {
    formattedJson,
    ipfsUri: `ipfs://${cid}`,
    ipfsCid: cid,
    arweaveUri: `ar://${arweaveId}`,
    arweaveGateway: `https://arweave.net/${arweaveId}`,
    dataUri: jsonDataUri(formattedJson),
    gateways: {
      ipfsIo: `https://ipfs.io/ipfs/${cid}`,
      dweb: `https://dweb.link/ipfs/${cid}`,
      pinata: `https://gateway.pinata.cloud/ipfs/${cid}`,
      fourEverland: `https://4everland.io/ipfs/${cid}`,
    },
  };
}

const storageTypes: { id: StorageType; label: string }[] = [
  { id: "ipfs", label: "IPFS" },
  { id: "arweave", label: "Arweave" },
  { id: "data", label: "Data URI" },
];

export function TokenUriGeneratorTool() {
  const t = useTranslations("toolUI.token-uri-generator");
  const [metadataJson, setMetadataJson] = useState("");
  const [storageType, setStorageType] = useState<StorageType>("ipfs");
  const [generatedUris, setGeneratedUris] = useState<GeneratedUris | null>(null);
  const [error, setError] = useState("");

  const handleGenerate = () => {
    setError("");
    setGeneratedUris(null);

    try {
      // Validate JSON
      let metadata: unknown;
      try {
        metadata = JSON.parse(metadataJson);
      } catch {
        setError(t("errorInvalidJson"));
        return;
      }

      // Validate required fields
      if (!isRecord(metadata) || !metadata.name || !metadata.description || !metadata.image) {
        setError(t("errorRequiredFields"));
        return;
      }

      // Every storage type is computed at once; the Storage Type buttons pick
      // which one is shown, so switching after generating needs no new run.
      setGeneratedUris(generateUris(JSON.stringify(metadata, null, 2)));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorGenerateFailed"));
    }
  };

  const handleReset = () => {
    setMetadataJson("");
    setStorageType("ipfs");
    setGeneratedUris(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Storage Type Selection */}
      <div>
        <div className="text-sm font-medium mb-3">{t("storageTypeHeading")}</div>
        <div className="grid grid-cols-3 gap-2">
          {storageTypes.map(({ id, label }) => (
            <Button
              key={id}
              onClick={() => setStorageType(id)}
              variant={storageType === id ? "primary" : "secondary"}
              size="sm"
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Metadata JSON Input */}
      <Textarea
        label={t("metadataJsonLabel")}
        value={metadataJson}
        onChange={(e) => setMetadataJson(e.target.value)}
        placeholder='{\n  "name": "My NFT",\n  "description": "...",\n  "image": "ipfs://..."\n}'
        rows={12}
      />

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={handleGenerate} variant="primary" className="flex-1">
          {t("generateButton")}
        </Button>
        <Button onClick={handleReset}>
          {t("resetButton")}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border border-red-500/30 bg-red-500/5 text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {/* Generated URIs */}
      {generatedUris && (
        <div className="space-y-6">
          {/* Info Note */}
          <div className="p-3 rounded-[12px] border border-blue-500/30 bg-blue-500/5 text-blue-400 text-xs">
            {t("infoNote")}
          </div>

          {storageType === "ipfs" && (
            <>
              {/* IPFS URI */}
              <div className="space-y-3">
                <div className="text-sm font-medium">{t("ipfsSectionTitle")}</div>
                <Input
                  label={t("ipfsUriLabel")}
                  value={generatedUris.ipfsUri}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />
                <Input
                  label={t("cidLabel")}
                  value={generatedUris.ipfsCid}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />
                <div className="text-xs text-muted-foreground">
                  {t("ipfsHelp")}
                </div>
                <div className="text-xs text-yellow-400">
                  {t("cidNote")}
                </div>
              </div>

              {/* Gateway URLs */}
              <div className="space-y-3">
                <div className="text-sm font-medium">{t("gatewaySectionTitle")}</div>

                <Input
                  label={t("ipfsIoGateway")}
                  value={generatedUris.gateways.ipfsIo}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />

                <Input
                  label={t("dwebGateway")}
                  value={generatedUris.gateways.dweb}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />

                <Input
                  label={t("pinataGateway")}
                  value={generatedUris.gateways.pinata}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />

                <Input
                  label={t("fourEverlandGateway")}
                  value={generatedUris.gateways.fourEverland}
                  readOnly
                  showCopy
                  className="font-mono text-sm"
                />

                <div className="text-xs text-muted-foreground">
                  {t("gatewayHelp")}
                </div>
              </div>
            </>
          )}

          {/* Arweave URI */}
          {storageType === "arweave" && (
            <div className="space-y-3">
              <div className="text-sm font-medium">{t("arweaveSectionTitle")}</div>
              <Input
                label={t("arweaveUriLabel")}
                value={generatedUris.arweaveUri}
                readOnly
                showCopy
                className="font-mono text-sm"
              />
              <Input
                label={t("arweaveGatewayLabel")}
                value={generatedUris.arweaveGateway}
                readOnly
                showCopy
                className="font-mono text-sm"
              />
              <div className="text-xs text-muted-foreground">
                {t("arweaveHelp")}
              </div>
              <div className="text-xs text-yellow-400">
                {t("arweaveIdNote")}
              </div>
            </div>
          )}

          {/* Data URI */}
          {storageType === "data" && (
            <div className="space-y-3">
              <div className="text-sm font-medium">{t("dataUriSectionTitle")}</div>
              <Textarea
                label={t("base64Label")}
                value={generatedUris.dataUri}
                readOnly
                showCopy
                className="font-mono text-xs"
                rows={4}
              />
              <div className="text-xs text-muted-foreground">
                {t("dataUriHelp")}
              </div>
            </div>
          )}

          {/* Format Conversion Guide */}
          {storageType !== "data" && (
            <div className="space-y-3">
              <div className="text-sm font-medium">{t("conversionTitle")}</div>
              <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)] space-y-2 text-xs font-mono">
                {storageType === "ipfs" ? (
                  <>
                    <div>
                      <span className="text-blue-400">ipfs://</span>
                      <span className="text-muted-foreground"> → </span>
                      <span className="text-[var(--color-green-500)]">https://ipfs.io/ipfs/</span>
                    </div>
                    <div>
                      <span className="text-blue-400">ipfs://bafk...</span>
                      <span className="text-muted-foreground"> → </span>
                      <span className="text-[var(--color-green-500)]">https://gateway.pinata.cloud/ipfs/bafk...</span>
                    </div>
                  </>
                ) : (
                  <div>
                    <span className="text-blue-400">ar://</span>
                    <span className="text-muted-foreground"> → </span>
                    <span className="text-[var(--color-green-500)]">https://arweave.net/</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Metadata Preview */}
          <div className="space-y-3">
            <div className="text-sm font-medium">{t("previewTitle")}</div>
            <Textarea
              value={generatedUris.formattedJson}
              readOnly
              showCopy
              className="font-mono text-xs"
              rows={12}
            />
          </div>

          {/* Storage Comparison */}
          <div className="space-y-3">
            <div className="text-sm font-medium">{t("comparisonTitle")}</div>
            <div className="grid gap-3">
              <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                <div className="font-medium text-sm mb-1">IPFS</div>
                <div className="text-xs text-muted-foreground">
                  {t("ipfsPros")}
                  <br />
                  {t("ipfsCons")}
                </div>
              </div>
              <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                <div className="font-medium text-sm mb-1">Arweave</div>
                <div className="text-xs text-muted-foreground">
                  {t("arweavePros")}
                  <br />
                  {t("arweaveCons")}
                </div>
              </div>
              <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                <div className="font-medium text-sm mb-1">Data URI</div>
                <div className="text-xs text-muted-foreground">
                  {t("dataUriPros")}
                  <br />
                  {t("dataUriCons")}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset */}
      <Button onClick={handleReset} className="w-full">
        {t("resetButton")}
      </Button>
    </div>
  );
}

export const tokenUriGeneratorConfig: ToolConfig = {
  id: "token-uri-generator",
  name: "Token URI Generator",
  description: "Generate token URIs for IPFS, Arweave, and on-chain storage",
  category: "web3",
  component: TokenUriGeneratorTool,
  codeSnippet: `// Generate NFT metadata URIs for different storage solutions

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{ trait_type: string; value: string | number }>;
}

function generateTokenURIs(metadata: NFTMetadata) {
  const jsonString = JSON.stringify(metadata);

  // IPFS URI (requires actual upload to get real CID)
  // For demo, we'll simulate a CID
  const simulatedCID = "QmXyz123..."; // Upload to IPFS to get real CID
  const ipfsUri = \`ipfs://\${simulatedCID}\`;

  // IPFS Gateway URLs (for HTTP access)
  const gateways = {
    ipfsIo: \`https://ipfs.io/ipfs/\${simulatedCID}\`,
    dweb: \`https://dweb.link/ipfs/\${simulatedCID}\`,
    pinata: \`https://gateway.pinata.cloud/ipfs/\${simulatedCID}\`
  };

  // Arweave URI (requires upload to get transaction ID)
  const arweaveId = "abc123..."; // Upload to Arweave
  const arweaveUri = \`ar://\${arweaveId}\`;
  const arweaveGateway = \`https://arweave.net/\${arweaveId}\`;

  // Data URI (fully on-chain)
  // btoa only accepts Latin-1, so encode the JSON as UTF-8 bytes first
  const bytes = new TextEncoder().encode(jsonString);
  const base64 = btoa(String.fromCharCode(...bytes));
  const dataUri = \`data:application/json;base64,\${base64}\`;

  return { ipfsUri, gateways, arweaveUri, arweaveGateway, dataUri };
}

// Example usage
const metadata: NFTMetadata = {
  name: "My NFT #1",
  description: "A unique digital collectible",
  image: "ipfs://QmImage123...",
  attributes: [
    { trait_type: "Rarity", value: "Legendary" },
    { trait_type: "Power", value: 95 }
  ]
};

const uris = generateTokenURIs(metadata);
console.log("IPFS URI:", uris.ipfsUri);
console.log("Gateway:", uris.gateways.ipfsIo);
`,
  sections: [
    {
      title: "What is a Token URI?",
      content:
        "A Token URI is a string that points to the metadata for an NFT. It can use various protocols (IPFS, Arweave, HTTP, or data URIs) to store and retrieve the JSON metadata that describes the NFT's properties, image, and attributes.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">IPFS URIs</h4>
          <p className="text-sm mb-4">IPFS (InterPlanetary File System) is the most popular decentralized storage solution for NFTs. IPFS URIs follow the format &apos;ipfs://&#123;CID&#125;&apos; where CID is a content identifier. The content is addressable by its hash, ensuring immutability. However, content must be &apos;pinned&apos; to remain available.</p>

          <h4 className="text-base font-semibold mb-2">Gateway URLs</h4>
          <p className="text-sm mb-4">IPFS gateways convert IPFS content to HTTP URLs that browsers can access. Popular gateways include ipfs.io, dweb.link, Pinata, and 4EVERLAND. While convenient, gateways introduce centralization and may have availability issues. The native ipfs:// URI is preferred for on-chain storage.</p>

          <h4 className="text-base font-semibold mb-2">Arweave URIs</h4>
          <p className="text-sm mb-4">Arweave provides permanent storage with a one-time payment. URIs follow the format &apos;ar://&#123;transaction-id&#125;&apos;. Once uploaded, content is guaranteed to be stored for at least 200 years. This makes Arweave ideal for high-value NFTs requiring permanent availability.</p>

          <h4 className="text-base font-semibold mb-2">Data URIs</h4>
          <p className="text-sm mb-4">Data URIs encode the entire metadata JSON directly in the URI using Base64 encoding. This makes the metadata fully on-chain and completely immutable, with no external dependencies. However, it&apos;s expensive for large metadata and limited by block gas limits.</p>

          <h4 className="text-base font-semibold mb-2">Best Practices</h4>
          <ul className="list-disc list-inside space-y-1">
            <li>Use ipfs:// or ar:// URIs in smart contracts, not gateway URLs</li>
            <li>Pin IPFS content with a pinning service such as Pinata</li>
            <li>Consider Arweave for high-value or historically important NFTs</li>
            <li>Use data URIs only for small metadata (generative art, simple data)</li>
            <li>Always validate metadata structure before uploading</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "BAYC Metadata URI (IPFS)",
      content: "ipfs://QmRRPWG96cmgTn2JSvhxcaFrNYMGrey5Zbvs34aexxQtime",
      type: "text",
    },
    {
      title: "CryptoPunks Metadata URI (IPFS)",
      content: "ipfs://QmZ2RBCCVvk5C8b9FZ3VX3pMZqrJqF9D8z6qZjxV8G9Y5H",
      type: "text",
    },
    {
      title: "Permanent Storage (Arweave)",
      content: "ar://aB_5sLr6E9h3vT8nX5cY7dZ1wQ6eF4gB2hU0iO3kJ7l",
      type: "text",
    },
  ],
  references: [
    {
      title: "IPFS Documentation",
      url: "https://docs.ipfs.tech/",
    },
    {
      title: "Arweave Documentation",
      url: "https://docs.arweave.org/",
    },
    {
      title: "NFT.Storage (Free IPFS Pinning)",
      url: "https://nft.storage/",
    },
    {
      title: "Pinata (IPFS Pinning Service)",
      url: "https://www.pinata.cloud/",
    },
  ],
};
