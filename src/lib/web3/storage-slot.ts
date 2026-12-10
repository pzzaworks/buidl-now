import { concat, isAddress, keccak256, pad, stringToHex, toHex, type Hex } from "viem";

// Storage slots of Solidity state variables, following "Layout of State
// Variables in Storage" (https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html):
// - mapping at slot p: the value for key k is at keccak256(h(k) . p), where h
//   pads value types to 32 bytes the way the ABI encodes them and leaves string
//   and bytes keys unpadded;
// - dynamic array at slot p: the length is at p, the data starts at
//   keccak256(p) and is laid out like a static array (small elements share slots).

export type MappingKeyType = "address" | "uint" | "int" | "bytes32" | "bool" | "string" | "bytes";

export const mappingKeyTypes: readonly MappingKeyType[] = [
  "address",
  "uint",
  "int",
  "bytes32",
  "bool",
  "string",
  "bytes",
];

export class StorageSlotInputError extends Error {}

const two256 = 1n << 256n;
const maxUint256 = two256 - 1n;

function parseUnsigned(input: string, what: string): bigint {
  const text = input.trim();
  if (!/^(\d+|0x[0-9a-fA-F]+)$/.test(text)) {
    throw new StorageSlotInputError(`${what} must be a non-negative decimal number or a 0x hex value.`);
  }
  const value = BigInt(text);
  if (value > maxUint256) {
    throw new StorageSlotInputError(`${what} does not fit in 32 bytes.`);
  }
  return value;
}

/** A slot number: decimal ("3") or hex (a previous result such as "0xfca3..."). */
export function parseSlot(input: string): bigint {
  return parseUnsigned(input, "The slot");
}

export function slotToHex(slot: bigint): Hex {
  return toHex(slot, { size: 32 });
}

/** h(k) from the Solidity docs: the bytes a mapping key contributes to the hash. */
export function encodeMappingKey(type: MappingKeyType, input: string): Hex {
  const text = input.trim();
  switch (type) {
    case "address":
      if (!isAddress(text, { strict: false })) {
        throw new StorageSlotInputError("The key must be a 20-byte address (0x + 40 hex digits).");
      }
      return pad(text.toLowerCase() as Hex, { size: 32 });
    case "uint":
      return toHex(parseUnsigned(text, "The key"), { size: 32 });
    case "int": {
      if (!/^-?\d+$/.test(text)) {
        throw new StorageSlotInputError("The key must be a decimal integer, e.g. -1 or 42.");
      }
      const value = BigInt(text);
      if (value < -(1n << 255n) || value >= 1n << 255n) {
        throw new StorageSlotInputError("The key does not fit in int256.");
      }
      // Two's complement over 256 bits, as abi.encode(int256) writes it.
      return toHex(value < 0n ? two256 + value : value, { size: 32 });
    }
    case "bytes32": {
      if (!/^0x([0-9a-fA-F]{2}){1,32}$/.test(text)) {
        throw new StorageSlotInputError("The key must be 1 to 32 bytes of hex (bytes1 ... bytes32).");
      }
      // Fixed-size byte arrays are left-aligned: padded with zeros on the right.
      return pad(text.toLowerCase() as Hex, { size: 32, dir: "right" });
    }
    case "bool":
      if (text !== "true" && text !== "false") {
        throw new StorageSlotInputError("The key must be true or false.");
      }
      return toHex(text === "true" ? 1n : 0n, { size: 32 });
    case "string":
      return stringToHex(input);
    case "bytes":
      if (!/^0x([0-9a-fA-F]{2})*$/.test(text)) {
        throw new StorageSlotInputError("The key must be 0x followed by an even number of hex digits.");
      }
      return text.toLowerCase() as Hex;
  }
}

/** Slot of `mapping[key]` for a mapping whose own slot is `baseSlot`. */
export function mappingValueSlot(baseSlot: bigint, encodedKey: Hex): bigint {
  return BigInt(keccak256(concat([encodedKey, slotToHex(baseSlot)])));
}

export interface MappingKey {
  type: MappingKeyType;
  value: string;
}

/**
 * Slots of a chain of mapping lookups, outermost key first: for
 * `data[4][9]` with `data` at slot 1, keys [4, 9] give
 * [keccak256(4 . 1), keccak256(9 . keccak256(4 . 1))].
 */
export function nestedMappingSlots(baseSlot: bigint, keys: MappingKey[]): bigint[] {
  const slots: bigint[] = [];
  let slot = baseSlot;
  for (const key of keys) {
    slot = mappingValueSlot(slot, encodeMappingKey(key.type, key.value));
    slots.push(slot);
  }
  return slots;
}

/** Adds an offset to a slot, wrapping around 2^256 like the EVM's slot arithmetic. */
export function addToSlot(slot: bigint, offset: bigint): bigint {
  return (slot + offset) % two256;
}

export interface ArrayElementSlot {
  /** keccak256(p): where element 0 starts. */
  dataStart: bigint;
  /** Slot holding the element (its first slot for multi-slot elements). */
  slot: bigint;
  /** Byte offset of the element inside its slot, counted from the low-order (right) end. */
  offsetBytes: number;
}

/**
 * Slot of `array[index]` for a dynamic array stored at `baseSlot`. `elementBytes`
 * is the element's storage size: 1 to 32 for value types (several elements of
 * 16 bytes or less share a slot), or a multiple of 32 for structs and static
 * arrays that take whole slots.
 */
export function arrayElementSlot(baseSlot: bigint, index: bigint, elementBytes: number): ArrayElementSlot {
  if (!Number.isInteger(elementBytes) || elementBytes < 1 || (elementBytes > 32 && elementBytes % 32 !== 0)) {
    throw new StorageSlotInputError("The element size must be 1 to 32 bytes, or a multiple of 32 for multi-slot elements.");
  }
  if (index < 0n) {
    throw new StorageSlotInputError("The index must not be negative.");
  }
  const dataStart = BigInt(keccak256(slotToHex(baseSlot)));
  if (elementBytes > 32) {
    const slotsPerElement = BigInt(elementBytes / 32);
    return { dataStart, slot: addToSlot(dataStart, index * slotsPerElement), offsetBytes: 0 };
  }
  const perSlot = BigInt(Math.floor(32 / elementBytes));
  return {
    dataStart,
    slot: addToSlot(dataStart, index / perSlot),
    offsetBytes: Number(index % perSlot) * elementBytes,
  };
}

/** Parses an array index (decimal or 0x hex). */
export function parseIndex(input: string): bigint {
  return parseUnsigned(input, "The index");
}
