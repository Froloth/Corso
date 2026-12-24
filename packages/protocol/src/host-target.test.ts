import { expect, test } from "vitest";
import { isLocalHostTarget, parseHostTarget } from "./host-target.js";

test.each([
  ["127.0.0.1:7373", "tcp://127.0.0.1:7373"],
  ["4321", "tcp://127.0.0.1:4321"],
  ["[::1]:4321", "tcp://[::1]:4321"],
  ["unix:///tmp/corso.sock", "unix:///tmp/corso.sock"],
  ["pipe://\\\\.\\pipe\\corso", "pipe://\\\\.\\pipe\\corso"],
  ["wss://example.com/custom?token=secret", "wss://example.com"],
  ["tcp://example.com:7373?password=secret", "tcp://example.com:7373"],
])(
  "the shared connector accepts %s and exposes only safe display text",
  (connection, description) => {
    expect(parseHostTarget(connection).description).toBe(description);
  },
);
test("SSH daemon credentials are separate from SSH authentication and excluded from display text", () => {
  expect(parseHostTarget("ssh://deploy@build-box:2222?daemonPort=7777&password=secret")).toEqual({
    kind: "ssh",
    ssh: { host: "deploy@build-box", sshPort: 2222, daemonPort: 7777 },
    password: "secret",
    description: "ssh://build-box:2222 (daemon port 7777)",
  });
});
test.each([
  "",
  "ssh://-bad",
  "ssh://user:secret@host",
  "ssh://host?unknown=secret",
  "unix://",
  "tcp://host:0",
  "C:\\Users\\socket",
  "alice:example-secret@localhost:7373",
  "not-a-scheme://localhost:7373",
  "localhost/path:7373",
  "localhost?password=example-secret:7373",
  "localhost#example-secret:7373",
  "tcp://localhost/path:7373",
  "relay://alice:example-secret@localhost:7373/server?key=private",
])("invalid target syntax is rejected without echoing %s", (connection) => {
  expect(() => parseHostTarget(connection)).toThrow("Invalid host connection");
});

test("SSH aliases and DNS names retain their connection semantics", () => {
  expect(parseHostTarget("build-box.example.:7373").description).toBe(
    "tcp://build-box.example.:7373",
  );
  expect(parseHostTarget("ssh://deploy@my_ssh-alias")).toMatchObject({
    kind: "ssh",
    ssh: { host: "deploy@my_ssh-alias" },
  });
});

test("encoded SSH usernames cannot leak into the target description", () => {
  expect(parseHostTarget("ssh://alice%3Aexample-secret@my-alias").description).toBe(
    "ssh://my-alias (daemon port 7373)",
  );
});

test("pairing offers cannot publish a credential-bearing or malformed relay authority", () => {
  for (const endpoint of [
    "alice:example-secret@localhost:7373",
    "localhost/path:7373",
    "localhost?token=example-secret:7373",
  ]) {
    const offer = {
      v: 2,
      serverId: "srv_test",
      daemonPublicKeyB64: "private-key",
      relay: { endpoint, useTls: false },
    };
    const url = `https://app.corso.invalid/#offer=${Buffer.from(JSON.stringify(offer)).toString("base64url")}`;
    expect(() => parseHostTarget(url)).toThrow("Invalid host connection");
  }
});

test("only targets whose bytes never leave this machine are local", () => {
  const local = (input: string) => isLocalHostTarget(parseHostTarget(input));
  expect(local("127.0.0.1:7373")).toBe(true);
  expect(local("7373")).toBe(true);
  expect(local("localhost:7373")).toBe(true);
  expect(local("ws://[::1]:7373/ws")).toBe(true);
  expect(local("unix:///tmp/corso.sock")).toBe(true);
  expect(local("pipe://corso")).toBe(true);
  expect(local("192.168.1.12:7373")).toBe(false);
  expect(local("wss://devbox.example.com/ws")).toBe(false);
  // The SSH tunnel endpoint is loopback, but the bytes cross the SSH connection.
  expect(local("ssh://devbox.example.com")).toBe(false);
  // A relay on this machine still forwards to a daemon that may be anywhere.
  const offer = {
    v: 2,
    serverId: "srv_local_relay",
    daemonPublicKeyB64: "a".repeat(44),
    relay: { endpoint: "127.0.0.1:8787" },
  };
  expect(
    local(
      `https://app.corso.invalid/#offer=${Buffer.from(JSON.stringify(offer)).toString("base64url")}`,
    ),
  ).toBe(false);
});

function requireSocketTarget(target: ReturnType<typeof parseHostTarget>) {
  if (target.kind !== "socket") {
    throw new Error(`Expected socket target, got ${target.kind}`);
  }
  return target;
}

test("v3 offers and relay://?route= URIs dial routeId while keeping HostTarget.description free of routeId", () => {
  const routeId = "rt-2nrmx77olntinarpfhkhs7win5pheswrd3tjcup6foc3uqkiz4dq";
  const v3Offer = {
    v: 3,
    serverId: "srv_host",
    daemonPublicKeyB64: "pk_test",
    relay: { endpoint: "relay.corso.invalid:443", useTls: true, routeId },
    minimumSecurityMode: "protected",
  };
  const offerUrl = `https://app.corso.invalid/#offer=${Buffer.from(JSON.stringify(v3Offer)).toString("base64url")}`;
  const offerTarget = requireSocketTarget(parseHostTarget(offerUrl));
  expect(offerTarget).toMatchObject({
    kind: "socket",
    offer: v3Offer,
    description: "relay://relay.corso.invalid:443/srv_host",
  });
  expect(new URL(offerTarget.url).searchParams.get("serverId")).toBe(routeId);
  expect(offerTarget.description).not.toContain(routeId);

  const relayUri = `relay://relay.corso.invalid:443/srv_host?key=pk_test&route=${routeId}&ssl=true&security=protected`;
  const uriTarget = requireSocketTarget(parseHostTarget(relayUri));
  expect(uriTarget).toMatchObject({
    kind: "socket",
    offer: v3Offer,
    description: "relay://relay.corso.invalid:443/srv_host",
  });
  expect(new URL(uriTarget.url).searchParams.get("serverId")).toBe(routeId);
  expect(uriTarget.description).not.toContain(routeId);
});

test("keeps HostTarget.description completely free of invite on tcp://, relay://, and #offer=", () => {
  const invite = "inv_secret_abc";
  const tcpTarget = requireSocketTarget(
    parseHostTarget(`tcp://example.com:7373?ssl=true&invite=${invite}`),
  );
  expect(tcpTarget.invite).toBe(invite);
  expect(tcpTarget.description).toBe("tcp://example.com:7373");
  expect(tcpTarget.description).not.toContain(invite);

  const relayUri = `relay://relay.corso.invalid:443/srv_host?key=pk_test&ssl=true&invite=${invite}`;
  const relayTarget = requireSocketTarget(parseHostTarget(relayUri));
  expect(relayTarget.invite).toBe(invite);
  expect(relayTarget.description).toBe("relay://relay.corso.invalid:443/srv_host");
  expect(relayTarget.description).not.toContain(invite);

  const offer = {
    v: 3,
    serverId: "srv_host",
    daemonPublicKeyB64: "pk_test",
    relay: {
      endpoint: "relay.corso.invalid:443",
      useTls: true,
      routeId: "rt-2nrmx77olntinarpfhkhs7win5pheswrd3tjcup6foc3uqkiz4dq",
    },
    invite,
  };
  const offerUrl = `https://app.corso.invalid/#offer=${Buffer.from(JSON.stringify(offer)).toString("base64url")}`;
  const offerTarget = requireSocketTarget(parseHostTarget(offerUrl));
  expect(offerTarget.invite).toBe(invite);
  expect(offerTarget.description).toBe("relay://relay.corso.invalid:443/srv_host");
  expect(offerTarget.description).not.toContain(invite);
});
