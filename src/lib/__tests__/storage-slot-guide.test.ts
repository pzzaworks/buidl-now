import { describe, expect, it } from "vitest";
import { keccak256, pad, stringToHex, toHex } from "viem";
import {
  addToSlot,
  arrayElementSlot,
  encodeMappingKey,
  mappingValueSlot,
  nestedMappingSlots,
  slotToHex,
} from "@/lib/web3/storage-slot";

// Every slot quoted in src/guides/en/contract-storage-slot.tsx. Formulas from the
// Solidity docs, "Layout of State Variables in Storage":
// https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html

const vitalik = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

describe("storage slot guide: mappings", () => {
  it("balances[0xd8dA...6045] for a mapping at slot 0", () => {
    expect(slotToHex(mappingValueSlot(0n, encodeMappingKey("address", vitalik)))).toBe(
      "0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33",
    );
  });

  it("WETH9 balanceOf at slot 3 for the same address", () => {
    // WETH9 declares name, symbol, decimals, balanceOf, allowance in that order, so
    // balanceOf is slot 3. Checked on mainnet on 2026-12-10: eth_getStorageAt at the
    // slot below for a holder equals balanceOf(holder).
    expect(slotToHex(mappingValueSlot(3n, encodeMappingKey("address", vitalik)))).toBe(
      "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
    );
  });

  it("a string key is hashed unpadded: names[\"alice\"] for a mapping at slot 1", () => {
    expect(slotToHex(mappingValueSlot(1n, encodeMappingKey("string", "alice")))).toBe(
      "0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f",
    );
  });

  it("the docs' nested example: data[4][9].c with data at slot 1", () => {
    const [outer, inner] = nestedMappingSlots(1n, [
      { type: "uint", value: "4" },
      { type: "uint", value: "9" },
    ]);
    expect(slotToHex(outer)).toBe("0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643");
    expect(slotToHex(inner)).toBe("0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082");
    // c is the struct's second slot (a and b share the first): + 1.
    expect(slotToHex(addToSlot(inner, 1n))).toBe(
      "0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083",
    );
  });
});

describe("storage slot guide: dynamic arrays", () => {
  const dataStart = "0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace";

  it("uint256[] at slot 2, index 5", () => {
    const element = arrayElementSlot(2n, 5n, 32);
    expect(slotToHex(element.dataStart)).toBe(dataStart);
    expect(slotToHex(element.slot)).toBe("0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ad3");
    expect(element.offsetBytes).toBe(0);
  });

  it("index 40 for each element size in the guide's table", () => {
    const start = BigInt(dataStart);
    expect(arrayElementSlot(2n, 40n, 32)).toMatchObject({ slot: start + 40n, offsetBytes: 0 });
    expect(arrayElementSlot(2n, 40n, 20)).toMatchObject({ slot: start + 40n, offsetBytes: 0 });
    expect(arrayElementSlot(2n, 40n, 16)).toMatchObject({ slot: start + 20n, offsetBytes: 0 });
    expect(arrayElementSlot(2n, 40n, 1)).toMatchObject({ slot: start + 1n, offsetBytes: 8 });
    expect(arrayElementSlot(2n, 40n, 64)).toMatchObject({ slot: start + 80n, offsetBytes: 0 });
  });

  it("uint8[] at slot 2, index 40: second data slot, byte offset 8", () => {
    const element = arrayElementSlot(2n, 40n, 1);
    expect(slotToHex(element.slot)).toBe("0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5acf");
    expect(element.offsetBytes).toBe(8);
  });
});

describe("storage slot guide: EIP-1967 implementation slot", () => {
  it("is keccak256(\"eip1967.proxy.implementation\") - 1", () => {
    // https://eips.ethereum.org/EIPS/eip-1967
    const slot = BigInt(keccak256(stringToHex("eip1967.proxy.implementation"))) - 1n;
    expect(slotToHex(slot)).toBe("0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc");
  });
});

describe("storage slot guide: short string encoding", () => {
  it("\"Wrapped Ether\" (13 bytes) is stored left-aligned with 13 * 2 = 0x1a in the lowest byte", () => {
    // WETH9 slot 0 on mainnet read with eth_getStorageAt on 2026-12-10.
    const data = pad(stringToHex("Wrapped Ether"), { size: 32, dir: "right" });
    const slotValue = toHex(BigInt(data) + 13n * 2n, { size: 32 });
    expect(slotValue).toBe("0x577261707065642045746865720000000000000000000000000000000000001a");
  });
});
