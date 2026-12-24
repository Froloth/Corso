import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";

import { resolveCorsoHome } from "./corso-home.js";
describe("resolveCorsoHome", () => {
  test.each([
    ["unset", {}],
    ["empty", { CORSO_HOME: "" }],
    ["whitespace", { CORSO_HOME: " \t\n " }],
  ])("uses the default home when CORSO_HOME is %s", (_label, env) => {
    expect(resolveCorsoHome(env)).toBe(path.join(homedir(), ".corso"));
  });

  test("resolves an explicit relative CORSO_HOME against the working directory", () => {
    expect(resolveCorsoHome({ CORSO_HOME: "." })).toBe(process.cwd());
  });

  test("resolves CORSO_HOME without creating it", () => {
    const parent = mkdtempSync(path.join(tmpdir(), "corso-home-parent-"));
    const corsoHome = path.join(parent, "home");
    try {
      expect(resolveCorsoHome({ CORSO_HOME: corsoHome })).toBe(corsoHome);
      expect(existsSync(corsoHome)).toBe(false);
    } finally {
      rmSync(parent, { recursive: true, force: true });
    }
  });
});
