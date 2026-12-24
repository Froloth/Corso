import { describe, expect, it } from "vitest";
import { availableStarterTriggerConnections } from "./starter-trigger.js";

describe("starter trigger connections", () => {
  it("returns only concrete connections that can back the generated trigger", () => {
    expect(
      availableStarterTriggerConnections(
        {
          github: [
            {
              slug: "github-froloth",
              accountLogin: "froloth",
              accountType: "Organization",
              repositories: ["froloth/corso"],
            },
          ],
          slack: [{ slug: "corso", teamName: "Corso" }],
          discord: [{ slug: "corso-discord", guildName: "Corso Discord" }],
          daemons: [],
          linear: [],
        },
        "froloth/corso",
      ),
    ).toEqual([
      {
        id: "github:froloth/corso",
        label: "GitHub — froloth/corso",
        provider: "github",
        filters: { connection: "github-froloth", repo: "froloth/corso" },
      },
      {
        id: "slack:corso",
        label: "Slack — Corso",
        provider: "slack",
        filters: { connection: "corso" },
      },
      {
        id: "discord:corso-discord",
        label: "Discord — Corso Discord",
        provider: "discord",
        filters: { connection: "corso-discord" },
      },
    ]);
  });

  it("does not offer GitHub when the current repository is not connected", () => {
    expect(
      availableStarterTriggerConnections(
        {
          github: [
            {
              slug: "github-froloth",
              accountLogin: "froloth",
              accountType: "Organization",
              repositories: ["getpaseo/hub"],
            },
          ],
          slack: [],
          discord: [],
          daemons: [],
          linear: [],
        },
        "froloth/corso",
      ),
    ).toEqual([]);
  });
});
