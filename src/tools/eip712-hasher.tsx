"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MdClose } from "react-icons/md";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Code } from "@/components/ui/code";
import { hashEip712, type Eip712Hashes } from "@/lib/web3/eip712";
import { ToolConfig } from "@/types/tool";

// The "Ether Mail" example from the EIP-712 specification, so the expected
// hashes can be checked against the spec's reference implementation.
const specExample = {
  domain: `{
  "name": "Ether Mail",
  "version": "1",
  "chainId": 1,
  "verifyingContract": "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC"
}`,
  types: `{
  "Person": [
    { "name": "name", "type": "string" },
    { "name": "wallet", "type": "address" }
  ],
  "Mail": [
    { "name": "from", "type": "Person" },
    { "name": "to", "type": "Person" },
    { "name": "contents", "type": "string" }
  ]
}`,
  message: `{
  "from": { "name": "Cow", "wallet": "0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826" },
  "to": { "name": "Bob", "wallet": "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB" },
  "contents": "Hello, Bob!"
}`,
  primaryType: "Mail",
};

function parseJsonField(label: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`${label}: ${reason}`);
  }
}

export function Eip712HasherTool() {
  const t = useTranslations("toolUI.eip712-hasher");
  const [domainJson, setDomainJson] = useState("");
  const [typesJson, setTypesJson] = useState("");
  const [messageJson, setMessageJson] = useState("");
  const [primaryType, setPrimaryType] = useState("");
  const [hashes, setHashes] = useState<Eip712Hashes | null>(null);
  const [error, setError] = useState("");

  const handleCalculate = () => {
    if (!domainJson.trim() || !typesJson.trim() || !messageJson.trim() || !primaryType.trim()) {
      setError(t("allFieldsRequired"));
      setHashes(null);
      return;
    }

    try {
      setHashes(
        hashEip712({
          domain: parseJsonField(t("domainLabel"), domainJson),
          types: parseJsonField(t("typesLabel"), typesJson),
          message: parseJsonField(t("messageLabel"), messageJson),
          primaryType,
        }),
      );
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("calcFailed"));
      setHashes(null);
    }
  };

  const handleReset = () => {
    setDomainJson("");
    setTypesJson("");
    setMessageJson("");
    setPrimaryType("");
    setHashes(null);
    setError("");
  };

  const handleLoadExample = () => {
    setDomainJson(specExample.domain);
    setTypesJson(specExample.types);
    setMessageJson(specExample.message);
    setPrimaryType(specExample.primaryType);
    setHashes(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label className="text-sm mb-2 block">{t("domainLabel")}</Label>
          <Textarea
            value={domainJson}
            onChange={(e) => setDomainJson(e.target.value)}
            placeholder='{"name":"MyDApp","version":"1","chainId":1,"verifyingContract":"0x..."}'
            className="font-mono min-h-[100px]"
          />
        </div>

        <div>
          <Label className="mb-2 block text-sm">{t("typesLabel")}</Label>
          <Textarea
            value={typesJson}
            onChange={(e) => setTypesJson(e.target.value)}
            placeholder='{"Person":[{"name":"name","type":"string"},{"name":"wallet","type":"address"}]}'
            className="font-mono min-h-[100px]"
          />
        </div>

        <div>
          <Label className="mb-2 block text-sm">{t("messageLabel")}</Label>
          <Textarea
            value={messageJson}
            onChange={(e) => setMessageJson(e.target.value)}
            placeholder='{"name":"Alice","wallet":"0x..."}'
            className="font-mono min-h-[80px]"
          />
        </div>

        <div>
          <Label className="mb-2 block text-sm">{t("primaryTypeLabel")}</Label>
          <Input
            value={primaryType}
            onChange={(e) => setPrimaryType(e.target.value)}
            placeholder="Person"
            className="font-mono text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleCalculate} className="flex-1" variant="primary">
            {t("calculateHash")}
          </Button>
          <Button onClick={handleLoadExample}>{t("loadSpecExample")}</Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1">
            <MdClose className="inline shrink-0" /> {error}
          </div>
        </div>
      )}

      {hashes && (
        <div className="space-y-4">
          <div className="p-4 rounded-[12px] border border-green-500/30 bg-[var(--color-green-50)] space-y-3">
            <Input
              label={t("domainTypeLabel")}
              value={hashes.domainType}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <Input
              label={t("step1")}
              value={hashes.domainSeparator}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          </div>

          <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/10 space-y-3">
            <Input
              label={t("typeStringLabel")}
              value={hashes.typeString}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <Input
              label={t("typeHashLabel")}
              value={hashes.typeHash}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <Input
              label={t("step2")}
              value={hashes.structHash}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          </div>

          <div className="p-4 rounded-[12px] border border-purple-500/30 bg-purple-500/10">
            <Input
              label={t("step3")}
              value={hashes.digest}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <p className="mt-2 text-xs text-muted-foreground">{t("signHint")}</p>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("usageExample")}</Label>
            <Code language="javascript">
              {`import { hashTypedData } from 'viem';

const digest = hashTypedData({
  domain: ${domainJson.trim()},
  types: ${typesJson.trim()},
  primaryType: '${primaryType.trim()}',
  message: ${messageJson.trim()},
});
// ${hashes.digest}`}
            </Code>
          </div>
        </div>
      )}
    </div>
  );
}

export const eip712HasherConfig: ToolConfig = {
  id: "eip712-hasher",
  name: "EIP-712 Message Hasher",
  description: "Calculate EIP-712 hashes for typed structured data signing",
  category: "web3",
  component: Eip712HasherTool,
  sections: [
    {
      title: "What is EIP-712?",
      content:
        "EIP-712 is a standard for hashing and signing typed structured data. Wallets show the fields being signed instead of an opaque hex string, and contracts verify the signature against a domain separator that binds it to one app, chain and contract. It is used for ERC-2612 permits, meta-transactions and off-chain orders and votes.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">EIP-712 hashing has three steps:</p>
          <ol className="list-decimal list-inside space-y-2 text-sm mb-4">
            <li>domainSeparator = hashStruct(EIP712Domain), built from the domain fields you provide</li>
            <li>hashStruct(message) = keccak256(typeHash ++ encodeData(message)), with nested structs, strings, bytes and arrays hashed as the spec defines</li>
            <li>digest = keccak256(0x19 0x01 ++ domainSeparator ++ hashStruct(message))</li>
          </ol>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "EIP-712 specification example (Ether Mail)",
      content: `Primary Type: Mail
Domain: {"name":"Ether Mail","version":"1","chainId":1,"verifyingContract":"0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC"}
Types: {"Person":[{"name":"name","type":"string"},{"name":"wallet","type":"address"}],"Mail":[{"name":"from","type":"Person"},{"name":"to","type":"Person"},{"name":"contents","type":"string"}]}
Message: {"from":{"name":"Cow","wallet":"0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826"},"to":{"name":"Bob","wallet":"0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB"},"contents":"Hello, Bob!"}
Domain separator: 0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Digest: 0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { hashDomain, hashStruct, hashTypedData } from 'viem';

const types = {
  EIP712Domain: [
    { name: 'name', type: 'string' },
    { name: 'version', type: 'string' },
    { name: 'chainId', type: 'uint256' },
    { name: 'verifyingContract', type: 'address' },
  ],
  Person: [
    { name: 'name', type: 'string' },
    { name: 'wallet', type: 'address' },
  ],
  Mail: [
    { name: 'from', type: 'Person' },
    { name: 'to', type: 'Person' },
    { name: 'contents', type: 'string' },
  ],
} as const;

const domain = {
  name: 'Ether Mail',
  version: '1',
  chainId: 1n,
  verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC',
} as const;

const message = {
  from: { name: 'Cow', wallet: '0xCD2a3d9F938E13CD947Ec05AbC7FE734Df8DD826' },
  to: { name: 'Bob', wallet: '0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB' },
  contents: 'Hello, Bob!',
} as const;

const domainSeparator = hashDomain({ domain, types });
// 0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
const structHash = hashStruct({ data: message, primaryType: 'Mail', types });
// 0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
const digest = hashTypedData({ domain, types, primaryType: 'Mail', message });
// 0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2`,
  references: [
    {
      title: "EIP-712 Specification",
      url: "https://eips.ethereum.org/EIPS/eip-712",
    },
    {
      title: "viem: hashTypedData",
      url: "https://viem.sh/docs/utilities/hashTypedData",
    },
    {
      title: "MetaMask: sign typed data v4",
      url: "https://docs.metamask.io/wallet/how-to/sign-data/#sign-typed-data-v4",
    },
  ],
};
