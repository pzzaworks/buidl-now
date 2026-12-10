import { getAddress, keccak256, toHex, type Address, type Hex } from "viem";

// Proxy detection from on-chain state. Slots and patterns:
// - EIP-1967 (https://eips.ethereum.org/EIPS/eip-1967): implementation, admin and
//   beacon addresses live at bytes32(uint256(keccak256("eip1967.proxy.<label>")) - 1);
// - EIP-1822 (UUPS, https://eips.ethereum.org/EIPS/eip-1822): the logic address at
//   keccak256("PROXIABLE");
// - ERC-1167 minimal proxies (https://eips.ethereum.org/EIPS/eip-1167): the
//   implementation address is embedded in the 45-byte runtime code;
// - a beacon answers implementation(); some custom proxies expose implementation() too.

/** bytes32(uint256(keccak256(label)) - 1), the EIP-1967 slot derivation. */
export function eip1967Slot(label: string): Hex {
  return toHex(BigInt(keccak256(toHex(label))) - 1n, { size: 32 });
}

export const implementationSlot = eip1967Slot("eip1967.proxy.implementation");
export const adminSlot = eip1967Slot("eip1967.proxy.admin");
export const beaconSlot = eip1967Slot("eip1967.proxy.beacon");
export const proxiableSlot = keccak256(toHex("PROXIABLE"));

const minimalProxyPrefix = "363d3d373d3d3d363d73";
const minimalProxySuffix = "5af43d82803e903d91602b57fd5bf3";

/** The implementation address of an ERC-1167 minimal proxy's runtime code, or undefined. */
export function minimalProxyImplementation(code: Hex): Address | undefined {
  const hex = code.slice(2).toLowerCase();
  if (
    hex.length !== minimalProxyPrefix.length + 40 + minimalProxySuffix.length ||
    !hex.startsWith(minimalProxyPrefix) ||
    !hex.endsWith(minimalProxySuffix)
  ) {
    return undefined;
  }
  return getAddress(`0x${hex.slice(minimalProxyPrefix.length, minimalProxyPrefix.length + 40)}`);
}

/**
 * The address stored in a 32-byte storage word, or undefined when the word is
 * zero or does not hold a left-padded address (non-zero upper 12 bytes).
 */
export function addressFromWord(word: Hex | undefined): Address | undefined {
  if (!word) return undefined;
  const hex = word.slice(2).padStart(64, "0");
  if (!/^0{24}[0-9a-fA-F]{40}$/.test(hex) || /^0+$/.test(hex)) return undefined;
  return getAddress(`0x${hex.slice(24)}`);
}

/** Read access to one chain, so detection runs against any RPC (or a test double). */
export interface ProxyReader {
  getCode(address: Address): Promise<Hex | undefined>;
  getStorageAt(address: Address, slot: Hex): Promise<Hex | undefined>;
  /** Calls implementation() on `address`; undefined when it reverts or is absent. */
  callImplementation(address: Address): Promise<Address | undefined>;
}

export type ProxyKind =
  | "erc1167"
  | "eip1967"
  | "eip1967-beacon"
  | "eip1822"
  | "implementation-function"
  | "not-a-proxy"
  | "no-code";

export interface SlotRead {
  name: "implementation" | "admin" | "beacon" | "proxiable";
  slot: Hex;
  value?: Hex;
}

export interface ProxyDetection {
  kind: ProxyKind;
  implementation?: Address;
  admin?: Address;
  beacon?: Address;
  /** Every storage slot that was read, with its raw value. */
  slotsRead: SlotRead[];
}

export async function detectProxy(reader: ProxyReader, proxy: Address): Promise<ProxyDetection> {
  const code = await reader.getCode(proxy);
  if (!code || code === "0x") {
    return { kind: "no-code", slotsRead: [] };
  }

  const clone = minimalProxyImplementation(code);
  if (clone) {
    return { kind: "erc1167", implementation: clone, slotsRead: [] };
  }

  const slotsRead: SlotRead[] = [];
  const read = async (name: SlotRead["name"], slot: Hex) => {
    const value = await reader.getStorageAt(proxy, slot);
    slotsRead.push({ name, slot, value });
    return addressFromWord(value);
  };

  const implementation = await read("implementation", implementationSlot);
  const admin = await read("admin", adminSlot);
  if (implementation) {
    return { kind: "eip1967", implementation, admin, slotsRead };
  }

  const beacon = await read("beacon", beaconSlot);
  if (beacon) {
    const beaconImplementation = await reader.callImplementation(beacon);
    return { kind: "eip1967-beacon", implementation: beaconImplementation, admin, beacon, slotsRead };
  }

  const proxiable = await read("proxiable", proxiableSlot);
  if (proxiable) {
    return { kind: "eip1822", implementation: proxiable, admin, slotsRead };
  }

  const fromFunction = await reader.callImplementation(proxy);
  if (fromFunction) {
    return { kind: "implementation-function", implementation: fromFunction, admin, slotsRead };
  }

  return { kind: "not-a-proxy", admin, slotsRead };
}

/** Block explorers of a few chains, by chain id, for links next to the results. */
const explorers: Record<number, { name: string; url: string }> = {
  1: { name: "Etherscan", url: "https://etherscan.io" },
  11155111: { name: "Sepolia Etherscan", url: "https://sepolia.etherscan.io" },
  10: { name: "Optimism Etherscan", url: "https://optimistic.etherscan.io" },
  8453: { name: "BaseScan", url: "https://basescan.org" },
  42161: { name: "Arbiscan", url: "https://arbiscan.io" },
  137: { name: "PolygonScan", url: "https://polygonscan.com" },
  56: { name: "BscScan", url: "https://bscscan.com" },
};

export function explorerFor(chainId: number): { name: string; url: string } | undefined {
  return explorers[chainId];
}
