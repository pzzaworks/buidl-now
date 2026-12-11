import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { encodeAbiParameters, keccak256, parseAbiParameters, parseEther, toBytes } from "viem";
import { TimelockTransactionBuilderTool } from "../timelock-transaction-builder";

// Every value quoted in src/guides/en/timelock-transaction-builder.tsx, read from
// the rendered tool with the clock fixed at Unix time 1767225600. The target is
// mainnet USDC and the recipient the public Hardhat/Anvil test account #2.

const NOW_MS = 1767225600000;
const USDC = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const BOB = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";

const EXPECTED_QUEUE_JSON = `{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0xa9059cbb",
  "eta": 1767398400
}`;

/** Value of the field rendered under `label`, or null when it is not shown. */
function field(label: string): string | null {
  const labelElement = screen.queryByText(label, { selector: "label" });
  const control = labelElement?.parentElement?.querySelector("input, textarea");
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement
    ? control.value
    : null;
}

function setField(label: string, value: string) {
  const labelElement = screen.getByText(label, { selector: "label" });
  const control = labelElement.parentElement?.querySelector("input, textarea");
  if (!control) throw new Error(`no control for ${label}`);
  fireEvent.change(control, { target: { value } });
}

function build(inputs: Record<string, string>) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW_MS);
  render(<TimelockTransactionBuilderTool />);
  for (const [label, value] of Object.entries(inputs)) setField(label, value);
  fireEvent.click(screen.getByRole("button", { name: "Generate Timelock Data" }));
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Timelock builder guide: values quoted in the copy", () => {
  it("builds the 2-day transfer example; the parameters are not encoded", () => {
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address,uint256)",
      "Parameters (comma-separated)": `${BOB}, 1000000`,
      "Delay (Days)": "2",
    });
    expect(field("Function Calldata")).toBe("0xa9059cbb");
    expect(field("ETA Timestamp (Unix)")).toBe("1767398400");
    expect(Number(field("ETA Timestamp (Unix)")) - NOW_MS / 1000).toBe(172800);
    expect(field("Queue Transaction Data")).toBe(EXPECTED_QUEUE_JSON);
    expect(field("Execute Transaction Data")).toBe(EXPECTED_QUEUE_JSON);
  });

  it("adds hours to days", () => {
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address,uint256)",
      "Delay (Days)": "2",
      "Delay (Hours)": "12",
    });
    expect(field("ETA Timestamp (Unix)")).toBe(String(NOW_MS / 1000 + 2 * 86400 + 12 * 3600));
  });

  it("the data a Compound-style Timelock expects for that call", () => {
    // With a non-empty signature, Timelock.executeTransaction prepends the selector
    // itself, so data must be the ABI-encoded arguments only.
    expect(
      encodeAbiParameters(parseAbiParameters("address, uint256"), [BOB, 1_000_000n]),
    ).toBe(
      "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
    );
  });

  it("hashes the signature text exactly as typed", () => {
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address to, uint256 amount)",
      "Delay (Days)": "2",
    });
    const selector = field("Function Calldata");
    expect(selector).toBe(keccak256(toBytes("transfer(address to, uint256 amount)")).slice(0, 10));
    expect(selector).not.toBe("0xa9059cbb");
  });

  it("copies the Value (ETH) text into the JSON without converting it to wei", () => {
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address,uint256)",
      "Value (ETH)": "0.5",
      "Delay (Days)": "2",
    });
    expect(field("Queue Transaction Data")).toContain('"value": "0.5"');
    expect(parseEther("0.5").toString()).toBe("500000000000000000");
  });

  it("drops fractions: 1.5 days is read as 1 day", () => {
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address,uint256)",
      "Delay (Days)": "1.5",
    });
    expect(field("ETA Timestamp (Unix)")).toBe(String(NOW_MS / 1000 + 86400));
  });

  it("shows no output and no message for invalid input", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    build({
      "Target Contract Address": "0x1234",
      "Function Signature": "transfer(address,uint256)",
      "Delay (Days)": "2",
    });
    expect(field("Function Calldata")).toBeNull();
    expect(screen.queryByText("Invalid target address")).toBeNull();
    consoleError.mockRestore();
  });

  it("shows no output when the delay is zero", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    build({
      "Target Contract Address": USDC,
      "Function Signature": "transfer(address,uint256)",
    });
    expect(field("Function Calldata")).toBeNull();
    expect(screen.queryByText("Delay must be greater than 0")).toBeNull();
    consoleError.mockRestore();
  });
});
