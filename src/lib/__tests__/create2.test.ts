import { describe, expect, it } from "vitest";
import { getContractAddress, keccak256, type Hex } from "viem";
import {
  computeCreate2Address,
  Create2InputError,
  hashInitCode,
  normalizeInitCodeHash,
  normalizeSalt,
} from "@/lib/web3/create2";

// The seven examples of EIP-1014, https://eips.ethereum.org/EIPS/eip-1014#examples
const vectors: { deployer: Hex; salt: string; initCode: Hex; address: string }[] = [
  {
    deployer: "0x0000000000000000000000000000000000000000",
    salt: "0x0000000000000000000000000000000000000000000000000000000000000000",
    initCode: "0x00",
    address: "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  },
  {
    deployer: "0xdeadbeef00000000000000000000000000000000",
    salt: "0x0000000000000000000000000000000000000000000000000000000000000000",
    initCode: "0x00",
    address: "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  },
  {
    deployer: "0xdeadbeef00000000000000000000000000000000",
    salt: "0x000000000000000000000000feed000000000000000000000000000000000000",
    initCode: "0x00",
    address: "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  },
  {
    deployer: "0x0000000000000000000000000000000000000000",
    salt: "0x0000000000000000000000000000000000000000000000000000000000000000",
    initCode: "0xdeadbeef",
    address: "0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e",
  },
  {
    deployer: "0x00000000000000000000000000000000deadbeef",
    salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
    initCode: "0xdeadbeef",
    address: "0x60f3f640a8508fC6a86d45DF051962668E1e8AC7",
  },
  {
    deployer: "0x00000000000000000000000000000000deadbeef",
    salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
    initCode: `0x${"deadbeef".repeat(11)}`,
    address: "0x1d8bfDC5D46DC4f61D6b6115972536eBE6A8854C",
  },
  {
    deployer: "0x0000000000000000000000000000000000000000",
    salt: "0x0000000000000000000000000000000000000000000000000000000000000000",
    initCode: "0x",
    address: "0xE33C0C7F7df4809055C3ebA6c09CFe4BaF1BD9e0",
  },
];

describe("CREATE2 address (EIP-1014 test vectors)", () => {
  it.each(vectors.map((vector, index) => ({ ...vector, index })))(
    "example $index",
    ({ deployer, salt, initCode, address }) => {
      const result = computeCreate2Address({
        deployer,
        salt: normalizeSalt(salt),
        initCodeHash: hashInitCode(initCode),
      });
      expect(result.address).toBe(address);
      // 0xff (1) + deployer (20) + salt (32) + init code hash (32) = 85 bytes.
      expect((result.preimage.length - 2) / 2).toBe(85);
      // Independent check against viem's own CREATE2 helper.
      expect(
        getContractAddress({ opcode: "CREATE2", from: deployer, salt: normalizeSalt(salt), bytecode: initCode }),
      ).toBe(address);
    },
  );

  it("gives the same address from a precomputed init code hash", () => {
    const result = computeCreate2Address({
      deployer: "0x00000000000000000000000000000000deadbeef",
      salt: normalizeSalt("0x00000000000000000000000000000000000000000000000000000000cafebabe"),
      initCodeHash: normalizeInitCodeHash(keccak256("0xdeadbeef")),
    });
    expect(result.address).toBe("0x60f3f640a8508fC6a86d45DF051962668E1e8AC7");
  });

  it("left-pads a decimal salt to 32 bytes", () => {
    // 0xcafebabe = 3405691582
    expect(normalizeSalt("3405691582")).toBe(
      "0x00000000000000000000000000000000000000000000000000000000cafebabe",
    );
    expect(normalizeSalt("0")).toBe(`0x${"0".repeat(64)}`);
  });

  it("rejects salts, init code and hashes of the wrong shape", () => {
    expect(() => normalizeSalt("0x1234")).toThrow(Create2InputError);
    expect(() => normalizeSalt((1n << 256n).toString())).toThrow(Create2InputError);
    expect(() => normalizeSalt("-1")).toThrow(Create2InputError);
    expect(() => hashInitCode("0xabc")).toThrow(Create2InputError);
    expect(() => hashInitCode("6080")).toThrow(Create2InputError);
    expect(() => normalizeInitCodeHash("0x1234")).toThrow(Create2InputError);
  });
});
