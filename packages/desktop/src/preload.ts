import { contextBridge, ipcRenderer, webUtils } from "electron";
import type { BrowserKeyboardPolicy } from "./features/browser-keyboard/index.js";
import type { HostTransportSpec } from "@corso/protocol/host-target";
import type { CorsoInternalLinkTarget } from "@corso/protocol/internal-link";
import type { BrowserProxyStatusSnapshot } from "./features/browser-proxy/index.js";
import type { DesktopWindowChromeMode } from "./window/chrome.js";

// This preload runs in Electron's sandbox and is tsc-compiled (not bundled), so it MUST
// NOT emit any runtime module load other than "electron" — a require() of a local or
// third-party module throws and aborts the preload before exposeInMainWorld runs, leaving
// window.corsoDesktop undefined (the 0.1.108 regression, #2103). Keep this literal in sync
// with CORSO_BROWSER_PROFILE_PARTITION in features/browser-profile.ts; preload-sandbox.test.ts
// guards both the no-local-import rule and this drift. Type-only imports are fine (erased at emit).
const CORSO_BROWSER_PROFILE_PARTITION = "persist:corso-browser";

type EventHandler = (payload: unknown) => void;

function readArgValue(prefix: string): string | undefined {
  return process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
}

function readWindowChromeMode(): DesktopWindowChromeMode {
  const prefix = "--corso-window-chrome-mode=";
  const value = process.argv.find((argument) => argument.startsWith(prefix))?.slice(prefix.length);
  if (value === "native-mac" || value === "custom-windows" || value === "custom-linux") {
    return value;
  }
  // COMPAT(windowChromeMode): added in v0.5.3; remove after 2026-11-25.
  if (process.platform === "darwin") return "native-mac";
  return process.platform === "linux" ? "custom-linux" : "custom-windows";
}

interface AttachedBrowserRegistration {
  partition: string;
  browserId: string;
  serverId: string;
  workspaceId: string;
  webContentsId: number;
}

contextBridge.exposeInMainWorld("corsoDesktop", {
  platform: process.platform,
  deviceName: readArgValue("--corso-device-name="),
  osVersion: readArgValue("--corso-os-version="),
  windowChromeMode: readWindowChromeMode(),
  browserHostLabel: readArgValue("--corso-browser-host-label="),
  browserHostInstanceId: readArgValue("--corso-browser-host-instance-id="),
  invoke: (command: string, args?: Record<string, unknown>) =>
    ipcRenderer.invoke("corso:invoke", command, args),
  getPendingOpenProject: () =>
    ipcRenderer.invoke("corso:get-pending-open-project") as Promise<string | null>,
  agentNavigation: {
    ready: () =>
      ipcRenderer.invoke("corso:agent-navigation:ready") as Promise<CorsoInternalLinkTarget | null>,
  },
  events: {
    on: (event: string, handler: EventHandler): Promise<() => void> => {
      const listener = (_ipcEvent: Electron.IpcRendererEvent, payload: unknown) => {
        handler(payload);
      };
      ipcRenderer.on(`corso:event:${event}`, listener);
      return Promise.resolve(() => {
        ipcRenderer.removeListener(`corso:event:${event}`, listener);
      });
    },
  },
  window: {
    openNew: (options?: { pendingOpenProjectPath?: string | null }) =>
      ipcRenderer.invoke("corso:window:openNew", options),
    getCurrentWindow: () => ({
      minimize: () => ipcRenderer.invoke("corso:window:minimize"),
      close: () => ipcRenderer.invoke("corso:window:close"),
      toggleMaximize: () => ipcRenderer.invoke("corso:window:toggleMaximize"),
      isMaximized: () => ipcRenderer.invoke("corso:window:isMaximized"),
      setFullscreen: (fullscreen: boolean) =>
        ipcRenderer.invoke("corso:window:setFullscreen", fullscreen),
      isFullscreen: () => ipcRenderer.invoke("corso:window:isFullscreen"),
      updateChrome: (update: { backgroundColor?: string; trafficLightOffsetY?: number }) =>
        ipcRenderer.invoke("corso:window:updateChrome", update),
      onResized: (handler: EventHandler): (() => void) => {
        const listener = (_ipcEvent: Electron.IpcRendererEvent, payload: unknown) => {
          handler(payload);
        };
        ipcRenderer.on("corso:window:resized", listener);
        return () => {
          ipcRenderer.removeListener("corso:window:resized", listener);
        };
      },
      setBadgeCount: (count?: number) => ipcRenderer.invoke("corso:window:setBadgeCount", count),
    }),
  },
  dialog: {
    ask: (message: string, options?: Record<string, unknown>) =>
      ipcRenderer.invoke("corso:dialog:ask", message, options),
    askWithCheckbox: (message: string, options: Record<string, unknown>) =>
      ipcRenderer.invoke("corso:dialog:askWithCheckbox", message, options),
    open: (options?: Record<string, unknown>) => ipcRenderer.invoke("corso:dialog:open", options),
  },
  notification: {
    isSupported: () => ipcRenderer.invoke("corso:notification:isSupported"),
    sendNotification: (payload: { title: string; body?: string; data?: Record<string, unknown> }) =>
      ipcRenderer.invoke("corso:notification:send", payload),
  },
  opener: {
    openUrl: (url: string) => ipcRenderer.invoke("corso:opener:openUrl", url),
    listAllowedProtocols: () =>
      ipcRenderer.invoke("corso:opener:listAllowedProtocols") as Promise<string[]>,
    resetAllowedProtocols: () =>
      ipcRenderer.invoke("corso:opener:resetAllowedProtocols") as Promise<void>,
  },
  editor: {
    listTargets: (input?: { workspacePath?: string }) =>
      ipcRenderer.invoke("corso:editor:listTargets", input),
    openTarget: (input: {
      editorId: string;
      workspacePath: string;
      filePath?: string;
      line?: number;
      column?: number;
    }) => ipcRenderer.invoke("corso:editor:openTarget", input),
    openDefaultApp: (input: { path: string }) =>
      ipcRenderer.invoke("corso:editor:openDefaultApp", input),
  },
  webUtils: {
    getPathForFile: (file: File) => webUtils.getPathForFile(file),
  },
  menu: {
    showContextMenu: (input?: Record<string, unknown>) =>
      ipcRenderer.invoke("corso:menu:showContextMenu", input),
    setCapturingShortcut: (capturing: boolean) =>
      ipcRenderer.invoke("corso:menu:set-capturing-shortcut", capturing),
    reportEditCommand: (requestId: string, handled: boolean) =>
      ipcRenderer.invoke("corso:menu:edit-command-handled", { requestId, handled }),
  },
  browser: {
    setShortcutPolicy: (input: BrowserKeyboardPolicy) =>
      ipcRenderer.invoke("corso:browser:set-shortcut-policy", input),
    profilePartition: CORSO_BROWSER_PROFILE_PARTITION,
    listProfiles: () => ipcRenderer.invoke("corso:browser:list-profiles"),
    createProfile: (input: unknown) => ipcRenderer.invoke("corso:browser:create-profile", input),
    renameProfile: (input: unknown) => ipcRenderer.invoke("corso:browser:rename-profile", input),
    removeProfile: (input: unknown) => ipcRenderer.invoke("corso:browser:remove-profile", input),
    registerAttachedBrowser: (input: AttachedBrowserRegistration) =>
      ipcRenderer.invoke("corso:browser:register-attached", input),
    unregisterWorkspaceBrowser: (browserId: string) =>
      ipcRenderer.invoke("corso:browser:unregister-workspace-browser", browserId),
    setWorkspaceActiveBrowser: (input: {
      serverId: string;
      workspaceId: string;
      browserId: string | null;
    }) => ipcRenderer.invoke("corso:browser:set-workspace-active-browser", input),
    focus: (browserId: string) => ipcRenderer.invoke("corso:browser:focus", browserId),
    openDevTools: (browserId: string) =>
      ipcRenderer.invoke("corso:browser:open-devtools", browserId),
    clearProfile: (input?: {
      slug?: string;
      legacyBrowserIds?: string[];
      hostServerIds?: string[];
    }) => ipcRenderer.invoke("corso:browser:clear-profile", input),
    ensureHostProxy: (input: {
      serverId: string;
      target: HostTransportSpec;
      profileSlug?: string;
      forceReconnect?: boolean;
    }) =>
      ipcRenderer.invoke(
        "corso:browser-proxy:ensure-host",
        input,
      ) as Promise<BrowserProxyStatusSnapshot>,
    updateHostProxyTarget: (input: { serverId: string; target: HostTransportSpec }) =>
      ipcRenderer.invoke("corso:browser-proxy:update-target", input),
    getHostProxyStatus: (serverId: string) =>
      ipcRenderer.invoke(
        "corso:browser-proxy:get-status",
        serverId,
      ) as Promise<BrowserProxyStatusSnapshot | null>,
    releaseHostProxy: (serverId: string) =>
      ipcRenderer.invoke("corso:browser-proxy:release-host", serverId),
    deliverProxyTicket: (input: { requestId: string; ticket?: string; error?: string }) =>
      ipcRenderer.invoke("corso:browser-proxy:deliver-ticket", input),
    executeAutomationCommand: (
      request: Record<string, unknown>,
      context: { serverId: string; uploadRoot: string | null },
    ) => ipcRenderer.invoke("corso:browser:execute-automation-command", request, context),
    acknowledgeFocusGuard: (input: { token: string; composing: boolean }) =>
      ipcRenderer.send("corso:browser:focus-guard-ready", input),
    captureElement: (
      browserId: string,
      rect: { x: number; y: number; width: number; height: number },
    ) => ipcRenderer.invoke("corso:browser:capture-element", browserId, rect),
    copyElement: (payload: { text?: string; imageDataUrl?: string }) =>
      ipcRenderer.invoke("corso:browser:copy-element", payload),
  },
});
