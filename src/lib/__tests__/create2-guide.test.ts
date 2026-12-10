import { describe, expect, it } from "vitest";
import { getContractAddress, keccak256, type Address, type Hex } from "viem";
import { computeCreate2Address, hashInitCode, normalizeSalt } from "@/lib/web3/create2";

// Every address and hash quoted in src/guides/en/create2-address-predictor.tsx.
// Test vectors come from EIP-1014, https://eips.ethereum.org/EIPS/eip-1014#examples

function create2(deployer: Address, salt: string, initCode: Hex) {
  return computeCreate2Address({
    deployer,
    salt: normalizeSalt(salt),
    initCodeHash: hashInitCode(initCode),
  });
}

const zeroSalt = `0x${"0".repeat(64)}`;

describe("CREATE2 guide: EIP-1014 vectors quoted in the copy", () => {
  it("example 0: zero deployer, zero salt, init code 0x00", () => {
    expect(create2("0x0000000000000000000000000000000000000000", zeroSalt, "0x00").address).toBe(
      "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
    );
  });

  it("example 1: deployer 0xdeadbeef00..., zero salt, init code 0x00", () => {
    expect(create2("0xdeadbeef00000000000000000000000000000000", zeroSalt, "0x00").address).toBe(
      "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
    );
  });

  it("example 2: same deployer, salt 0x...feed00...", () => {
    expect(
      create2(
        "0xdeadbeef00000000000000000000000000000000",
        "0x000000000000000000000000feed000000000000000000000000000000000000",
        "0x00",
      ).address,
    ).toBe("0xD04116cDd17beBE565EB2422F2497E06cC1C9833");
  });

  it("example 3: changing only the init code moves the address", () => {
    // Same deployer and salt as example 0, init code 0xdeadbeef instead of 0x00.
    expect(create2("0x0000000000000000000000000000000000000000", zeroSalt, "0xdeadbeef").address).toBe(
      "0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e",
    );
  });

  it("example 4: every intermediate value, with the salt typed as a decimal", () => {
    const result = create2("0x00000000000000000000000000000000deadbeef", "3405691582", "0xdeadbeef");
    expect(normalizeSalt("3405691582")).toBe(
      "0x00000000000000000000000000000000000000000000000000000000cafebabe",
    );
    expect(hashInitCode("0xdeadbeef")).toBe(
      "0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1",
    );
    expect(result.preimage).toBe(
      "0xff00000000000000000000000000000000deadbeef00000000000000000000000000000000000000000000000000000000cafebabed4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1",
    );
    expect(result.hash).toBe("0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7");
    expect(result.address).toBe("0x60f3f640a8508fC6a86d45DF051962668E1e8AC7");
    // The address is the last 20 bytes (40 hex digits) of the hash.
    expect(result.address.toLowerCase()).toBe(`0x${result.hash.slice(-40)}`);
  });

  it("viem getContractAddress gives the same address from bytecode or bytecodeHash", () => {
    const options = {
      opcode: "CREATE2",
      from: "0x00000000000000000000000000000000deadbeef",
      salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
    } as const;
    const bytecode: Hex = "0xdeadbeef";
    expect(getContractAddress({ ...options, bytecode })).toBe(
      "0x60f3f640a8508fC6a86d45DF051962668E1e8AC7",
    );
    expect(getContractAddress({ ...options, bytecodeHash: keccak256(bytecode) })).toBe(
      "0x60f3f640a8508fC6a86d45DF051962668E1e8AC7",
    );
  });
});

describe("CREATE2 guide: vanity search", () => {
  // The same loop as the tool's vanity mode (src/tools/create2-address-predictor.tsx):
  // salts 0, 1, 2, ... up to 99,999, first address whose hex starts with the prefix.
  function firstVanitySalt(deployer: Address, initCode: Hex, prefix: string) {
    const initCodeHash = hashInitCode(initCode);
    for (let i = 0; i < 100000; i++) {
      const salt = normalizeSalt(String(i));
      const { address } = computeCreate2Address({ deployer, salt, initCodeHash });
      if (address.slice(2).toLowerCase().startsWith(prefix)) {
        return { index: i, salt, address };
      }
    }
    return null;
  }

  it("finds prefix cafe at salt 22486 for the deterministic deployment proxy and init code 0x00", () => {
    // 0x4e59b44847b379578588920cA78FbF26c0B4956C is the proxy address in
    // https://github.com/Arachnid/deterministic-deployment-proxy (Foundry's default CREATE2 deployer).
    expect(firstVanitySalt("0x4e59b44847b379578588920cA78FbF26c0B4956C", "0x00", "cafe")).toEqual({
      index: 22486,
      salt: "0x00000000000000000000000000000000000000000000000000000000000057d6",
      address: "0xcAFee44C28E4a940bB43f9C707f0CA7AED013215",
    });
  });

  it("odds of a match within 100,000 salts", () => {
    const odds = (hexChars: number) => 1 - (1 - 16 ** -hexChars) ** 100000;
    expect(odds(3)).toBeGreaterThan(0.9999);
    expect(Math.round(odds(4) * 100)).toBe(78);
    expect(Math.round(odds(5) * 100)).toBe(9);
    expect(16 ** 4).toBe(65536);
    expect(16 ** 5).toBe(1048576);
  });
});
