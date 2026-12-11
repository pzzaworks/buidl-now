import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { encodeFunctionData, parseAbi, parseEther } from "viem";
import { TimelockTransactionBuilderTool } from "../timelock-transaction-builder";

// Every value quoted in src/guides/en/timelock-transaction-builder.tsx, read from
// the rendered tool with the clock fixed at Unix time 1767225600. The target is
// mainnet USDC and the recipient the public Hardhat/Anvil test account #2.

const NOW_MS = 1767225600000;
const USDC = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
const BOB = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";

const FUNCTION_CALLDATA =
  "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240";

const EXPECTED_QUEUE_JSON = `{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}`;

const EXPECTED_QUEUE_CALLDATA =
  "0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240";

const EXPECTED_SCHEDULE_JSON = `{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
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

function build(inputs: Record<string, string>, type = "Compound Timelock") {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW_MS);
  render(<TimelockTransactionBuilderTool />);
  fireEvent.click(screen.getByRole("button", { name: type }));
  for (const [label, value] of Object.entries(inputs)) setField(label, value);
  fireEvent.click(screen.getByRole("button", { name: "Generate Timelock Data" }));
}

const example = {
  "Target Contract Address": USDC,
  "Function Signature": "transfer(address,uint256)",
  "Parameters (comma-separated)": `${BOB}, 1000000`,
  "Value (ETH)": "0",
  "Delay (Days)": "2",
};

afterEach(() => {
  vi.useRealTimers();
});

describe("Timelock builder guide: values quoted in the copy", () => {
  it("worked example: Compound queue of a 1 USDC transfer", () => {
    build(example);
    expect(field("ETA Safety Margin (Minutes)")).toBe("10");
    expect(field("Function Calldata")).toBe(FUNCTION_CALLDATA);
    expect(field("ETA Timestamp (Unix)")).toBe("1767399000");
    expect(1767399000 - NOW_MS / 1000).toBe(172800 + 600);
    expect(field("Queue Transaction Data")).toBe(EXPECTED_QUEUE_JSON);
    expect(field("Execute Transaction Data")).toBe(EXPECTED_QUEUE_JSON);
    expect(field("data Argument (Encoded Parameters)")).toBe(`0x${FUNCTION_CALLDATA.slice(10)}`);
    expect(FUNCTION_CALLDATA.slice(0, 10)).toBe("0xa9059cbb");
    expect(field("queueTransaction Calldata")).toBe(EXPECTED_QUEUE_CALLDATA);
    expect(EXPECTED_QUEUE_CALLDATA.slice(0, 10)).toBe("0x3a66f901");
  });

  it("a margin of 0 gives exactly now plus the delay", () => {
    build({ ...example, "ETA Safety Margin (Minutes)": "0" });
    expect(field("ETA Timestamp (Unix)")).toBe(String(NOW_MS / 1000 + 172800));
  });

  it("worked example: the same call on a TimelockController", () => {
    build(example, "OpenZeppelin TimelockController");
    expect(field("Ready Timestamp (Unix)")).toBe("1767398400");
    expect(field("Schedule Transaction Data")).toBe(EXPECTED_SCHEDULE_JSON);
    expect(field("schedule Calldata")?.slice(0, 10)).toBe("0x01d5062a");
    expect(field("execute Calldata")?.slice(0, 10)).toBe("0x134008d3");
  });

  it("normalises a signature with names and the function keyword", () => {
    build({ ...example, "Function Signature": "function transfer(address to, uint256 amount)" });
    expect(field("Queue Transaction Data")).toBe(EXPECTED_QUEUE_JSON);
  });

  it("accepts every example of the parameter syntax table", () => {
    build({
      ...example,
      "Function Signature": "f(address,uint256,bool,bytes4,string,uint256[],(uint8,bool))",
      "Parameters (comma-separated)": `${BOB}, 1000000, true, 0xa9059cbb, "a, b", [1, 2, 3], (255, true)`,
    });
    const abi = parseAbi(["function f(address,uint256,bool,bytes4,string,uint256[],(uint8,bool))"]);
    expect(field("Function Calldata")).toBe(
      encodeFunctionData({
        abi,
        functionName: "f",
        args: [BOB, 1_000_000n, true, "0xa9059cbb", "a, b", [1n, 2n, 3n], [255, true]],
      }),
    );
  });

  it("converts 0.5 ETH to 500000000000000000 wei", () => {
    build({ ...example, "Value (ETH)": "0.5" });
    expect(JSON.parse(field("Queue Transaction Data") ?? "").value).toBe("500000000000000000");
    expect(parseEther("0.5").toString()).toBe("500000000000000000");
  });

  it.each([
    ["Target Contract Address", "0x1234", "Invalid target address"],
    ["Parameters (comma-separated)", BOB, "The signature takes 2 parameters, but 1 were given"],
    ["Parameters (comma-separated)", `${BOB}, 1e6`, "Parameter 2 (uint256) is invalid: 1e6"],
    ["Value (ETH)", "1,5", "Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5"],
    ["Value (ETH)", "1e3", "Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5"],
    ["Value (ETH)", "-1", "Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5"],
    ["Value (ETH)", "0.0000000000000000001", "Value (ETH) must be a non-negative decimal number with at most 18 decimals, e.g. 0.5"],
    ["Delay (Days)", "1.5", "Delay days and hours must be whole non-negative numbers"],
    ["Delay (Days)", "", "Delay must be greater than 0"],
  ])("shows the validation message for %s = %s", (label, value, message) => {
    build({ ...example, [label]: value });
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(field("Function Calldata")).toBeNull();
  });
});
