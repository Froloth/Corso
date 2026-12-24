import type { AddHostCapabilities, AddHostMethod } from "@/hosts/add-host";

/** `manual` opens the methods the user types or pastes, behind the QR scanner. */
export type ConnectAction = AddHostMethod | "manual";

export interface ConnectButton {
  action: ConnectAction;
  variant: "default" | "secondary" | "ghost";
}

/**
 * The connect buttons, by row. They depend on what this app can do and on nothing the user picks
 * on the screen, so they never move or swap while the user reads the setup steps.
 */
export function connectButtonRows({ scan, ssh }: AddHostCapabilities): ConnectButton[][] {
  if (scan) {
    return [[{ action: "scan", variant: "default" }], [{ action: "manual", variant: "ghost" }]];
  }
  if (ssh) {
    return [
      [{ action: "link", variant: "default" }],
      [
        { action: "direct", variant: "secondary" },
        { action: "ssh", variant: "secondary" },
      ],
    ];
  }
  return [
    [
      { action: "link", variant: "default" },
      { action: "direct", variant: "secondary" },
    ],
  ];
}

export const INSTALL_METHODS = ["npm", "docker", "desktop"] as const;
export type InstallMethod = (typeof INSTALL_METHODS)[number];

export const DOWNLOAD_URL = "https://github.com/froloth/corso/releases/latest";
export const DOCKER_GUIDE_URL =
  "https://github.com/froloth/corso/blob/main/public-docs/server/docker.md";

// A shell reads the angle brackets as redirections, so pasting this without filling in a password
// starts nothing. A plain example value would publish a daemon anyone could sign in to.
const DOCKER_COMMAND = `docker run -d --name corso \\
  -p 7373:7373 \\
  -e CORSO_PASSWORD=<your-password> \\
  -v "$PWD/corso-home:/home/corso" \\
  -v "$PWD:/workspace" \\
  ghcr.io/froloth/corso:latest`;

export type InstallStepDetail =
  /** Text to copy. `copies` is what lands on the clipboard when it is more than what is shown. */
  | { kind: "copy"; text: string; copies?: string }
  | { kind: "download" }
  | { kind: "guide"; href: string };

export interface InstallStep {
  textKey: string;
  /** The label of the control the step names, so the step always matches what the user will see. */
  mentionsKey?: string;
  detail?: InstallStepDetail;
}

export interface InstallContext {
  /** The app has a QR scanner, so pairing ends in a code to scan instead of a link to paste. */
  canScan: boolean;
  /** The app runs on a phone, where a download would land on the wrong device. */
  onPhone: boolean;
}

export function installSteps(
  method: InstallMethod,
  { canScan, onPhone }: InstallContext,
): InstallStep[] {
  switch (method) {
    case "npm":
      return [
        {
          textKey: "onboarding.install.npm.install",
          detail: { kind: "copy", text: "npm install -g @corso/cli" },
        },
        { textKey: "onboarding.install.npm.start", detail: { kind: "copy", text: "corso" } },
        {
          textKey: canScan
            ? "onboarding.install.npm.getQrCode"
            : "onboarding.install.npm.getPairingLink",
        },
      ];
    case "docker":
      return [
        {
          textKey: "onboarding.install.docker.run",
          detail: { kind: "copy", text: DOCKER_COMMAND },
        },
        {
          textKey: "onboarding.install.docker.connect",
          mentionsKey: "pairing.connectionMethods.direct.title",
          detail: { kind: "guide", href: DOCKER_GUIDE_URL },
        },
      ];
    case "desktop":
      return [
        {
          textKey: "onboarding.install.desktop.install",
          detail: onPhone
            ? { kind: "copy", text: "github.com/froloth/corso/releases", copies: DOWNLOAD_URL }
            : { kind: "download" },
        },
        { textKey: "onboarding.install.desktop.openSettings" },
        { textKey: "onboarding.install.desktop.selectHost" },
        {
          textKey: "onboarding.install.desktop.pairDevice",
          mentionsKey: "settings.host.pairDevices.rowTitle",
        },
      ];
  }
}
