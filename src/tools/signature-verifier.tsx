"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  compactSignatureToSignature,
  isAddress,
  recoverMessageAddress,
  type Hex,
  type Signature,
} from "viem";
import { ToolConfig } from "@/types/tool";
import { MdCheck, MdClose } from "react-icons/md";

/** A user-facing validation error, rendered from the `toolUI.signature-verifier` messages. */
type VerifyError =
  | { key: "messageRequired" | "signatureRequired" | "signatureNotHex" | "expectedAddressInvalid" }
  | { key: "signatureLength"; count: number }
  | { key: "signatureInvalidV"; v: number }
  | { key: "recoverFailed"; message: string };

type ParsedSignature =
  | { ok: true; signature: Hex | Signature; compact: boolean }
  | { ok: false; error: VerifyError };

/**
 * Accepts a 65-byte r || s || v signature (v = 27, 28, 0 or 1) or a 64-byte EIP-2098
 * compact signature (r || yParityAndS). The 0x prefix is optional and surrounding
 * whitespace is ignored.
 */
function parseSignatureInput(input: string): ParsedSignature {
  let hex = input.trim();
  if (hex.startsWith("0x")) hex = hex.slice(2);
  if (!hex) return { ok: false, error: { key: "signatureRequired" } };
  if (!/^[0-9a-fA-F]+$/.test(hex)) return { ok: false, error: { key: "signatureNotHex" } };

  if (hex.length === 128) {
    // viem's recoverMessageAddress only takes 65-byte hex, so expand the compact form.
    const signature = compactSignatureToSignature({
      r: `0x${hex.slice(0, 64)}`,
      yParityAndS: `0x${hex.slice(64)}`,
    });
    return { ok: true, signature, compact: true };
  }

  if (hex.length === 130) {
    const v = parseInt(hex.slice(128), 16);
    if (v !== 27 && v !== 28 && v !== 0 && v !== 1) {
      return { ok: false, error: { key: "signatureInvalidV", v } };
    }
    return { ok: true, signature: `0x${hex}`, compact: false };
  }

  return { ok: false, error: { key: "signatureLength", count: hex.length } };
}

export function SignatureVerifierTool() {
  const t = useTranslations("toolUI.signature-verifier");
  const [message, setMessage] = useState("");
  const [signature, setSignature] = useState("");
  const [expectedAddress, setExpectedAddress] = useState("");
  const [recoveredAddress, setRecoveredAddress] = useState("");
  const [usedCompact, setUsedCompact] = useState(false);
  const [isMatch, setIsMatch] = useState<boolean | null>(null);
  const [error, setError] = useState<VerifyError | null>(null);
  // Recovery is async; only the latest request may update the result.
  const requestId = useRef(0);

  const showError = (next: VerifyError) => {
    setError(next);
    setRecoveredAddress("");
    setUsedCompact(false);
    setIsMatch(null);
  };

  const handleVerify = async () => {
    const id = ++requestId.current;

    if (!message) return showError({ key: "messageRequired" });

    const parsed = parseSignatureInput(signature);
    if (!parsed.ok) return showError(parsed.error);

    const expected = expectedAddress.trim();
    // isAddress is strict: a mixed-case address must carry a valid EIP-55 checksum.
    if (expected && !isAddress(expected)) return showError({ key: "expectedAddressInvalid" });

    try {
      const recovered = await recoverMessageAddress({ message, signature: parsed.signature });
      if (id !== requestId.current) return;
      setError(null);
      setRecoveredAddress(recovered);
      setUsedCompact(parsed.compact);
      setIsMatch(expected ? recovered.toLowerCase() === expected.toLowerCase() : null);
    } catch (e) {
      if (id !== requestId.current) return;
      const detail = e instanceof Error ? e.message.split("\n")[0] : String(e);
      showError({ key: "recoverFailed", message: detail });
    }
  };

  const handleReset = () => {
    requestId.current++;
    setMessage("");
    setSignature("");
    setExpectedAddress("");
    setRecoveredAddress("");
    setUsedCompact(false);
    setIsMatch(null);
    setError(null);
  };

  const errorText = (() => {
    if (!error) return "";
    switch (error.key) {
      case "signatureLength":
        return t("signatureLength", { count: error.count });
      case "signatureInvalidV":
        return t("signatureInvalidV", { v: error.v });
      case "recoverFailed":
        return t("recoverFailed", { message: error.message });
      default:
        return t(error.key);
    }
  })();

  return (
    <div className="space-y-6">
      {/* Message */}
      <div>
        <Label className="mb-2 block text-sm">{t("messageLabel")}</Label>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hello, Ethereum!"
          className="min-h-[100px]"
        />
      </div>

      {/* Signature */}
      <div>
        <Label className="mb-2 block text-sm">{t("signatureLabel")}</Label>
        <Textarea
          value={signature}
          onChange={(e) => setSignature(e.target.value)}
          placeholder="0x..."
          className="font-mono min-h-[100px]"
        />
      </div>

      {/* Expected Address (Optional) */}
      <div>
        <Label className="mb-2 block text-sm">
          {t("expectedAddressLabel")}
        </Label>
        <Input
          value={expectedAddress}
          onChange={(e) => setExpectedAddress(e.target.value)}
          placeholder="0x..."
          className="font-mono text-sm mb-2"
        />
        <div className="flex gap-2">
          <Button onClick={handleVerify} variant="primary" className="flex-1">
            {t("verify")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]"
        >
          <div className="text-sm font-medium flex items-center gap-1">
            <MdClose className="w-4 h-4 shrink-0" /> {errorText}
          </div>
        </div>
      )}

      {/* Recovered Address */}
      {recoveredAddress && (
        <div>
          <Input
            label={t("recoveredLabel")}
            value={recoveredAddress}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />
          {usedCompact && (
            <p className="mt-2 text-xs text-muted-foreground">{t("compactNote")}</p>
          )}
        </div>
      )}

      {/* Verification Result */}
      {isMatch !== null && (
        <div
          className={`p-3 rounded-[12px] border ${
            isMatch
              ? "bg-[var(--color-green-50)] border-green-500/30 text-[var(--color-green-500)]"
              : "bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]"
          }`}
        >
          <div className="text-sm font-medium flex items-center gap-1">
            {isMatch
              ? <><MdCheck className="w-4 h-4" /> {t("matchSuccess")}</>
              : <><MdClose className="w-4 h-4" /> {t("matchFail")}</>}
          </div>
        </div>
      )}
    </div>
  );
}

export const signatureVerifierConfig: ToolConfig = {
  id: "signature-verifier",
  name: "Signature Verifier",
  description: "Verify Ethereum signatures (ECDSA) and recover signer addresses",
  category: "web3",
  component: SignatureVerifierTool,
  codeSnippet: `// npm install viem

import { recoverMessageAddress, verifyMessage } from 'viem';

// Message and signature from signing
const message = "Hello, Ethereum!";
const signature = "0x1234567890abcdef..."; // 65-byte signature

// Recover signer address from signature
const recoveredAddress = await recoverMessageAddress({
  message,
  signature: signature as \`0x\${string}\`
});
console.log("Signer:", recoveredAddress);

// Verify signature matches expected address
const expectedAddress = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb";
const isValid = await verifyMessage({
  address: expectedAddress as \`0x\${string}\`,
  message,
  signature: signature as \`0x\${string}\`
});
console.log("Valid signature:", isValid);

// Sign a message with private key account
import { privateKeyToAccount } from 'viem/accounts';

const account = privateKeyToAccount("0x1234..." as \`0x\${string}\`);
const newSignature = await account.signMessage({
  message: "Sign this message"
});
console.log("New signature:", newSignature);
`,
  sections: [
    {
      title: "What is ECDSA?",
      content:
        "ECDSA (Elliptic Curve Digital Signature Algorithm) is the signature scheme used in Ethereum. It allows you to prove that a message was signed by the holder of a specific private key without revealing the key itself.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Message Signing</h4>
          <p className="text-sm mb-4">When you sign a message in Ethereum, you&apos;re creating a cryptographic proof that you control a particular address. The signature can be verified by anyone to recover the signer&apos;s address.</p>

          <h4 className="text-base font-semibold mb-2">Signature Format</h4>
          <p className="text-sm mb-4">Ethereum signatures are 65 bytes: 32 bytes for r, 32 bytes for s, and 1 byte for v (recovery id, 27/28 or 0/1). They are typically represented as a hex string starting with 0x. The verifier also accepts 64-byte EIP-2098 compact signatures, which store the y parity in the top bit of s.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Example message",
      content: "Hello, Ethereum!",
      type: "text",
    },
    {
      title: "Example signature",
      content: "0x... (65-byte r, s, v or 64-byte EIP-2098 compact hex string)",
      type: "code",
    },
  ],
  references: [
    {
      title: "viem: recoverMessageAddress",
      url: "https://viem.sh/docs/utilities/recoverMessageAddress",
    },
    {
      title: "ECDSA Signatures",
      url: "https://ethereum.org/en/developers/docs/transactions/#digital-signatures",
    },
  ],
};
