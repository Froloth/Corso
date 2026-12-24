import type { ActionDeclined, ActionHandler } from "@/actions";
import { COMMAND_CENTER_FILES_SUBLIST_ID } from "@/command-center/sublist";
import { useKeyboardShortcutsStore } from "@/stores/keyboard-shortcuts-store";
import {
  buildNewWorkspaceRoute,
  buildSettingsRoute,
  parseHostWorkspaceRouteFromPathname,
} from "@/utils/host-routes";
import {
  getRelativeSidebarShortcutTarget,
  type SidebarShortcutWorkspaceTarget,
} from "@/utils/sidebar-shortcuts";

const DECLINED: ActionDeclined = { handled: false };

/** The core actions the app shell runs. Every other core action runs only in a mounted surface. */
export const APP_SHELL_ACTION_IDS = [
  "corso/project.open",
  "corso/settings.toggle",
  "corso/command-center.toggle",
  "corso/command-center.files",
  "corso/command-center.archived",
  "corso/shortcuts-dialog.toggle",
  "corso/theme.cycle",
  "corso/sidebar.toggle.left",
  "corso/sidebar.toggle.both",
  "corso/workspace.navigate.index",
  "corso/workspace.previous",
  "corso/workspace.next",
  "corso/workspace.switcher.next",
  "corso/workspace.switcher.previous",
] as const;

export type AppShellActionId = (typeof APP_SHELL_ACTION_IDS)[number];

/** The app shell's `run` for each action it owns. */
export type AppShellRuns = Readonly<Record<AppShellActionId, ActionHandler>>;

/** What the app shell's actions act on: the route, navigation, and the shell's own toggles. */
export interface AppShell {
  pathname(): string;
  isMobile(): boolean;
  router: {
    push(route: string): void;
    replace(route: string): void;
    back(): void;
  };
  /** The workspace navigation last selected, which can be ahead of the route. */
  selectedWorkspace(): SidebarShortcutWorkspaceTarget | null;
  navigateToWorkspace(target: SidebarShortcutWorkspaceTarget): void;
  /** Returns whether there was a workspace to go back to. */
  navigateToLastWorkspace(): boolean;
  /** Returns whether the switcher took the step. */
  cycleWorkspaceSwitcher(delta: 1 | -1): boolean;
  openProjectPicker(): void;
  toggleAgentList(): void;
  cycleTheme(): void;
  dispatch(actionId: string): boolean;
}

/**
 * The app shell's `run` for the core actions no screen owns: navigation,
 * global toggles, and the fallbacks a focused workspace declines.
 */
export function createAppShellRuns(shell: AppShell): AppShellRuns {
  function sidebarTargets(): readonly SidebarShortcutWorkspaceTarget[] {
    return useKeyboardShortcutsStore.getState().sidebarShortcutWorkspaceTargets;
  }

  function jumpTo(target: SidebarShortcutWorkspaceTarget | null): void | ActionDeclined {
    if (!target) return DECLINED;
    shell.navigateToWorkspace({ serverId: target.serverId, workspaceId: target.workspaceId });
  }

  function jumpRelative(delta: 1 | -1): void | ActionDeclined {
    const targets = sidebarTargets();
    if (targets.length === 0) return DECLINED;
    const current =
      shell.selectedWorkspace() ?? parseHostWorkspaceRouteFromPathname(shell.pathname());
    return jumpTo(
      getRelativeSidebarShortcutTarget({
        targets,
        currentTarget: current
          ? { serverId: current.serverId, workspaceId: current.workspaceId }
          : null,
        delta,
      }),
    );
  }

  function cycleSwitcher(delta: 1 | -1): void | ActionDeclined {
    return shell.cycleWorkspaceSwitcher(delta) ? undefined : DECLINED;
  }

  return {
    "corso/project.open": () => shell.openProjectPicker(),
    "corso/settings.toggle": () => {
      if (!shell.pathname().startsWith("/settings")) {
        shell.router.push(buildSettingsRoute());
      } else if (!shell.isMobile()) {
        returnFromSettings(shell);
      } else {
        shell.router.back();
      }
    },
    "corso/command-center.toggle": () => {
      const store = useKeyboardShortcutsStore.getState();
      store.setCommandCenterOpen(!store.commandCenterOpen);
    },
    "corso/command-center.files": () => {
      if (!parseHostWorkspaceRouteFromPathname(shell.pathname())) {
        return shell.dispatch("corso/workspace.project.pick") ? undefined : DECLINED;
      }
      useKeyboardShortcutsStore
        .getState()
        .setCommandCenterOpen(true, { sublistId: COMMAND_CENTER_FILES_SUBLIST_ID });
    },
    "corso/command-center.archived": () => {
      useKeyboardShortcutsStore.getState().showCommandCenterTab("archived");
    },
    "corso/shortcuts-dialog.toggle": () => {
      const store = useKeyboardShortcutsStore.getState();
      store.setShortcutsDialogOpen(!store.shortcutsDialogOpen);
    },
    "corso/theme.cycle": () => shell.cycleTheme(),
    // A focused workspace takes both sidebars first; elsewhere only the agent list exists.
    "corso/sidebar.toggle.left": () => shell.toggleAgentList(),
    "corso/sidebar.toggle.both": () => shell.toggleAgentList(),
    "corso/workspace.navigate.index": ({ index }) => {
      if (index === undefined) return DECLINED;
      return jumpTo(sidebarTargets()[index - 1] ?? null);
    },
    "corso/workspace.previous": () => jumpRelative(-1),
    "corso/workspace.next": () => jumpRelative(1),
    "corso/workspace.switcher.next": () => cycleSwitcher(1),
    "corso/workspace.switcher.previous": () => cycleSwitcher(-1),
  };
}

/** Leaves Settings for the workspace it was opened from, or the new workspace screen. */
export function returnFromSettings(shell: Pick<AppShell, "navigateToLastWorkspace" | "router">) {
  if (!shell.navigateToLastWorkspace()) {
    shell.router.replace(buildNewWorkspaceRoute());
  }
}
