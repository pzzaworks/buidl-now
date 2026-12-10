import { describe, expect, it } from "vitest";
import { getAddress, keccak256, pad, toEventSelector, toHex, type Address, type Hex } from "viem";
import {
  addressFromWord,
  adminSlot,
  beaconSlot,
  detectProxy,
  eip1967Slot,
  explorerFor,
  implementationSlot,
  minimalProxyImplementation,
  proxiableSlot,
  type ProxyReader,
} from "@/lib/web3/proxy-detection";

// Worked examples of the proxy implementation checker guide
// (src/guides/en/proxy-implementation-checker.tsx). Every slot, hash, address
// and detection rule stated in the guide is asserted here.

describe("proxy checker guide: slots", () => {
  // EIP-1967 (https://eips.ethereum.org/EIPS/eip-1967) gives these three values,
  // each bytes32(uint256(keccak256("eip1967.proxy.<label>")) - 1).
  it("matches the EIP-1967 slot values", () => {
    expect(implementationSlot).toBe("0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc");
    expect(adminSlot).toBe("0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103");
    expect(beaconSlot).toBe("0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50");
    expect(eip1967Slot("eip1967.proxy.implementation")).toBe(implementationSlot);
  });

  it("differs from the plain hash by one (...bbd vs ...bbc)", () => {
    const plain = keccak256(toHex("eip1967.proxy.implementation"));
    expect(plain).toBe("0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbd");
    expect(BigInt(plain) - 1n).toBe(BigInt(implementationSlot));
  });

  // EIP-1822 (https://eips.ethereum.org/EIPS/eip-1822): keccak256("PROXIABLE").
  it("matches the EIP-1822 PROXIABLE slot", () => {
    expect(proxiableSlot).toBe("0xc5f16f0fcc639fa48a6947836d9850f504798523bf8c9a3a87d5876cf622bcf7");
  });

  // EIP-1967 event Upgraded(address indexed implementation): topic0 for eth_getLogs.
  it("gives the Upgraded event topic", () => {
    expect(toEventSelector("Upgraded(address)")).toBe(
      "0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b",
    );
  });
});

describe("proxy checker guide: reading a slot", () => {
  it("takes the last 20 bytes of the word and checksums them", () => {
    const word = "0x0000000000000000000000001234567890abcdef1234567890abcdef12345678";
    expect(addressFromWord(word)).toBe("0x1234567890AbcdEF1234567890aBcdef12345678");
    expect(getAddress(`0x${word.slice(-40)}`)).toBe("0x1234567890AbcdEF1234567890aBcdef12345678");
    expect(addressFromWord(`0x${"0".repeat(64)}`)).toBeUndefined();
  });
});

describe("proxy checker guide: ERC-1167", () => {
  // ERC-1167 (https://eips.ethereum.org/EIPS/eip-1167) runtime code with the
  // bebebebe... placeholder standing for the implementation address.
  const runtime: Hex = "0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3";

  it("is 45 bytes and carries the implementation in the middle", () => {
    expect((runtime.length - 2) / 2).toBe(45);
    expect(minimalProxyImplementation(runtime)).toBe(getAddress("0xbebebebebebebebebebebebebebebebebebebebe"));
  });

  // The vanity-address optimization of ERC-1167 replaces push20 with a shorter
  // push; that code is not the exact 45-byte form and is not recognized.
  it("does not recognize the shorter vanity variant", () => {
    const vanity: Hex = "0x363d3d373d3d3d363d6fbebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3";
    expect(minimalProxyImplementation(vanity)).toBeUndefined();
  });
});

const proxy: Address = "0x0000000000000000000000000000000000000ABC";
const implementation: Address = "0x1111111111111111111111111111111111111111";
const admin: Address = "0x2222222222222222222222222222222222222222";
const beacon: Address = "0x3333333333333333333333333333333333333333";
const other: Address = "0x4444444444444444444444444444444444444444";

function reader(storage: Record<string, Hex>, implementationOf: Record<string, Address> = {}): ProxyReader {
  return {
    getCode: async () => "0x6080",
    getStorageAt: async (_address, slot) => storage[slot] ?? `0x${"0".repeat(64)}`,
    callImplementation: async (address) => implementationOf[address],
  };
}

describe("proxy checker guide: detection order", () => {
  it("stops at the implementation slot and reads the admin with it", async () => {
    const result = await detectProxy(
      reader(
        {
          [implementationSlot]: pad(implementation, { size: 32 }),
          [adminSlot]: pad(admin, { size: 32 }),
          [beaconSlot]: pad(beacon, { size: 32 }),
          [proxiableSlot]: pad(other, { size: 32 }),
        },
        { [proxy]: other },
      ),
      proxy,
    );
    expect(result).toMatchObject({ kind: "eip1967", implementation, admin });
    expect(result.slotsRead.map((read) => read.name)).toEqual(["implementation", "admin"]);
  });

  it("checks the beacon before the EIP-1822 slot", async () => {
    const result = await detectProxy(
      reader(
        { [beaconSlot]: pad(beacon, { size: 32 }), [proxiableSlot]: pad(other, { size: 32 }) },
        { [beacon]: implementation },
      ),
      proxy,
    );
    expect(result).toMatchObject({ kind: "eip1967-beacon", beacon, implementation });
  });

  it("checks the EIP-1822 slot before implementation() on the contract", async () => {
    const result = await detectProxy(
      reader({ [proxiableSlot]: pad(implementation, { size: 32 }) }, { [proxy]: other }),
      proxy,
    );
    expect(result).toMatchObject({ kind: "eip1822", implementation });
    expect(result.slotsRead.map((read) => read.name)).toEqual(["implementation", "admin", "beacon", "proxiable"]);
  });

  it("reports a contract with none of them as not a proxy", async () => {
    expect((await detectProxy(reader({}), proxy)).kind).toBe("not-a-proxy");
  });
});

describe("proxy checker guide: explorer links", () => {
  it("covers the listed chains and no others", () => {
    expect(
      [1, 11155111, 10, 8453, 42161, 137, 56].map((chainId) => explorerFor(chainId)?.url),
    ).toEqual([
      "https://etherscan.io",
      "https://sepolia.etherscan.io",
      "https://optimistic.etherscan.io",
      "https://basescan.org",
      "https://arbiscan.io",
      "https://polygonscan.com",
      "https://bscscan.com",
    ]);
    expect(explorerFor(100)).toBeUndefined();
  });
});
