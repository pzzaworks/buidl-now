"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MdInfoOutline } from "react-icons/md";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { ToolConfig } from "@/types/tool";
import type { Eip712Hashes } from "@/lib/web3/eip712";
import {
  PermitInputError,
  buildPermitTypedData,
  hashPermit,
  permitSigningSnippet,
  type PermitField,
  type PermitInput,
} from "@/lib/web3/permit";

const emptyInput: PermitInput = {
  name: "",
  version: "1",
  chainId: "1",
  verifyingContract: "",
  owner: "",
  spender: "",
  value: "",
  nonce: "0",
  deadline: "",
};

// USDC on Ethereum mainnet signs permits in the domain ("USD Coin", "2", 1, its
// address); its DOMAIN_SEPARATOR() returns the domain separator this produces.
// The owner is a public example address and the spender is Uniswap's Permit2.
const exampleInput: PermitInput = {
  name: "USD Coin",
  version: "2",
  chainId: "1",
  verifyingContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  owner: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  spender: "0x000000000022D473030F116dDEE9F6B43aC78BA3",
  value: "1000000000",
  nonce: "0",
  deadline: "1893456000",
};

interface PermitOutput {
  json: string;
  hashes: Eip712Hashes;
  snippet: string;
}

export function Erc20PermitGeneratorTool() {
  const t = useTranslations("toolUI.erc20-permit-generator");
  const [input, setInput] = useState<PermitInput>(emptyInput);
  const [output, setOutput] = useState<PermitOutput | null>(null);
  const [error, setError] = useState("");

  const fieldLabels: Record<PermitField, string> = {
    name: t("tokenNameLabel"),
    version: t("versionLabel"),
    chainId: t("chainIdLabel"),
    verifyingContract: t("tokenAddressLabel"),
    owner: t("ownerAddressLabel"),
    spender: t("spenderAddressLabel"),
    value: t("tokenAmountLabel"),
    nonce: t("nonceLabel"),
    deadline: t("deadlineLabel"),
  };

  const update = (field: PermitField, value: string) => {
    setInput((current) => ({ ...current, [field]: value }));
  };

  const generate = (values: PermitInput) => {
    setError("");
    setOutput(null);
    try {
      const typedData = buildPermitTypedData(values);
      setOutput({
        json: JSON.stringify(typedData, null, 2),
        hashes: hashPermit(typedData),
        snippet: permitSigningSnippet(typedData),
      });
    } catch (e) {
      if (e instanceof PermitInputError) {
        const field = fieldLabels[e.field];
        const key =
          e.kind === "empty"
            ? "errorEmpty"
            : e.kind === "address"
              ? "errorAddress"
              : e.kind === "chainId"
                ? "errorChainId"
                : "errorUint256";
        setError(t(key, { field }));
      } else {
        setError(e instanceof Error ? e.message : t("errorGenerateFailed"));
      }
    }
  };

  const loadExample = () => {
    setInput(exampleInput);
    generate(exampleInput);
  };

  const setDeadlineIn24h = () => {
    update("deadline", String(Math.floor(Date.now() / 1000) + 86400));
  };

  const handleReset = () => {
    setInput(emptyInput);
    setOutput(null);
    setError("");
  };

  const field = (name: PermitField, placeholder: string, help?: string) => (
    <div>
      <Input
        label={fieldLabels[name]}
        value={input[name]}
        onChange={(e) => update(name, e.target.value)}
        placeholder={placeholder}
        className="font-mono text-sm"
      />
      {help && <div className="text-xs text-muted-foreground mt-1">{help}</div>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
        <div className="flex items-start gap-2">
          <MdInfoOutline className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">{t("intro")}</div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={loadExample} variant="secondary" size="sm">
          {t("loadExample")}
        </Button>
      </div>

      {field("name", "USD Coin", t("tokenNameHelp"))}
      {field("version", "1", t("versionHelp"))}
      {field("chainId", "1", t("chainIdHelp"))}
      {field("verifyingContract", "0x...")}
      {field("owner", "0x...")}
      {field("spender", "0x...")}
      {field("value", "1000000000000000000", t("tokenAmountHelp"))}
      {field("nonce", "0", t("nonceHelp"))}
      <div>
        {field("deadline", "1893456000", t("deadlineHelp"))}
        <Button onClick={setDeadlineIn24h} variant="secondary" size="sm" className="mt-2">
          {t("deadlineIn24h")}
        </Button>
      </div>

      <div className="flex gap-3">
        <Button onClick={() => generate(input)} className="flex-1" variant="primary">
          {t("generateButton")}
        </Button>
        <Button onClick={handleReset}>{t("resetButton")}</Button>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border border-red-500/30 bg-red-500/5 text-[var(--color-red-500)] text-sm">
          {error}
        </div>
      )}

      {output && (
        <div className="space-y-4">
          <Input
            label={t("digestLabel")}
            value={output.hashes.digest}
            readOnly
            showCopy
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground -mt-2">{t("digestHelp")}</div>
          <Input
            label={t("domainSeparatorLabel")}
            value={output.hashes.domainSeparator}
            readOnly
            showCopy
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground -mt-2">{t("domainSeparatorHelp")}</div>
          <Input
            label={t("structHashLabel")}
            value={output.hashes.structHash}
            readOnly
            showCopy
            className="font-mono text-sm"
          />
          <Textarea
            label={t("typedDataLabel")}
            value={output.json}
            readOnly
            showCopy
            className="font-mono text-xs"
            rows={16}
          />
          <div>
            <Label className="mb-2 block text-sm">{t("signSnippetLabel")}</Label>
            <Code language="typescript">{output.snippet}</Code>
          </div>
        </div>
      )}
    </div>
  );
}

export const erc20PermitGeneratorConfig: ToolConfig = {
  id: "erc20-permit-generator",
  name: "ERC20 Permit Generator",
  description: "Build EIP-2612 permit typed data and its EIP-712 digest for gasless approvals",
  category: "web3",
  component: Erc20PermitGeneratorTool,
  sections: [
    {
      title: "What is EIP-2612 Permit?",
      content:
        "EIP-2612 introduces a permit function for ERC-20 tokens that allows users to approve token transfers with a signature instead of a transaction. This enables gasless approvals where the spender can execute both the approval and the transfer in a single transaction, paying for both.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">How Permits Work</h4>
          <p className="text-sm mb-4">
            Instead of calling approve() which costs gas, users sign an off-chain message (EIP-712) containing the approval details. The spender then submits this signature along with the permit details to the token contract. The contract verifies the signature and updates the approval, all within the spender&apos;s transaction.
          </p>

          <h4 className="text-base font-semibold mb-2">What the Signature Covers</h4>
          <p className="text-sm mb-4">
            The owner signs keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit)). The domain holds the token&apos;s name and version, the chain ID and the token address, so a wrong name or version gives a different digest and permit() reverts. Read them from name() and version(), or from eip712Domain() (EIP-5267), and read the nonce from nonces(owner).
          </p>

          <h4 className="text-base font-semibold mb-2">Supported Tokens</h4>
          <p className="text-sm">
            Not all ERC-20 tokens support permits, and some differ from EIP-2612. USDC and OpenZeppelin ERC20Permit tokens follow it. UNI&apos;s domain has no version field, and DAI on Ethereum mainnet signs a different message (holder, spender, nonce, expiry, allowed); this tool builds neither. Check the token contract before relying on a permit.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "USDC on Ethereum (version 2)",
      content: `Name: USD Coin
→ Version: 2
→ Chain ID: 1
→ Token: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48
→ DOMAIN_SEPARATOR():
  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335`,
      type: "code",
    },
    {
      title: "Unlimited approval to Permit2",
      content: `Spender: 0x000000000022D473030F116dDEE9F6B43aC78BA3
→ Value: 2^256 - 1
  (115792089237316195423570985008687907853269984665640564039457584007913129639935)
→ Nonce: nonces(owner)
→ Deadline: Unix time in seconds`,
      type: "code",
    },
    {
      title: "Submitting the signature",
      content: `Owner signs the digest with eth_signTypedData_v4
→ Split the 65-byte signature into v, r, s
→ Spender calls token.permit(owner, spender, value, deadline, v, r, s)
→ The token checks the signer and the nonce, then sets the allowance`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem
import { createWalletClient, custom, hashTypedData, parseSignature } from 'viem';

const domain = {
  name: 'USD Coin', // the token's name()
  version: '2', // the token's version()
  chainId: 1,
  verifyingContract: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
} as const;

const types = {
  Permit: [
    { name: 'owner', type: 'address' },
    { name: 'spender', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
} as const;

const wallet = createWalletClient({ transport: custom(window.ethereum) });
const [owner] = await wallet.requestAddresses();

const message = {
  owner,
  spender: '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  value: 1_000_000_000n, // 1,000 USDC (6 decimals)
  nonce: 0n, // read nonces(owner) from the token
  deadline: BigInt(Math.floor(Date.now() / 1000) + 3600),
};

// The digest the wallet signs, for checking against the tool's output.
console.log(hashTypedData({ domain, types, primaryType: 'Permit', message }));

// The wallet shows the typed data and signs it; no private key leaves the wallet.
const signature = await wallet.signTypedData({ account: owner, domain, types, primaryType: 'Permit', message });
const { r, s, yParity } = parseSignature(signature);
const v = 27 + yParity;

// token.permit(owner, spender, value, deadline, v, r, s)`,
  references: [
    {
      title: "EIP-2612: Permit Extension for ERC-20",
      url: "https://eips.ethereum.org/EIPS/eip-2612",
    },
    {
      title: "EIP-712: Typed structured data hashing",
      url: "https://eips.ethereum.org/EIPS/eip-712",
    },
    {
      title: "OpenZeppelin ERC20Permit",
      url: "https://docs.openzeppelin.com/contracts/5.x/api/token/erc20#ERC20Permit",
    },
  ],
};
