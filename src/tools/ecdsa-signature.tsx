"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ToolConfig } from "@/types/tool";
import { MdClose, MdWarning } from "react-icons/md";
import {
  parseEcdsaSignature,
  SignatureParseError,
  type ParsedEcdsaSignature,
} from "@/lib/web3/ecdsa-signature";

export function EcdsaSignatureTool() {
  const t = useTranslations("toolUI.ecdsa-signature");
  const [signature, setSignature] = useState("");
  const [parsed, setParsed] = useState<ParsedEcdsaSignature | null>(null);
  const [error, setError] = useState("");

  const parseSignature = (sig: string) => {
    if (!sig.trim()) {
      setParsed(null);
      setError("");
      return;
    }

    try {
      setParsed(parseEcdsaSignature(sig));
      setError("");
    } catch (e) {
      if (e instanceof SignatureParseError) {
        setError(e.reason === "hex" ? t("errorHex") : t("errorLength"));
      } else {
        setError(e instanceof Error ? e.message : t("parseFailed"));
      }
      setParsed(null);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setSignature(value);
    parseSignature(value);
  };

  const handleReset = () => {
    setSignature("");
    setParsed(null);
    setError("");
  };

  const vDisplay = parsed ? `0x${parsed.v.toString(16).padStart(2, "0")} (${parsed.v})` : "";

  const parityDisplay = (() => {
    if (!parsed) return "";
    const { recovery } = parsed;
    if (recovery.kind === "invalid") return t("parityUnknown");
    const parity = recovery.yParity === 0 ? t("parityEven") : t("parityOdd");
    if (recovery.kind === "eip155") {
      return t("parityChainId", { parity: recovery.yParity, chainId: recovery.chainId });
    }
    return parity;
  })();

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div>
        <Label className="text-sm mb-2 block">{t("signatureLabel")}</Label>
        <Textarea
          value={signature}
          onChange={handleInputChange}
          placeholder={t("signaturePlaceholder")}
          className="font-mono min-h-[100px]"
        />
        <div className="flex gap-2 mt-2">
          <Button onClick={() => parseSignature(signature)} className="flex-1" variant="primary">
            {t("parse")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-2"><MdClose className="w-5 h-5" /> {error}</div>
        </div>
      )}

      {/* Output Section */}
      {parsed && (
        <div className="space-y-4">
          {parsed.format === "compact" && (
            <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)] text-sm text-muted-foreground break-all" data-testid="ecdsa-compact-note">
              {t("compactNote", { yParityAndS: parsed.yParityAndS ?? "" })}
            </div>
          )}

          {(parsed.recovery.kind === "invalid" || !parsed.inRange || parsed.highS) && (
            <div className="p-3 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5 text-sm text-yellow-600 dark:text-yellow-400 space-y-2" data-testid="ecdsa-warnings">
              {parsed.recovery.kind === "invalid" && (
                <p className="flex items-start gap-2"><MdWarning className="w-5 h-5 shrink-0" /> {t("invalidVWarning", { v: parsed.v })}</p>
              )}
              {!parsed.inRange && (
                <p className="flex items-start gap-2"><MdWarning className="w-5 h-5 shrink-0" /> {t("rangeWarning")}</p>
              )}
              {parsed.highS && (
                <p className="flex items-start gap-2"><MdWarning className="w-5 h-5 shrink-0" /> {t("highSWarning")}</p>
              )}
            </div>
          )}

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("componentR")}</Label>
            <Input
              value={parsed.r}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {t("descR")}
            </p>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("componentS")}</Label>
            <Input
              value={parsed.s}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {parsed.format === "compact" ? t("descSCompact") : t("descS")}
            </p>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("componentV")}</Label>
            <Input
              value={vDisplay}
              readOnly
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {parsed.format === "compact" ? t("descVCompact") : t("descV")}
            </p>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("yParityLabel")}</Label>
            <Input
              value={parityDisplay}
              readOnly
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {t("descParity")}
            </p>
          </div>

          {parsed.lowSSignature && (
            <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
              <Label className="mb-2 block text-sm">{t("lowSLabel")}</Label>
              <Input
                value={parsed.lowSSignature}
                readOnly
                showCopy
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {t("descLowS")}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Info Section */}
      <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
        <Label className="mb-2 block text-sm">{t("aboutTitle")}</Label>
        <div className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>r:</strong> {t("aboutR")}
          </p>
          <p>
            <strong>s:</strong> {t("aboutS")}
          </p>
          <p>
            <strong>v:</strong> {t("aboutV")}
          </p>
          <p className="mt-4">
            <strong>{t("commonVValues")}</strong>
          </p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>{t("vLegacy")}</li>
            <li>{t("vRawParity")}</li>
            <li>{t("vChainId")}</li>
          </ul>
          <p>{t("aboutCompact")}</p>
        </div>
      </div>
    </div>
  );
}

export const ecdsaSignatureConfig: ToolConfig = {
  id: "ecdsa-signature",
  name: "ECDSA Signature Parser",
  description: "Parse ECDSA signatures into r, s, v components",
  category: "web3",
  component: EcdsaSignatureTool,
  sections: [
    {
      title: "What is an ECDSA signature?",
      content:
        "ECDSA (Elliptic Curve Digital Signature Algorithm) signatures are used in Ethereum to prove ownership of an address. A signature consists of r and s plus a recovery value (v or y parity) that tells which of two possible public keys signed.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            ECDSA uses elliptic curve mathematics to create signatures. The signer generates a random point on the curve (r coordinate), then uses their private key and message hash to compute s. The v value (recovery ID) helps recover the public key from the signature. Ethereum uses the secp256k1 curve for this process.
          </p>

          <h4 className="text-base font-semibold mb-2">Signature formats</h4>
          <p className="text-sm mb-2">
            Ethereum signatures can be in two formats:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm mb-4">
            <li>
              <strong>65 bytes (130 hex):</strong> r (32) + s (32) + v (1) - Standard format with recovery ID
            </li>
            <li>
              <strong>64 bytes (128 hex):</strong> r (32) + yParityAndS (32) - EIP-2098 compact format, with the y parity stored in the top bit of the second word
            </li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Recovery ID (v)</h4>
          <p className="text-sm mb-2">
            The v value helps recover the public key from the signature:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm mb-2">
            <li><strong>27/28:</strong> Original Ethereum (pre-EIP-155)</li>
            <li><strong>0/1:</strong> The raw recovery id (y parity), as in typed transactions</li>
            <li><strong>35+:</strong> EIP-155 with chain ID protection</li>
          </ul>
          <p className="text-sm mb-4">
            Formula for EIP-155: <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[12px]">v = chainId * 2 + 35 + yParity</code>. Any other v (2 to 26, 29 to 34) is invalid.
          </p>

          <h4 className="text-base font-semibold mb-2">Low s (EIP-2)</h4>
          <p className="text-sm">
            For every signature (r, s) the pair (r, n - s) with the opposite y parity recovers the same signer. EIP-2 only accepts s &le; n/2 in transactions, so the parser warns about a high s and shows the equivalent low-s signature.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Standard 65-byte signature",
      content: "0x + 64 hex chars (r) + 64 hex chars (s) + 2 hex chars (v) = 130 total",
      type: "code",
    },
    {
      title: "EIP-2098 compact 64-byte signature",
      content: "0x + 64 hex chars (r) + 64 hex chars (yParityAndS) = 128 total; y parity = top bit of yParityAndS, s = yParityAndS with that bit cleared",
      type: "code",
    },
    {
      title: "Legacy v values",
      content: "v = 27 (0x1b) or v = 28 (0x1c) for pre-EIP-155 signatures",
      type: "code",
    },
  ],
  codeSnippet: `// No external packages needed - pure TypeScript

const N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n; // secp256k1 order
const TOP_BIT = 1n << 255n;

interface SignatureComponents {
  r: bigint;
  s: bigint;
  v: number;
  yParity: 0 | 1 | null; // null when v is not a valid recovery value
  chainId: number | null; // EIP-155 only
  highS: boolean; // s > n/2 is rejected by EIP-2
}

function recovery(v: number): { yParity: 0 | 1 | null; chainId: number | null } {
  if (v === 27 || v === 28) return { yParity: v === 27 ? 0 : 1, chainId: null };
  if (v === 0 || v === 1) return { yParity: v, chainId: null }; // raw y parity
  if (v >= 35) return { yParity: ((v - 35) & 1) as 0 | 1, chainId: (v - 35) >> 1 }; // EIP-155
  return { yParity: null, chainId: null }; // 2-26 and 29-34 are invalid
}

function parseSignature(signature: string): SignatureComponents {
  let hex = signature.trim();
  if (hex.startsWith('0x')) hex = hex.slice(2);
  if (!/^[0-9a-fA-F]+$/.test(hex)) throw new Error('Invalid hex string');
  if (hex.length !== 128 && hex.length !== 130) throw new Error('Signature must be 64 or 65 bytes');

  const r = BigInt('0x' + hex.slice(0, 64));
  const second = BigInt('0x' + hex.slice(64, 128));

  if (hex.length === 128) {
    // EIP-2098 compact: r || yParityAndS
    const yParity = second & TOP_BIT ? 1 : 0;
    const s = second & (TOP_BIT - 1n);
    return { r, s, v: 27 + yParity, yParity, chainId: null, highS: s > N / 2n };
  }

  const v = parseInt(hex.slice(128, 130), 16);
  return { r, s: second, v, ...recovery(v), highS: second > N / 2n };
}

const sig = parseSignature(
  '0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4' +
  '56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157' + '1c',
);
console.log(sig.v, sig.yParity, sig.highS); // 28 1 false

const compact = parseSignature(
  '0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4' +
  'd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157',
);
console.log(compact.v, compact.yParity); // 28 1 (same signature, EIP-2098 form)`,
  references: [
    {
      title: "Ethereum Yellow Paper (ECDSA)",
      url: "https://ethereum.github.io/yellowpaper/paper.pdf",
    },
    {
      title: "EIP-155: Replay Attack Protection",
      url: "https://eips.ethereum.org/EIPS/eip-155",
    },
    {
      title: "EIP-2098: Compact Signature Representation",
      url: "https://eips.ethereum.org/EIPS/eip-2098",
    },
    {
      title: "viem: parseSignature",
      url: "https://viem.sh/docs/utilities/parseSignature",
    },
  ],
};
