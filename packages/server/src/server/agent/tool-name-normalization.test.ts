import { describe, expect, it } from "vitest";

import { getCorsoToolLeafName, isCorsoToolName } from "@corso/protocol/tool-name-normalization";

describe("isCorsoToolName", () => {
  it("detects Claude Code format", () => {
    expect(isCorsoToolName("mcp__corso__create_agent")).toBe(true);
    expect(isCorsoToolName("mcp__corso__list_agents")).toBe(true);
  });

  it("detects corso_voice variant", () => {
    expect(isCorsoToolName("mcp__corso_voice__create_agent")).toBe(true);
    expect(isCorsoToolName("corso_voice.create_agent")).toBe(true);
  });

  it("excludes speak tools", () => {
    expect(isCorsoToolName("mcp__corso_voice__speak")).toBe(false);
    expect(isCorsoToolName("mcp__corso__speak")).toBe(false);
    expect(isCorsoToolName("corso.speak")).toBe(false);
  });

  it("detects Codex dot format", () => {
    expect(isCorsoToolName("corso.create_agent")).toBe(true);
  });

  it("rejects non-corso tools", () => {
    expect(isCorsoToolName("Bash")).toBe(false);
    expect(isCorsoToolName("Read")).toBe(false);
    expect(isCorsoToolName("mcp__other_server__some_tool")).toBe(false);
  });
});

describe("getCorsoToolLeafName", () => {
  it("extracts leaf from Claude Code format", () => {
    expect(getCorsoToolLeafName("mcp__corso__create_agent")).toBe("create_agent");
  });

  it("extracts leaf from Codex format", () => {
    expect(getCorsoToolLeafName("corso.create_agent")).toBe("create_agent");
    expect(getCorsoToolLeafName("corso.list_agents")).toBe("list_agents");
  });

  it("returns null for non-corso tools", () => {
    expect(getCorsoToolLeafName("Bash")).toBeNull();
  });
});
