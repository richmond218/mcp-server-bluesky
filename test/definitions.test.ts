import { describe, it, expect } from "vitest";
import { TOOL_DEFINITIONS } from "../src/tool-definitions.js";

describe("TOOL_DEFINITIONS", () => {
  it("exports three tools matching the dispatcher", () => {
    expect(TOOL_DEFINITIONS.map((t) => t.name)).toEqual([
      "search_posts",
      "author_feed",
      "user_profile",
    ]);
  });

  it("each tool has a non-empty description and an object schema", () => {
    for (const tool of TOOL_DEFINITIONS) {
      expect(tool.description.length).toBeGreaterThan(20);
      expect(tool.inputSchema.type).toBe("object");
      expect(tool.inputSchema.properties).toBeDefined();
    }
  });

  it("required inputs declared", () => {
    const search = TOOL_DEFINITIONS.find((t) => t.name === "search_posts");
    const author = TOOL_DEFINITIONS.find((t) => t.name === "author_feed");
    const profile = TOOL_DEFINITIONS.find((t) => t.name === "user_profile");
    expect((search as { inputSchema: { required?: string[] } }).inputSchema.required).toContain("query");
    expect((author as { inputSchema: { required?: string[] } }).inputSchema.required).toContain("actor");
    expect((profile as { inputSchema: { required?: string[] } }).inputSchema.required).toContain("actor");
  });
});
