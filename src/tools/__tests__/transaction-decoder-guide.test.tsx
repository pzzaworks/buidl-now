import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  keccak256,
  parseEther,
  parseGwei,
  parseTransaction,
  recoverTransactionAddress,
  serializeTransaction,
  type Hex,
  type TransactionSerialized,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { KeccakHashTool } from "../keccak-hash";
import { TransactionDecoderTool } from "../transaction-decoder";

// Every value quoted in src/guides/en/transaction-decoder.tsx, read from the
// rendered tool. The legacy transaction is the signed example from EIP-155
// (https://eips.ethereum.org/EIPS/eip-155#example); the typed transactions are
// signed with the demo private key 1, a trivially guessable key that must never
// hold funds.

const TEST_KEY = "0x0000000000000000000000000000000000000000000000000000000000000001";
const TEST_ADDRESS = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const RECIPIENT = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const account = privateKeyToAccount(TEST_KEY);

// viem brands serialized transactions; these literals are checked by parsing and signing below.
const EIP155_TX = (
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83"
) as TransactionSerialized;
const EIP155_HASH = "0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788";
const EIP155_SENDER = "0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F";

const EIP1559_TX = (
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41"
) as TransactionSerialized;
const EIP1559_HASH = "0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76";

const UNSIGNED_TX =
  "0x02ef0182031184773594008477359400809470997970c51812dc3a010c7d01b50e0d17dc79c8880de0b6b3a764000080c0";

/** Value of the read-only field rendered under `label`, or null when it is not shown. */
function field(label: string): string | null {
  const labelElement = screen.queryByText(label, { selector: "label" });
  const control = labelElement?.parentElement?.querySelector("input, textarea");
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement
    ? control.value
    : null;
}

/** Decodes `raw` and waits for the async sender recovery to settle. */
async function decode(raw: string) {
  render(<TransactionDecoderTool />);
  fireEvent.change(screen.getByPlaceholderText(/^0xf86c/), { target: { value: raw } });
  fireEvent.click(screen.getByRole("button", { name: "Decode Transaction" }));
  await waitFor(() =>
    expect(screen.queryByText("Decoded Transaction Fields") ?? screen.queryByText(/^Error:/)).not.toBeNull(),
  );
}

describe("Transaction decoder guide: values quoted in the copy", () => {
  it("decodes the EIP-155 example (legacy, chain id 1) with its sender and hash", async () => {
    await decode(EIP155_TX);
    expect(field("Transaction Hash")).toBe(EIP155_HASH);
    expect(field("Type")).toBe("legacy");
    expect(field("Chain ID")).toBe("1");
    expect(field("From Address")).toBe(EIP155_SENDER);
    expect(field("To Address")).toBe("0x3535353535353535353535353535353535353535");
    expect(field("Value (Wei)")).toBe("1000000000000000000");
    expect(field("Value (ETH)")).toBe("1");
    expect(field("Data")).toBe("0x");
    expect(field("Nonce")).toBe("9");
    expect(field("Gas Limit")).toBe("21000");
    expect(field("Gas Price (Wei)")).toBe("20000000000");
    expect(field("Gas Price (Gwei)")).toBe("20");
    expect(field("Max Fee Per Gas")).toBeNull();
    // Cross-check with viem directly.
    expect(await recoverTransactionAddress({ serializedTransaction: EIP155_TX })).toBe(EIP155_SENDER);
    expect(keccak256(EIP155_TX)).toBe(EIP155_HASH);
  });

  it("the quoted EIP-1559 transaction is what demo key 1 signs", async () => {
    const raw = await account.signTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 0,
      to: RECIPIENT,
      value: parseEther("0.01"),
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1.5"),
    });
    expect(raw).toBe(EIP1559_TX);
    expect(await recoverTransactionAddress({ serializedTransaction: EIP1559_TX })).toBe(TEST_ADDRESS);
    expect(keccak256(EIP1559_TX)).toBe(EIP1559_HASH);
  });

  it("decodes the EIP-1559 transaction with a checksummed recipient", async () => {
    await decode(EIP1559_TX);
    expect(field("Transaction Hash")).toBe(EIP1559_HASH);
    expect(field("Type")).toBe("eip1559");
    expect(field("Chain ID")).toBe("1");
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("To Address")).toBe(RECIPIENT);
    expect(field("Value (Wei)")).toBe("10000000000000000");
    expect(field("Value (ETH)")).toBe("0.01");
    expect(field("Nonce")).toBe("0");
    expect(field("Gas Limit")).toBe("21000");
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
    expect(field("Max Priority Fee")).toBe("1.5 gwei");
    expect(field("Gas Price (Wei)")).toBeNull();
  });

  it("ignores whitespace around the pasted hex", async () => {
    await decode(`  ${EIP1559_TX}\n`);
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("Transaction Hash")).toBe(EIP1559_HASH);
  });

  it("recovers the sender and hash of an EIP-2930 transaction", async () => {
    const raw = await account.signTransaction({
      type: "eip2930",
      chainId: 1,
      nonce: 1,
      to: RECIPIENT,
      gas: 21000n,
      gasPrice: parseGwei("20"),
      accessList: [],
    });
    await decode(raw);
    expect(field("Type")).toBe("eip2930");
    expect(field("Gas Price (Gwei)")).toBe("20");
    expect(field("Value (ETH)")).toBe("0");
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("Transaction Hash")).toBe(keccak256(raw));
  });

  it("recovers the sender of an EIP-7702 transaction and shows only the common fields", async () => {
    const authorization = await account.signAuthorization({
      address: RECIPIENT,
      chainId: 1,
      nonce: 1,
    });
    const raw = await account.signTransaction({
      type: "eip7702",
      chainId: 1,
      nonce: 0,
      to: TEST_ADDRESS,
      gas: 100000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1"),
      authorizationList: [authorization],
    });
    await decode(raw);
    expect(field("Type")).toBe("eip7702");
    expect(field("Gas Limit")).toBe("100000");
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("Transaction Hash")).toBe(keccak256(raw));
    expect(screen.queryByText(/authorization/i)).toBeNull();
  });

  it("shows a zero priority fee and a zero gas price as 0", async () => {
    const eip1559 = await account.signTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 0,
      to: RECIPIENT,
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: 0n,
    });
    // viem drops zero fields when parsing; the tool must still show them.
    expect(parseTransaction(eip1559).maxPriorityFeePerGas).toBeUndefined();
    await decode(eip1559);
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
    expect(field("Max Priority Fee")).toBe("0 gwei");
  });

  it("shows a zero gas price on a legacy transaction", async () => {
    const legacy = await account.signTransaction({
      type: "legacy",
      chainId: 1,
      nonce: 0,
      to: RECIPIENT,
      gas: 21000n,
      gasPrice: 0n,
    });
    await decode(legacy);
    expect(field("Gas Price (Wei)")).toBe("0");
    expect(field("Gas Price (Gwei)")).toBe("0");
    expect(field("From Address")).toBe(TEST_ADDRESS);
  });

  it("shows viem's error for input that is not a serialized transaction", async () => {
    await decode("0x1234");
    expect(screen.getByText(/^Error:/).textContent).toContain(
      'Serialized transaction type "0x12" is invalid.',
    );
  });

  it("asks for input when the field is empty", () => {
    render(<TransactionDecoderTool />);
    fireEvent.click(screen.getByRole("button", { name: "Decode Transaction" }));
    expect(screen.getByText("Error: Please enter a transaction hex")).toBeInTheDocument();
  });

  it("the transaction hash matches the Keccak-256 tool's hex-mode hash of the raw bytes", () => {
    render(<KeccakHashTool />);
    fireEvent.click(screen.getByRole("button", { name: "Hex" }));
    fireEvent.change(screen.getByPlaceholderText("Enter hex data (e.g., 0xdeadbeef)..."), {
      target: { value: EIP155_TX },
    });
    expect(field("Keccak-256 Hash")).toBe(EIP155_HASH);
  });

  it("decodes an EIP-4844 transaction with its sender and hash", async () => {
    const raw = await account.signTransaction({
      type: "eip4844",
      chainId: 1,
      nonce: 0,
      to: RECIPIENT,
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1"),
      maxFeePerBlobGas: parseGwei("1"),
      blobVersionedHashes: [`0x01${"00".repeat(31)}`],
    });
    await decode(raw);
    expect(field("Type")).toBe("eip4844");
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("Transaction Hash")).toBe(keccak256(raw));
  });

  it("hashes an EIP-4844 network wrapper without its blobs, commitments and proofs", async () => {
    const tx = {
      type: "eip4844",
      chainId: 1,
      nonce: 0,
      to: RECIPIENT,
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1"),
      maxFeePerBlobGas: parseGwei("1"),
      blobVersionedHashes: [`0x01${"00".repeat(31)}`],
    } as const;
    const signed = await account.signTransaction(tx);
    const { r, s, yParity } = parseTransaction(signed);
    // Short sidecar bytes are enough: the serializer does not check KZG data.
    const sidecar = { blob: `0x${"00".repeat(32)}`, commitment: `0x${"11".repeat(48)}`, proof: `0x${"22".repeat(48)}` } as const;
    const wrapped = serializeTransaction({ ...tx, sidecars: [sidecar] }, { r: r as Hex, s: s as Hex, yParity: yParity ?? 0 });
    expect(wrapped).not.toBe(signed);
    await decode(wrapped);
    expect(field("Transaction Hash")).toBe(keccak256(signed));
    expect(field("From Address")).toBe(TEST_ADDRESS);
  });

  it("recovers the sender of a pre-EIP-155 legacy transaction and leaves To empty for a deployment", async () => {
    const raw = await account.signTransaction({
      type: "legacy",
      nonce: 0,
      gas: 100000n,
      gasPrice: parseGwei("20"),
      data: "0x6000",
    });
    expect(raw.slice(-134, -132)).toMatch(/^1[bc]$/); // v is 27 or 28
    await decode(raw);
    expect(field("Type")).toBe("legacy");
    expect(field("Chain ID")).toBe("");
    expect(field("To Address")).toBe("");
    expect(field("Data")).toBe("0x6000");
    expect(field("From Address")).toBe(TEST_ADDRESS);
    expect(field("Transaction Hash")).toBe(keccak256(raw));
  });

  it("shows no sender or hash for an unsigned transaction", async () => {
    await decode(UNSIGNED_TX);
    expect(field("Type")).toBe("eip1559");
    expect(field("Nonce")).toBe("785");
    expect(field("From Address")).toBeNull();
    expect(field("Transaction Hash")).toBeNull();
    expect(
      screen.getByText(
        "Unsigned transaction: without a signature there is no sender to recover and no transaction hash.",
      ),
    ).toBeInTheDocument();
  });

  it("explains a failed recovery and still shows the hash", async () => {
    const n = "0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141";
    const raw = serializeTransaction(
      {
        type: "eip1559",
        chainId: 1,
        nonce: 0,
        to: RECIPIENT,
        gas: 21000n,
        maxFeePerGas: parseGwei("30"),
        maxPriorityFeePerGas: parseGwei("1"),
      },
      { r: n, s: `0x${"00".repeat(31)}01`, yParity: 0 },
    );
    await decode(raw);
    expect(field("Transaction Hash")).toBe(keccak256(raw));
    expect(field("From Address")).toBe("");
    expect(screen.getByText(/^Could not recover the sender: expected valid r/)).toBeInTheDocument();
  });
});
