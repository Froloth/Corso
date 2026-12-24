import { describe, expect, it } from "vitest";
import {
  buildInternalLink,
  buildInternalLinkRoute,
  isCorsoInternalLinkTarget,
  parseInternalLink,
  type CorsoInternalLinkTarget,
} from "./internal-link.js";

describe("internal Corso links", () => {
  it("round-trips agent, workspace, and static top-level targets", () => {
    const cases: Array<{ target: CorsoInternalLinkTarget; link: string; route: string }> = [
      {
        target: { kind: "agent", serverId: "server/main", agentId: "agent 123" },
        link: "corso://h/server%2Fmain/agent/agent%20123",
        route: "/h/server%2Fmain/agent/agent%20123",
      },
      {
        target: { kind: "workspace", serverId: "srv-1", workspaceId: "ws-42" },
        link: "corso://h/srv-1/workspace/ws-42",
        route: "/h/srv-1/workspace/ws-42",
      },
      {
        target: { kind: "route", route: "/settings" },
        link: "corso://settings",
        route: "/settings",
      },
      {
        target: { kind: "route", route: "/settings/general" },
        link: "corso://settings/general",
        route: "/settings/general",
      },
      {
        target: { kind: "route", route: "/settings/notifications" },
        link: "corso://settings/notifications",
        route: "/settings/notifications",
      },
      {
        target: { kind: "route", route: "/sessions" },
        link: "corso://sessions",
        route: "/sessions",
      },
      {
        target: { kind: "route", route: "/schedules" },
        link: "corso://schedules",
        route: "/schedules",
      },
      {
        target: { kind: "route", route: "/open-project" },
        link: "corso://open-project",
        route: "/open-project",
      },
      {
        target: { kind: "route", route: "/new" },
        link: "corso://new",
        route: "/new",
      },
    ];

    for (const entry of cases) {
      expect(buildInternalLink(entry.target)).toBe(entry.link);
      expect(buildInternalLinkRoute(entry.target)).toBe(entry.route);
      expect(parseInternalLink(entry.link)).toEqual(entry.target);
      expect(isCorsoInternalLinkTarget(entry.target)).toBe(true);
    }
  });

  it("normalizes uppercase scheme, host, trailing slashes, and settings section casing", () => {
    expect(parseInternalLink("CORSO://SETTINGS/GENERAL/")).toEqual({
      kind: "route",
      route: "/settings/general",
    });
    expect(parseInternalLink("CORSO://SESSIONS/")).toEqual({
      kind: "route",
      route: "/sessions",
    });
    expect(parseInternalLink("CORSO://H/srv-1/agent/a-1")).toEqual({
      kind: "agent",
      serverId: "srv-1",
      agentId: "a-1",
    });
  });

  it("rejects Electron bundle origin, pairing links, query/hash mutations, and unknown routes", () => {
    const rejected = [
      "corso://app/",
      "corso://app/h/srv/agent/a1",
      "corso://app/settings",
      "corso://pair#offer=abc",
      "corso://pair#connect=abc",
      "corso://pair",
      "corso://h/srv/agent/a1?message=hello",
      "corso://h/srv/agent/a1#frag",
      "corso://h/srv/agent/a1/extra",
      "corso://h/srv/workspace/ws1?open=terminal:t1",
      "corso://h/srv/unknown/id",
      "corso://h/srv",
      "corso://settings/unknown-section",
      "corso://settings/general/extra",
      "corso://new?dir=/tmp",
      "corso://sessions/extra",
      "corso://unknown",
      "corso://user@settings",
      "corso://settings:8080",
      "https://h/srv/agent/a1",
      "corso://h/%E0%A4%A/agent/a1",
      "not-a-url",
    ];

    for (const candidate of rejected) {
      expect(parseInternalLink(candidate), `expected null for ${candidate}`).toBeNull();
    }
  });

  it("validates runtime target payloads with isCorsoInternalLinkTarget", () => {
    expect(isCorsoInternalLinkTarget(null)).toBe(false);
    expect(isCorsoInternalLinkTarget({})).toBe(false);
    expect(isCorsoInternalLinkTarget({ kind: "agent", serverId: "", agentId: "a" })).toBe(false);
    expect(isCorsoInternalLinkTarget({ kind: "workspace", serverId: "s", workspaceId: " " })).toBe(
      false,
    );
    expect(isCorsoInternalLinkTarget({ kind: "route", route: "/pair" })).toBe(false);
    expect(isCorsoInternalLinkTarget({ kind: "route", route: "/settings/evil" })).toBe(false);
  });
});
