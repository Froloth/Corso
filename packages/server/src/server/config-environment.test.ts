import { describe, expect, test } from "vitest";
import { daemonLaunchEnvironment } from "./config-environment.js";

describe("daemonLaunchEnvironment", () => {
  const appDir = "/tmp/.mount_Corso-abcdef";

  test("strips AppImage runtime variables in both managed and deployment modes", () => {
    const inputEnv: NodeJS.ProcessEnv = {
      APPIMAGE: "/home/user/app/Corso-x86_64.AppImage",
      APPDIR: appDir,
      ARGV0: "/home/user/app/Corso-x86_64.AppImage",
      OWD: "/home/user",
      APPIMAGE_LIBRARY_PATH: `${appDir}/usr/lib`,
      PATH: `${appDir}:${appDir}/usr/sbin:/usr/local/bin:/usr/bin`,
      LD_LIBRARY_PATH: `${appDir}/usr/lib:/opt/lib`,
      XDG_DATA_DIRS: `${appDir}/usr/share:/usr/local/share`,
      GSETTINGS_SCHEMA_DIR: `${appDir}/usr/share/glib-2.0/schemas`,
      CORSO_LOG_LEVEL: "debug",
    };

    for (const mode of ["managed", "deployment"] as const) {
      const result = daemonLaunchEnvironment({
        env: inputEnv,
        home: "/home/user/.corso",
        mode,
        desktopManaged: mode === "managed",
        platform: "linux",
      });

      expect("APPIMAGE" in result).toBe(false);
      expect("APPDIR" in result).toBe(false);
      expect("ARGV0" in result).toBe(false);
      expect("OWD" in result).toBe(false);
      expect("APPIMAGE_LIBRARY_PATH" in result).toBe(false);
      expect(result.PATH).toBe("/usr/local/bin:/usr/bin");
      expect(result.LD_LIBRARY_PATH).toBe("/opt/lib");
      expect(result.XDG_DATA_DIRS).toBe("/usr/local/share");
      expect("GSETTINGS_SCHEMA_DIR" in result).toBe(false);
      expect(result.CORSO_HOME).toBe("/home/user/.corso");
      if (mode === "managed") {
        expect(result.CORSO_DESKTOP_MANAGED).toBe("1");
        expect(result.CORSO_LOG_LEVEL).toBeUndefined();
      } else {
        expect(result.CORSO_DESKTOP_MANAGED).toBeUndefined();
        expect(result.CORSO_LOG_LEVEL).toBe("debug");
      }
    }
  });

  test.each(["Corso.desktop", "corso-desktop.desktop"])(
    "keeps the desktop identity %s out of a Linux managed daemon",
    (identity) => {
      const inputEnv = {
        CHROME_DESKTOP: identity,
        CORSO_DESKTOP_SANDBOX_REASON: "user namespaces available",
        PATH: "/usr/bin",
      };
      const result = daemonLaunchEnvironment({
        env: inputEnv,
        home: "/home/user/.corso",
        mode: "managed",
        desktopManaged: true,
        platform: "linux",
      });

      expect(result.CHROME_DESKTOP).toBeUndefined();
      expect(result.CORSO_DESKTOP_SANDBOX_REASON).toBeUndefined();
      expect(result.PATH).toBe("/usr/bin");
      expect(result.CORSO_DESKTOP_MANAGED).toBe("1");
      expect(inputEnv.CHROME_DESKTOP).toBe(identity);
    },
  );

  test("preserves an unrelated Chromium desktop identity", () => {
    const result = daemonLaunchEnvironment({
      env: { CHROME_DESKTOP: "chromium.desktop" },
      home: "/home/user/.corso",
      mode: "deployment",
      platform: "linux",
    });
    expect(result.CHROME_DESKTOP).toBe("chromium.desktop");
  });

  test("preserves user ARGV0 without APPIMAGE or APPDIR", () => {
    const result = daemonLaunchEnvironment({
      env: {
        ARGV0: "/usr/local/bin/custom-wrapper",
        PATH: "/usr/bin",
      },
      home: "/home/user/.corso",
      mode: "managed",
      platform: "linux",
    });

    expect(result.ARGV0).toBe("/usr/local/bin/custom-wrapper");
    expect(result.PATH).toBe("/usr/bin");
  });

  test("is a no-op on non-Linux platforms", () => {
    const darwinAppDir = "/tmp/.mount_Corso-darwin";
    const result = daemonLaunchEnvironment({
      env: {
        APPIMAGE: "/Applications/Corso.AppImage",
        APPDIR: darwinAppDir,
        ARGV0: "/Applications/Corso.AppImage",
        PATH: `${darwinAppDir}:/usr/bin`,
      },
      home: "/Users/me/.corso",
      mode: "managed",
      platform: "darwin",
    });

    expect(result.APPIMAGE).toBe("/Applications/Corso.AppImage");
    expect(result.APPDIR).toBe(darwinAppDir);
    expect(result.ARGV0).toBe("/Applications/Corso.AppImage");
    expect(result.PATH).toBe(`${darwinAppDir}:/usr/bin`);
  });
});
