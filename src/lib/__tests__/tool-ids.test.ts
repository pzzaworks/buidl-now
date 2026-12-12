import { describe, expect, it } from "vitest";
import { toolIds } from "../tool-ids";
import { tools } from "../tools-list";

describe("toolIds", () => {
  it("holds exactly the ids of tools-list.ts", () => {
    expect([...toolIds].sort()).toEqual(tools.map((tool) => tool.id).sort());
  });
});
