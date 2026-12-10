import { describe, expect, it } from "vitest";
import { encodeAbiParameters, encodePacked, keccak256, toHex } from "viem";
import {
  arrayElementSlot,
  encodeMappingKey,
  mappingValueSlot,
  nestedMappingSlots,
  parseSlot,
  slotToHex,
  StorageSlotInputError,
} from "@/lib/web3/storage-slot";

// Formulas from the Solidity docs, "Layout of State Variables in Storage":
// https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html
// Each expected value is computed independently here with viem's ABI encoders.

const vitalik = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

describe("mapping slots", () => {
  it("mapping(address => uint256) at slot 0: keccak256(abi.encode(key, 0))", () => {
    const expected = keccak256(encodeAbiParameters([{ type: "address" }, { type: "uint256" }], [vitalik, 0n]));
    const slot = mappingValueSlot(0n, encodeMappingKey("address", vitalik));
    expect(slotToHex(slot)).toBe(expected);
    expect(slotToHex(slot)).toBe("0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33");
  });

  it("accepts an all-lowercase address", () => {
    expect(encodeMappingKey("address", vitalik.toLowerCase())).toBe(encodeMappingKey("address", vitalik));
  });

  it("left-pads short hex uint keys (a 0x01 key is uint256 1)", () => {
    expect(encodeMappingKey("uint", "0x01")).toBe(encodeMappingKey("uint", "1"));
    const expected = keccak256(encodeAbiParameters([{ type: "uint256" }, { type: "uint256" }], [1n, 2n]));
    expect(slotToHex(mappingValueSlot(2n, encodeMappingKey("uint", "0x01")))).toBe(expected);
  });

  it("encodes negative int keys in two's complement", () => {
    expect(encodeMappingKey("int", "-1")).toBe(`0x${"f".repeat(64)}`);
    const expected = keccak256(encodeAbiParameters([{ type: "int256" }, { type: "uint256" }], [-5n, 3n]));
    expect(slotToHex(mappingValueSlot(3n, encodeMappingKey("int", "-5")))).toBe(expected);
  });

  it("right-pads fixed-size bytes keys and encodes bool keys", () => {
    expect(encodeMappingKey("bytes32", "0xabcd")).toBe(`0xabcd${"0".repeat(60)}`);
    expect(encodeMappingKey("bool", "true")).toBe(toHex(1n, { size: 32 }));
  });

  it("does not pad string and bytes keys", () => {
    const stringExpected = keccak256(encodePacked(["string", "uint256"], ["alice", 5n]));
    expect(slotToHex(mappingValueSlot(5n, encodeMappingKey("string", "alice")))).toBe(stringExpected);
    const bytesExpected = keccak256(encodePacked(["bytes", "uint256"], ["0x1234", 5n]));
    expect(slotToHex(mappingValueSlot(5n, encodeMappingKey("bytes", "0x1234")))).toBe(bytesExpected);
  });

  it("matches the docs' nested example: data[4][9] at slot 1", () => {
    // keccak256(uint256(9) . keccak256(uint256(4) . uint256(1)))
    const outer = keccak256(encodeAbiParameters([{ type: "uint256" }, { type: "uint256" }], [4n, 1n]));
    const inner = keccak256(
      encodeAbiParameters([{ type: "uint256" }, { type: "bytes32" }], [9n, outer]),
    );
    const slots = nestedMappingSlots(1n, [
      { type: "uint", value: "4" },
      { type: "uint", value: "9" },
    ]);
    expect(slots.map(slotToHex)).toEqual([outer, inner]);
  });

  it("accepts a previous result as a hex base slot", () => {
    const outer = slotToHex(mappingValueSlot(1n, encodeMappingKey("uint", "4")));
    expect(parseSlot(outer)).toBe(BigInt(outer));
  });

  it("rejects malformed keys and slots", () => {
    expect(() => encodeMappingKey("address", "0x1234")).toThrow(StorageSlotInputError);
    expect(() => encodeMappingKey("uint", "-1")).toThrow(StorageSlotInputError);
    expect(() => encodeMappingKey("bool", "yes")).toThrow(StorageSlotInputError);
    expect(() => encodeMappingKey("bytes", "0x123")).toThrow(StorageSlotInputError);
    expect(() => parseSlot("abc")).toThrow(StorageSlotInputError);
    expect(() => parseSlot(`0x1${"0".repeat(64)}`)).toThrow(StorageSlotInputError);
  });
});

describe("dynamic array slots", () => {
  const start = BigInt(keccak256(toHex(2n, { size: 32 })));

  it("uint256[] at slot 2: element i is at keccak256(2) + i", () => {
    const result = arrayElementSlot(2n, 5n, 32);
    expect(result.dataStart).toBe(start);
    expect(result.slot).toBe(start + 5n);
    expect(result.offsetBytes).toBe(0);
  });

  it("uint8[] packs 32 elements per slot", () => {
    const result = arrayElementSlot(2n, 40n, 1);
    expect(result.slot).toBe(start + 1n);
    expect(result.offsetBytes).toBe(8);
  });

  it("uint128[] packs two per slot and address[] one per slot", () => {
    expect(arrayElementSlot(2n, 3n, 16)).toMatchObject({ slot: start + 1n, offsetBytes: 16 });
    expect(arrayElementSlot(2n, 3n, 20)).toMatchObject({ slot: start + 3n, offsetBytes: 0 });
  });

  it("multi-slot elements take whole slots", () => {
    expect(arrayElementSlot(2n, 3n, 64)).toMatchObject({ slot: start + 6n, offsetBytes: 0 });
  });

  it("rejects element sizes that are not storage sizes", () => {
    expect(() => arrayElementSlot(2n, 0n, 0)).toThrow(StorageSlotInputError);
    expect(() => arrayElementSlot(2n, 0n, 40)).toThrow(StorageSlotInputError);
  });
});
