import { describe, expect, it } from "vitest";
import { getAddress, pad, type Address, type Hex } from "viem";
import {
  addressFromWord,
  adminSlot,
  beaconSlot,
  detectProxy,
  implementationSlot,
  minimalProxyImplementation,
  proxiableSlot,
  type ProxyReader,
} from "@/lib/web3/proxy-detection";

describe("standard proxy slots", () => {
  // Values given in EIP-1967 (https://eips.ethereum.org/EIPS/eip-1967), each
  // derived as bytes32(uint256(keccak256("eip1967.proxy.<label>")) - 1).
  it("match the EIP-1967 constants", () => {
    expect(implementationSlot).toBe("0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc");
    expect(adminSlot).toBe("0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103");
    expect(beaconSlot).toBe("0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50");
  });

  // EIP-1822 (https://eips.ethereum.org/EIPS/eip-1822): keccak256("PROXIABLE").
  it("matches the EIP-1822 PROXIABLE slot", () => {
    expect(proxiableSlot).toBe("0xc5f16f0fcc639fa48a6947836d9850f504798523bf8c9a3a87d5876cf622bcf7");
  });
});

describe("ERC-1167 minimal proxies", () => {
  // Runtime code from ERC-1167 (https://eips.ethereum.org/EIPS/eip-1167) with
  // the placeholder bebebebe... replaced by the implementation address.
  const implementation = "0xbEbeBeBEbeBebeBeBEBEbebEBeBeBebeBeBebebe";
  const runtime = `0x363d3d373d3d3d363d73${implementation.slice(2).toLowerCase()}5af43d82803e903d91602b57fd5bf3` as Hex;

  it("reads the implementation out of the runtime code", () => {
    expect(minimalProxyImplementation(runtime)).toBe(getAddress(implementation));
  });

  it("ignores other bytecode", () => {
    expect(minimalProxyImplementation("0x6080604052")).toBeUndefined();
    expect(minimalProxyImplementation(`${runtime}00` as Hex)).toBeUndefined();
  });
});

describe("addressFromWord", () => {
  it("reads left-padded addresses and ignores zero or non-address words", () => {
    const address = "0x1111111111111111111111111111111111111111";
    expect(addressFromWord(pad(address, { size: 32 }))).toBe(getAddress(address));
    expect(addressFromWord(`0x${"0".repeat(64)}`)).toBeUndefined();
    expect(addressFromWord(`0x${"f".repeat(64)}`)).toBeUndefined();
    expect(addressFromWord(undefined)).toBeUndefined();
  });
});

const proxy: Address = "0x0000000000000000000000000000000000000ABC";
const implementation: Address = "0x1111111111111111111111111111111111111111";
const admin: Address = "0x2222222222222222222222222222222222222222";
const beacon: Address = "0x3333333333333333333333333333333333333333";

function reader({
  code = "0x6080",
  storage = {},
  implementationOf = {},
}: {
  code?: Hex;
  storage?: Record<string, Hex>;
  implementationOf?: Record<string, Address>;
}): ProxyReader {
  return {
    getCode: async () => code,
    getStorageAt: async (_address, slot) => storage[slot] ?? `0x${"0".repeat(64)}`,
    callImplementation: async (address) => implementationOf[address],
  };
}

describe("detectProxy", () => {
  it("reports an EIP-1967 proxy with its admin", async () => {
    const result = await detectProxy(
      reader({
        storage: {
          [implementationSlot]: pad(implementation, { size: 32 }),
          [adminSlot]: pad(admin, { size: 32 }),
        },
      }),
      proxy,
    );
    expect(result).toMatchObject({ kind: "eip1967", implementation, admin });
    expect(result.slotsRead.map((read) => read.name)).toEqual(["implementation", "admin"]);
  });

  it("follows a beacon to its implementation", async () => {
    const result = await detectProxy(
      reader({
        storage: { [beaconSlot]: pad(beacon, { size: 32 }) },
        implementationOf: { [beacon]: implementation },
      }),
      proxy,
    );
    expect(result).toMatchObject({ kind: "eip1967-beacon", beacon, implementation });
  });

  it("falls back to the EIP-1822 slot, then implementation()", async () => {
    expect(
      await detectProxy(reader({ storage: { [proxiableSlot]: pad(implementation, { size: 32 }) } }), proxy),
    ).toMatchObject({ kind: "eip1822", implementation });
    expect(await detectProxy(reader({ implementationOf: { [proxy]: implementation } }), proxy)).toMatchObject({
      kind: "implementation-function",
      implementation,
    });
  });

  it("detects minimal proxies from the code alone", async () => {
    const code = `0x363d3d373d3d3d363d73${implementation.slice(2)}5af43d82803e903d91602b57fd5bf3` as Hex;
    expect(await detectProxy(reader({ code }), proxy)).toEqual({ kind: "erc1167", implementation, slotsRead: [] });
  });

  it("tells apart an address without code and a contract that is not a proxy", async () => {
    expect((await detectProxy(reader({ code: "0x" }), proxy)).kind).toBe("no-code");
    expect((await detectProxy(reader({}), proxy)).kind).toBe("not-a-proxy");
  });
});
