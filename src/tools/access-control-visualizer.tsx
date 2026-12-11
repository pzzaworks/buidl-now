"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { createPublicClient, getAddress, http, isAddress, type Address } from "viem";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";
import {
  AccessControlInputError,
  NoContractCodeError,
  analyzeAbi,
  analyzeAddress,
  parseAbiJson,
  type AccessControlReader,
  type AccessControlResult,
  type OnChainAccessControl,
} from "@/lib/web3/access-control";

// A public, keyless Ethereum mainnet endpoint as the starting value; any other
// EVM chain works by pasting that chain's RPC URL. Requests go from the browser
// straight to the URL in the field.
const defaultRpcUrl = "https://ethereum-rpc.publicnode.com";

// Standard names of the proxy patterns (not translated: they are spec names).
// The custom implementation() pattern has no spec name; its label comes from the
// catalog (`proxyKindCustom`).
const proxyKindLabels: Record<OnChainAccessControl["proxyKind"], string> = {
  erc1167: "ERC-1167 minimal proxy",
  eip1967: "EIP-1967 proxy",
  "eip1967-beacon": "EIP-1967 beacon proxy",
  eip1822: "EIP-1822 (UUPS, PROXIABLE slot)",
  "implementation-function": "",
  zos: "OpenZeppelin AdminUpgradeabilityProxy (zos slot)",
  "not-a-proxy": "",
  "no-code": "",
};

/** An RPC-backed reader for the address mode. */
function rpcReader(rpcUrl: string): AccessControlReader {
  const client = createPublicClient({ transport: http(rpcUrl) });
  return {
    getCode: (address) => client.getCode({ address }),
    getStorageAt: (address, slot) => client.getStorageAt({ address, slot }),
    callImplementation: async (address) => {
      try {
        return await client.readContract({
          address,
          abi: [
            {
              name: "implementation",
              type: "function",
              stateMutability: "view",
              inputs: [],
              outputs: [{ type: "address" }],
            },
          ] as const,
          functionName: "implementation",
        });
      } catch {
        return undefined;
      }
    },
    call: async (address, data) => {
      try {
        const { data: output } = await client.call({ to: address, data });
        return output;
      } catch {
        return undefined;
      }
    },
  };
}

function AddressRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-mono break-all">{value}</div>
    </div>
  );
}

export function AccessControlVisualizerTool() {
  const t = useTranslations("toolUI.access-control-visualizer");
  const [mode, setMode] = useState<"abi" | "address">("abi");
  const [abiInput, setAbiInput] = useState("");
  const [contractAddress, setContractAddress] = useState("");
  const [rpcUrl, setRpcUrl] = useState(defaultRpcUrl);
  const [result, setResult] = useState<AccessControlResult | null>(null);
  const [onChain, setOnChain] = useState<OnChainAccessControl | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeFromAddress = async () => {
    if (!contractAddress.trim() || !rpcUrl.trim()) {
      throw new Error(t("errorAddressRpc"));
    }
    if (!isAddress(contractAddress.trim(), { strict: false })) {
      throw new Error(t("errorInvalidAddress"));
    }
    let url: URL;
    try {
      url = new URL(rpcUrl.trim());
    } catch {
      throw new Error(t("errorRpcUrl"));
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error(t("errorRpcUrl"));
    }
    const address: Address = getAddress(contractAddress.trim());
    try {
      return await analyzeAddress(rpcReader(url.toString()), address);
    } catch (e) {
      if (e instanceof NoContractCodeError) throw new Error(t("errorNoCode"));
      throw new Error(t("errorRpcFailed", { message: e instanceof Error ? e.message.split("\n")[0] : "" }));
    }
  };

  const handleAnalyze = async () => {
    setError("");
    setResult(null);
    setOnChain(null);
    setLoading(true);

    try {
      if (mode === "address") {
        const analysis = await analyzeFromAddress();
        setResult(analysis.result);
        setOnChain(analysis.onChain);
        return;
      }
      if (!abiInput.trim()) {
        throw new Error(t("errorProvideAbi"));
      }
      try {
        setResult(analyzeAbi(parseAbiJson(abiInput)));
      } catch (e) {
        if (e instanceof AccessControlInputError) throw new Error(t("errorInvalidAbi"));
        throw e;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAbiInput("");
    setContractAddress("");
    setRpcUrl(defaultRpcUrl);
    setResult(null);
    setOnChain(null);
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div>
        <Label className="mb-2 block text-sm">{t("inputMode")}</Label>
        <div className="flex gap-2">
          <Button
            onClick={() => setMode("abi")}
            variant={mode === "abi" ? "primary" : "secondary"}
            className="flex-1"
          >
            {t("directAbi")}
          </Button>
          <Button
            onClick={() => setMode("address")}
            variant={mode === "address" ? "primary" : "secondary"}
            className="flex-1"
          >
            {t("contractAddress")}
          </Button>
        </div>
      </div>

      {mode === "abi" ? (
        <div>
          <Label className="mb-2 block text-sm">{t("contractAbiJson")}</Label>
          <Textarea
            value={abiInput}
            onChange={(e) => setAbiInput(e.target.value)}
            placeholder='[{"type":"function","name":"hasRole","inputs":[...],...}]'
            className="font-mono text-xs min-h-[200px]"
          />
        </div>
      ) : (
        <>
          <div>
            <Label className="mb-2 block text-sm">{t("contractAddress")}</Label>
            <Input
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              placeholder="0x..."
              className="font-mono text-sm"
            />
          </div>
          <div>
            <Label className="mb-2 block text-sm">{t("rpcUrlLabel")}</Label>
            <Input
              value={rpcUrl}
              onChange={(e) => setRpcUrl(e.target.value)}
              placeholder={defaultRpcUrl}
              className="font-mono text-sm"
            />
            <div className="text-xs text-muted-foreground mt-1">{t("rpcNote")}</div>
          </div>
          <div className="text-xs text-muted-foreground">{t("addressModeNote")}</div>
        </>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <Button onClick={handleAnalyze} variant="primary" className="flex-1" disabled={loading}>
          {loading ? t("analyzing") : t("analyzeAccessControl")}
        </Button>
        <Button onClick={handleReset}>
          {t("reset")}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium break-words">{error}</div>
        </div>
      )}

      {/* On-chain state (address mode) */}
      {onChain && (
        <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)] space-y-3">
          <Label className="text-sm block">{t("onChainState")}</Label>
          <AddressRow
            label={t("proxyLabel")}
            value={
              onChain.proxyKind === "implementation-function"
                ? t("proxyKindCustom")
                : proxyKindLabels[onChain.proxyKind] || t("notAProxy")
            }
          />
          {onChain.implementation && (
            <AddressRow label={t("implementationLabel")} value={onChain.implementation} />
          )}
          {onChain.proxyAdmin && <AddressRow label={t("proxyAdminLabel")} value={onChain.proxyAdmin} />}
          {onChain.owner && <AddressRow label={t("ownerLabel")} value={onChain.owner} />}
          {onChain.pendingOwner && (
            <AddressRow label={t("pendingOwnerLabel")} value={onChain.pendingOwner} />
          )}
          {onChain.defaultAdmin && (
            <AddressRow label={t("defaultAdminLabel")} value={onChain.defaultAdmin} />
          )}
          {onChain.paused !== undefined && (
            <AddressRow label={t("pausedLabel")} value={String(onChain.paused)} />
          )}
          {onChain.roles.map((role) => (
            <div key={role.id} className="text-sm">
              <div className="font-mono font-semibold">{role.name}</div>
              <div className="font-mono text-xs text-muted-foreground break-all">{role.id}</div>
              {role.adminId && (
                <div className="text-xs mt-1">
                  {t("adminPrefix")} <span className="font-mono">{role.adminName ?? role.adminId}</span>
                </div>
              )}
              {role.memberCount !== undefined && (
                <div className="text-xs mt-1">
                  {t("roleMembers", { count: Number(role.memberCount) })}
                  {role.members?.map((member) => (
                    <div key={member} className="font-mono break-all">{member}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="text-sm">
            <div className="text-xs text-muted-foreground">{t("detectedFunctions")}</div>
            {onChain.detectedFunctions.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-1">
                {onChain.detectedFunctions.map((name) => (
                  <span
                    key={name}
                    className="text-xs font-mono bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px] border border-[var(--color-gray-200)]"
                  >
                    {name}()
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs">{t("noKnownFunctions")}</div>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Access Control Type */}
          <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
            <Label className="text-sm mb-2 block">{t("accessControlType")}</Label>
            <div className="text-base font-bold text-blue-400">{result.type}</div>
          </div>

          {/* Security Warnings */}
          {result.warnings.length > 0 && (
            <div className="p-4 rounded-[12px] border bg-yellow-500/10 border-yellow-500/30">
              <Label className="text-sm mb-3 block text-yellow-400 font-semibold">
                {t("securityWarnings")}
              </Label>
              <ul className="space-y-2">
                {result.warnings.map((warning, idx) => (
                  <li key={idx} className="text-sm text-yellow-400 flex items-start gap-2">
                    <span className="text-yellow-500 mt-0.5">⚠</span>
                    <span>{warning.key === "warningStateChanging" ? t(warning.key, { count: warning.count }) : t(warning.key)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Role Hierarchy */}
          {result.hierarchy.length > 0 && (
            <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
              <Label className="text-sm mb-3 block">{t("roleHierarchy")}</Label>
              <div className="space-y-2">
                {result.hierarchy.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-[12px] bg-[var(--color-gray-0)] border border-[var(--color-gray-200)]"
                    style={{ marginLeft: `${item.level * 20}px` }}
                  >
                    <div className="flex-1">
                      <div className="font-mono text-sm font-semibold text-blue-400">
                        {item.role}
                      </div>
                      {item.admin !== "None" && (
                        <div className="text-xs text-gray-400 mt-1">
                          {t("adminPrefix")} {item.admin}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">{t("level", { level: item.level })}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Roles and Functions */}
          {result.roles.length > 0 && (
            <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
              <Label className="text-sm mb-3 block">{t("rolesAndFunctions")}</Label>
              <div className="space-y-4">
                {result.roles.map((role, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-[12px] bg-[var(--color-gray-0)] border border-[var(--color-gray-200)]"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-mono text-sm font-semibold text-[var(--color-green-500)]">
                          {role.name}
                        </div>
                        <div className="font-mono text-xs text-gray-500 mt-1">
                          {role.identifier}
                        </div>
                      </div>
                      {role.adminRole && (
                        <div className="text-xs text-gray-400 bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px]">
                          {t("adminPrefix")} {role.adminRole}
                        </div>
                      )}
                    </div>
                    {role.functions.length > 0 && (
                      <div className="mt-3">
                        <div className="text-xs text-gray-400 mb-2">{t("protectedFunctions")}</div>
                        <div className="flex flex-wrap gap-2">
                          {role.functions.map((func, funcIdx) => (
                            <span
                              key={funcIdx}
                              className="text-xs font-mono bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px] text-gray-300"
                            >
                              {func}()
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Public Admin Functions */}
          {result.publicAdminFunctions.length > 0 && (
            <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
              <Label className="text-sm mb-3 block">{t("stateChangingFunctions")}</Label>
              <div className="text-xs text-gray-400 mb-3">
                {t("verifyAccessControl")}
              </div>
              <div className="flex flex-wrap gap-2">
                {result.publicAdminFunctions.map((func, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-mono bg-orange-500/10 border border-orange-500/30 text-orange-400 px-2 py-1 rounded-[12px]"
                  >
                    {func}()
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const accessControlVisualizerConfig: ToolConfig = {
  id: "access-control-visualizer",
  name: "Access Control Visualizer",
  description: "Visualize and analyze smart contract access control patterns and role hierarchies",
  category: "web3",
  component: AccessControlVisualizerTool,
  sections: [
    {
      title: "What is Access Control?",
      content:
        "Access control restricts who can call certain functions in a smart contract. Common patterns include Ownable (single owner), AccessControl (role-based), and custom role systems.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Access control uses modifiers and mapping structures to check caller permissions before executing functions. Roles are represented as bytes32 identifiers, and each address can have multiple roles. Admin roles can grant or revoke roles, creating hierarchical permission systems.
          </p>

          <h4 className="text-base font-semibold mb-2">OpenZeppelin AccessControl</h4>
          <p className="text-sm mb-4">
            OpenZeppelin&apos;s AccessControl provides a role-based access control mechanism with role hierarchies. Each role has an admin role that can grant/revoke that role to addresses.
          </p>

          <h4 className="text-base font-semibold mb-2">Role Hierarchy</h4>
          <p className="text-sm mb-4">
            DEFAULT_ADMIN_ROLE is typically the top-level admin that can manage all other roles. Other common roles include MINTER_ROLE, PAUSER_ROLE, BURNER_ROLE, and UPGRADER_ROLE.
          </p>

          <h4 className="text-base font-semibold mb-2">Security Best Practices</h4>
          <p className="text-sm">
            Always use access control for privileged functions, prefer role-based over single owner for flexibility, use two-step ownership transfer, and carefully consider renounceOwnership implications.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "USDC Token (0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)",
      content: "ERC20 with master minter pattern. Verify master minter role controls mint/burn/pause functions on Ethereum mainnet.",
      type: "text",
    },
    {
      title: "Compound cToken (0x39AA39c021dfbaE8fAc545936693ac917d5E7563)",
      content: "ERC20Upgradeable with admin role. Check role hierarchy for implementation upgrades and function access control.",
      type: "text",
    },
    {
      title: "OpenZeppelin Reference Implementation",
      content: "Standard roles: DEFAULT_ADMIN_ROLE (top), MINTER_ROLE, PAUSER_ROLE, BURNER_ROLE, UPGRADER_ROLE with proper hierarchy.",
      type: "text",
    },
  ],
  codeSnippet: `// npm install viem
// Read access control state over plain JSON-RPC (no explorer API key).

import { createPublicClient, http, keccak256, parseAbi, toFunctionSelector, toHex, zeroHash } from 'viem';

const client = createPublicClient({ transport: http('https://ethereum-rpc.publicnode.com') });
const contract = '0x...'; // contract address

const abi = parseAbi([
  'function owner() view returns (address)',
  'function hasRole(bytes32 role, address account) view returns (bool)',
  'function getRoleAdmin(bytes32 role) view returns (bytes32)',
  'function getRoleMemberCount(bytes32 role) view returns (uint256)',
]);

// Selectors the dispatcher compares calldata against appear as PUSH4 constants.
const code = (await client.getCode({ address: contract })) ?? '0x';
const has = (signature: string) =>
  code.toLowerCase().includes('63' + toFunctionSelector(signature).slice(2));

if (has('function owner()')) {
  console.log('owner:', await client.readContract({ address: contract, abi, functionName: 'owner' }));
}

const MINTER_ROLE = keccak256(toHex('MINTER_ROLE'));
if (has('function getRoleAdmin(bytes32)')) {
  const admin = await client.readContract({
    address: contract, abi, functionName: 'getRoleAdmin', args: [MINTER_ROLE],
  });
  console.log('MINTER_ROLE admin is DEFAULT_ADMIN_ROLE:', admin === zeroHash);
}`,
  references: [
    {
      title: "OpenZeppelin AccessControl",
      url: "https://docs.openzeppelin.com/contracts/5.x/access-control",
    },
    {
      title: "Ownable Pattern",
      url: "https://docs.openzeppelin.com/contracts/5.x/api/access#Ownable",
    },
  ],
};
