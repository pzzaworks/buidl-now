import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { normalizeEnsName } from "@/lib/ens";
import { EnsResolverTool } from "../ens-resolver";

// The input handling quoted in src/guides/en/ens-resolver.tsx. Live resolution
// needs the network, so these tests stub the /api/ens route and check what the
// tool sends and shows; the vitalik.eth address in the guide is its ENS record.

const VITALIK = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

function resolve(name: string) {
  render(<EnsResolverTool />);
  fireEvent.change(screen.getByPlaceholderText("vitalik.eth"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Resolve Address" }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ENS resolver guide: behaviour quoted in the copy", () => {
  it("normalizes names with ENSIP-15 before resolving", () => {
    expect(normalizeEnsName("Vitalik.eth")).toBe("vitalik.eth");
    expect(normalizeEnsName("nick.ETH")).toBe("nick.eth");
    expect(normalizeEnsName(" vitalik.eth ")).toBe("vitalik.eth");
    expect(normalizeEnsName("_ab.eth")).toBe("_ab.eth");
    // Underscores are only valid at the start of a label; empty labels and spaces are invalid.
    expect(normalizeEnsName("a_b.eth")).toBeNull();
    expect(normalizeEnsName("vitalik..eth")).toBeNull();
    expect(normalizeEnsName("abc def.eth")).toBeNull();
  });

  it("sends the normalized name to /api/ens and shows the address", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ address: VITALIK }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    resolve("Vitalik.eth");
    await waitFor(() => expect(screen.getByDisplayValue(VITALIK)).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/ens",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ ensName: "vitalik.eth" }) }),
    );
    expect(screen.getByText("Resolved Ethereum Address")).toBeInTheDocument();
  });

  it("reports a name with no address record as not found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "ENS name not found" }), { status: 404 })),
    );
    resolve("thisnamedoesnotexist-zz9q.eth");
    await waitFor(() =>
      expect(screen.getByText("Error: ENS name not found or not registered")).toBeInTheDocument(),
    );
  });

  it("reports an upstream failure as a resolve failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "Failed to resolve ENS name" }), { status: 502 })),
    );
    resolve("jesse.base.eth");
    await waitFor(() => expect(screen.getByText("Error: Failed to resolve ENS name")).toBeInTheDocument());
  });

  it("checks the .eth suffix after normalizing, so nick.ETH resolves as nick.eth", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ address: VITALIK }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    resolve("nick.ETH");
    await waitFor(() => expect(screen.getByDisplayValue(VITALIK)).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/ens",
      expect.objectContaining({ body: JSON.stringify({ ensName: "nick.eth" }) }),
    );
  });

  it.each(["vitalik.com", "VITALIK.XYZ", "vitalik"])("rejects the non-.eth name %s without a request", (name) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    resolve(name);
    expect(screen.getByText("Error: ENS name must end with .eth")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["a_b.eth", 'Invalid label "a_b": underscore allowed only at start'],
    ["vitalik..eth", 'Invalid label "": empty label'],
    ["abc def.eth", 'Invalid label "abc def": disallowed character: " " {20}'],
  ])("rejects %s, which fails ENSIP-15 normalization, without a request", (name, reason) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    resolve(name);
    expect(
      screen.getByText(`Error: Invalid ENS name, it fails ENSIP-15 normalization: ${reason}`),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a name longer than 253 characters", () => {
    resolve(`${"a".repeat(250)}.eth`);
    expect(screen.getByText("Error: ENS name is too long (at most 253 characters)")).toBeInTheDocument();
  });

  it("asks for a name when the field is empty", () => {
    render(<EnsResolverTool />);
    fireEvent.click(screen.getByRole("button", { name: "Resolve Address" }));
    expect(screen.getByText("Error: Please enter an ENS name")).toBeInTheDocument();
  });
});
