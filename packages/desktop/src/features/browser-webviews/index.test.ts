import { describe, expect, test } from "vitest";
import { getBrowserPartition, CORSO_BROWSER_PROFILE_PARTITION } from "../browser-partition.js";
import {
  getCorsoBrowserIdForWebContents,
  getCorsoBrowserScope,
  isCorsoBrowserWebviewAttach,
  prepareCorsoBrowserWebContents,
  registerAttachedCorsoBrowser,
  unregisterCorsoBrowser,
  unregisterCorsoBrowserFromHost,
} from "./index.js";

function hostPartitionFor(serverId: string, profileSlug = "default"): string {
  return getBrowserPartition({ kind: "host", serverId }, profileSlug);
}

class FakeRenderer {
  public constructor(public readonly id: number) {}

  public isDestroyed(): boolean {
    return false;
  }
}

class FakeBrowserGuest {
  private destroyedListener: (() => void) | null = null;
  private destroyed = false;

  public constructor(
    public readonly id: number,
    public readonly hostWebContents: FakeRenderer,
    public readonly session: object,
  ) {}

  public isDestroyed(): boolean {
    return this.destroyed;
  }

  public once(event: "destroyed", listener: () => void): void {
    expect(event).toBe("destroyed");
    this.destroyedListener = listener;
  }

  public destroy(): void {
    this.destroyed = true;
    this.destroyedListener?.();
  }
}

describe("browser webview attachment", () => {
  test("accepts only allowed URLs on the shared profile or registered host proxy partitions", () => {
    const hostPartition = hostPartitionFor("remote-host-a");
    const unregisteredHostPartition = hostPartitionFor("remote-host-b");
    const isAllowedHostPartition = (partition: string) => partition === hostPartition;

    expect(
      isCorsoBrowserWebviewAttach({
        src: "https://example.com",
        partition: CORSO_BROWSER_PROFILE_PARTITION,
        isAllowedHostPartition,
      }),
    ).toBe(true);
    expect(
      isCorsoBrowserWebviewAttach({
        src: "http://localhost:3000",
        partition: hostPartition,
        isAllowedHostPartition,
      }),
    ).toBe(true);
    expect(
      isCorsoBrowserWebviewAttach({
        src: "http://localhost:3000",
        partition: unregisteredHostPartition,
        isAllowedHostPartition,
      }),
    ).toBe(false);
    expect(
      isCorsoBrowserWebviewAttach({
        src: "https://example.com",
        partition: "persist:corso-browser-tab-a",
        isAllowedHostPartition,
      }),
    ).toBe(false);
    expect(
      isCorsoBrowserWebviewAttach({
        src: "https://example.com",
        partition: "persist:foreign",
        isAllowedHostPartition,
      }),
    ).toBe(false);
  });

  test("registers a guest attached to an allowed host proxy session", () => {
    const hostPartition = hostPartitionFor("remote-host-a");
    const proxiedSession = {};
    const renderer = new FakeRenderer(9);
    const guest = new FakeBrowserGuest(901, renderer, proxiedSession);

    const registered = registerAttachedCorsoBrowser({
      browserId: "browser-proxied",
      serverId: "remote-host-a",
      workspaceId: "workspace-remote",
      webContentsId: guest.id,
      sender: renderer,
      partition: hostPartition,
      sessionFromPartition: (partition) => (partition === hostPartition ? proxiedSession : {}),
      isAllowedHostSession: (session) => session === proxiedSession,
      findWebContents: () => guest,
    });

    expect(registered).toBe(true);
    expect(getCorsoBrowserIdForWebContents(guest)).toBe("browser-proxied");
    expect(getCorsoBrowserScope("browser-proxied")).toEqual({
      serverId: "remote-host-a",
      workspaceId: "workspace-remote",
    });
    unregisterCorsoBrowser("browser-proxied");
  });

  test("rejects a host partition belonging to another serverId", () => {
    const otherHostPartition = hostPartitionFor("remote-host-b");
    const proxiedSession = {};
    const renderer = new FakeRenderer(91);
    const guest = new FakeBrowserGuest(911, renderer, proxiedSession);

    const registered = registerAttachedCorsoBrowser({
      browserId: "browser-mismatched-host",
      serverId: "remote-host-a",
      workspaceId: "workspace-remote",
      webContentsId: guest.id,
      sender: renderer,
      partition: otherHostPartition,
      sessionFromPartition: (partition) => (partition === otherHostPartition ? proxiedSession : {}),
      isAllowedHostSession: (session) => session === proxiedSession,
      findWebContents: () => guest,
    });

    expect(registered).toBe(false);
    expect(getCorsoBrowserIdForWebContents(guest)).toBeNull();
  });

  test("admits a host-proxied named profile only once its session is bound to the host proxy", () => {
    const boundWork = hostPartitionFor("remote-host-a", "work");
    const unboundWork = hostPartitionFor("remote-host-b", "work");
    const isAllowedHostPartition = (partition: string) => partition === boundWork;

    expect(
      isCorsoBrowserWebviewAttach({
        src: "http://localhost:3000",
        partition: boundWork,
        isAllowedHostPartition,
      }),
    ).toBe(true);
    expect(
      isCorsoBrowserWebviewAttach({
        src: "http://localhost:3000",
        partition: unboundWork,
        isAllowedHostPartition,
      }),
    ).toBe(false);
    expect(
      isCorsoBrowserWebviewAttach({ src: "http://localhost:3000", partition: boundWork }),
    ).toBe(false);
  });

  test("registers a guest on a host-proxied named profile only when its session is proxied", () => {
    const workPartition = hostPartitionFor("remote-host-a", "work");
    const proxiedSession = {};
    const renderer = new FakeRenderer(10);
    const guest = new FakeBrowserGuest(1001, renderer, proxiedSession);
    const register = (isAllowedHostSession: (session: object) => boolean) =>
      registerAttachedCorsoBrowser({
        browserId: "browser-proxied-work",
        serverId: "remote-host-a",
        workspaceId: "workspace-remote",
        webContentsId: guest.id,
        sender: renderer,
        partition: workPartition,
        sessionFromPartition: (partition) => (partition === workPartition ? proxiedSession : {}),
        isAllowedHostSession,
        findWebContents: () => guest,
      });

    expect(register(() => false)).toBe(false);
    expect(register((session) => session === proxiedSession)).toBe(true);
    expect(getCorsoBrowserIdForWebContents(guest)).toBe("browser-proxied-work");
    unregisterCorsoBrowser("browser-proxied-work");
  });

  test("admits only complete lowercase named profile partitions on allowed URLs", () => {
    const valid = "persist:corso-profile-work";
    for (const partition of [valid, `persist:corso-profile-${"a".repeat(48)}`]) {
      expect(isCorsoBrowserWebviewAttach({ src: "about:blank", partition })).toBe(true);
    }
    expect(isCorsoBrowserWebviewAttach({ src: "file:///tmp/local", partition: valid })).toBe(false);
    for (const partition of [
      undefined,
      "persist:corso-profile-default",
      `persist:corso-profile-${"a".repeat(49)}`,
      "persist:corso-profile-Work",
      `${valid}-`,
      `${valid}\n`,
      "persist:corso-profile-a--b",
      "persist:corso-shared-work",
    ]) {
      expect(isCorsoBrowserWebviewAttach({ src: "https://example.com", partition })).toBe(false);
    }
  });

  test("binds explicit browser identity to the renderer that hosts the guest", () => {
    const profileSession = {};
    const renderer = new FakeRenderer(1);
    const guest = new FakeBrowserGuest(101, renderer, profileSession);

    const registered = registerAttachedCorsoBrowser({
      browserId: "browser-a",
      serverId: "local-host",
      workspaceId: "workspace-a",
      webContentsId: guest.id,
      sender: renderer,
      partition: CORSO_BROWSER_PROFILE_PARTITION,
      sessionFromPartition: () => profileSession,
      findWebContents: () => guest,
    });

    expect(registered).toBe(true);
    expect(getCorsoBrowserIdForWebContents(guest)).toBe("browser-a");
    expect(getCorsoBrowserScope("browser-a")).toEqual({
      serverId: "local-host",
      workspaceId: "workspace-a",
    });
    unregisterCorsoBrowser("browser-a");
  });

  test("rejects a guest hosted by another renderer", () => {
    const profileSession = {};
    const owner = new FakeRenderer(1);
    const claimant = new FakeRenderer(2);
    const guest = new FakeBrowserGuest(201, owner, profileSession);

    const registered = registerAttachedCorsoBrowser({
      browserId: "browser-rejected-owner",
      serverId: "local-host",
      workspaceId: "workspace-a",
      webContentsId: guest.id,
      sender: claimant,
      partition: CORSO_BROWSER_PROFILE_PARTITION,
      sessionFromPartition: () => profileSession,
      findWebContents: () => guest,
    });

    expect(registered).toBe(false);
    expect(getCorsoBrowserIdForWebContents(guest)).toBeNull();
  });

  test("rejects a guest whose session differs from its claimed scoped partition", () => {
    const profileSession = {};
    const renderer = new FakeRenderer(1);
    const guest = new FakeBrowserGuest(301, renderer, {});

    const registered = registerAttachedCorsoBrowser({
      browserId: "browser-rejected-profile",
      serverId: "local-host",
      workspaceId: "workspace-a",
      webContentsId: guest.id,
      sender: renderer,
      partition: "persist:corso-profile-work",
      sessionFromPartition: () => profileSession,
      findWebContents: () => guest,
    });

    expect(registered).toBe(false);
    expect(getCorsoBrowserIdForWebContents(guest)).toBeNull();
  });

  test("concurrent windows cannot swap browser identities", () => {
    const profileSession = {};
    const firstRenderer = new FakeRenderer(1);
    const secondRenderer = new FakeRenderer(2);
    const firstGuest = new FakeBrowserGuest(401, firstRenderer, profileSession);
    const secondGuest = new FakeBrowserGuest(402, secondRenderer, profileSession);
    const guests = new Map([
      [firstGuest.id, firstGuest],
      [secondGuest.id, secondGuest],
    ]);

    registerAttachedCorsoBrowser({
      browserId: "browser-second",
      serverId: "local-host",
      workspaceId: "workspace-second",
      webContentsId: secondGuest.id,
      sender: secondRenderer,
      partition: CORSO_BROWSER_PROFILE_PARTITION,
      sessionFromPartition: () => profileSession,
      findWebContents: (id) => guests.get(id) ?? null,
    });
    registerAttachedCorsoBrowser({
      browserId: "browser-first",
      serverId: "local-host",
      workspaceId: "workspace-first",
      webContentsId: firstGuest.id,
      sender: firstRenderer,
      partition: CORSO_BROWSER_PROFILE_PARTITION,
      sessionFromPartition: () => profileSession,
      findWebContents: (id) => guests.get(id) ?? null,
    });

    expect(getCorsoBrowserIdForWebContents(firstGuest)).toBe("browser-first");
    expect(getCorsoBrowserIdForWebContents(secondGuest)).toBe("browser-second");
    unregisterCorsoBrowser("browser-first");
    unregisterCorsoBrowser("browser-second");
  });

  test("unregisters the same browser only from its requesting host", () => {
    const profileSession = {};
    const firstRenderer = new FakeRenderer(11);
    const secondRenderer = new FakeRenderer(22);
    const firstGuest = new FakeBrowserGuest(501, firstRenderer, profileSession);
    const secondGuest = new FakeBrowserGuest(502, secondRenderer, profileSession);

    for (const [renderer, guest] of [
      [firstRenderer, firstGuest],
      [secondRenderer, secondGuest],
    ] as const) {
      registerAttachedCorsoBrowser({
        browserId: "browser-shared-hosts",
        serverId: "local-host",
        workspaceId: "workspace-shared",
        webContentsId: guest.id,
        sender: renderer,
        partition: CORSO_BROWSER_PROFILE_PARTITION,
        sessionFromPartition: () => profileSession,
        findWebContents: () => guest,
      });
    }

    unregisterCorsoBrowserFromHost(firstRenderer.id, "browser-shared-hosts");

    expect(getCorsoBrowserIdForWebContents(firstGuest)).toBeNull();
    expect(getCorsoBrowserIdForWebContents(secondGuest)).toBe("browser-shared-hosts");
    expect(getCorsoBrowserScope("browser-shared-hosts")).toEqual({
      serverId: "local-host",
      workspaceId: "workspace-shared",
    });
    unregisterCorsoBrowser("browser-shared-hosts");
  });

  test("removes registration when the guest is destroyed", () => {
    const profileSession = {};
    const renderer = new FakeRenderer(31);
    const guest = new FakeBrowserGuest(601, renderer, profileSession);
    prepareCorsoBrowserWebContents(guest);
    registerAttachedCorsoBrowser({
      browserId: "browser-cleanup",
      serverId: "local-host",
      workspaceId: "workspace-cleanup",
      webContentsId: guest.id,
      sender: renderer,
      partition: CORSO_BROWSER_PROFILE_PARTITION,
      sessionFromPartition: () => profileSession,
      findWebContents: () => guest,
    });

    expect(getCorsoBrowserIdForWebContents(guest)).toBe("browser-cleanup");

    guest.destroy();

    expect(getCorsoBrowserIdForWebContents(guest)).toBeNull();
  });
});
