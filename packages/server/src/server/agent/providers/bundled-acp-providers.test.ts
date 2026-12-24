import { chmod, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { createTempDir, removeTempDir } from "../../../test-utils/temp-dir.js";
import { detectBundledAcpExecutables } from "./bundled-acp-providers.js";

describe("detectBundledAcpExecutables", () => {
  let binDir: string;

  beforeEach(async () => {
    binDir = await createTempDir("corso-bundled-acp-");
  });

  afterEach(async () => {
    await removeTempDir(binDir);
  });

  async function installFakeCli(name: string): Promise<void> {
    const file = join(binDir, name);
    await writeFile(file, "#!/bin/sh\nexit 0\n");
    await chmod(file, 0o755);
  }

  test.skipIf(process.platform === "win32")(
    "finds the bundled CLIs on the given PATH and nothing else",
    async () => {
      await installFakeCli("gemini");
      await installFakeCli("cursor-agent");
      await installFakeCli("unrelated-tool");

      const found = await detectBundledAcpExecutables({ searchPath: binDir });

      expect([...found].sort()).toEqual(["cursor-agent", "gemini"]);
    },
  );
});
