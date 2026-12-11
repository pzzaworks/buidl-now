"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { getAddress } from "viem";
import {
  computeCreate2Address,
  Create2InputError,
  hashInitCode,
  normalizeInitCodeHash,
  normalizeSalt,
} from "@/lib/web3/create2";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";

export function Create2AddressPredictorTool() {
  const t = useTranslations("toolUI.create2-address-predictor");
  const locale = useLocale();
  const [deployerAddress, setDeployerAddress] = useState("");
  const [salt, setSalt] = useState("");
  const [initCode, setInitCode] = useState("");
  const [initCodeHash, setInitCodeHash] = useState("");
  const [useInitCodeHash, setUseInitCodeHash] = useState(false);
  const [predictedAddress, setPredictedAddress] = useState("");
  const [calculationSteps, setCalculationSteps] = useState<string[]>([]);
  const [error, setError] = useState("");

  // Vanity mode
  const [vanityMode, setVanityMode] = useState(false);
  const [vanityPrefix, setVanityPrefix] = useState("");
  const [vanitySearching, setVanitySearching] = useState(false);
  const [vanityResult, setVanityResult] = useState<{ salt: string; address: string } | null>(null);

  // Maps a validation error of the CREATE2 helpers to this tool's UI strings.
  const inputErrorMessage = (error: unknown, fallbackKey: string): string => {
    if (error instanceof Create2InputError) {
      if (error.code === "saltInvalid") return t("errorSaltBytes");
      if (error.code === "initCodeHashInvalid") return t("initCodeHashHelp");
      return t("errorInitCodeHex");
    }
    return error instanceof Error ? error.message : t(fallbackKey);
  };

  // The init code hash from whichever input is active.
  const resolveInitCodeHash = (): `0x${string}` => {
    if (useInitCodeHash) {
      return normalizeInitCodeHash(initCodeHash);
    }
    if (!initCode.trim()) {
      throw new Error(t("errorInitCodeRequired"));
    }
    return hashInitCode(initCode);
  };

  const calculateAddress = () => {
    try {
      setError("");
      setCalculationSteps([]);
      setPredictedAddress("");

      const validDeployer = getAddress(deployerAddress.trim());
      const saltBytes = normalizeSalt(salt);
      const codeHash = resolveInitCodeHash();

      const steps: string[] = [];
      if (!useInitCodeHash) {
        const code = initCode.trim();
        steps.push(`Init Code: ${code.length > 66 ? `${code.slice(0, 66)}...` : code}`);
      }
      steps.push(`Init Code Hash: ${codeHash}`);
      steps.push(`Deployer: ${validDeployer}`);
      steps.push(`Salt: ${saltBytes}`);

      // address = keccak256(0xff ++ deployer ++ salt ++ keccak256(initCode))[12:]
      const result = computeCreate2Address({
        deployer: validDeployer,
        salt: saltBytes,
        initCodeHash: codeHash,
      });

      steps.push(`${t("stepPacked")}: 0xff ++ deployer ++ salt ++ initCodeHash (${t("stepByteCount", { count: 85 })})`);
      steps.push(`${t("stepPackedResult")}: ${result.preimage}`);
      steps.push(`Keccak256(packed): ${result.hash}`);
      steps.push(`${t("stepLast20Bytes")}: ${result.address}`);

      setPredictedAddress(result.address);
      setCalculationSteps(steps);
    } catch (e) {
      setError(inputErrorMessage(e, "errorCalculationFailed"));
      setPredictedAddress("");
      setCalculationSteps([]);
    }
  };

  const searchVanityAddress = async () => {
    if (!deployerAddress || !vanityPrefix) {
      setError(t("errorMissingVanityInput"));
      return;
    }

    if (!/^[0-9a-fA-F]+$/.test(vanityPrefix)) {
      setError(t("errorPrefixHex"));
      return;
    }

    try {
      setVanitySearching(true);
      setError("");
      setVanityResult(null);

      const validDeployer = getAddress(deployerAddress.trim());
      const targetPrefix = vanityPrefix.toLowerCase();
      const codeHash = resolveInitCodeHash();

      // Tries salts 0, 1, 2, ... in order and stops at the first address whose
      // hex starts with the prefix; capped so the browser stays responsive.
      const maxAttempts = 100000;
      let match: { salt: string; address: string } | null = null;

      for (let i = 0; i < maxAttempts; i++) {
        const saltBytes = normalizeSalt(String(i));
        const { address } = computeCreate2Address({
          deployer: validDeployer,
          salt: saltBytes,
          initCodeHash: codeHash,
        });

        if (address.slice(2).toLowerCase().startsWith(targetPrefix)) {
          match = { salt: saltBytes, address };
          break;
        }

        // Yield to the browser every 1000 attempts.
        if (i % 1000 === 0 && i > 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      if (match) {
        setVanityResult(match);
        setSalt(match.salt);
        setError("");
      } else {
        setError(t("errorNoVanityMatch", { attempts: maxAttempts.toLocaleString(locale) }));
      }
    } catch (e) {
      setError(inputErrorMessage(e, "errorVanityFailed"));
    } finally {
      setVanitySearching(false);
    }
  };

  const handleReset = () => {
    setDeployerAddress("");
    setSalt("");
    setInitCode("");
    setInitCodeHash("");
    setPredictedAddress("");
    setCalculationSteps([]);
    setError("");
    setVanityMode(false);
    setVanityPrefix("");
    setVanityResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="flex gap-2">
        <Button
          onClick={() => setVanityMode(false)}
          variant={!vanityMode ? "primary" : "secondary"}
          className="flex-1"
        >
          {t("calculateAddress")}
        </Button>
        <Button
          onClick={() => setVanityMode(true)}
          variant={vanityMode ? "primary" : "secondary"}
          className="flex-1"
        >
          {t("vanityMode")}
        </Button>
      </div>

      {/* Input Section */}
      <div>
        <Label className="mb-2 block text-sm">{t("deployerAddressLabel")}</Label>
        <Input
          value={deployerAddress}
          onChange={(e) => setDeployerAddress(e.target.value)}
          placeholder="0x1F98431c8aD98523631AE4a59f267346ea31F984"
          className="font-mono text-sm mb-2"
        />
        <div className="text-xs text-muted-foreground mb-4">
          {t("deployerHelp")}
        </div>

        {!vanityMode && (
          <>
            <Label className="mb-2 block text-sm">{t("saltLabel")}</Label>
            <Input
              value={salt}
              onChange={(e) => setSalt(e.target.value)}
              placeholder={t("saltPlaceholder")}
              className="font-mono text-sm mb-2"
            />
            <div className="text-xs text-muted-foreground mb-4">
              {t("saltHelp")}
            </div>
          </>
        )}

        {vanityMode && (
          <>
            <Label className="mb-2 block text-sm">{t("vanityPrefixLabel")}</Label>
            <Input
              value={vanityPrefix}
              onChange={(e) => setVanityPrefix(e.target.value)}
              placeholder="dead"
              className="font-mono text-sm mb-2"
            />
            <div className="text-xs text-muted-foreground mb-4">
              {t("vanityPrefixHelp")}
            </div>
          </>
        )}

        <div className="mb-4">
          <Checkbox
            id="useHash"
            checked={useInitCodeHash}
            onChange={(e) => setUseInitCodeHash(e.target.checked)}
            label={t("useInitCodeHashLabel")}
          />
        </div>

        {useInitCodeHash ? (
          <>
            <Label className="mb-2 block text-sm">{t("initCodeHashLabel")}</Label>
            <Input
              value={initCodeHash}
              onChange={(e) => setInitCodeHash(e.target.value)}
              placeholder="0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef"
              className="font-mono text-sm mb-2"
            />
            <div className="text-xs text-muted-foreground mb-2">
              {t("initCodeHashHelp")}
            </div>
          </>
        ) : (
          <>
            <Label className="mb-2 block text-sm">{t("initCodeLabel")}</Label>
            <Textarea
              value={initCode}
              onChange={(e) => setInitCode(e.target.value)}
              placeholder="0x608060405234801561001057600080fd5b50..."
              className="font-mono text-sm min-h-[100px] mb-2"
            />
            <div className="text-xs text-muted-foreground mb-2">
              {t("initCodeHelp")}
            </div>
          </>
        )}

        <div className="flex gap-2">
          {!vanityMode ? (
            <Button onClick={calculateAddress} variant="primary" className="flex-1">
              {t("calculateAddress")}
            </Button>
          ) : (
            <Button onClick={searchVanityAddress} variant="primary" className="flex-1" disabled={vanitySearching}>
              {vanitySearching ? t("searching") : t("findVanitySalt")}
            </Button>
          )}
          <Button onClick={handleReset}>
            {t("reset")}
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1"><MdClose className="w-4 h-4" /> {error}</div>
        </div>
      )}

      {/* Vanity Result */}
      {vanityResult && (
        <div className="p-4 rounded-[12px] border border-green-500/30 bg-[var(--color-green-50)]">
          <Label className="mb-2 block text-sm font-semibold text-[var(--color-green-500)]">
            {t("vanityFound")}
          </Label>
          <div className="space-y-2">
            <Input
              label={t("saltResultLabel")}
              value={vanityResult.salt}
              readOnly
              showCopy
              className="font-mono text-sm"
            />
            <Input
              label={t("addressResultLabel")}
              value={vanityResult.address}
              readOnly
              showCopy
              className="font-mono text-sm"
            />
          </div>
        </div>
      )}

      {/* Output Section */}
      {predictedAddress && (
        <>
          <Input
            label={t("predictedAddressLabel")}
            value={predictedAddress}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-3 block text-sm">{t("calculationStepsLabel")}</Label>
            <div className="space-y-2">
              {calculationSteps.map((step, index) => (
                <div key={index} className="text-xs font-mono text-muted-foreground break-all">
                  {index + 1}. {step}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("formulaLabel")}</Label>
            <Code language="javascript">
{`// The CREATE2 address is calculated as:
address = keccak256(0xff ++ deployer ++ salt ++ keccak256(initCode))[12:]

// Where:
// - 0xff is a constant prefix (1 byte)
// - deployer is the factory contract address (20 bytes)
// - salt is a user-provided value (32 bytes)
// - keccak256(initCode) is the hash of the initialization code (32 bytes)
// - [12:] takes the last 20 bytes as the address`}
            </Code>
          </div>

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("deploySolidityLabel")}</Label>
            <Code language="solidity">
{`contract Factory {
    event Deployed(address addr, bytes32 salt);

    function deploy(bytes32 salt, bytes memory bytecode)
        external
        returns (address)
    {
        address addr;
        assembly {
            addr := create2(
                0,                    // value (ETH to send)
                add(bytecode, 0x20),  // bytecode start
                mload(bytecode),      // bytecode length
                salt                  // salt
            )
        }
        require(addr != address(0), "Deploy failed");

        emit Deployed(addr, salt);
        return addr;
    }

    // Predict address before deployment
    function getAddress(bytes32 salt, bytes memory bytecode)
        external
        view
        returns (address)
    {
        bytes32 hash = keccak256(
            abi.encodePacked(
                bytes1(0xff),
                address(this),
                salt,
                keccak256(bytecode)
            )
        );
        return address(uint160(uint256(hash)));
    }
}`}
            </Code>
          </div>
        </>
      )}
    </div>
  );
}

export const create2AddressPredictorConfig: ToolConfig = {
  id: "create2-address-predictor",
  name: "CREATE2 Address Predictor",
  description: "Calculate deterministic contract addresses using CREATE2 opcode before deployment",
  category: "web3",
  component: Create2AddressPredictorTool,
  sections: [
    {
      title: "What is CREATE2?",
      content:
        "CREATE2 is an Ethereum opcode that allows you to deploy smart contracts to deterministic addresses. Unlike CREATE (which generates addresses based on sender and nonce), CREATE2 generates addresses based on the deployer address, a salt, and the contract bytecode. This enables you to know the contract address before deployment.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            The CREATE2 address is calculated using the formula:
          </p>
          <div className="mb-4">
            <Code language="javascript">
{`address = keccak256(0xff ++ deployer ++ salt ++ keccak256(initCode))[12:]`}
            </Code>
          </div>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li><strong>0xff</strong> - Constant prefix to distinguish from CREATE</li>
            <li><strong>deployer</strong> - Address of the factory contract deploying the new contract</li>
            <li><strong>salt</strong> - 32-byte value chosen by deployer for determinism</li>
            <li><strong>keccak256(initCode)</strong> - Hash of the contract creation bytecode</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Use Cases</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Counterfactual deployment - interact with contracts before they exist</li>
            <li>Cross-chain same-address deployment for multi-chain protocols</li>
            <li>Vanity addresses - create memorable contract addresses</li>
            <li>State channels and payment channels that may never be deployed on-chain</li>
            <li>Upgradeability patterns with deterministic proxy addresses</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Vanity Mode</h4>
          <p className="text-sm">
            Vanity mode searches for salt values that produce contract addresses with your desired prefix. Note that longer prefixes require exponentially more computation time. For browser-based searching, prefixes of 3-4 characters are recommended.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "EIP-1014 example 0",
      content: `Deployer: 0x0000000000000000000000000000000000000000
Salt: 0x0000000000000000000000000000000000000000000000000000000000000000
Init Code: 0x00
→ 0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38`,
      type: "code",
    },
    {
      title: "EIP-1014 example 2 (non-zero salt)",
      content: `Deployer: 0xdeadbeef00000000000000000000000000000000
Salt: 0x000000000000000000000000feed000000000000000000000000000000000000
Init Code: 0x00
→ 0xD04116cDd17beBE565EB2422F2497E06cC1C9833`,
      type: "code",
    },
    {
      title: "EIP-1014 example 4 (decimal-style salt)",
      content: `Deployer: 0x00000000000000000000000000000000deadbeef
Salt: 0x00000000000000000000000000000000000000000000000000000000cafebabe (or the decimal 3405691582)
Init Code: 0xdeadbeef
→ 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7`,
      type: "code",
    },
  ],
  codeSnippet: `// npm install viem

import { getContractAddress, keccak256 } from 'viem';

// EIP-1014 example 4
const address = getContractAddress({
  opcode: 'CREATE2',
  from: '0x00000000000000000000000000000000deadbeef',
  salt: '0x00000000000000000000000000000000000000000000000000000000cafebabe',
  bytecode: '0xdeadbeef', // creation code, constructor arguments included
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7

// Same result from a precomputed init code hash
const sameAddress = getContractAddress({
  opcode: 'CREATE2',
  from: '0x00000000000000000000000000000000deadbeef',
  salt: '0x00000000000000000000000000000000000000000000000000000000cafebabe',
  bytecodeHash: keccak256('0xdeadbeef'),
});`,
  references: [
    {
      title: "EIP-1014: Skinny CREATE2",
      url: "https://eips.ethereum.org/EIPS/eip-1014",
    },
    {
      title: "OpenZeppelin CREATE2 Library",
      url: "https://docs.openzeppelin.com/contracts/4.x/api/utils#Create2",
    },
    {
      title: "EIP-2470: Singleton Factory",
      url: "https://eips.ethereum.org/EIPS/eip-2470",
    },
  ],
};
