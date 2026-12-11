import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { encodeFunctionData, erc20Abi, parseEther } from "viem";
import { SafeBatchBuilderTool } from "../safe-batch-builder";

// Every value quoted in src/guides/en/safe-batch-builder.tsx, read from the
// rendered tool. Recipients are the public Hardhat/Anvil test accounts #1 and #2;
// the token is mainnet USDC (6 decimals).

const USDC = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const ALICE = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const BOB = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";

const TRANSFER_DATA =
  "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240";

const EXPECTED_JSON = `{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.16.3"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null,
      "operation": 0
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "${TRANSFER_DATA}",
      "contractMethod": null,
      "contractInputsValues": null,
      "operation": 0
    }
  ]
}`;

function card(index: number) {
  const heading = screen.getByText(`Transaction #${index}`);
  const box = heading.closest("div.p-4");
  if (!(box instanceof HTMLElement)) throw new Error(`card ${index} not found`);
  const inputs = box.querySelectorAll("input");
  const textarea = box.querySelector("textarea");
  if (inputs.length < 2 || !textarea) throw new Error(`card ${index} fields not found`);
  return { to: inputs[0], value: inputs[1], data: textarea };
}

function fill(index: number, to: string, value: string, data: string) {
  const fields = card(index);
  fireEvent.change(fields.to, { target: { value: to } });
  fireEvent.change(fields.value, { target: { value } });
  fireEvent.change(fields.data, { target: { value: data } });
}

function generate() {
  fireEvent.click(screen.getByRole("button", { name: "Generate Batch" }));
}

/** The batch JSON exactly as the copy button puts it on the clipboard. */
async function output(): Promise<string> {
  const writeText = vi.mocked(navigator.clipboard.writeText);
  writeText.mockClear();
  await act(async () => {
    fireEvent.click(screen.getByTitle(/^(Copy to clipboard|Copied!)$/));
  });
  return String(writeText.mock.calls[0]?.[0] ?? "");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Safe batch builder guide: values quoted in the copy", () => {
  it("the transfer calldata is USDC transfer(bob, 1 USDC)", () => {
    expect(
      encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [BOB, 1_000_000n] }),
    ).toBe(TRANSFER_DATA);
    expect(parseEther("0.01").toString()).toBe("10000000000000000");
  });

  it("builds the two-transaction batch shown in the guide", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(1767225600000);
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "10000000000000000", "0x");
    fireEvent.click(screen.getByRole("button", { name: "+ Add Transaction" }));
    fill(2, USDC, "0", TRANSFER_DATA);
    generate();
    expect(await output()).toContain(EXPECTED_JSON);
  });

  it("writes operation 1 for DelegateCall", async () => {
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "0", "0x");
    fireEvent.click(screen.getByRole("button", { name: "DelegateCall (1)" }));
    generate();
    expect(await output()).toContain('"operation": 1');
  });

  it("passes the value through as typed, so 1e18 or 0.5 are not rejected", async () => {
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "1e18", "0x");
    generate();
    expect(await output()).toContain('"value": "1e18"');
    fill(1, ALICE, "0.5", "0x");
    generate();
    expect(await output()).toContain('"value": "0.5"');
  });

  it("only checks the 0x prefix of the data", async () => {
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "0", "0xzz");
    generate();
    expect(await output()).toContain('"data": "0xzz"');
  });

  it("shows the validation errors", () => {
    render(<SafeBatchBuilderTool />);
    generate();
    expect(screen.getByText("All transactions must have a 'to' address")).toBeInTheDocument();
    fill(1, "0x1234", "0", "0x");
    generate();
    expect(screen.getByText("Invalid address: 0x1234")).toBeInTheDocument();
    fill(1, ALICE, "-1", "0x");
    generate();
    expect(screen.getByText("Invalid value: -1")).toBeInTheDocument();
    fill(1, ALICE, "0", "a9059cbb");
    generate();
    expect(screen.getByText("Data must start with 0x: a9059cbb")).toBeInTheDocument();
  });
});
