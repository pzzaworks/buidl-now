import { describe, expect, it } from "vitest";
import { tools } from "@/lib/tools-list";
import { web3HubFaqs, web3HubGroups, web3HubTasks, web3NetworkUse } from "@/lib/web3-hub";

const web3Ids = tools.filter((tool) => tool.category === "web3").map((tool) => tool.id);
const allIds = new Set(tools.map((tool) => tool.id));

describe("web3 hub content", () => {
  it("lists every Web3 tool exactly once", () => {
    const listed = web3HubGroups.flatMap((group) => group.tools.map((tool) => tool.id));
    expect([...listed].sort()).toEqual([...web3Ids].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it("only links tools that exist", () => {
    for (const task of web3HubTasks) {
      for (const step of task.steps) expect(allIds.has(step.id)).toBe(true);
    }
    for (const entry of web3NetworkUse) expect(web3Ids).toContain(entry.id);
  });

  it("has no em or en dashes in the copy", () => {
    const text = JSON.stringify([web3HubGroups, web3HubTasks, web3NetworkUse, web3HubFaqs]);
    expect(text).not.toMatch(/[–—]/);
  });
});
