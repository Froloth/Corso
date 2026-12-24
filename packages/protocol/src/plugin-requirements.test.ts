import { describe, expect, it } from "vitest";
import { assertPluginCompatibility, validatePluginRequirements } from "./plugin-requirements.js";

describe.each(["daemon", "app"] as const)("plugin requirements on %s", (runtime) => {
  it("rejects legacy manifests on the first breaking release with migration instructions", () => {
    expect(() => assertPluginCompatibility({ id: "legacy", version: "0.8.0", runtime })).toThrow(
      /legacy.*<0\.8\.0.*0\.8\.0.*https:\/\/corso.invalid\/docs\/plugins\/migration/,
    );
  });

  it.each([
    [undefined, "0.7.2"],
    [">=0.8.0", "0.8.0"],
    [">=0.8.0", "0.8.0-beta.1"],
    [">=0.8.0", "1.0.0"],
    ["^0.8.0", "0.8.4"],
    [">=0.8.0-beta.1", "0.8.0-beta.2"],
    [">=0.8.0-beta.1", "0.8.0-beta.1"],
    [">=0.8.0-beta.1", "0.8.0"],
    ["^0.8.0 || ^0.9.0", "0.9.2+build.42"],
    // A Nightly is the next Stable patch plus a prerelease, so it meets ranges its Stable meets.
    [">=0.21.3", "0.21.4-nightly.20261215.1"],
    ["^0.21.0", "0.21.4-nightly.20261215.1"],
  ])("accepts %s on %s", (corso, version) => {
    expect(() =>
      assertPluginCompatibility({ id: "test", requirements: { corso }, version, runtime }),
    ).not.toThrow();
  });

  it.each([
    [undefined, "0.8.0-beta.1"],
    [undefined, "0.9.0"],
    [">=0.8.0", "0.7.2"],
    ["^0.8.0", "0.9.0"],
    ["<0.8.0", "0.8.0-beta.1"],
  ])("rejects %s on %s", (corso, version) => {
    expect(() =>
      assertPluginCompatibility({ id: "test", requirements: { corso }, version, runtime }),
    ).toThrow(`Your ${runtime} is ${version}`);
  });

  it.each(["", "   ", "latest", ">=potato", "0.8.0 nonsense"])(
    "rejects malformed range %s",
    (corso) => {
      expect(() => validatePluginRequirements({ corso })).toThrow("Invalid requirements.corso");
    },
  );

  it.each([null, "unknown"])("fails closed when the runtime version is %s", (version) => {
    expect(() =>
      assertPluginCompatibility({
        id: "test",
        requirements: { corso: "*" },
        version,
        runtime,
      }),
    ).toThrow(`Corso ${runtime} version is unknown`);
  });
});

describe("requirements.app", () => {
  const requirements = { corso: ">=0.18.2", app: ">=0.10.0" };

  it("is the range the app checks when both keys are set", () => {
    const check = (version: string) =>
      assertPluginCompatibility({ id: "test", requirements, version, runtime: "app" });
    expect(() => check("0.10.0")).not.toThrow();
    expect(() => check("0.9.0")).toThrow(
      'Plugin "test" requires Corso app >=0.10.0. Your app is 0.9.0.',
    );
  });

  it("is ignored by the daemon, which checks requirements.corso", () => {
    const check = (version: string) =>
      assertPluginCompatibility({ id: "test", requirements, version, runtime: "daemon" });
    expect(() => check("0.18.2")).not.toThrow();
    expect(() => check("0.10.0")).toThrow("requires Corso >=0.18.2");
  });

  it("rejects a malformed range", () => {
    expect(() => validatePluginRequirements({ corso: ">=0.8.0", app: "latest" })).toThrow(
      "Invalid requirements.app",
    );
  });
});
