import { describe, expect, it, vi } from "vitest";
import { encodeErrorResult, parseAbi, toFunctionSelector } from "viem";
import {
  decodeRevertData,
  errorStringSelector,
  lookupRevertData,
  normalizeRevertData,
  panicSelector,
  parseErrorAbi,
  RevertDataError,
  RpcLookupError,
} from "@/lib/web3/revert-reason";

// Revert data example from the Solidity docs ("Panic via assert and Error via
// require", https://docs.soliditylang.org/en/latest/control-structures.html):
// revert("Not enough Ether provided.") returns this data.
const notEnoughEther =
  "0x08c379a0" +
  "0000000000000000000000000000000000000000000000000000000000000020" +
  "000000000000000000000000000000000000000000000000000000000000001a" +
  "4e6f7420656e6f7567682045746865722070726f76696465642e000000000000";

describe("selectors", () => {
  it("are the first 4 bytes of keccak256 of the signatures", () => {
    expect(toFunctionSelector("Error(string)")).toBe(errorStringSelector);
    expect(toFunctionSelector("Panic(uint256)")).toBe(panicSelector);
  });
});

describe("decodeRevertData", () => {
  it("decodes the Solidity docs Error(string) example", () => {
    expect(decodeRevertData(normalizeRevertData(notEnoughEther))).toEqual({
      kind: "error",
      selector: "0x08c379a0",
      message: "Not enough Ether provided.",
    });
  });

  it("keeps UTF-8 messages intact", () => {
    const data = encodeErrorResult({
      abi: parseAbi(["error Error(string)"]),
      errorName: "Error",
      args: ["Bakiye yetersiz: ödeme reddedildi ✓"],
    });
    expect(decodeRevertData(data)).toMatchObject({ kind: "error", message: "Bakiye yetersiz: ödeme reddedildi ✓" });
  });

  it("decodes Panic(uint256) 0x11 as arithmetic overflow", () => {
    const data = `${panicSelector}${"11".padStart(64, "0")}` as const;
    expect(decodeRevertData(data)).toEqual({
      kind: "panic",
      selector: panicSelector,
      code: 0x11n,
      description: "Arithmetic overflow or underflow outside an unchecked block",
    });
  });

  it("reports unknown panic codes without a description", () => {
    const data = `${panicSelector}${"99".padStart(64, "0")}` as const;
    expect(decodeRevertData(data)).toMatchObject({ kind: "panic", code: 0x99n, description: undefined });
  });

  it("labels custom errors by selector and decodes them with a signature", () => {
    const abi = parseAbi(["error InsufficientBalance(uint256 available, uint256 required)"]);
    const data = encodeErrorResult({ abi, errorName: "InsufficientBalance", args: [5n, 10n] });
    // bytes4(keccak256("InsufficientBalance(uint256,uint256)"))
    const selector = toFunctionSelector("InsufficientBalance(uint256,uint256)");

    expect(decodeRevertData(data)).toEqual({ kind: "custom", selector });
    expect(
      decodeRevertData(data, parseErrorAbi("InsufficientBalance(uint256 available, uint256 required)")),
    ).toEqual({
      kind: "custom",
      selector,
      decoded: {
        name: "InsufficientBalance",
        signature: "error InsufficientBalance(uint256 available, uint256 required)",
        args: [
          { name: "available", type: "uint256", value: "5" },
          { name: "required", type: "uint256", value: "10" },
        ],
      },
    });
  });

  it("reads errors from a JSON ABI or a build artifact", () => {
    const jsonAbi = JSON.stringify([
      { type: "function", name: "transfer", inputs: [], outputs: [], stateMutability: "nonpayable" },
      { type: "error", name: "Unauthorized", inputs: [{ name: "caller", type: "address" }] },
    ]);
    expect(parseErrorAbi(jsonAbi).map((item) => item.name)).toEqual(["Unauthorized"]);
    expect(parseErrorAbi(JSON.stringify({ abi: JSON.parse(jsonAbi) }))).toHaveLength(1);
  });

  it("treats empty data as a revert without a reason", () => {
    expect(decodeRevertData(normalizeRevertData("0x"))).toEqual({ kind: "empty" });
  });

  it("rejects malformed input", () => {
    expect(() => normalizeRevertData("0x123")).toThrow(RevertDataError);
    expect(() => normalizeRevertData("0x08c3")).toThrow(RevertDataError);
    expect(() => decodeRevertData(normalizeRevertData("0x08c379a0ff"))).toThrow(RevertDataError);
    expect(() => parseErrorAbi("[not json")).toThrow(RevertDataError);
  });
});

describe("lookupRevertData", () => {
  const txHash = `0x${"ab".repeat(32)}`;

  function rpcStub(answers: Record<string, unknown>) {
    return vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const request = JSON.parse(String(init?.body)) as { method: string; params: unknown[] };
      return new Response(JSON.stringify({ jsonrpc: "2.0", id: 1, ...(answers[request.method] as object) }));
    });
  }

  it("replays the failed transaction on the parent block and returns its revert data", async () => {
    const fetchStub = rpcStub({
      eth_getTransactionReceipt: { result: { status: "0x0", blockNumber: "0x10" } },
      eth_getTransactionByHash: {
        result: { from: "0x1111111111111111111111111111111111111111", to: "0x2222222222222222222222222222222222222222", input: "0x", value: "0x0", gas: "0x5208" },
      },
      eth_call: { error: { code: 3, message: "execution reverted", data: notEnoughEther } },
    });
    const result = await lookupRevertData("https://rpc.example.com", txHash, fetchStub);
    expect(result).toEqual({ status: "reverted", data: notEnoughEther, blockNumber: 16n });

    const callRequest = JSON.parse(String(fetchStub.mock.calls[2][1]?.body)) as { params: unknown[] };
    expect(callRequest.params[1]).toBe("0xf");
  });

  it("reports successful transactions and replays that do not revert", async () => {
    const succeeded = rpcStub({ eth_getTransactionReceipt: { result: { status: "0x1", blockNumber: "0x10" } } });
    expect(await lookupRevertData("https://rpc.example.com", txHash, succeeded)).toEqual({ status: "succeeded" });

    const noRevert = rpcStub({
      eth_getTransactionReceipt: { result: { status: "0x0", blockNumber: "0x10" } },
      eth_getTransactionByHash: { result: { from: "0x1111111111111111111111111111111111111111", input: "0x" } },
      eth_call: { result: "0x" },
    });
    expect(await lookupRevertData("https://rpc.example.com", txHash, noRevert)).toEqual({
      status: "replayDidNotRevert",
      blockNumber: 16n,
    });
  });

  it("validates the RPC URL and the hash before calling anything", async () => {
    const fetchStub = rpcStub({});
    await expect(lookupRevertData("ftp://rpc.example.com", txHash, fetchStub)).rejects.toThrow(RpcLookupError);
    await expect(lookupRevertData("ftp://rpc.example.com", txHash, fetchStub)).rejects.toMatchObject({
      code: "invalidRpcUrl",
    });
    await expect(lookupRevertData("https://rpc.example.com", "0x1234", fetchStub)).rejects.toMatchObject({
      code: "invalidTxHash",
    });
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("reports an unknown transaction separately from RPC errors", async () => {
    await expect(lookupRevertData("https://rpc.example.com", txHash, rpcStub({}))).rejects.toMatchObject({
      code: "txNotFound",
    });
  });
});
