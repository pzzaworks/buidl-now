import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { encodeFunctionData, erc20Abi, parseEther } from "viem";
import { SafeBatchBuilderTool } from "../safe-batch-builder";
import { calculateSafeBatchChecksum, type ChecksumJson } from "@/lib/web3/safe-batch";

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
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "${TRANSFER_DATA}",
      "contractMethod": null,
      "contractInputsValues": null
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

/** The Transaction Builder's import check: drop meta.checksum, recompute, compare. */
function importValidates(fileText: string): boolean {
  const parsed: { meta: { checksum?: string; [key: string]: ChecksumJson }; [key: string]: ChecksumJson } =
    JSON.parse(fileText);
  const { checksum, ...meta } = parsed.meta;
  return calculateSafeBatchChecksum({ ...parsed, meta }) === checksum;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Safe batch builder guide: values quoted in the copy", () => {
  it("the transfer calldata is USDC transfer(bob, 1 USDC)", () => {
    expect(
      encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [BOB, 1_000_000n] }),
    ).toBe(TRANSFER_DATA);
    expect(TRANSFER_DATA.slice(0, 10)).toBe("0xa9059cbb");
    expect(parseEther("0.01").toString()).toBe("10000000000000000");
  });

  it("builds the two-transaction batch shown in the guide, and downloads it as safe-batch-1.json", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(1767225600000);
    render(<SafeBatchBuilderTool />);
    expect(screen.getByLabelText("Network")).toHaveValue("1");
    fill(1, ALICE, "10000000000000000", "0x");
    fireEvent.click(screen.getByRole("button", { name: "+ Add Transaction" }));
    fill(2, USDC, "0", TRANSFER_DATA);
    generate();
    const text = await output();
    expect(text).toBe(EXPECTED_JSON);
    expect(importValidates(text)).toBe(true);

    const { createObjectURL, revokeObjectURL } = URL;
    const names: string[] = [];
    URL.createObjectURL = () => "blob:batch";
    URL.revokeObjectURL = () => undefined;
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download);
    });
    fireEvent.click(screen.getByRole("button", { name: "Download JSON File" }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    expect(names).toEqual(["safe-batch-1.json"]);
  });

  it("renaming meta.name keeps the checksum valid; changing any other value does not", async () => {
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "10000000000000000", "0x");
    generate();
    const text = await output();
    expect(importValidates(text.replace('"Custom Transaction Batch"', '"Payroll"'))).toBe(true);
    expect(importValidates(text.replace('"chainId": "1"', '"chainId": "10"'))).toBe(false);
    expect(importValidates(text.replace('"value": "10000000000000000"', '"value": "1"'))).toBe(false);
  });

  it("writes no operation field", async () => {
    render(<SafeBatchBuilderTool />);
    fill(1, ALICE, "0", "0x");
    generate();
    expect(await output()).not.toContain("operation");
  });

  it("lists the networks named in the guide", () => {
    render(<SafeBatchBuilderTool />);
    const network = screen.getByLabelText("Network");
    for (const [id, name] of [
      ["1", "Ethereum"],
      ["10", "OP Mainnet"],
      ["137", "Polygon"],
      ["8453", "Base"],
      ["42161", "Arbitrum One"],
      ["11155111", "Sepolia"],
    ]) {
      expect(network.querySelector(`option[value="${id}"]`)?.textContent).toBe(`${name} (${id})`);
    }
    expect(screen.getByRole("option", { name: "Other (enter chain ID)" })).toBeInTheDocument();
  });

  it("shows the validation messages", () => {
    render(<SafeBatchBuilderTool />);
    generate();
    expect(screen.getByRole("alert")).toHaveTextContent("All transactions must have a 'to' address");
    fill(1, "0x1234", "0", "0x");
    generate();
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid address: 0x1234");
    for (const value of ["0.5", "1e18", "-1", "1,000"]) {
      fill(1, ALICE, value, "0x");
      generate();
      expect(screen.getByRole("alert")).toHaveTextContent(`Invalid value: ${value}`);
    }
    fill(1, ALICE, "0", "0xzz");
    generate();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Data must be 0x followed by an even number of hex digits: 0xzz",
    );
    fill(1, ALICE, "0", "0x");
    fireEvent.change(screen.getByLabelText("Network"), { target: { value: "custom" } });
    fireEvent.change(screen.getByLabelText("Chain ID"), { target: { value: "0" } });
    generate();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Invalid chain ID: 0. Enter a positive whole number, e.g. 11155111",
    );
  });
});
