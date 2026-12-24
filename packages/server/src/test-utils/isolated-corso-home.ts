import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll } from "vitest";

export function isolateCorsoHome(): void {
  let previousHome: string | undefined;
  let home: string | undefined;

  beforeAll(async () => {
    previousHome = process.env.CORSO_HOME;
    home = await mkdtemp(path.join(tmpdir(), "corso-test-home-"));
    process.env.CORSO_HOME = home;
  });

  afterAll(async () => {
    if (previousHome === undefined) {
      delete process.env.CORSO_HOME;
    } else {
      process.env.CORSO_HOME = previousHome;
    }
    if (home) {
      await rm(home, { recursive: true, force: true, maxRetries: 3 });
    }
  });
}
