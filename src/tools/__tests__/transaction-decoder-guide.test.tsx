import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { keccak256, parseEther, parseGwei, recoverTransactionAddress, type TransactionSerialized } from "viem";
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

// viem brands serialized transactions; these literals are checked by parsing and signing below.
const EIP155_TX = (
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83"
) as TransactionSerialized;

const EIP155_HASH = "0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788";

const EIP1559_TX = (
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41"
) as TransactionSerialized;

/** Value of the read-only field rendered under `label`, or null when it is not shown. */
function field(label: string): string | null {
  const labelElement = screen.queryByText(label, { selector: "label" });
  const control = labelElement?.parentElement?.querySelector("input, textarea");
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement
    ? control.value
    : null;
}

function decode(raw: string) {
  render(<TransactionDecoderTool />);
  fireEvent.change(screen.getByPlaceholderText(/^0xf86c/), { target: { value: raw } });
  fireEvent.click(screen.getByRole("button", { name: "Decode Transaction" }));
}

describe("Transaction decoder guide: values quoted in the copy", () => {
  it("decodes the EIP-155 example (legacy, chain id 1)", async () => {
    decode(EIP155_TX);
    expect(field("Type")).toBe("legacy");
    expect(field("Chain ID")).toBe("1");
    expect(field("From Address")).toBe("");
    expect(field("To Address")).toBe("0x3535353535353535353535353535353535353535");
    expect(field("Value (Wei)")).toBe("1000000000000000000");
    expect(field("Value (ETH)")).toBe("1");
    expect(field("Data")).toBe("0x");
    expect(field("Nonce")).toBe("9");
    expect(field("Gas Limit")).toBe("21000");
    expect(field("Gas Price (Wei)")).toBe("20000000000");
    expect(field("Gas Price (Gwei)")).toBe("20");
    expect(field("Max Fee Per Gas")).toBeNull();
    // The sender is recoverable from the signature, but the tool leaves it empty.
    expect(await recoverTransactionAddress({ serializedTransaction: EIP155_TX })).toBe(
      "0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F",
    );
  });

  it("the quoted EIP-1559 transaction is what demo key 1 signs", async () => {
    const account = privateKeyToAccount(TEST_KEY);
    const raw = await account.signTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 0,
      to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      value: parseEther("0.01"),
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1.5"),
    });
    expect(raw).toBe(EIP1559_TX);
    expect(await recoverTransactionAddress({ serializedTransaction: EIP1559_TX })).toBe(TEST_ADDRESS);
  });

  it("decodes the EIP-1559 transaction", () => {
    decode(EIP1559_TX);
    expect(field("Type")).toBe("eip1559");
    expect(field("Chain ID")).toBe("1");
    // The recipient is shown as encoded, in lowercase, not EIP-55 checksummed.
    expect(field("To Address")).toBe("0x70997970c51812dc3a010c7d01b50e0d17dc79c8");
    expect(field("Value (Wei)")).toBe("10000000000000000");
    expect(field("Value (ETH)")).toBe("0.01");
    expect(field("Nonce")).toBe("0");
    expect(field("Gas Limit")).toBe("21000");
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
    expect(field("Max Priority Fee")).toBe("1.5 gwei");
    expect(field("Gas Price (Wei)")).toBeNull();
  });

  it("shows gas price fields for an EIP-2930 transaction", async () => {
    const raw = await privateKeyToAccount(TEST_KEY).signTransaction({
      type: "eip2930",
      chainId: 1,
      nonce: 1,
      to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      gas: 21000n,
      gasPrice: parseGwei("20"),
      accessList: [],
    });
    decode(raw);
    expect(field("Type")).toBe("eip2930");
    expect(field("Gas Price (Gwei)")).toBe("20");
    expect(field("Value (ETH)")).toBe("0");
  });

  it("reports the type of an EIP-7702 transaction and shows only the common fields", async () => {
    const account = privateKeyToAccount(TEST_KEY);
    const authorization = await account.signAuthorization({
      address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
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
    decode(raw);
    expect(field("Type")).toBe("eip7702");
    expect(field("Gas Limit")).toBe("100000");
    expect(screen.queryByText(/authorization/i)).toBeNull();
  });

  it("hides a zero priority fee", async () => {
    const raw = await privateKeyToAccount(TEST_KEY).signTransaction({
      type: "eip1559",
      chainId: 1,
      nonce: 0,
      to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: 0n,
    });
    decode(raw);
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
    expect(field("Max Priority Fee")).toBeNull();
  });

  it("shows viem's error for input that is not a serialized transaction", () => {
    decode("0x1234");
    expect(screen.getByText(/^Error:/).textContent).toContain(
      'Serialized transaction type "0x12" is invalid.',
    );
  });

  it("asks for input when the field is empty", () => {
    render(<TransactionDecoderTool />);
    fireEvent.click(screen.getByRole("button", { name: "Decode Transaction" }));
    expect(screen.getByText("Error: Please enter a transaction hex")).toBeInTheDocument();
  });

  it("the transaction hash is the Keccak-256 tool's hex-mode hash of the raw bytes", () => {
    render(<KeccakHashTool />);
    fireEvent.click(screen.getByRole("button", { name: "Hex" }));
    fireEvent.change(screen.getByPlaceholderText("Enter hex data (e.g., 0xdeadbeef)..."), {
      target: { value: EIP155_TX },
    });
    expect(field("Keccak-256 Hash")).toBe(EIP155_HASH);
    expect(keccak256(EIP155_TX)).toBe(EIP155_HASH);
  });

  it("decodes an EIP-4844 transaction with the max fee fields", async () => {
    const raw = await privateKeyToAccount(TEST_KEY).signTransaction({
      type: "eip4844",
      chainId: 1,
      nonce: 0,
      to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      gas: 21000n,
      maxFeePerGas: parseGwei("30"),
      maxPriorityFeePerGas: parseGwei("1"),
      maxFeePerBlobGas: parseGwei("1"),
      blobVersionedHashes: [`0x01${"00".repeat(31)}`],
    });
    decode(raw);
    expect(field("Type")).toBe("eip4844");
    expect(field("Max Fee Per Gas")).toBe("30 gwei");
  });

  it("leaves Chain ID empty for a pre-EIP-155 legacy transaction and To empty for a deployment", async () => {
    const raw = await privateKeyToAccount(TEST_KEY).signTransaction({
      type: "legacy",
      nonce: 0,
      gas: 100000n,
      gasPrice: parseGwei("20"),
      data: "0x6000",
    });
    expect(raw.slice(-134, -132)).toMatch(/^1[bc]$/); // v is 27 or 28
    decode(raw);
    expect(field("Type")).toBe("legacy");
    expect(field("Chain ID")).toBe("");
    expect(field("To Address")).toBe("");
    expect(field("Data")).toBe("0x6000");
  });
});
