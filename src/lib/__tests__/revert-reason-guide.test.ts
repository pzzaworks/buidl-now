import { describe, expect, it } from "vitest";
import {
  ContractFunctionRevertedError,
  decodeErrorResult,
  encodeErrorResult,
  parseAbi,
  toFunctionSelector,
} from "viem";
import {
  decodeRevertData,
  normalizeRevertData,
  panicCodeHex,
  panicCodes,
  parseErrorAbi,
} from "@/lib/web3/revert-reason";

// Worked examples of the revert reason decoder guide
// (src/guides/en/revert-reason-decoder.tsx). Every selector, payload and decoded
// value printed in the guide is asserted here.

// Solidity docs, "Panic via assert and Error via require"
// (https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require):
// revert("Not enough Ether provided.") returns these four words.
const notEnoughEther = `0x08c379a0
0000000000000000000000000000000000000000000000000000000000000020
000000000000000000000000000000000000000000000000000000000000001a
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000`;

const overflowPanic = "0x4e487b710000000000000000000000000000000000000000000000000000000000000011";

// InsufficientBalance(100, 250): selector, then 100 (0x64) and 250 (0xfa) as uint256 words.
const insufficientBalance =
  "0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa";

const insufficientBalanceAbi = parseAbi([
  "function withdraw(uint256 amount)",
  "error InsufficientBalance(uint256 available, uint256 required)",
]);

describe("revert reason guide: Error(string)", () => {
  it("has selector 0x08c379a0", () => {
    expect(toFunctionSelector("Error(string)")).toBe("0x08c379a0");
  });

  it("decodes the Solidity docs example pasted with line breaks", () => {
    expect(decodeRevertData(normalizeRevertData(notEnoughEther))).toEqual({
      kind: "error",
      selector: "0x08c379a0",
      message: "Not enough Ether provided.",
    });
  });

  it("matches the annotated words: offset 32, length 26", () => {
    const words = notEnoughEther.split("\n").slice(1);
    expect(BigInt(`0x${words[0]}`)).toBe(32n);
    expect(BigInt(`0x${words[1]}`)).toBe(26n);
    expect("Not enough Ether provided.").toHaveLength(26);
  });
});

describe("revert reason guide: Panic(uint256)", () => {
  it("has selector 0x4e487b71", () => {
    expect(toFunctionSelector("Panic(uint256)")).toBe("0x4e487b71");
  });

  it("decodes the overflow example as code 0x11", () => {
    expect(decodeRevertData(normalizeRevertData(overflowPanic))).toEqual({
      kind: "panic",
      selector: "0x4e487b71",
      code: 0x11n,
      description: "Arithmetic overflow or underflow outside an unchecked block",
    });
  });

  // The guide's table is built from panicCodes; these are the codes listed in the
  // Solidity docs (control-structures page, "Panic via assert and Error via require").
  it("lists exactly the codes of the Solidity docs", () => {
    expect(panicCodes.map(({ code }) => panicCodeHex(code))).toEqual([
      "0x00",
      "0x01",
      "0x11",
      "0x12",
      "0x21",
      "0x22",
      "0x31",
      "0x32",
      "0x41",
      "0x51",
    ]);
  });
});

describe("revert reason guide: custom errors", () => {
  // Solidity docs, contracts page, custom errors section
  // (https://docs.soliditylang.org/en/latest/contracts.html):
  // the selector is the first four bytes of keccak256 of the error signature.
  it("computes the InsufficientBalance selector and payload", () => {
    expect(toFunctionSelector("InsufficientBalance(uint256,uint256)")).toBe("0xcf479181");
    expect(
      encodeErrorResult({ abi: insufficientBalanceAbi, errorName: "InsufficientBalance", args: [100n, 250n] }),
    ).toBe(insufficientBalance);
  });

  it("shows only the selector without a signature", () => {
    expect(decodeRevertData(normalizeRevertData(insufficientBalance))).toEqual({
      kind: "custom",
      selector: "0xcf479181",
    });
  });

  it("decodes name and arguments from the pasted signature", () => {
    const errorAbi = parseErrorAbi("error InsufficientBalance(uint256 available, uint256 required)");
    expect(decodeRevertData(normalizeRevertData(insufficientBalance), errorAbi)).toEqual({
      kind: "custom",
      selector: "0xcf479181",
      decoded: {
        name: "InsufficientBalance",
        signature: "error InsufficientBalance(uint256 available, uint256 required)",
        args: [
          { name: "available", type: "uint256", value: "100" },
          { name: "required", type: "uint256", value: "250" },
        ],
      },
    });
  });

  it("reports empty data as a revert without a reason", () => {
    expect(decodeRevertData(normalizeRevertData("0x"))).toEqual({ kind: "empty" });
  });
});

describe("revert reason guide: viem code sample", () => {
  // viem decodeErrorResult (https://viem.sh/docs/contract/decodeErrorResult)
  // understands Error(string) and Panic(uint256) without listing them in the ABI.
  it("decodes Panic and Error with an ABI that lists only custom errors", () => {
    expect(decodeErrorResult({ abi: insufficientBalanceAbi, data: overflowPanic })).toMatchObject({
      errorName: "Panic",
      args: [17n],
    });
    expect(
      decodeErrorResult({ abi: insufficientBalanceAbi, data: normalizeRevertData(notEnoughEther) }),
    ).toMatchObject({ errorName: "Error", args: ["Not enough Ether provided."] });
  });

  it("exposes errorName, args and raw on ContractFunctionRevertedError", () => {
    const revert = new ContractFunctionRevertedError({
      abi: insufficientBalanceAbi,
      data: insufficientBalance,
      functionName: "withdraw",
    });
    expect(revert.data?.errorName).toBe("InsufficientBalance");
    expect(revert.data?.args).toEqual([100n, 250n]);
    expect(revert.raw).toBe(insufficientBalance);
  });
});
