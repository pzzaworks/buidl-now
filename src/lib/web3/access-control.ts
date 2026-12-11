import {
  decodeFunctionResult,
  encodeFunctionData,
  keccak256,
  parseAbi,
  toFunctionSelector,
  toHex,
  zeroHash,
  type Abi,
  type AbiFunction,
  type Address,
  type Hex,
} from "viem";
import { addressFromWord, detectProxy, type ProxyKind, type ProxyReader } from "./proxy-detection";

// Access control analysis of a contract, from a pasted ABI or from a deployed
// address read over JSON-RPC alone (no explorer API key):
// - ABI mode applies name heuristics to the functions of the ABI;
// - address mode follows the proxy to its implementation (EIP-1967, EIP-1822,
//   ERC-1167, beacon, the pre-EIP-1967 OpenZeppelin slot), lists which known
//   access control functions the runtime bytecode dispatches to (their 4-byte
//   selectors appear as PUSH immediates in Solidity's dispatcher), runs the same
//   analysis on that list, and reads the live state: owner, pending owner,
//   default admin, role admins and, for AccessControlEnumerable, role members.

/** The fields of an ABI entry the analysis reads; pasted ABIs may carry more. */
export interface AbiEntry {
  type: string;
  name?: string;
  stateMutability?: string;
  inputs?: { name?: string; type?: string }[];
}

export type AccessControlType = "AccessControl" | "Ownable" | "Roles" | "Unknown";

export interface Role {
  name: string;
  identifier: string;
  adminRole?: string;
  functions: string[];
}

export interface RoleHierarchy {
  role: string;
  admin: string;
  level: number;
}

/** Warnings as message keys of toolUI.access-control-visualizer, translated by the page. */
export type AccessWarning =
  | { key: "warningNoAccessControl" }
  | { key: "warningStateChanging"; count: number }
  | { key: "warningSingleStep" }
  | { key: "warningRenounce" };

export interface AccessControlResult {
  type: AccessControlType;
  roles: Role[];
  hierarchy: RoleHierarchy[];
  warnings: AccessWarning[];
  publicAdminFunctions: string[];
}

export class AccessControlInputError extends Error {}

const defaultAdminRoleId = zeroHash;

/** Role ids of the conventional role names: bytes32 keccak256("MINTER_ROLE") and so on. */
export const knownRoleIds: Record<string, Hex> = {
  DEFAULT_ADMIN_ROLE: defaultAdminRoleId,
  MINTER_ROLE: keccak256(toHex("MINTER_ROLE")),
  PAUSER_ROLE: keccak256(toHex("PAUSER_ROLE")),
  BURNER_ROLE: keccak256(toHex("BURNER_ROLE")),
  UPGRADER_ROLE: keccak256(toHex("UPGRADER_ROLE")),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parses ABI JSON text into entries; throws AccessControlInputError when it is not an ABI array. */
export function parseAbiJson(text: string): AbiEntry[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AccessControlInputError("The ABI is not valid JSON.");
  }
  if (!Array.isArray(parsed)) {
    throw new AccessControlInputError("The ABI must be a JSON array of entries.");
  }
  return parsed.map((item, index) => {
    if (!isRecord(item) || typeof item.type !== "string") {
      throw new AccessControlInputError(`ABI entry ${index} has no "type".`);
    }
    const inputs = Array.isArray(item.inputs)
      ? item.inputs.filter(isRecord).map((input) => ({
          name: typeof input.name === "string" ? input.name : undefined,
          type: typeof input.type === "string" ? input.type : undefined,
        }))
      : undefined;
    return {
      type: item.type,
      name: typeof item.name === "string" ? item.name : undefined,
      stateMutability: typeof item.stateMutability === "string" ? item.stateMutability : undefined,
      inputs,
    };
  });
}

interface NamedFunction extends AbiEntry {
  name: string;
}

function functionsOf(abi: AbiEntry[]): NamedFunction[] {
  return abi.filter(
    (item): item is NamedFunction => item.type === "function" && typeof item.name === "string",
  );
}

function detectType(names: string[]): AccessControlType {
  if (names.includes("hasRole") && names.includes("getRoleAdmin")) return "AccessControl";
  if (names.includes("owner") && names.includes("transferOwnership")) return "Ownable";
  if (names.includes("hasRole")) return "Roles";
  return "Unknown";
}

function extractRoles(functions: NamedFunction[]): Role[] {
  const roles = new Map<string, Role>();
  const ensure = (role: Role) => {
    if (!roles.has(role.name)) roles.set(role.name, role);
    return roles.get(role.name);
  };

  for (const item of functions) {
    // onlyMinter()-style helpers name the role they guard.
    const roleMatch = item.name.match(/only([A-Z][a-zA-Z]*)/);
    if (roleMatch) {
      const roleName = `${roleMatch[1].toUpperCase()}_ROLE`;
      ensure({ name: roleName, identifier: roleName, functions: [] });
    }
    // Functions that take a role argument (grantRole(bytes32 role, ...) and the like).
    if (item.inputs?.some((input) => input.name?.toLowerCase().includes("role"))) {
      ensure({ name: "ROLE_BASED_ACCESS", identifier: "bytes32", functions: [] })?.functions.push(item.name);
    }
  }

  const names = functions.map((item) => item.name);
  const hasAccessControl = names.includes("hasRole") || names.includes("getRoleAdmin");
  if (hasAccessControl) {
    roles.set("DEFAULT_ADMIN_ROLE", {
      name: "DEFAULT_ADMIN_ROLE",
      identifier: defaultAdminRoleId,
      functions: ["grantRole", "revokeRole", "renounceRole"],
    });
  }
  if (names.includes("owner")) {
    roles.set("OWNER", {
      name: "OWNER",
      identifier: "address",
      functions: ["transferOwnership", "renounceOwnership"],
    });
  }

  const conventional: { role: string; matches: (name: string) => boolean }[] = [
    { role: "MINTER_ROLE", matches: (name) => name.includes("mint") && !name.includes("Minter") },
    { role: "PAUSER_ROLE", matches: (name) => name.includes("pause") },
    { role: "BURNER_ROLE", matches: (name) => name.includes("burn") },
    { role: "UPGRADER_ROLE", matches: (name) => name.includes("upgrade") },
  ];
  for (const item of functions) {
    for (const { role, matches } of conventional) {
      if (!matches(item.name)) continue;
      // Only an AccessControl contract has role admins; elsewhere (Ownable, custom
      // minter lists) the name groups the privileged functions without an admin.
      ensure({
        name: role,
        identifier: knownRoleIds[role],
        adminRole: hasAccessControl ? "DEFAULT_ADMIN_ROLE" : undefined,
        functions: [],
      })?.functions.push(item.name);
    }
  }

  return Array.from(roles.values());
}

export function buildHierarchy(roles: Role[]): RoleHierarchy[] {
  const byName = new Map(roles.map((role) => [role.name, role]));
  return roles
    .map((role) => {
      let level = 0;
      let current = role;
      const seen = new Set([role.name]);
      // A role can be its own admin (DEFAULT_ADMIN_ROLE is); stop on any cycle.
      while (current.adminRole && byName.has(current.adminRole) && !seen.has(current.adminRole)) {
        seen.add(current.adminRole);
        level++;
        current = byName.get(current.adminRole) as Role;
      }
      return { role: role.name, admin: role.adminRole ?? "None", level };
    })
    .sort((a, b) => b.level - a.level);
}

const isStateChanging = (item: NamedFunction) =>
  item.stateMutability !== "view" && item.stateMutability !== "pure";

const signatureOf = (item: NamedFunction) =>
  `${item.name}(${(item.inputs ?? []).map((input) => input.type ?? "").join(",")})`;

// OpenZeppelin's ERC20Burnable / ERC721Burnable entry points: they only burn the
// caller's own (or approved) tokens, so they need no access control.
const selfServiceBurns = new Set(["burn(uint256)", "burnFrom(address,uint256)"]);

const isPrivileged = (item: NamedFunction) =>
  ["mint", "burn", "pause", "upgrade", "withdraw"].some((word) => item.name.includes(word)) &&
  !selfServiceBurns.has(signatureOf(item));

// Membership functions of OpenZeppelin 2.x roles (isMinter, addPauser, ...).
const legacyRoleFunction = /^(is|add|remove|renounce)(Minter|Pauser|Burner|Admin|Operator|WhitelistAdmin|Whitelisted|Signer|Capper)$/;

/**
 * Whether the functions show an access control mechanism: an owner, role checks,
 * role-taking functions, onlyX helpers or OpenZeppelin 2.x role membership. The
 * conventional role groups (MINTER_ROLE for mint, ...) are only name groupings
 * and do not count: a lone mint() is exactly what the warning is about.
 */
function hasAccessControlMechanism(functions: NamedFunction[]): boolean {
  return functions.some(
    (item) =>
      ["owner", "hasRole", "getRoleAdmin", "defaultAdmin"].includes(item.name) ||
      /only[A-Z]/.test(item.name) ||
      legacyRoleFunction.test(item.name) ||
      (item.inputs ?? []).some((input) => input.name?.toLowerCase().includes("role")),
  );
}

function detectWarnings(functions: NamedFunction[]): AccessWarning[] {
  const warnings: AccessWarning[] = [];
  const names = functions.map((item) => item.name);

  if (functions.some(isPrivileged) && !hasAccessControlMechanism(functions)) {
    warnings.push({ key: "warningNoAccessControl" });
  }

  const setters = functions.filter(
    (item) =>
      isStateChanging(item) &&
      ["set", "change", "update"].some((word) => item.name.includes(word)),
  );
  if (setters.length > 5) {
    warnings.push({ key: "warningStateChanging", count: setters.length });
  }

  if (names.includes("transferOwnership") && !names.includes("acceptOwnership")) {
    warnings.push({ key: "warningSingleStep" });
  }
  if (names.includes("renounceOwnership")) {
    warnings.push({ key: "warningRenounce" });
  }
  return warnings;
}

function findPublicAdminFunctions(functions: NamedFunction[]): string[] {
  return functions
    .filter(
      (item) =>
        isStateChanging(item) &&
        ["set", "change", "update", "withdraw", "transfer", "grant", "revoke"].some((word) =>
          item.name.includes(word),
        ),
    )
    .map((item) => item.name);
}

/** Name-based access control analysis of an ABI. */
export function analyzeAbi(abi: AbiEntry[]): AccessControlResult {
  const functions = functionsOf(abi);
  const roles = extractRoles(functions);
  return {
    type: detectType(functions.map((item) => item.name)),
    roles,
    hierarchy: buildHierarchy(roles),
    warnings: detectWarnings(functions),
    publicAdminFunctions: findPublicAdminFunctions(functions),
  };
}

// Access control functions looked for in the bytecode. renounceRole keeps the
// same selector in OpenZeppelin 5 (where its second argument was renamed).
export const knownAccessControlAbi = parseAbi([
  "function owner() view returns (address)",
  "function pendingOwner() view returns (address)",
  "function transferOwnership(address newOwner)",
  "function acceptOwnership()",
  "function renounceOwnership()",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function getRoleAdmin(bytes32 role) view returns (bytes32)",
  "function grantRole(bytes32 role, address account)",
  "function revokeRole(bytes32 role, address account)",
  "function renounceRole(bytes32 role, address account)",
  "function getRoleMember(bytes32 role, uint256 index) view returns (address)",
  "function getRoleMemberCount(bytes32 role) view returns (uint256)",
  "function defaultAdmin() view returns (address)",
  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
  "function MINTER_ROLE() view returns (bytes32)",
  "function PAUSER_ROLE() view returns (bytes32)",
  "function BURNER_ROLE() view returns (bytes32)",
  "function UPGRADER_ROLE() view returns (bytes32)",
  "function paused() view returns (bool)",
  "function pause()",
  "function unpause()",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 amount)",
  "function burnFrom(address account, uint256 amount)",
  "function upgradeTo(address newImplementation)",
  "function upgradeToAndCall(address newImplementation, bytes data)",
]);

/**
 * Every value pushed by PUSH1..PUSH4 in `code`, left-padded to 4 bytes. The
 * walk skips push data, so bytes inside another push are not read as opcodes.
 * Solidity's dispatcher compares the calldata selector against PUSH4 constants
 * (shorter pushes when a selector starts with zero bytes).
 */
export function pushedSelectors(code: Hex): Set<string> {
  const bytes = code.slice(2);
  const found = new Set<string>();
  for (let i = 0; i < bytes.length; i += 2) {
    const opcode = parseInt(bytes.slice(i, i + 2), 16);
    if (opcode >= 0x60 && opcode <= 0x7f) {
      const size = opcode - 0x5f;
      if (size <= 4) {
        const data = bytes.slice(i + 2, i + 2 + size * 2);
        if (data.length === size * 2) found.add(`0x${data.padStart(8, "0").toLowerCase()}`);
      }
      i += size * 2;
    }
  }
  return found;
}

/** The known access control functions whose selectors the bytecode dispatches to. */
export function knownFunctionsInBytecode(code: Hex): AbiFunction[] {
  const selectors = pushedSelectors(code);
  return knownAccessControlAbi.filter((item) => selectors.has(toFunctionSelector(item)));
}

/** EIP-1967's predecessor: OpenZeppelin (zos) AdminUpgradeabilityProxy, used by USDC among others. */
export const zosImplementationSlot = keccak256(toHex("org.zeppelinos.proxy.implementation"));

/** Read access to one chain for the address mode (an RPC client or a test double). */
export interface AccessControlReader extends ProxyReader {
  /** eth_call of `data` on `address`; undefined when the call reverts. */
  call(address: Address, data: Hex): Promise<Hex | undefined>;
}

export interface RoleState {
  name: string;
  id: Hex;
  /** Admin role id from getRoleAdmin, when the contract has it. */
  adminId?: Hex;
  /** Name of the admin role when it is one of the known roles. */
  adminName?: string;
  /** Members from getRoleMember (AccessControlEnumerable only), at most `maxMembers`. */
  members?: Address[];
  memberCount?: bigint;
}

export interface OnChainAccessControl {
  address: Address;
  proxyKind: ProxyKind | "zos";
  /** Where the analyzed bytecode came from: the implementation behind a proxy, else `address`. */
  codeAddress: Address;
  implementation?: Address;
  proxyAdmin?: Address;
  owner?: Address;
  pendingOwner?: Address;
  defaultAdmin?: Address;
  paused?: boolean;
  roles: RoleState[];
  /** Names of the known functions found in the bytecode. */
  detectedFunctions: string[];
}

export interface AddressAnalysis {
  result: AccessControlResult;
  onChain: OnChainAccessControl;
}

export class NoContractCodeError extends Error {}

const maxMembers = 10;

async function read(
  reader: AccessControlReader,
  address: Address,
  functionName: string,
  args: readonly unknown[] = [],
): Promise<unknown> {
  const item = knownAccessControlAbi.find(
    (entry) => entry.name === functionName && entry.inputs.length === args.length,
  );
  if (!item) return undefined;
  // Widened to Abi: the arguments are checked by encoding at run time.
  const abi: Abi = [item];
  const data = encodeFunctionData({ abi, functionName: item.name, args });
  const output = await reader.call(address, data);
  if (!output || output === "0x") return undefined;
  try {
    return decodeFunctionResult({ abi, functionName: item.name, data: output });
  } catch {
    return undefined;
  }
}

const asAddress = (value: unknown): Address | undefined =>
  typeof value === "string" && /^0x[0-9a-fA-F]{40}$/.test(value) && !/^0x0{40}$/.test(value)
    ? (value as Address)
    : undefined;

const roleNameById = new Map(Object.entries(knownRoleIds).map(([name, id]) => [id, name]));

/**
 * Analyzes a deployed contract over JSON-RPC only. Calls go to `address` (a
 * proxy forwards them to its implementation); the bytecode scanned for
 * selectors is the implementation's when `address` is a proxy.
 */
export async function analyzeAddress(
  reader: AccessControlReader,
  address: Address,
): Promise<AddressAnalysis> {
  const proxy = await detectProxy(reader, address);
  if (proxy.kind === "no-code") {
    throw new NoContractCodeError("No contract code at this address on this RPC's chain.");
  }

  let proxyKind: OnChainAccessControl["proxyKind"] = proxy.kind;
  let implementation = proxy.implementation;
  if (!implementation) {
    const legacy = addressFromWord(await reader.getStorageAt(address, zosImplementationSlot));
    if (legacy) {
      proxyKind = "zos";
      implementation = legacy;
    }
  }

  const codeAddress = implementation ?? address;
  const code = await reader.getCode(codeAddress);
  if (!code || code === "0x") {
    throw new NoContractCodeError("The proxy points to an implementation without code.");
  }
  const known = knownFunctionsInBytecode(code);
  const has = (name: string) => known.some((item) => item.name === name);

  const abi: AbiEntry[] = known.map((item) => ({
    type: "function",
    name: item.name,
    stateMutability: item.stateMutability,
    inputs: item.inputs.map((input) => ({ name: input.name, type: input.type })),
  }));
  const result = analyzeAbi(abi);

  const [owner, pendingOwner, defaultAdmin, paused] = await Promise.all([
    has("owner") ? read(reader, address, "owner") : undefined,
    has("pendingOwner") ? read(reader, address, "pendingOwner") : undefined,
    has("defaultAdmin") ? read(reader, address, "defaultAdmin") : undefined,
    has("paused") ? read(reader, address, "paused") : undefined,
  ]);

  // Roles worth reading: the default admin, plus each conventional role whose
  // public constant getter (MINTER_ROLE() and so on) the contract has.
  const roles: RoleState[] = [];
  if (has("getRoleAdmin") || has("hasRole")) {
    const roleNames = Object.keys(knownRoleIds).filter(
      (name) => name === "DEFAULT_ADMIN_ROLE" || has(name),
    );
    for (const name of roleNames) {
      const id = knownRoleIds[name];
      const state: RoleState = { name, id };
      if (has("getRoleAdmin")) {
        const adminId = await read(reader, address, "getRoleAdmin", [id]);
        if (typeof adminId === "string") {
          state.adminId = adminId as Hex;
          state.adminName = roleNameById.get(adminId.toLowerCase() as Hex);
        }
      }
      if (has("getRoleMemberCount") && has("getRoleMember")) {
        const count = await read(reader, address, "getRoleMemberCount", [id]);
        if (typeof count === "bigint") {
          state.memberCount = count;
          const members: Address[] = [];
          const limit = count < BigInt(maxMembers) ? Number(count) : maxMembers;
          for (let index = 0; index < limit; index++) {
            const member = asAddress(await read(reader, address, "getRoleMember", [id, BigInt(index)]));
            if (member) members.push(member);
          }
          state.members = members;
        }
      }
      roles.push(state);
    }

    // The chain's answer replaces the name-based guess of each role's admin.
    for (const state of roles) {
      const role = result.roles.find((entry) => entry.name === state.name);
      if (role && state.adminId) {
        role.adminRole = state.adminName ?? state.adminId;
      }
    }
    result.hierarchy = buildHierarchy(result.roles);
  }

  return {
    result,
    onChain: {
      address,
      proxyKind,
      codeAddress,
      implementation,
      proxyAdmin: proxy.admin,
      owner: asAddress(owner),
      pendingOwner: asAddress(pendingOwner),
      defaultAdmin: asAddress(defaultAdmin),
      paused: typeof paused === "boolean" ? paused : undefined,
      roles,
      detectedFunctions: known.map((item) => item.name),
    },
  };
}
