"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import { MdClose, MdContentCopy, MdCheck } from "react-icons/md";
import {
  buildSafeBatchFile,
  isValidAddress,
  isValidCalldata,
  isValidChainId,
  isValidWei,
} from "@/lib/web3/safe-batch";

interface Transaction {
  id: string;
  to: string;
  value: string;
  data: string;
}

// Networks with a Safe deployment, by decimal chain ID. Names are proper nouns
// and stay untranslated; the custom option takes any other chain ID.
const networks: { chainId: string; name: string }[] = [
  { chainId: "1", name: "Ethereum" },
  { chainId: "10", name: "OP Mainnet" },
  { chainId: "56", name: "BNB Smart Chain" },
  { chainId: "100", name: "Gnosis Chain" },
  { chainId: "137", name: "Polygon" },
  { chainId: "324", name: "zkSync Era" },
  { chainId: "8453", name: "Base" },
  { chainId: "42161", name: "Arbitrum One" },
  { chainId: "42220", name: "Celo" },
  { chainId: "43114", name: "Avalanche C-Chain" },
  { chainId: "59144", name: "Linea" },
  { chainId: "534352", name: "Scroll" },
  { chainId: "11155111", name: "Sepolia" },
  { chainId: "84532", name: "Base Sepolia" },
];

const CUSTOM_NETWORK = "custom";

const BATCH_NAME = "Custom Transaction Batch";
const BATCH_DESCRIPTION = "Generated with BUIDL NOW Safe Batch Builder";

const selectClassName =
  "flex h-11 w-full rounded-[var(--radius-12)] bg-[var(--color-gray-0)] px-4 text-sm text-[var(--color-gray-950)] border border-[var(--color-gray-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue-500)]/20 focus-visible:border-[var(--color-blue-500)]";

const newTransaction = (id: string): Transaction => ({ id, to: "", value: "0", data: "0x" });

export function SafeBatchBuilderTool() {
  const t = useTranslations("toolUI.safe-batch-builder");
  const [network, setNetwork] = useState("1");
  const [customChainId, setCustomChainId] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([newTransaction("1")]);
  const [jsonOutput, setJsonOutput] = useState("");
  const [outputChainId, setOutputChainId] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const addTransaction = () => {
    const newId = (Math.max(...transactions.map((t) => parseInt(t.id))) + 1).toString();
    setTransactions([...transactions, newTransaction(newId)]);
  };

  const removeTransaction = (id: string) => {
    if (transactions.length > 1) {
      setTransactions(transactions.filter((t) => t.id !== id));
    }
  };

  const updateTransaction = (id: string, field: "to" | "value" | "data", value: string) => {
    setTransactions(
      transactions.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const generateBatch = () => {
    try {
      const chainId = network === CUSTOM_NETWORK ? customChainId.trim() : network;
      if (!isValidChainId(chainId)) {
        throw new Error(t("errorInvalidChainId", { chainId }));
      }

      // Validate all transactions
      for (const tx of transactions) {
        if (!tx.to) {
          throw new Error(t("errorNoToAddress"));
        }
        if (!isValidAddress(tx.to)) {
          throw new Error(t("errorInvalidAddress", { address: tx.to }));
        }
        if (!isValidWei(tx.value)) {
          throw new Error(t("errorInvalidValue", { value: tx.value }));
        }
        if (!isValidCalldata(tx.data)) {
          throw new Error(t("errorDataPrefix", { data: tx.data }));
        }
      }

      const batch = buildSafeBatchFile({
        chainId,
        createdAt: Date.now(),
        name: BATCH_NAME,
        description: BATCH_DESCRIPTION,
        transactions: transactions.map(({ to, value, data }) => ({ to, value, data })),
      });

      setJsonOutput(JSON.stringify(batch, null, 2));
      setOutputChainId(chainId);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorGenerateFailed"));
      setJsonOutput("");
    }
  };

  const handleCopy = async () => {
    if (jsonOutput) {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // The Transaction Builder imports a file (drag and drop or file picker), so
  // offer the batch as a .json download.
  const handleDownload = () => {
    if (!jsonOutput) return;
    const url = URL.createObjectURL(new Blob([jsonOutput], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `safe-batch-${outputChainId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const handleReset = () => {
    setNetwork("1");
    setCustomChainId("");
    setTransactions([newTransaction("1")]);
    setJsonOutput("");
    setOutputChainId("");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Network Section */}
      <div className="space-y-3">
        <div>
          <Label htmlFor="safe-batch-network" className="mb-2 block text-sm">{t("networkLabel")}</Label>
          <select
            id="safe-batch-network"
            value={network}
            onChange={(e) => setNetwork(e.target.value)}
            className={selectClassName}
          >
            {networks.map((n) => (
              <option key={n.chainId} value={n.chainId}>
                {n.name} ({n.chainId})
              </option>
            ))}
            <option value={CUSTOM_NETWORK}>{t("customNetworkOption")}</option>
          </select>
        </div>
        {network === CUSTOM_NETWORK && (
          <div>
            <Label htmlFor="safe-batch-chain-id" className="mb-2 block text-sm">{t("chainIdLabel")}</Label>
            <Input
              id="safe-batch-chain-id"
              value={customChainId}
              onChange={(e) => setCustomChainId(e.target.value)}
              placeholder="11155111"
              inputMode="numeric"
              className="font-mono text-sm"
            />
          </div>
        )}
        <div className="text-xs text-muted-foreground">{t("networkHelp")}</div>
      </div>

      {/* Transactions Section */}
      <div className="space-y-4">
        {transactions.map((tx, index) => (
          <div key={tx.id} className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)] space-y-3">
            <div className="flex justify-between items-center mb-2">
              <Label className="text-sm font-semibold">{t("transactionHeading", { number: index + 1 })}</Label>
              {transactions.length > 1 && (
                <Button
                  onClick={() => removeTransaction(tx.id)}

                  className="text-xs h-7 px-2"
                >
                  {t("remove")}
                </Button>
              )}
            </div>

            <div>
              <Label className="mb-2 block text-xs">{t("toAddressLabel")}</Label>
              <Input
                value={tx.to}
                onChange={(e) => updateTransaction(tx.id, "to", e.target.value)}
                placeholder="0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
                className="font-mono text-sm"
              />
            </div>

            <div>
              <Label className="mb-2 block text-xs">{t("valueLabel")}</Label>
              <Input
                value={tx.value}
                onChange={(e) => updateTransaction(tx.id, "value", e.target.value)}
                placeholder="0"
                inputMode="numeric"
                className="font-mono text-sm"
              />
              <div className="text-xs text-muted-foreground mt-1">{t("valueHelp")}</div>
            </div>

            <div>
              <Label className="mb-2 block text-xs">{t("dataLabel")}</Label>
              <Textarea
                value={tx.data}
                onChange={(e) => updateTransaction(tx.id, "data", e.target.value)}
                placeholder="0x"
                className="font-mono text-sm min-h-[80px]"
              />
            </div>
          </div>
        ))}

        <div className="flex flex-wrap gap-2">
          <Button onClick={addTransaction} variant="primary" className="flex-1">
            {t("addTransaction")}
          </Button>
          <Button onClick={generateBatch} variant="primary" className="flex-1">
            {t("generateBatch")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-2"><MdClose className="w-5 h-5" /> {error}</div>
        </div>
      )}

      {/* Output Section */}
      {jsonOutput && (
        <>
          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <div className="flex justify-between items-center mb-2">
              <Label className="text-sm">{t("outputLabel")}</Label>
              <button
                type="button"
                onClick={handleCopy}
                className="w-8 h-8 rounded-full bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] hover:bg-[var(--color-gray-50)] flex items-center justify-center transition-colors cursor-pointer"
                title={copied ? t("copied") : t("copyToClipboard")}
              >
                {copied ? (
                  <MdCheck style={{ width: 16, height: 16, color: 'var(--color-green-500)' }} />
                ) : (
                  <MdContentCopy style={{ width: 16, height: 16 }} />
                )}
              </button>
            </div>
            <div className="relative">
              <Code language="json">{jsonOutput}</Code>
            </div>
          </div>

          <Button onClick={handleDownload} variant="primary" className="w-full">
            {t("downloadJson")}
          </Button>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("howToUseLabel")}</Label>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>{t("step1")}</li>
              <li>{t("step2")}</li>
              <li>{t("step3")}</li>
              <li>{t("step4")}</li>
              <li>{t("step5")}</li>
            </ol>
          </div>
        </>
      )}
    </div>
  );
}

export const safeBatchBuilderConfig: ToolConfig = {
  id: "safe-batch-builder",
  name: "Safe Batch Transaction Builder",
  description: "Build and export batch transactions for Safe (Gnosis Safe) multi-sig wallets",
  category: "web3",
  component: SafeBatchBuilderTool,
  codeSnippet: `// npm install viem
// Build a batch file for Safe's Transaction Builder, with the same
// meta.checksum the app writes (apps/tx-builder/src/lib/checksum.ts).

import { encodeFunctionData, erc20Abi, keccak256, parseEther, stringToBytes } from "viem";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

// Sorted keys, every object value followed by ",", like the app's serializeJSONObject.
function serialize(json: Json): string {
  if (Array.isArray(json)) return \`[\${json.map(serialize).join(",")}]\`;
  if (typeof json === "object" && json !== null) {
    const keys = Object.keys(json).sort();
    return \`{\${JSON.stringify(keys)}\${keys.map((k) => serialize(json[k]) + ",").join("")}}\`;
  }
  return JSON.stringify(json);
}

function buildSafeBatch(chainId: string, transactions: { to: string; value: string; data: string }[]) {
  const batch = {
    version: "1.0",
    chainId,
    createdAt: Date.now(),
    meta: {
      name: "Batch Transaction",
      description: "",
      txBuilderVersion: "1.18.3",
      createdFromSafeAddress: "",
      createdFromOwnerAddress: "",
    },
    transactions: transactions.map((tx) => ({
      to: tx.to,
      value: tx.value, // wei, as a decimal string
      data: tx.data,
      contractMethod: null,
      contractInputsValues: null,
    })),
  };
  // The checksum ignores meta.name.
  const checksum = keccak256(stringToBytes(serialize({ ...batch, meta: { ...batch.meta, name: null } })));
  return { ...batch, meta: { ...batch.meta, checksum } };
}

// Example: send 0.01 ETH and 1 USDC in one Safe transaction on Ethereum
const batch = buildSafeBatch("1", [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", // USDC
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
]);

// Save as a .json file and drop it onto the Transaction Builder
console.log(JSON.stringify(batch, null, 2));
`,
  sections: [
    {
      title: "What is Safe Batch Builder?",
      content:
        "Safe (formerly Gnosis Safe) is a popular multi-signature wallet for Ethereum and other EVM chains. The Batch Builder allows you to combine multiple transactions into a single batch, saving gas and time by requiring only one signature round for all transactions.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">JSON Generation</h4>
          <p className="text-sm mb-4">
            This tool generates a JSON file compatible with Safe&apos;s Transaction Builder app. You can:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Add multiple transactions with different recipients and data</li>
            <li>Specify value (ETH/native token, in wei) to send with each transaction</li>
            <li>Pick the network the batch is for, or enter any chain ID</li>
            <li>Download the batch as a .json file and drop it onto the Transaction Builder</li>
          </ul>
          <p className="text-sm text-muted-foreground mb-4">
            The generated JSON follows Safe&apos;s transaction batch format v1.0, including the meta.checksum the Transaction Builder computes, so it imports without a modified-file warning.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Multi-token transfer (USDC + DAI)",
      content: `Transfer 1000 USDC to 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
and 500 DAI to 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
via Safe proxy batch`,
      type: "code",
    },
    {
      title: "Uniswap LP approval & swap",
      content: `Approve 100 WETH to Uniswap V3 Router
(0xE592427A0AEce92De3Edee1F18E0157C05861564)
and execute swap in one Safe batch`,
      type: "code",
    },
    {
      title: "Aave governance actions",
      content: `Execute multiple governance proposals through Safe:
- Delegate voting power
- Claim rewards from AAVE staking
  (0x4da27a545c0c5B758a6BA100e3a049001de870f5)
- Rebalance collateral`,
      type: "code",
    },
  ],
  references: [
    {
      title: "Safe Transaction Builder",
      url: "https://help.safe.global/en/articles/40841-transaction-builder",
    },
    {
      title: "Transaction Builder source (batch file format)",
      url: "https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder",
    },
    {
      title: "Safe Contracts Documentation",
      url: "https://docs.safe.global/safe-smart-account",
    },
    {
      title: "Safe Apps SDK",
      url: "https://github.com/safe-global/safe-apps-sdk",
    },
  ],
};
