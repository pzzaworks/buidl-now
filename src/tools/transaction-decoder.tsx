"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolConfig } from "@/types/tool";
import {
  formatEther,
  formatGwei,
  getAddress,
  keccak256,
  parseTransaction,
  recoverTransactionAddress,
  serializeTransaction,
  type TransactionSerialized,
} from "viem";
import { MdCheck } from "react-icons/md";

interface DecodedTransaction {
  to: string;
  value: string;
  valueInEth: string;
  data: string;
  nonce: string;
  gasLimit: string;
  /** Legacy and EIP-2930 transactions price gas with a single gas price. */
  gasPrice?: string;
  gasPriceInGwei?: string;
  /** EIP-1559 and later transactions use a max fee and a priority fee. */
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  chainId: string;
  type: string;
  /** Present only for signed transactions. */
  signature?: {
    hash: string;
    /** The recovered sender, or undefined when recovery failed. */
    from?: string;
    recoveryError?: string;
  };
}

/**
 * Decodes a serialized transaction. For signed transactions the sender is recovered
 * from the signature and the transaction hash is computed.
 */
async function decodeRawTransaction(raw: TransactionSerialized): Promise<DecodedTransaction> {
  const tx = parseTransaction(raw);

  // viem leaves zero-valued RLP fields (empty strings) out of the parsed object, so a
  // missing fee, gas or value of a field that belongs to the type means 0.
  const decoded: DecodedTransaction = {
    type: tx.type ?? "legacy",
    chainId: tx.chainId?.toString() ?? "",
    to: tx.to ? getAddress(tx.to) : "",
    value: (tx.value ?? 0n).toString(),
    valueInEth: formatEther(tx.value ?? 0n),
    data: tx.data ?? "0x",
    nonce: (tx.nonce ?? 0).toString(),
    gasLimit: (tx.gas ?? 0n).toString(),
  };

  if (tx.type === "legacy" || tx.type === "eip2930") {
    const gasPrice = tx.gasPrice ?? 0n;
    decoded.gasPrice = gasPrice.toString();
    decoded.gasPriceInGwei = formatGwei(gasPrice);
  } else {
    decoded.maxFeePerGas = `${formatGwei(tx.maxFeePerGas ?? 0n)} gwei`;
    decoded.maxPriorityFeePerGas = `${formatGwei(tx.maxPriorityFeePerGas ?? 0n)} gwei`;
  }

  if (tx.r !== undefined && tx.s !== undefined) {
    // The hash covers the signed transaction without the EIP-4844 network wrapper
    // (blobs, commitments and proofs), so a wrapped blob transaction is re-serialized
    // without its sidecars first.
    const hasSidecars = tx.type === "eip4844" && (tx.sidecars?.length ?? 0) > 0;
    const hash = keccak256(hasSidecars ? serializeTransaction({ ...tx, sidecars: undefined }) : raw);
    try {
      const from = await recoverTransactionAddress({ serializedTransaction: raw });
      decoded.signature = { hash, from };
    } catch (e) {
      decoded.signature = { hash, recoveryError: e instanceof Error ? e.message : String(e) };
    }
  }

  return decoded;
}

export function TransactionDecoderTool() {
  const t = useTranslations("toolUI.transaction-decoder");
  const [rawTx, setRawTx] = useState("");
  const [decoded, setDecoded] = useState<DecodedTransaction | null>(null);
  const [error, setError] = useState("");
  // Recovery is async; only the latest decode request may update the result.
  const requestId = useRef(0);

  const handleDecode = async () => {
    const id = ++requestId.current;
    const raw = rawTx.trim();
    if (!raw) {
      setError(t("errorEmpty"));
      setDecoded(null);
      return;
    }

    try {
      const result = await decodeRawTransaction(raw as TransactionSerialized);
      if (id !== requestId.current) return;
      setDecoded(result);
      setError("");
    } catch (e) {
      if (id !== requestId.current) return;
      setError(e instanceof Error ? e.message : t("decodeFailed"));
      setDecoded(null);
    }
  };

  const handleReset = () => {
    requestId.current++;
    setRawTx("");
    setDecoded(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Raw Transaction Input */}
      <div>
        <Textarea
          label={t("rawTxLabel")}
          value={rawTx}
          onChange={(e) => {
            requestId.current++;
            setRawTx(e.target.value);
            setError("");
            setDecoded(null);
          }}
          placeholder="0xf86c808504a817c800825208944592d8f8d7b001e72cb26a73e4fa1806a51ac79d880de0b6b3a7640000801ca0..."
          className="font-mono text-sm min-h-[120px]"
        />
        <div className="flex gap-2 mt-2">
          <Button onClick={handleDecode} variant="primary" className="flex-1">
            {t("decode")}
          </Button>
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{t("errorLabel")}: {error}</div>
        </div>
      )}

      {/* Decoded Fields */}
      {decoded && (
        <div className="space-y-4">
          <div className="text-sm font-medium text-[var(--color-green-500)] border-b border-green-500/30 pb-2">
            {t("decodedFields")}
          </div>

          {decoded.signature ? (
            <Input
              label={t("txHash")}
              value={decoded.signature.hash}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          ) : (
            <div className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)] text-sm text-muted-foreground">
              {t("unsignedNote")}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t("type")}
              value={decoded.type}
              readOnly
              className="text-sm bg-[var(--color-gray-0)]"
            />

            <Input
              label={t("chainId")}
              value={decoded.chainId}
              readOnly
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          </div>

          {decoded.signature && (
            <div>
              <Input
                label={t("fromAddress")}
                value={decoded.signature.from ?? ""}
                readOnly
                showCopy
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
              {decoded.signature.recoveryError && (
                <p className="mt-2 text-sm text-[var(--color-red-500)]">
                  {t("recoverFailed", { message: decoded.signature.recoveryError })}
                </p>
              )}
            </div>
          )}

          <Input
            label={t("toAddress")}
            value={decoded.to}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t("valueWei")}
              value={decoded.value}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />

            <Input
              label={t("valueEth")}
              value={decoded.valueInEth}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          </div>

          <Textarea
            label={t("data")}
            value={decoded.data}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)] min-h-[80px]"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t("nonce")}
              value={decoded.nonce}
              readOnly
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />

            <Input
              label={t("gasLimit")}
              value={decoded.gasLimit}
              readOnly
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          </div>

          {decoded.gasPrice !== undefined && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t("gasPriceWei")}
                value={decoded.gasPrice}
                readOnly
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />

              <Input
                label={t("gasPriceGwei")}
                value={decoded.gasPriceInGwei}
                readOnly
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
            </div>
          )}

          {decoded.maxFeePerGas !== undefined && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t("maxFeePerGas")}
                value={decoded.maxFeePerGas}
                readOnly
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />

              <Input
                label={t("maxPriorityFee")}
                value={decoded.maxPriorityFeePerGas}
                readOnly
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div className="p-4 rounded-[12px] border border-green-500/30 bg-green-500/5">
        <div className="text-sm text-[var(--color-green-500)]">
          <strong className="flex items-center gap-1"><MdCheck className="w-4 h-4" /> {t("infoTitle")}</strong> {t("infoBody")}
        </div>
      </div>
    </div>
  );
}

export const transactionDecoderConfig: ToolConfig = {
  id: "transaction-decoder",
  name: "Transaction Decoder",
  description: "Decode raw Ethereum transaction data",
  category: "web3",
  component: TransactionDecoderTool,
  codeSnippet: `// npm install viem

import {
  formatEther,
  formatGwei,
  getAddress,
  keccak256,
  parseTransaction,
  recoverTransactionAddress,
  type TransactionSerialized,
} from 'viem';

// A signed raw transaction (the EIP-155 example transaction)
const rawTx: TransactionSerialized =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const tx = parseTransaction(rawTx);

console.log("Type:", tx.type);
console.log("Chain ID:", tx.chainId);
console.log("To:", tx.to ? getAddress(tx.to) : "(contract creation)");
console.log("Value (ETH):", formatEther(tx.value ?? 0n));
// viem omits zero-valued fields, so fall back to 0
console.log("Nonce:", tx.nonce ?? 0);
console.log("Gas Limit:", (tx.gas ?? 0n).toString());
console.log("Data:", tx.data ?? "0x");

if (tx.type === "legacy" || tx.type === "eip2930") {
  console.log("Gas Price (Gwei):", formatGwei(tx.gasPrice ?? 0n));
} else {
  console.log("Max Fee (Gwei):", formatGwei(tx.maxFeePerGas ?? 0n));
  console.log("Max Priority Fee (Gwei):", formatGwei(tx.maxPriorityFeePerGas ?? 0n));
}

// Signed transactions carry r, s and v / yParity
if (tx.r && tx.s) {
  console.log("Hash:", keccak256(rawTx));
  console.log("From:", await recoverTransactionAddress({ serializedTransaction: rawTx }));
  // Hash: 0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
  // From: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
}
`,
  sections: [
    {
      title: "What is Transaction Decoding?",
      content:
        "Transaction decoding converts raw hexadecimal transaction data into human-readable fields like sender, recipient, value, gas parameters, and transaction data. Raw transactions are RLP-encoded and signed.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">The decoder parses RLP-encoded transaction data by deserializing the hex string into its component fields. It extracts the transaction type, then decodes each field according to the transaction schema (legacy, EIP-2930, EIP-1559, EIP-4844 or EIP-7702). For a signed transaction, the signature components (v or yParity, r, s) are used to recover the sender address, and the transaction hash is the Keccak-256 hash of the signed bytes.</p>

          <h4 className="text-base font-semibold mb-2">Transaction Structure</h4>
          <p className="text-sm">An Ethereum transaction contains: nonce (transaction count), gasPrice, gasLimit, to (recipient), value (ETH amount), data (contract call data), and signature components (v, r, s) for authentication.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Signed legacy transaction (EIP-155 example)",
      content: "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83",
      type: "code",
    },
    {
      title: "Unsigned EIP-1559 transaction (type 2, no sender or hash)",
      content: "0x02ef0182031184773594008477359400809470997970c51812dc3a010c7d01b50e0d17dc79c8880de0b6b3a764000080c0",
      type: "code",
    },
    {
      title: "Simple ETH transfer",
      content: "Raw hex → Decoded fields showing sender, recipient, value, and gas parameters",
      type: "code",
    },
    {
      title: "Contract interaction",
      content: "Raw hex with data field → Decoded showing contract address and function call data",
      type: "code",
    },
  ],
  references: [
    {
      title: "viem: parseTransaction",
      url: "https://viem.sh/docs/utilities/parseTransaction",
    },
    {
      title: "Ethereum Transaction Structure",
      url: "https://ethereum.org/en/developers/docs/transactions/",
    },
    {
      title: "RLP Encoding",
      url: "https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/",
    },
  ],
};
