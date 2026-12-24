import { describe, expect, test } from "vitest";

import { MutableDaemonConfigPatchSchema, MutableDaemonConfigSchema } from "./messages.js";
import { ProviderOverrideSchema, ProviderCorsoToolsPolicySchema } from "./provider-config.js";

describe("provider Corso-tool policy", () => {
  test("accepts arbitrary tool IDs and leaves an empty policy enabled by default", () => {
    expect(
      ProviderCorsoToolsPolicySchema.parse({
        disabledTools: ["future_tool", "browser_future_tool"],
      }),
    ).toEqual({
      disabledTools: ["future_tool", "browser_future_tool"],
    });
    expect(ProviderCorsoToolsPolicySchema.parse({})).toEqual({});
    expect(ProviderOverrideSchema.parse({}).corsoTools).toBeUndefined();
  });

  test("accepts corsoTools on persisted provider overrides", () => {
    expect(
      ProviderOverrideSchema.parse({
        extends: "claude",
        corsoTools: {
          enabled: false,
          disabledTools: ["create_workspace"],
        },
      }).corsoTools,
    ).toEqual({
      enabled: false,
      disabledTools: ["create_workspace"],
    });
  });

  test("accepts corsoTools when reading and patching mutable daemon providers", () => {
    expect(
      MutableDaemonConfigSchema.parse({
        mcp: { injectIntoAgents: true },
        providers: {
          codex: {
            corsoTools: { enabled: false, disabledTools: ["future_tool"] },
          },
        },
      }).providers.codex?.corsoTools,
    ).toEqual({
      enabled: false,
      disabledTools: ["future_tool"],
    });

    expect(
      MutableDaemonConfigPatchSchema.parse({
        providers: {
          codex: {
            corsoTools: { disabledTools: ["browser_future_tool"] },
          },
        },
      }).providers?.codex?.corsoTools,
    ).toEqual({ disabledTools: ["browser_future_tool"] });
  });
});
