import { describe, expect, it } from "vitest";
import { tools } from "@/lib/tools-list";
import { hasToolLoader, loadToolConfig } from "@/lib/tool-loaders";

// The tool list (what the site links to) and the loaders (what the page can
// open) are kept by hand; a tool missing from either would render as
// "not available" on its own page.
describe("tool loaders", () => {
  it("has a loader for every listed tool", () => {
    expect(tools.filter((tool) => !hasToolLoader(tool.id)).map((tool) => tool.id)).toEqual([]);
  });

  it("loads the config of the tool it is keyed by", async () => {
    const configs = await Promise.all(tools.map((tool) => loadToolConfig(tool.id)));
    expect(
      tools
        .filter((tool, index) => configs[index]?.id !== tool.id)
        .map((tool) => tool.id),
    ).toEqual([]);
  });

  it("resolves an unknown id to undefined", async () => {
    expect(hasToolLoader("not-a-tool")).toBe(false);
    await expect(loadToolConfig("not-a-tool")).resolves.toBeUndefined();
  });
});
