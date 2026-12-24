import { describe, expect, it } from "vitest";
import { encodeConnectionOffer, parseConnectionOfferFromUrl } from "./connection-offer.js";
import { parseHostTarget } from "./host-target.js";
import { composeInviteLinks } from "./invite-links.js";

const offer = {
  v: 2 as const,
  serverId: "srv_test",
  daemonPublicKeyB64: "pubkey",
  relay: { endpoint: "relay.corso.invalid:443" },
};
const relayPairingUrl = `https://app.corso.invalid/#offer=${encodeConnectionOffer(offer)}`;

describe("composeInviteLinks", () => {
  it("carries the invite on every relay link and keeps the app origin", () => {
    const links = composeInviteLinks({ token: "tok", relayPairingUrl, directEndpoint: null });

    expect(parseConnectionOfferFromUrl(links.app!)?.invite).toBe("tok");
    expect(links.app).toMatch(/^https:\/\/app\.corso\.invalid\/#offer=/);
    expect(parseHostTarget(links.relay!)).toMatchObject({ kind: "socket", invite: "tok" });
    expect(links.relay).toMatch(/^relay:\/\/.*[?&]invite=tok(&|$)/);
    expect(links.direct).toBeUndefined();
  });

  it("offers a direct link for an address a teammate can reach", () => {
    const links = composeInviteLinks({
      token: "tok",
      relayPairingUrl: null,
      directEndpoint: { hostPort: "100.64.0.7:7373", useTls: false },
    });

    expect(links).toEqual({ direct: "tcp://100.64.0.7:7373?invite=tok" });
    expect(parseHostTarget(links.direct!)).toMatchObject({ kind: "socket", invite: "tok" });
  });

  it("keeps TLS on the direct link", () => {
    const links = composeInviteLinks({
      token: "tok",
      relayPairingUrl: null,
      directEndpoint: { hostPort: "daemon.example.org:443", useTls: true },
    });

    expect(links.direct).toBe("tcp://daemon.example.org:443?ssl=true&invite=tok");
    expect(parseHostTarget(links.direct!)).toMatchObject({
      url: "wss://daemon.example.org/ws",
      invite: "tok",
    });
  });

  it("writes an IPv6 address with one pair of brackets", () => {
    const links = composeInviteLinks({
      token: "tok",
      relayPairingUrl: null,
      directEndpoint: { hostPort: "[2001:db8::7]:7373", useTls: false },
    });

    expect(parseHostTarget(links.direct!)).toMatchObject({
      url: "ws://[2001:db8::7]:7373/ws",
      invite: "tok",
    });
  });

  it.each([
    "127.0.0.1:7373",
    "localhost:7373",
    "[::1]:7373",
    "0.0.0.0:7373",
    "[::]:7373",
    "[0:0:0:0:0:0:0:0]:7373",
    "[::ffff:127.0.0.1]:7373",
    "[::ffff:0.0.0.0]:7373",
    "/run/corso.sock",
  ])("omits the direct link for %s", (hostPort) => {
    expect(
      composeInviteLinks({
        token: "tok",
        relayPairingUrl: null,
        directEndpoint: { hostPort, useTls: false },
      }),
    ).toEqual({});
  });

  it("has no links when there is no address", () => {
    expect(
      composeInviteLinks({ token: "tok", relayPairingUrl: null, directEndpoint: null }),
    ).toEqual({});
  });

  it("has no direct link for an unbracketed IPv6 address instead of throwing", () => {
    expect(
      composeInviteLinks({
        token: "tok",
        relayPairingUrl: null,
        directEndpoint: { hostPort: "2001:db8::7:7373", useTls: false },
      }),
    ).toEqual({});
  });

  it("has no relay links when the pairing URL carries no offer fragment", () => {
    const withoutFragment = composeInviteLinks({
      token: "tok",
      relayPairingUrl: "https://app.corso.invalid/",
      directEndpoint: null,
    });
    expect(withoutFragment).toEqual({});
  });
});
