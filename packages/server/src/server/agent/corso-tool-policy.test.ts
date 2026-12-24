import { describe, expect, test } from "vitest";
import type { ProviderCorsoToolsPolicy } from "@corso/protocol/provider-config";

import { isCorsoToolEnabled, resolveCorsoToolPolicy } from "./corso-tool-policy.js";

describe("Corso tool policy", () => {
  test("defaults to all Corso tools and resolves only the exact provider ID", () => {
    const customPolicy = {
      enabled: true,
      disabledTools: ["list_agents"],
    } satisfies ProviderCorsoToolsPolicy;

    expect(
      resolveCorsoToolPolicy("custom-claude", {
        claude: { corsoTools: { enabled: false } },
        "custom-claude": { corsoTools: customPolicy },
      }),
    ).toBe(customPolicy);
    expect(resolveCorsoToolPolicy("other-custom", { claude: { corsoTools: customPolicy } })).toBe(
      undefined,
    );
    expect(isCorsoToolEnabled(undefined, "list_agents")).toBe(true);
  });

  test("applies the provider gate and sparse disabled tools without filtering speak", () => {
    expect(isCorsoToolEnabled({ enabled: false }, "list_agents")).toBe(false);
    expect(isCorsoToolEnabled({ enabled: false }, "speak")).toBe(true);
    expect(
      isCorsoToolEnabled({ enabled: true, disabledTools: ["list_agents"] }, "list_agents"),
    ).toBe(false);
    expect(
      isCorsoToolEnabled({ enabled: true, disabledTools: ["list_agents"] }, "create_agent"),
    ).toBe(true);
  });
});
