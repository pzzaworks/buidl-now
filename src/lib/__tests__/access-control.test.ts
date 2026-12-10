import { describe, expect, it } from "vitest";
import {
  encodeFunctionResult,
  getAddress,
  keccak256,
  toFunctionSelector,
  toHex,
  zeroHash,
  type Address,
  type Hex,
} from "viem";
import {
  NoContractCodeError,
  analyzeAbi,
  analyzeAddress,
  knownAccessControlAbi,
  knownFunctionsInBytecode,
  knownRoleIds,
  parseAbiJson,
  pushedSelectors,
  zosImplementationSlot,
  type AccessControlReader,
} from "@/lib/web3/access-control";
import { implementationSlot } from "@/lib/web3/proxy-detection";

const selector = (name: string) => {
  const item = knownAccessControlAbi.find((entry) => entry.name === name);
  if (!item) throw new Error(`unknown function ${name}`);
  return toFunctionSelector(item);
};

/**
 * Runtime code shaped like Solidity's dispatcher: for each function
 * `DUP1 PUSH4 <selector> EQ PUSH2 <dest> JUMPI`, then a STOP.
 */
function dispatcher(names: string[]): Hex {
  const body = names
    .map((name, index) => `8063${selector(name).slice(2)}1461${(0x100 + index).toString(16).padStart(4, "0")}57`)
    .join("");
  return `0x6080604052${body}00`;
}

const word = (address: Address): Hex => `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;

interface FakeChain {
  code: Record<string, Hex>;
  storage?: Record<string, Record<string, Hex>>;
  /** Results by `${address}:${calldata}` (lower case). */
  calls?: Record<string, Hex>;
}

function fakeReader(chain: FakeChain): AccessControlReader & { callLog: string[] } {
  const callLog: string[] = [];
  return {
    callLog,
    getCode: async (address) => chain.code[address.toLowerCase()],
    getStorageAt: async (address, slot) => chain.storage?.[address.toLowerCase()]?.[slot.toLowerCase()],
    callImplementation: async () => undefined,
    call: async (address, data) => {
      const key = `${address.toLowerCase()}:${data.toLowerCase()}`;
      callLog.push(key);
      return chain.calls?.[key];
    },
  };
}

function result(name: string, value: unknown): Hex {
  const item = knownAccessControlAbi.find((entry) => entry.name === name);
  if (!item) throw new Error(`unknown function ${name}`);
  return encodeFunctionResult({ abi: [item], functionName: item.name, result: value as never });
}

const contract = getAddress("0x1000000000000000000000000000000000000001");
const implementation = getAddress("0x2000000000000000000000000000000000000002");
const owner = getAddress("0x3000000000000000000000000000000000000003");
const minterA = getAddress("0x4000000000000000000000000000000000000004");
const minterB = getAddress("0x5000000000000000000000000000000000000005");

describe("role ids", () => {
  it("are keccak256 of the role name, with DEFAULT_ADMIN_ROLE = 0x00 (OpenZeppelin AccessControl)", () => {
    expect(knownRoleIds.DEFAULT_ADMIN_ROLE).toBe(zeroHash);
    // MINTER_ROLE as defined by OpenZeppelin's ERC20PresetMinterPauser: keccak256("MINTER_ROLE").
    expect(knownRoleIds.MINTER_ROLE).toBe("0x9f2df0fed2c77648de5860a4cc508cd0818c85b8b8a1ab4ceeef8d981c8956a6");
    expect(knownRoleIds.PAUSER_ROLE).toBe(keccak256(toHex("PAUSER_ROLE")));
  });

  it("uses the well-known selectors", () => {
    expect(selector("owner")).toBe("0x8da5cb5b");
    expect(selector("transferOwnership")).toBe("0xf2fde38b");
    expect(selector("hasRole")).toBe("0x91d14854");
    expect(selector("getRoleAdmin")).toBe("0x248a9ca3");
    expect(selector("grantRole")).toBe("0x2f2ff15d");
  });
});

describe("pushedSelectors", () => {
  it("collects PUSH4 immediates and skips bytes inside longer push data", () => {
    // PUSH32 whose data contains "63 8da5cb5b" (it must not be read as PUSH4 owner()).
    const hidden = `7f00638da5cb5b${"00".repeat(27)}`;
    const code: Hex = `0x${hidden}63f2fde38b00`;
    const selectors = pushedSelectors(code);
    expect(selectors.has("0xf2fde38b")).toBe(true);
    expect(selectors.has("0x8da5cb5b")).toBe(false);
  });

  it("finds the known functions of a dispatcher", () => {
    const names = knownFunctionsInBytecode(dispatcher(["owner", "transferOwnership", "pause"])).map(
      (item) => item.name,
    );
    expect(names).toEqual(["owner", "transferOwnership", "pause"]);
  });
});

describe("analyzeAbi", () => {
  it("parses ABI JSON and flags single-step ownership transfer", () => {
    const abi = parseAbiJson(
      JSON.stringify([
        { type: "function", name: "owner", inputs: [], stateMutability: "view" },
        { type: "function", name: "transferOwnership", inputs: [{ name: "newOwner", type: "address" }] },
      ]),
    );
    const analysis = analyzeAbi(abi);
    expect(analysis.type).toBe("Ownable");
    expect(analysis.warnings).toContainEqual({ key: "warningSingleStep" });
  });

  it("rejects text that is not an ABI array", () => {
    expect(() => parseAbiJson("{}")).toThrow();
    expect(() => parseAbiJson("not json")).toThrow();
  });
});

describe("analyzeAddress", () => {
  it("analyzes an Ownable2Step + Pausable contract from its bytecode and reads the owner", async () => {
    const reader = fakeReader({
      code: {
        [contract.toLowerCase()]: dispatcher([
          "owner",
          "pendingOwner",
          "transferOwnership",
          "acceptOwnership",
          "renounceOwnership",
          "paused",
          "pause",
          "unpause",
        ]),
      },
      calls: {
        [`${contract.toLowerCase()}:${selector("owner")}`]: result("owner", owner),
        [`${contract.toLowerCase()}:${selector("pendingOwner")}`]: result(
          "pendingOwner",
          "0x0000000000000000000000000000000000000000",
        ),
        [`${contract.toLowerCase()}:${selector("paused")}`]: result("paused", true),
      },
    });

    const { result: analysis, onChain } = await analyzeAddress(reader, contract);
    expect(analysis.type).toBe("Ownable");
    expect(onChain.proxyKind).toBe("not-a-proxy");
    expect(onChain.owner).toBe(owner);
    // A zero pending owner means no transfer is in progress.
    expect(onChain.pendingOwner).toBeUndefined();
    expect(onChain.paused).toBe(true);
    // acceptOwnership is present, so no single-step warning; renounceOwnership is.
    expect(analysis.warnings).not.toContainEqual({ key: "warningSingleStep" });
    expect(analysis.warnings).toContainEqual({ key: "warningRenounce" });
  });

  it("follows an EIP-1967 proxy and reads role admins and members on-chain", async () => {
    const minter = knownRoleIds.MINTER_ROLE;
    const calldata = (name: string, ...args: Hex[]) =>
      `${contract.toLowerCase()}:${selector(name)}${args.map((arg) => arg.slice(2).padStart(64, "0")).join("")}`;
    const index = (n: number) => toHex(n, { size: 32 });

    const reader = fakeReader({
      code: {
        [contract.toLowerCase()]: "0x363d3d37aa00", // the proxy's own code: no selectors of interest
        [implementation.toLowerCase()]: dispatcher([
          "hasRole",
          "getRoleAdmin",
          "grantRole",
          "revokeRole",
          "renounceRole",
          "getRoleMember",
          "getRoleMemberCount",
          "MINTER_ROLE",
          "mint",
        ]),
      },
      storage: {
        [contract.toLowerCase()]: { [implementationSlot.toLowerCase()]: word(implementation) },
      },
      calls: {
        [calldata("getRoleAdmin", zeroHash)]: result("getRoleAdmin", zeroHash),
        [calldata("getRoleAdmin", minter)]: result("getRoleAdmin", zeroHash),
        [calldata("getRoleMemberCount", zeroHash)]: result("getRoleMemberCount", 1n),
        [calldata("getRoleMember", zeroHash, index(0))]: result("getRoleMember", owner),
        [calldata("getRoleMemberCount", minter)]: result("getRoleMemberCount", 2n),
        [calldata("getRoleMember", minter, index(0))]: result("getRoleMember", minterA),
        [calldata("getRoleMember", minter, index(1))]: result("getRoleMember", minterB),
      },
    });

    const { result: analysis, onChain } = await analyzeAddress(reader, contract);
    expect(onChain.proxyKind).toBe("eip1967");
    expect(onChain.implementation).toBe(implementation);
    expect(onChain.codeAddress).toBe(implementation);
    expect(analysis.type).toBe("AccessControl");

    const roles = Object.fromEntries(onChain.roles.map((role) => [role.name, role]));
    expect(Object.keys(roles)).toEqual(["DEFAULT_ADMIN_ROLE", "MINTER_ROLE"]);
    expect(roles.DEFAULT_ADMIN_ROLE.members).toEqual([owner]);
    expect(roles.MINTER_ROLE.adminName).toBe("DEFAULT_ADMIN_ROLE");
    expect(roles.MINTER_ROLE.memberCount).toBe(2n);
    expect(roles.MINTER_ROLE.members).toEqual([minterA, minterB]);

    const minterRow = analysis.hierarchy.find((row) => row.role === "MINTER_ROLE");
    expect(minterRow).toMatchObject({ admin: "DEFAULT_ADMIN_ROLE", level: 1 });

    // Every call goes to the proxy address, which forwards it to the implementation.
    expect(reader.callLog.every((key) => key.startsWith(contract.toLowerCase()))).toBe(true);
  });

  it("follows the pre-EIP-1967 OpenZeppelin (zos) implementation slot", async () => {
    const reader = fakeReader({
      code: {
        [contract.toLowerCase()]: "0x6080",
        [implementation.toLowerCase()]: dispatcher(["owner", "transferOwnership"]),
      },
      storage: {
        [contract.toLowerCase()]: { [zosImplementationSlot.toLowerCase()]: word(implementation) },
      },
    });
    const { onChain } = await analyzeAddress(reader, contract);
    expect(zosImplementationSlot).toBe("0x7050c9e0f4ca769c69bd3a8ef740bc37934f8e2c036e5a723fd8ee048ed3f8c3");
    expect(onChain.proxyKind).toBe("zos");
    expect(onChain.codeAddress).toBe(implementation);
    expect(onChain.detectedFunctions).toEqual(["owner", "transferOwnership"]);
  });

  it("reports an address without code", async () => {
    await expect(analyzeAddress(fakeReader({ code: {} }), contract)).rejects.toBeInstanceOf(NoContractCodeError);
  });
});

describe("conventional roles without AccessControl", () => {
  it("get no guessed admin role in an Ownable contract", () => {
    const analysis = analyzeAbi([
      { type: "function", name: "owner" },
      { type: "function", name: "transferOwnership" },
      { type: "function", name: "mint" },
    ]);
    const minter = analysis.roles.find((role) => role.name === "MINTER_ROLE");
    expect(minter?.functions).toEqual(["mint"]);
    expect(minter?.adminRole).toBeUndefined();
  });
});
