import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import path from "node:path";
import { resolveCliInstallSourcePath, resolveCliShimPath } from "./path";

describe("cli-install-path", () => {
  it("uses the bundled shim for packaged macOS installs", () => {
    expect(
      resolveCliInstallSourcePath({
        platform: "darwin",
        isPackaged: true,
        executablePath: "/Applications/Corso.app/Contents/MacOS/Corso",
        shimPath: "/Applications/Corso.app/Contents/Resources/bin/corso",
      }),
    ).toBe("/Applications/Corso.app/Contents/Resources/bin/corso");
  });

  it("prefers the original AppImage path on linux", () => {
    expect(
      resolveCliInstallSourcePath({
        platform: "linux",
        isPackaged: true,
        executablePath: "/tmp/.mount_corso123/corso",
        shimPath: "/tmp/.mount_corso123/resources/bin/corso",
        appImagePath: "/home/user/Applications/Corso.AppImage",
      }),
    ).toBe("/home/user/Applications/Corso.AppImage");
  });

  it("uses the bundled shim for packaged linux installs outside an AppImage", () => {
    expect(
      resolveCliInstallSourcePath({
        platform: "linux",
        isPackaged: true,
        executablePath: "/opt/Corso/Corso",
        shimPath: "/opt/Corso/resources/bin/corso",
      }),
    ).toBe("/opt/Corso/resources/bin/corso");
  });

  it("falls back to the shim on windows and in development", () => {
    expect(
      resolveCliInstallSourcePath({
        platform: "win32",
        isPackaged: true,
        executablePath: "C:\\Users\\user\\AppData\\Local\\Programs\\Corso\\Corso.exe",
        shimPath: "C:\\Users\\user\\AppData\\Local\\Programs\\Corso\\resources\\bin\\corso.cmd",
      }),
    ).toBe("C:\\Users\\user\\AppData\\Local\\Programs\\Corso\\resources\\bin\\corso.cmd");

    expect(
      resolveCliInstallSourcePath({
        platform: "linux",
        isPackaged: false,
        executablePath: "/opt/Corso/corso",
        shimPath: "/opt/Corso/resources/bin/corso",
      }),
    ).toBe("/opt/Corso/resources/bin/corso");
  });
});

describe("CLI executable selection", () => {
  const resolveWorkspaceCli = () =>
    createRequire(import.meta.url).resolve("@corso/cli/bin/corso");

  it("uses the workspace CLI for an unpackaged Electron launcher", () => {
    expect(
      resolveCliShimPath({
        platform: "linux",
        isPackaged: false,
        executablePath: "/nix/store/electron/bin/electron",
        resolveWorkspaceCli,
      }),
    ).toBe(resolveWorkspaceCli());
  });

  it("uses the application shim for a packaged launcher", () => {
    expect(
      resolveCliShimPath({
        platform: "linux",
        isPackaged: true,
        executablePath: "/opt/Corso/corso",
        resolveWorkspaceCli,
      }),
    ).toBe(path.join("/opt/Corso", "resources", "bin", "corso"));
    expect(
      resolveCliShimPath({
        platform: "darwin",
        isPackaged: true,
        executablePath: "/Applications/Corso.app/Contents/MacOS/Corso",
        resolveWorkspaceCli,
      }),
    ).toBe(path.join("/Applications/Corso.app", "Contents", "Resources", "bin", "corso"));
  });
});
