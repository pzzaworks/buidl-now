"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";
import {
  buildTimelockTransaction,
  TimelockInputError,
  type TimelockKind,
  type TimelockResult,
} from "@/lib/web3/timelock";

/** Default ETA safety margin for Compound-style timelocks, in minutes. */
const DEFAULT_MARGIN_MINUTES = "10";

export function TimelockTransactionBuilderTool() {
  const t = useTranslations("toolUI.timelock-transaction-builder");
  const locale = useLocale();
  const [kind, setKind] = useState<TimelockKind>("compound");
  const [targetAddress, setTargetAddress] = useState("");
  const [functionSignature, setFunctionSignature] = useState("");
  const [parameters, setParameters] = useState("");
  const [delayDays, setDelayDays] = useState("");
  const [delayHours, setDelayHours] = useState("");
  const [marginMinutes, setMarginMinutes] = useState(DEFAULT_MARGIN_MINUTES);
  const [predecessor, setPredecessor] = useState("");
  const [salt, setSalt] = useState("");
  const [value, setValue] = useState("0");

  const [result, setResult] = useState<TimelockResult | null>(null);
  const [error, setError] = useState("");

  const errorMessage = (e: TimelockInputError): string => {
    const v = e.values;
    switch (e.code) {
      case "targetFunctionRequired":
        return t("errTargetFunctionRequired");
      case "invalidTargetAddress":
        return t("errInvalidTargetAddress");
      case "invalidSignature":
        return t("errInvalidSignature");
      case "unbalancedParameters":
        return t("errUnbalancedParameters");
      case "argumentCount":
        return t("errArgumentCount", { expected: v.expected, actual: v.actual });
      case "invalidArgument":
        return t("errInvalidArgument", { index: v.index, type: v.type, value: v.value });
      case "unsupportedType":
        return t("errUnsupportedType", { index: v.index, type: v.type });
      case "invalidValue":
        return t("errInvalidValue");
      case "invalidDelay":
        return t("errInvalidDelay");
      case "delayPositive":
        return t("errDelayPositive");
      case "invalidMargin":
        return t("errInvalidMargin");
      case "invalidPredecessor":
        return t("errInvalidPredecessor");
      case "invalidSalt":
        return t("errInvalidSalt");
    }
  };

  const clearOutput = () => {
    setResult(null);
    setError("");
  };

  const buildTransaction = () => {
    try {
      const nowSeconds = BigInt(Math.floor(Date.now() / 1000));
      setResult(
        buildTimelockTransaction(
          {
            kind,
            target: targetAddress,
            signature: functionSignature,
            parameters,
            valueEth: value,
            delayDays,
            delayHours,
            marginMinutes,
            predecessor,
            salt,
          },
          nowSeconds,
        ),
      );
      setError("");
    } catch (e) {
      setResult(null);
      setError(e instanceof TimelockInputError ? errorMessage(e) : t("errBuildFailed"));
    }
  };

  const handleReset = () => {
    setTargetAddress("");
    setFunctionSignature("");
    setParameters("");
    setDelayDays("");
    setDelayHours("");
    setMarginMinutes(DEFAULT_MARGIN_MINUTES);
    setPredecessor("");
    setSalt("");
    setValue("0");
    clearOutput();
  };

  const selectKind = (next: TimelockKind) => {
    setKind(next);
    clearOutput();
  };

  // Unix seconds of the earliest execution: the ETA (Compound) or the time the
  // operation becomes ready if it is scheduled now (TimelockController).
  const executableAt = result ? (result.kind === "compound" ? result.eta : result.readyAt) : null;
  const queueJson = result
    ? JSON.stringify(result.kind === "compound" ? result.queueArgs : result.scheduleArgs, null, 2)
    : "";
  const executeJson = result
    ? JSON.stringify(result.kind === "compound" ? result.queueArgs : result.executeArgs, null, 2)
    : "";

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div>
          <Label className="mb-2 block text-sm">{t("timelockTypeLabel")}</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => selectKind("compound")}
              variant={kind === "compound" ? "primary" : "secondary"}
              aria-pressed={kind === "compound"}
              size="sm"
              className="flex-1"
            >
              {t("timelockTypeCompound")}
            </Button>
            <Button
              onClick={() => selectKind("openzeppelin")}
              variant={kind === "openzeppelin" ? "primary" : "secondary"}
              aria-pressed={kind === "openzeppelin"}
              size="sm"
              className="flex-1"
            >
              {t("timelockTypeOpenZeppelin")}
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {kind === "compound" ? t("timelockTypeCompoundHelp") : t("timelockTypeOpenZeppelinHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("targetAddressLabel")}
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
            placeholder="0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("targetAddressHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("functionSignatureLabel")}
            value={functionSignature}
            onChange={(e) => setFunctionSignature(e.target.value)}
            placeholder="transfer(address,uint256)"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("functionSignatureHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("parametersLabel")}
            value={parameters}
            onChange={(e) => setParameters(e.target.value)}
            placeholder="0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("parametersHelp")}
          </div>
        </div>

        <div>
          <Input
            label={t("valueLabel")}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0"
            inputMode="decimal"
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground mt-1">
            {t("valueHelp")}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              label={t("delayDaysLabel")}
              value={delayDays}
              onChange={(e) => setDelayDays(e.target.value)}
              placeholder="2"
              inputMode="numeric"
              className="font-mono text-sm"
            />
          </div>
          <div>
            <Input
              label={t("delayHoursLabel")}
              value={delayHours}
              onChange={(e) => setDelayHours(e.target.value)}
              placeholder="12"
              inputMode="numeric"
              className="font-mono text-sm"
            />
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          {t("delayHelp")}
        </div>

        {kind === "compound" ? (
          <div>
            <Input
              label={t("marginLabel")}
              value={marginMinutes}
              onChange={(e) => setMarginMinutes(e.target.value)}
              placeholder={DEFAULT_MARGIN_MINUTES}
              inputMode="numeric"
              className="font-mono text-sm"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("marginHelp")}
            </div>
          </div>
        ) : (
          <>
            <div>
              <Input
                label={t("predecessorLabel")}
                value={predecessor}
                onChange={(e) => setPredecessor(e.target.value)}
                placeholder="0x0000000000000000000000000000000000000000000000000000000000000000"
                className="font-mono text-sm"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {t("predecessorHelp")}
              </div>
            </div>
            <div>
              <Input
                label={t("saltLabel")}
                value={salt}
                onChange={(e) => setSalt(e.target.value)}
                placeholder="0x0000000000000000000000000000000000000000000000000000000000000000"
                className="font-mono text-sm"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {t("saltHelp")}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Calculate Button */}
      <Button onClick={buildTransaction} variant="primary" className="w-full">
        {t("generateButton")}
      </Button>

      {error && (
        <div role="alert" className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-2"><MdClose className="w-5 h-5 shrink-0" /> {error}</div>
        </div>
      )}

      {/* Results Section */}
      {result && executableAt !== null && (
        <div className="space-y-4 pt-4 border-t border-border">
          <div>
            <Input
              label={t("calldataLabel")}
              value={result.call.calldata}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("calldataHelp")}
            </div>
          </div>

          {result.kind === "compound" && (
            <div>
              <Input
                label={t("argsDataLabel")}
                value={result.call.encodedArgs}
                readOnly
                showCopy
                className="font-mono text-sm bg-[var(--color-gray-0)]"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {t("argsDataHelp")}
              </div>
            </div>
          )}

          <div>
            <Input
              label={result.kind === "compound" ? t("etaTimestampLabel") : t("readyTimestampLabel")}
              value={executableAt.toString()}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {result.kind === "compound" ? t("etaTimestampHelp") : t("readyTimestampHelp")}
            </div>
          </div>

          <div>
            <Input
              label={t("executionTimeLabel")}
              value={new Date(Number(executableAt) * 1000).toLocaleString(locale)}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("executionTimeHelp")}
            </div>
          </div>

          <div>
            <Textarea
              label={result.kind === "compound" ? t("queueDataLabel") : t("scheduleDataLabel")}
              value={queueJson}
              readOnly
              showCopy
              rows={8}
              className="bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {result.kind === "compound" ? t("queueDataHelp") : t("scheduleDataHelp")}
            </div>
          </div>

          <div>
            <Textarea
              label={result.kind === "compound" ? t("queueCalldataLabel") : t("scheduleCalldataLabel")}
              value={result.queueCalldata}
              readOnly
              showCopy
              rows={4}
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("queueCalldataHelp")}
            </div>
          </div>

          <div>
            <Textarea
              label={t("executeDataLabel")}
              value={executeJson}
              readOnly
              showCopy
              rows={8}
              className="bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {result.kind === "compound" ? t("executeDataHelp") : t("executeOzDataHelp")}
            </div>
          </div>

          <div>
            <Textarea
              label={result.kind === "compound" ? t("executeCalldataLabel") : t("executeOzCalldataLabel")}
              value={result.executeCalldata}
              readOnly
              showCopy
              rows={4}
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
            <div className="text-xs text-muted-foreground mt-1">
              {t("executeCalldataHelp", { value: result.value.toString() })}
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-[12px] p-4">
            <div className="text-xs font-semibold text-blue-400 mb-2">{t("workflowTitle")}</div>
            {result.kind === "compound" ? (
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>{t("workflowStep1")}</li>
                <li>{t("workflowStep2")}</li>
                <li>{t("workflowStep3")}</li>
                <li>{t("workflowStep4")}</li>
              </ol>
            ) : (
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>{t("workflowOzStep1")}</li>
                <li>{t("workflowOzStep2")}</li>
                <li>{t("workflowOzStep3")}</li>
                <li>{t("workflowOzStep4")}</li>
              </ol>
            )}
          </div>

          {/* Formula Display */}
          <div className="bg-[var(--color-gray-0)] rounded-[12px] border border-border p-4 space-y-2">
            <div className="text-xs font-semibold text-blue-400 mb-1">{t("parametersTitle")}</div>
            {result.kind === "compound" ? (
              <div className="text-xs font-mono text-muted-foreground space-y-1">
                <div>ETA = currentTimestamp + delay + margin</div>
                <div>call = bytes4(keccak256(signature)) ‖ data</div>
                <div>txHash = keccak256(abi.encode(target, value, signature, data, eta))</div>
                <div>executeWindow = [ETA, ETA + gracePeriod]</div>
              </div>
            ) : (
              <div className="text-xs font-mono text-muted-foreground space-y-1">
                <div>readyAt = block.timestamp(schedule) + delay</div>
                <div>id = keccak256(abi.encode(target, value, data, predecessor, salt))</div>
              </div>
            )}
          </div>

          <Button onClick={handleReset} className="w-full">
            {t("resetButton")}
          </Button>
        </div>
      )}
    </div>
  );
}

export const timelockTransactionBuilderConfig: ToolConfig = {
  id: "timelock-transaction-builder",
  name: "Timelock Transaction Builder",
  description: "Generate queue and execute data for timelock-controlled governance transactions",
  category: "web3",
  component: TimelockTransactionBuilderTool,
  codeSnippet: `// npm install viem

import { encodeAbiParameters, encodeFunctionData, parseAbi, parseEther, toFunctionSelector } from 'viem';

const compoundTimelockAbi = parseAbi([
  'function queueTransaction(address target, uint256 value, string signature, bytes data, uint256 eta) returns (bytes32)',
  'function executeTransaction(address target, uint256 value, string signature, bytes data, uint256 eta) payable returns (bytes)',
]);

const timelockControllerAbi = parseAbi([
  'function schedule(address target, uint256 value, bytes data, bytes32 predecessor, bytes32 salt, uint256 delay)',
  'function execute(address target, uint256 value, bytes payload, bytes32 predecessor, bytes32 salt) payable',
]);

const target = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const signature = 'transfer(address,uint256)';
const args = ['0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', 1_000_000n] as const;
const value = parseEther('0'); // wei
const delay = 2n * 24n * 3600n; // the timelock's delay, in seconds

// Compound Timelock: data is ONLY the encoded arguments, because the timelock
// prepends bytes4(keccak256(signature)) itself. Add a margin to the ETA so the
// queue transaction does not revert when it is mined later than now.
const data = encodeAbiParameters([{ type: 'address' }, { type: 'uint256' }], args);
const margin = 10n * 60n;
const eta = BigInt(Math.floor(Date.now() / 1000)) + delay + margin;
const queueCalldata = encodeFunctionData({
  abi: compoundTimelockAbi,
  functionName: 'queueTransaction',
  args: [target, value, signature, data, eta],
});

// OpenZeppelin TimelockController: data is the FULL calldata (selector + args)
// and the delay is relative, so there is no ETA.
const fullCalldata = \`\${toFunctionSelector(signature)}\${data.slice(2)}\` as const;
const zero = \`0x\${'00'.repeat(32)}\` as const;
const scheduleCalldata = encodeFunctionData({
  abi: timelockControllerAbi,
  functionName: 'schedule',
  args: [target, value, fullCalldata, zero, zero, delay],
});

console.log({ eta, queueCalldata, scheduleCalldata });
`,
  sections: [
    {
      title: "What is a Timelock?",
      content:
        "A Timelock contract is a governance mechanism that enforces a delay between proposing and executing transactions. This gives the community time to review and potentially veto malicious actions.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Timelock Workflow</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li>Queue: Propose a transaction with future execution time (ETA)</li>
            <li>Delay: Wait for minimum delay period (typically 2-7 days)</li>
            <li>Execute: Execute the transaction after ETA within grace period</li>
            <li>Cancel: Can be cancelled before execution by admin</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Compound Timelock vs TimelockController</h4>
          <p className="text-sm mb-4">Compound&apos;s Timelock takes a signature, the encoded arguments and an absolute ETA, and prepends the selector itself. OpenZeppelin&apos;s TimelockController takes the full calldata and a relative delay. This tool builds the queue (or schedule) and execute calldata for both.</p>

          <h4 className="text-base font-semibold mb-2">Security Benefits</h4>
          <p className="text-sm">Timelocks provide transparency and security for DeFi protocols. Users can monitor queued transactions and exit positions if they disagree with proposed changes before they take effect.</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Aave Parameter Update",
      content: `Target: 0x464C71f6c2F760DdA6093dCB91C24c39e5d6e18c
(Aave Governance)
Function: propose(...)
Delay: 1 day (after voting)`,
      type: "code",
    },
    {
      title: "Compound Interest Rate Change",
      content: `Target: 0x6d903f6003cca6255d85a0ab1e340961c0632049
(Compound Governor Bravo)
Function: executeTransaction(...)
Delay: 2 days`,
      type: "code",
    },
    {
      title: "OpenZeppelin Timelock Usage",
      content: `Target: 0xe8FdA5c7d3bBf167dB058e91C147e9e76e7F49d0
(Timelock Controller)
Function: execute(target, value, data, predecessor, salt)
Delay: 3 days minimum`,
      type: "code",
    },
  ],
  references: [
    {
      title: "Compound Timelock",
      url: "https://docs.compound.finance/v2/governance/#timelock",
    },
    {
      title: "OpenZeppelin TimelockController",
      url: "https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController",
    },
    {
      title: "Governance Best Practices",
      url: "https://ethereum.org/en/developers/docs/governance/",
    },
  ],
};
