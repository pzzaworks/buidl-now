"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  decodeRevertData,
  errorStringSelector,
  lookupRevertData,
  normalizeRevertData,
  panicCodeHex,
  panicCodes,
  panicSelector,
  parseErrorAbi,
  RpcLookupError,
  type DecodedRevert,
} from "@/lib/web3/revert-reason";
import { ToolConfig } from "@/types/tool";

const commonErrors = [
  { selector: errorStringSelector, name: "Error", signature: "Error(string)" },
  { selector: panicSelector, name: "Panic", signature: "Panic(uint256)" },
];

interface DecodeOutcome {
  decoded: DecodedRevert;
  rawData: string;
  /** Block whose transaction was replayed (transaction mode only). */
  replayedBlock?: bigint;
}

export function RevertReasonDecoderTool() {
  const t = useTranslations("toolUI.revert-reason-decoder");
  const [inputMode, setInputMode] = useState<"hex" | "tx">("hex");
  const [revertData, setRevertData] = useState("");
  const [txHash, setTxHash] = useState("");
  const [rpcUrl, setRpcUrl] = useState("");
  const [abiText, setAbiText] = useState("");
  const [outcome, setOutcome] = useState<DecodeOutcome | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const clearOutput = () => {
    setError("");
    setOutcome(null);
  };

  const handleDecodeHex = () => {
    clearOutput();
    if (!revertData.trim()) {
      setError(t("errEnterRevertData"));
      return;
    }

    let data: `0x${string}`;
    try {
      data = normalizeRevertData(revertData);
    } catch (e) {
      setError(`${t("errInvalidRevertDataFormat")}: ${e instanceof Error ? e.message : ""}`);
      return;
    }

    try {
      setOutcome({ decoded: decodeRevertData(data, parseErrorAbi(abiText)), rawData: data });
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errFailedToDecodeRevertData"));
    }
  };

  const handleDecodeTx = async () => {
    clearOutput();
    if (!txHash.trim()) {
      setError(t("errEnterTxHash"));
      return;
    }
    if (!rpcUrl.trim()) {
      setError(t("errEnterRpcUrl"));
      return;
    }

    setLoading(true);
    try {
      const errorAbi = parseErrorAbi(abiText);
      const lookup = await lookupRevertData(rpcUrl, txHash);
      if (lookup.status === "succeeded") {
        setError(t("errTxSucceededNoRevert"));
      } else if (lookup.status === "replayDidNotRevert") {
        setError(t("errReplayDidNotRevert"));
      } else if (lookup.status === "noRevertData") {
        setError(lookup.message ? `${t("errCouldNotRetrieveRevert")} (${lookup.message})` : t("errCouldNotRetrieveRevert"));
      } else {
        setOutcome({
          decoded: decodeRevertData(lookup.data, errorAbi),
          rawData: lookup.data,
          replayedBlock: lookup.blockNumber > 0n ? lookup.blockNumber - 1n : 0n,
        });
      }
    } catch (e) {
      setError(lookupErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const lookupErrorMessage = (e: unknown): string => {
    if (e instanceof RpcLookupError) {
      if (e.code === "invalidRpcUrl") return t("errInvalidRpcUrl");
      if (e.code === "invalidTxHash") return t("errInvalidTxHash");
      if (e.code === "txNotFound") return t("errTxNotFound");
      return `${t("rpcErrorPrefix")} ${e.message}`;
    }
    return e instanceof Error ? e.message : t("errFailedToFetchTx");
  };

  const handleReset = () => {
    setRevertData("");
    setTxHash("");
    setRpcUrl("");
    setAbiText("");
    clearOutput();
  };

  const decoded = outcome?.decoded;

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-medium mb-2">{t("inputMethod")}</div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              setInputMode("hex");
              clearOutput();
            }}
            variant={inputMode === "hex" ? "primary" : "secondary"}
            className="h-auto p-3 flex flex-col items-start justify-start"
          >
            <div className="text-sm font-medium">{t("revertDataHex")}</div>
            <div className="text-xs mt-1">{t("revertDataHexDesc")}</div>
          </Button>
          <Button
            onClick={() => {
              setInputMode("tx");
              clearOutput();
            }}
            variant={inputMode === "tx" ? "primary" : "secondary"}
            className="h-auto p-3 flex flex-col items-start justify-start"
          >
            <div className="text-sm font-medium">{t("transactionHash")}</div>
            <div className="text-xs mt-1">{t("transactionHashDesc")}</div>
          </Button>
        </div>
      </div>

      {inputMode === "hex" ? (
        <Textarea
          label={t("revertDataHex")}
          value={revertData}
          onChange={(e) => {
            setRevertData(e.target.value);
            clearOutput();
          }}
          placeholder="0x08c379a0000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000..."
          className="font-mono text-sm min-h-[120px]"
        />
      ) : (
        <div className="space-y-3">
          <Input
            label={t("transactionHash")}
            value={txHash}
            onChange={(e) => {
              setTxHash(e.target.value);
              clearOutput();
            }}
            placeholder="0x..."
            className="font-mono text-sm"
          />
          <Input
            label={t("rpcUrl")}
            value={rpcUrl}
            onChange={(e) => {
              setRpcUrl(e.target.value);
              clearOutput();
            }}
            placeholder="https://eth-mainnet.g.alchemy.com/v2/..."
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground">{t("rpcPrivacyNote")}</div>
        </div>
      )}

      <div>
        <Textarea
          label={t("errorAbiLabel")}
          value={abiText}
          onChange={(e) => {
            setAbiText(e.target.value);
            clearOutput();
          }}
          placeholder="error InsufficientBalance(uint256 available, uint256 required)"
          className="font-mono text-sm min-h-[80px]"
        />
        <div className="mt-1 text-xs text-muted-foreground">{t("errorAbiHelp")}</div>
      </div>

      <div className="flex gap-2">
        {inputMode === "hex" ? (
          <Button onClick={handleDecodeHex} variant="primary" className="flex-1">
            {t("decodeRevertData")}
          </Button>
        ) : (
          <Button onClick={handleDecodeTx} variant="primary" className="flex-1" disabled={loading}>
            {loading ? t("fetching") : t("fetchAndDecode")}
          </Button>
        )}
        <Button onClick={handleReset} disabled={loading}>
          {t("reset")}
        </Button>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium break-words">{t("errorPrefix")} {error}</div>
        </div>
      )}

      {outcome && decoded && (
        <div className="space-y-4">
          <div className="text-sm font-medium text-[var(--color-green-500)] border-b border-green-500/30 pb-2">
            {t("decodedError")}
          </div>

          {outcome.replayedBlock !== undefined && (
            <div className="text-xs text-muted-foreground">
              {t("replayNote", { block: outcome.replayedBlock.toString() })}
            </div>
          )}

          {decoded.kind === "empty" ? (
            <div className="p-3 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5 text-sm text-yellow-400">
              {t("emptyRevert")}
            </div>
          ) : (
            <Input
              label={t("errorSelector")}
              value={decoded.selector}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          )}

          {decoded.kind === "error" && (
            <>
              <Input
                label={t("errorSignature")}
                value="Error(string)"
                readOnly
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
              <Textarea
                label={t("decodedMessage")}
                value={decoded.message}
                readOnly
                showCopy
                className="font-mono text-sm bg-[var(--color-gray-0)] min-h-[80px]"
              />
            </>
          )}

          {decoded.kind === "panic" && (
            <div className="p-4 rounded-[12px] border border-red-500/30 bg-red-500/5">
              <div className="text-sm font-medium text-[var(--color-red-500)] mb-2">
                {t("panicErrorDetected")}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{t("codeLabel")}</span>
                  <span className="font-mono text-sm text-[var(--color-red-500)]">
                    {panicCodeHex(decoded.code)}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xs text-muted-foreground shrink-0">{t("descriptionLabel")}</span>
                  <span className="text-sm text-[var(--color-red-500)]">
                    {decoded.description
                      ? t(`panicDescriptions.${panicCodeHex(decoded.code)}`)
                      : t("unknownPanicCode")}
                  </span>
                </div>
              </div>
            </div>
          )}

          {decoded.kind === "custom" &&
            (decoded.decoded ? (
              <>
                <Input
                  label={t("errorName")}
                  value={decoded.decoded.name}
                  readOnly
                  showCopy
                  className="font-mono text-sm bg-[var(--color-gray-0)]"
                />
                <Input
                  label={t("errorSignature")}
                  value={decoded.decoded.signature}
                  readOnly
                  showCopy
                  className="font-mono text-sm bg-[var(--color-gray-0)]"
                />
                {decoded.decoded.args.length > 0 && (
                  <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
                    <div className="text-sm font-medium mb-2">{t("decodedArguments")}</div>
                    <div className="space-y-2">
                      {decoded.decoded.args.map((arg, index) => (
                        <div key={index} className="font-mono text-xs break-all">
                          <span className="text-muted-foreground">
                            {arg.type}
                            {arg.name ? ` ${arg.name}` : ""}:
                          </span>{" "}
                          {arg.value}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-3 rounded-[12px] border border-yellow-500/30 bg-yellow-500/5">
                <div className="text-sm font-medium text-yellow-400 mb-1">{t("customError")}</div>
                <div className="text-sm text-yellow-400">
                  {t("customErrorInfo")}{" "}
                  <code className="px-1 py-0.5 rounded-[12px] bg-[var(--color-gray-0)]">{decoded.selector}</code>
                </div>
              </div>
            ))}

          {outcome.rawData !== "0x" && (
            <Textarea
              label={t("rawRevertData")}
              value={outcome.rawData}
              readOnly
              showCopy
              className="font-mono text-xs bg-[var(--color-gray-0)] min-h-[100px]"
            />
          )}
        </div>
      )}

      <div className="space-y-3">
        <div className="text-sm font-medium text-blue-400 border-b border-blue-500/30 pb-2">
          {t("commonErrorSelectors")}
        </div>
        <div className="space-y-2">
          {commonErrors.map((info) => (
            <div
              key={info.selector}
              className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)] text-sm"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-blue-400">{info.selector}</span>
                <span className="text-xs text-muted-foreground">{info.name}</span>
              </div>
              <div className="font-mono text-xs text-muted-foreground">{info.signature}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-sm font-medium text-blue-400 border-b border-blue-500/30 pb-2">
          {t("panicCodesReference")}
        </div>
        <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-2">
          {panicCodes.map(({ code }) => (
            <div
              key={code}
              className="p-3 rounded-[12px] border border-border bg-[var(--color-gray-0)] text-sm"
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-[var(--color-red-500)] shrink-0">{panicCodeHex(code)}</span>
                <span className="text-muted-foreground">
                  {t(`panicDescriptions.${panicCodeHex(code)}`)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-[12px] border border-blue-500/30 bg-blue-500/5">
        <div className="text-sm text-blue-400 space-y-2">
          <div>
            <strong>{t("errorTypesTitle")}</strong> {t("errorTypesIntro")}
          </div>
          <ul className="list-disc list-inside text-xs space-y-1 ml-2">
            <li>
              <strong>require()</strong>: {t("errorTypeRequire")}
            </li>
            <li>
              <strong>revert CustomError()</strong>: {t("errorTypeCustom")}
            </li>
            <li>
              <strong>Panic</strong>: {t("errorTypePanic")}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export const revertReasonDecoderConfig: ToolConfig = {
  id: "revert-reason-decoder",
  name: "Revert Reason Decoder",
  description: "Decode Ethereum transaction revert reasons and error messages",
  category: "web3",
  component: RevertReasonDecoderTool,
  codeSnippet: `// npm install viem

import { decodeErrorResult, parseAbi } from 'viem';

// Error(string) and Panic(uint256) are built in; add your contract's custom errors.
const abi = parseAbi([
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

// revert("Not enough Ether provided.") from the Solidity docs
const { errorName, args } = decodeErrorResult({
  abi,
  data:
    '0x08c379a0' +
    '0000000000000000000000000000000000000000000000000000000000000020' +
    '000000000000000000000000000000000000000000000000000000000000001a' +
    '4e6f7420656e6f7567682045746865722070726f76696465642e000000000000',
});
// errorName: 'Error', args: ['Not enough Ether provided.']`,
  sections: [
    {
      title: "What are Revert Reasons?",
      content:
        "When a call reverts, the EVM returns revert data: a 4-byte selector plus ABI-encoded arguments. require and revert with a message return Error(string), assert and checked arithmetic return Panic(uint256) with a code, and custom errors return their own selector.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Error Types</h4>
          <p className="text-sm mb-4">Error(string) messages and Panic codes decode without an ABI. Custom errors need their signature: paste it, or the contract ABI, to decode their arguments. In transaction mode the failed transaction is replayed with eth_call over the RPC URL you enter.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Error(string) from the Solidity docs",
      content: `0x08c379a0
0000000000000000000000000000000000000000000000000000000000000020
000000000000000000000000000000000000000000000000000000000000001a
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000
→ "Not enough Ether provided."`,
      type: "code",
    },
    {
      title: "Panic code 0x11: arithmetic overflow",
      content: `0x4e487b710000000000000000000000000000000000000000000000000000000000000011
→ Panic(0x11): arithmetic overflow or underflow outside an unchecked block`,
      type: "code",
    },
  ],
  references: [
    {
      title: "Solidity: Panic via assert and Error via require",
      url: "https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require",
    },
    {
      title: "viem: decodeErrorResult",
      url: "https://viem.sh/docs/contract/decodeErrorResult",
    },
  ],
};
