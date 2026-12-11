"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";

type Metadata = Record<string, unknown>;

interface ValidationResult {
  valid: boolean;
  score: number;
  errors: string[];
  warnings: string[];
  metadata?: Metadata;
}

function isRecord(value: unknown): value is Metadata {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The file extension of a URI's last path segment, if it has one (data: URIs have none). */
function uriExtension(uri: string): string | undefined {
  if (uri.startsWith("data:")) return undefined;
  let path: string;
  try {
    path = new URL(uri).pathname;
  } catch {
    path = uri.split(/[?#]/)[0];
  }
  const segment = path.split("/").pop() ?? "";
  const dot = segment.lastIndexOf(".");
  return dot > 0 && dot < segment.length - 1 ? segment.slice(dot + 1).toLowerCase() : undefined;
}

interface MetadataPreview {
  image?: string;
  name?: string;
  description?: string;
  attributes: { traitType?: string; value: string }[];
}

const stringOrUndefined = (value: unknown) => (typeof value === "string" ? value : undefined);

/** The string fields the preview shows; anything malformed is left out. */
function previewOf(metadata: Metadata): MetadataPreview {
  const attributes = Array.isArray(metadata.attributes) ? metadata.attributes : [];
  return {
    image: stringOrUndefined(metadata.image) || stringOrUndefined(metadata.image_data),
    name: stringOrUndefined(metadata.name),
    description: stringOrUndefined(metadata.description),
    attributes: attributes.map((item: unknown) => {
      const attr = isRecord(item) ? item : {};
      const traitType = attr.trait_type;
      return {
        traitType: traitType === undefined || traitType === null ? undefined : String(traitType),
        value: String(attr.value),
      };
    }),
  };
}

const validDisplayTypes =["number", "boost_percentage", "boost_number", "date"];
const validAnimationExts = ["mp4", "webm", "mp3", "wav", "ogg", "gltf", "glb", "html"];
const knownFields = [
  "name",
  "description",
  "image",
  "image_data",
  "attributes",
  "external_url",
  "animation_url",
  "background_color",
  "properties",
  "youtube_url",
];

export function NftMetadataValidatorTool() {
  const t = useTranslations("toolUI.nft-metadata-validator");
  const [metadataInput, setMetadataInput] = useState("");
  const [metadataUri, setMetadataUri] = useState("");
  const [inputType, setInputType] = useState<"json" | "uri">("json");
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);

  // A field adds its points only when it passes its checks. Advisory warnings
  // (a long name, an http:// image) keep the points; a malformed value does not.
  const validateMetadata = (metadata: unknown): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];
    let score = 0;

    // Required fields (ERC-721/ERC-1155)
    if (!isRecord(metadata)) {
      errors.push(t("errorEmptyMetadata"));
      return { valid: false, score: 0, errors, warnings };
    }

    // Name (required)
    const name = metadata.name;
    if (name) {
      if (typeof name !== "string") {
        errors.push(t("errorNameString"));
      } else {
        score += 20;
        if (name.length > 50) warnings.push(t("warnNameLong"));
      }
    } else {
      errors.push(t("errorNameMissing"));
    }

    // Description (required)
    const description = metadata.description;
    if (description) {
      if (typeof description !== "string") {
        errors.push(t("errorDescriptionString"));
      } else {
        score += 20;
        if (description.length > 1000) warnings.push(t("warnDescriptionLong"));
      }
    } else {
      errors.push(t("errorDescriptionMissing"));
    }

    // Image (required): an image URI, or raw SVG in image_data (OpenSea), which
    // marketplaces use only when image is absent.
    const image = metadata.image;
    const imageData = metadata.image_data;
    let imagePasses = false;
    if (image) {
      if (typeof image !== "string") {
        errors.push(t("errorImageString"));
      } else {
        const validProtocols = ["ipfs://", "https://", "http://", "ar://", "data:"];
        if (validProtocols.some((p) => image.startsWith(p))) {
          imagePasses = true;
        } else {
          errors.push(t("errorImageProtocol"));
        }
        if (image.startsWith("http://")) {
          warnings.push(t("warnImageHttp"));
        }
      }
    }
    if (imageData) {
      if (typeof imageData !== "string") {
        errors.push(t("errorImageDataString"));
      } else if (!image) {
        imagePasses = true;
      }
    }
    if (!image && !imageData) {
      errors.push(t("errorImageMissing"));
    }
    if (imagePasses) score += 20;

    // Attributes (optional but recommended)
    const attributes = metadata.attributes;
    if (attributes) {
      if (Array.isArray(attributes)) {
        const before = warnings.length;
        attributes.forEach((item: unknown, idx: number) => {
          const attr = isRecord(item) ? item : {};
          if (!attr.trait_type) {
            warnings.push(t("warnAttrTraitType", { idx }));
          }
          if (attr.value === undefined) {
            warnings.push(t("warnAttrValue", { idx }));
          }
          const displayType = attr.display_type;
          if (displayType && !validDisplayTypes.includes(String(displayType))) {
            warnings.push(t("warnAttrDisplayType", { idx, displayType: String(displayType) }));
          }
        });
        if (warnings.length === before) score += 15;
      } else {
        errors.push(t("errorAttributesArray"));
      }
    } else {
      warnings.push(t("warnNoAttributes"));
    }

    // External URL (optional)
    const externalUrl = metadata.external_url;
    if (externalUrl) {
      if (typeof externalUrl !== "string") {
        errors.push(t("errorExternalUrlString"));
      } else if (!externalUrl.startsWith("http")) {
        warnings.push(t("warnExternalUrlHttp"));
      } else {
        score += 10;
      }
    }

    // Animation URL (optional). URIs without an extension (ipfs://<cid>, an
    // extensionless https:// path, data:) are fine: the server's content type decides.
    const animationUrl = metadata.animation_url;
    if (animationUrl) {
      if (typeof animationUrl !== "string") {
        errors.push(t("errorAnimationUrlString"));
      } else {
        const ext = uriExtension(animationUrl);
        if (ext && !validAnimationExts.includes(ext)) {
          warnings.push(t("warnAnimationExt", { ext }));
        } else {
          score += 10;
        }
      }
    }

    // Background color (optional)
    const backgroundColor = metadata.background_color;
    if (backgroundColor) {
      if (typeof backgroundColor !== "string") {
        errors.push(t("errorBackgroundColorString"));
      } else if (!/^[0-9A-Fa-f]{6}$/.test(backgroundColor)) {
        warnings.push(t("warnBackgroundColorHex"));
      } else {
        score += 5;
      }
    }

    // Properties (alternative to attributes for some platforms)
    if (metadata.properties) {
      warnings.push(t("warnPropertiesField"));
    }

    // Unknown fields
    Object.keys(metadata).forEach((key) => {
      if (!knownFields.includes(key)) {
        warnings.push(t("warnUnknownField", { key }));
      }
    });

    return {
      valid: errors.length === 0,
      score: Math.min(score, 100),
      errors,
      warnings,
      metadata,
    };
  };

  const handleValidate = async () => {
    setValidationResult(null);
    setLoading(true);

    try {
      let metadata: unknown;

      if (inputType === "json") {
        // Parse JSON input
        try {
          metadata = JSON.parse(metadataInput);
        } catch (e) {
          setValidationResult({
            valid: false,
            score: 0,
            errors: [t("errorInvalidJson")],
            warnings: [],
          });
          setLoading(false);
          return;
        }
      } else {
        // Fetch from URI
        if (!metadataUri) {
          setValidationResult({
            valid: false,
            score: 0,
            errors: [t("errorEnterUri")],
            warnings: [],
          });
          setLoading(false);
          return;
        }

        try {
          let fetchUrl = metadataUri;

          // Convert IPFS URIs to HTTP gateway
          if (metadataUri.startsWith("ipfs://")) {
            const cid = metadataUri.replace("ipfs://", "");
            fetchUrl = `https://ipfs.io/ipfs/${cid}`;
          }

          const response = await fetch(fetchUrl);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          metadata = await response.json();
        } catch (e) {
          setValidationResult({
            valid: false,
            score: 0,
            errors: [e instanceof Error ? e.message : t("errorFetchFailed")],
            warnings: [],
          });
          setLoading(false);
          return;
        }
      }

      const result = validateMetadata(metadata);
      setValidationResult(result);
    } catch (e) {
      setValidationResult({
        valid: false,
        score: 0,
        errors: [e instanceof Error ? e.message : t("errorValidationFailed")],
        warnings: [],
      });
    } finally {
      setLoading(false);
    }
  };


  const handleReset = () => {
    setMetadataInput("");
    setMetadataUri("");
    setInputType("json");
    setValidationResult(null);
  };

  const preview = validationResult?.metadata ? previewOf(validationResult.metadata) : null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-[var(--color-green-500)]";
    if (score >= 60) return "text-yellow-400";
    return "text-[var(--color-red-500)]";
  };

  return (
    <div className="space-y-6">
      {/* Input Type Selection */}
      <div className="flex gap-2">
        <Button
          onClick={() => setInputType("json")}
          variant={inputType === "json" ? "primary" : "secondary"}
          className="flex-1"
        >
          {t("jsonInputButton")}
        </Button>
        <Button
          onClick={() => setInputType("uri")}
          variant={inputType === "uri" ? "primary" : "secondary"}
          className="flex-1"
        >
          {t("uriInputButton")}
        </Button>
      </div>

      {/* JSON Input */}
      {inputType === "json" && (
        <Textarea
          label={t("metadataJsonLabel")}
          value={metadataInput}
          onChange={(e) => setMetadataInput(e.target.value)}
          placeholder='{\n  "name": "My NFT",\n  "description": "...",\n  "image": "ipfs://..."\n}'
          rows={12}
        />
      )}

      {/* URI Input */}
      {inputType === "uri" && (
        <Input
          label={t("metadataUriLabel")}
          value={metadataUri}
          onChange={(e) => setMetadataUri(e.target.value)}
          placeholder="ipfs://QmeSjSinHpPnmXmspMjwiXyN6zS4E9zccariGR3jxcaWtq/1"
          className="font-mono text-sm"
        />
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={handleValidate} variant="primary" className="flex-1" disabled={loading}>
          {loading ? t("validating") : t("validateButton")}
        </Button>
        <Button onClick={handleReset}>
          {t("resetButton")}
        </Button>
      </div>

      {/* Validation Results */}
      {validationResult && (
        <div className="space-y-4">
          {/* Score */}
          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t("complianceScore")}</span>
              <span className={`text-lg font-bold ${getScoreColor(validationResult.score)}`}>
                {validationResult.score}%
              </span>
            </div>
            <div className="mt-2 h-2 bg-[var(--color-gray-100)] rounded-[12px] overflow-hidden">
              <div
                className={`h-full transition-all ${
                  validationResult.score >= 80
                    ? "bg-green-400"
                    : validationResult.score >= 60
                    ? "bg-yellow-400"
                    : "bg-red-400"
                }`}
                style={{ width: `${validationResult.score}%` }}
              />
            </div>
          </div>

          {/* Errors */}
          {validationResult.errors.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-[var(--color-red-500)]">
                {t("errorsHeading", { count: validationResult.errors.length })}
              </div>
              <div className="space-y-1">
                {validationResult.errors.map((error, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-[12px] border border-red-500/30 bg-red-500/5 text-[var(--color-red-500)] text-sm"
                  >
                    {error}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings */}
          {validationResult.warnings.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-yellow-400">
                {t("warningsHeading", { count: validationResult.warnings.length })}
              </div>
              <div className="space-y-1">
                {validationResult.warnings.map((warning, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5 text-yellow-400 text-sm"
                  >
                    {warning}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Success */}
          {validationResult.valid && validationResult.errors.length === 0 && (
            <div className="p-3 rounded-[12px] border border-green-500/30 bg-green-500/5 text-[var(--color-green-500)] text-sm">
              {t("validSuccess")}
            </div>
          )}

          {/* Preview */}
          {preview && (
            <div className="space-y-3">
              <div className="text-sm font-medium">{t("openseaPreview")}</div>
              <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                {/* Image (the image URI, or the raw SVG of image_data) */}
                {preview.image && (
                  <div className="mb-3 p-3 bg-[var(--color-gray-100)] rounded-[12px] text-center">
                    <div className="text-xs text-muted-foreground">
                      {t("imageLabel")} {preview.image.substring(0, 50)}...
                    </div>
                  </div>
                )}

                {/* Name */}
                <div className="text-lg font-bold mb-2">
                  {preview.name || t("unnamedNft")}
                </div>

                {/* Description */}
                <div className="text-sm text-muted-foreground mb-3">
                  {preview.description || t("noDescription")}
                </div>

                {/* Attributes */}
                {preview.attributes.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-muted-foreground">{t("propertiesLabel")}</div>
                    <div className="grid grid-cols-2 gap-2">
                      {preview.attributes.map((attr, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-[12px] bg-[var(--color-gray-100)] border border-border"
                        >
                          <div className="text-xs text-blue-400">
                            {attr.traitType || t("unnamedTrait")}
                          </div>
                          <div className="text-sm font-medium">{attr.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reset */}
      <Button onClick={handleReset} className="w-full">
        {t("resetButton")}
      </Button>
    </div>
  );
}

export const nftMetadataValidatorConfig: ToolConfig = {
  id: "nft-metadata-validator",
  name: "NFT Metadata Validator",
  description: "Validate NFT metadata against OpenSea, ERC-721, and ERC-1155 standards",
  category: "web3",
  component: NftMetadataValidatorTool,
  codeSnippet: `// Validate NFT metadata against ERC-721/OpenSea standards

interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
    display_type?: string;
  }>;
  external_url?: string;
  animation_url?: string;
  background_color?: string;
}

function validateNFTMetadata(metadata: NFTMetadata): boolean {
  // Required fields
  if (!metadata.name || !metadata.description || !metadata.image) {
    console.error("Missing required fields");
    return false;
  }

  // Validate image URI
  const validProtocols = ["ipfs://", "https://", "ar://", "data:"];
  if (!validProtocols.some(p => metadata.image.startsWith(p))) {
    console.error("Invalid image URI protocol");
    return false;
  }

  // Validate attributes
  if (metadata.attributes) {
    for (const attr of metadata.attributes) {
      if (!attr.trait_type || attr.value === undefined) {
        console.error("Invalid attribute structure");
        return false;
      }
    }
  }

  return true;
}

// Example valid metadata
const metadata: NFTMetadata = {
  name: "My NFT #1",
  description: "A unique collectible",
  image: "ipfs://QmXyz...",
  attributes: [
    { trait_type: "Background", value: "Blue" },
    { trait_type: "Rarity", value: 95, display_type: "number" }
  ]
};

console.log("Valid:", validateNFTMetadata(metadata));
`,
  sections: [
    {
      title: "What are NFT Metadata Standards?",
      content:
        "NFT metadata standards are specifications that define how non-fungible token information should be structured and stored. These standards, defined by ERC-721 and enhanced by OpenSea, ensure that NFT marketplaces and wallets can properly display and interpret NFT properties, images, and attributes.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Validation Process</h4>
          <p className="text-sm mb-4">The validator checks your NFT metadata against ERC-721 and OpenSea standards. It verifies required fields (name, description, image), validates optional fields (attributes, animation_url, external_url), checks URI formats, and assigns a compliance score (0-100%) based on completeness and adherence to best practices.</p>

          <h4 className="text-base font-semibold mb-2">Required Fields</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>
              <strong>name:</strong> The name of the NFT
            </li>
            <li>
              <strong>description:</strong> A description of the NFT
            </li>
            <li>
              <strong>image:</strong> URI pointing to the NFT&apos;s image (IPFS, HTTP, or data URI)
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Optional Fields</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>
              <strong>attributes:</strong> Array of traits with trait_type and value
            </li>
            <li>
              <strong>animation_url:</strong> URI for video/audio/3D content
            </li>
            <li>
              <strong>external_url:</strong> Link to external website
            </li>
            <li>
              <strong>background_color:</strong> 6-character hex color (no #)
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Validation Scoring</h4>
          <p className="text-sm mb-4">The validator assigns a compliance score (0-100%) based on required fields (60 points), recommended fields (30 points), and best practices (10 points). A score of 80%+ indicates excellent compliance with standards.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "BAYC #8650 Metadata",
      content: JSON.stringify({
        image: "ipfs://QmRRPWG96cmgTn2JSvhxcaFrNYMGrey5Zbvs34aexxQtime",
        name: "Bored Ape Yacht Club #8650",
        description: "The Bored Ape Yacht Club is a collection of 10,000 unique Bored Ape NFTs living on the Ethereum blockchain.",
        external_url: "https://boredapeyachtclub.com/",
        attributes: [
          { trait_type: "Background", value: "Blue Gradient" },
          { trait_type: "Fur", value: "Black" },
          { trait_type: "Eyes", value: "Blue Beams" },
          { trait_type: "Mouth", value: "Discomfort" },
          { trait_type: "Clothes", value: "Sailor Shirt" },
          { trait_type: "Hat", value: "Captain's Hat" },
        ],
      }, null, 2),
      type: "code",
    },
    {
      title: "CryptoPunks #5217 Metadata",
      content: JSON.stringify({
        image: "ipfs://QmZ2RBCCVvk5C8b9FZ3VX3pMZqrJqF9D8z6qZjxV8G9Y5H",
        name: "CryptoPunk #5217",
        description: "10,000 unique collectible characters with proof of ownership stored on the Ethereum blockchain.",
        external_url: "https://cryptopunks.app/cryptopunks/details/5217",
        attributes: [
          { trait_type: "Type", value: "Alien" },
          { trait_type: "Skin", value: "Green" },
          { trait_type: "Accessories", value: "Small Shades, Pipe" },
          { trait_type: "Rarity", value: "Alien" },
        ],
      }, null, 2),
      type: "code",
    },
    {
      title: "Full Metadata with Animation",
      content: JSON.stringify({
        name: "Animated Genesis NFT",
        description: "An example NFT with animation URL showcasing full metadata compliance.",
        image: "ipfs://QmYwAPJzwewNHrwmh2XKANcDmNaRKV8wB8nqMMEHeQF6V6",
        animation_url: "ipfs://QmVVvqKH7MBUmhK8hQv2J6G2FLkJRhDXpMhF4fKF6hQ8Jc",
        external_url: "https://example.com/nft/1",
        background_color: "000000",
        attributes: [
          { trait_type: "Rarity", value: "Legendary", display_type: "string" },
          { trait_type: "Power Level", value: 9000, display_type: "number" },
          { trait_type: "Created", value: 1672531200, display_type: "date" },
        ],
      }, null, 2),
      type: "code",
    },
  ],
  references: [
    {
      title: "OpenSea Metadata Standards",
      url: "https://docs.opensea.io/docs/metadata-standards",
    },
    {
      title: "ERC-721 Non-Fungible Token Standard",
      url: "https://eips.ethereum.org/EIPS/eip-721",
    },
    {
      title: "ERC-1155 Multi Token Standard",
      url: "https://eips.ethereum.org/EIPS/eip-1155",
    },
  ],
};
