import type { ActionContext } from "@/actions";

interface CoreActionDefinition {
  id: string;
  title: string;
  context?: ActionContext;
}

/**
 * Every action Corso itself registers. A shortcut, a Command Center row or a
 * button dispatches one of these ids; a mounted surface attaches the handler,
 * and the app shell supplies the `run` for the ones no surface owns.
 */
export const CORE_ACTIONS: readonly CoreActionDefinition[] = [
  // App shell
  { id: "corso/project.open", title: "Open project" },
  { id: "corso/workspace.new", title: "New workspace" },
  { id: "corso/command-center.toggle", title: "Toggle command center" },
  { id: "corso/command-center.files", title: "Search files" },
  { id: "corso/command-center.archived", title: "Show archived" },
  { id: "corso/shortcuts-dialog.toggle", title: "Show keyboard shortcuts" },
  { id: "corso/settings.toggle", title: "Toggle settings" },
  { id: "corso/theme.cycle", title: "Cycle theme" },
  { id: "corso/sidebar.toggle.left", title: "Toggle left sidebar" },
  { id: "corso/sidebar.toggle.right", title: "Toggle right sidebar", context: "workspace" },
  { id: "corso/sidebar.toggle.both", title: "Toggle both sidebars" },
  { id: "corso/workspace.navigate.index", title: "Jump to workspace" },
  { id: "corso/workspace.previous", title: "Previous workspace" },
  { id: "corso/workspace.next", title: "Next workspace" },
  { id: "corso/workspace.switcher.next", title: "Switch to recent workspace" },
  { id: "corso/workspace.switcher.previous", title: "Switch to recent workspace (reverse)" },
  { id: "corso/workspace.project.pick", title: "Switch project" },

  // Workspace
  { id: "corso/workspace.archive", title: "Archive workspace", context: "workspace" },
  { id: "corso/workspace.archive.undo", title: "Undo archive workspace" },
  { id: "corso/workspace.pin", title: "Pin chat", context: "workspace" },
  { id: "corso/workspace.rename", title: "Rename workspace", context: "workspace" },
  { id: "corso/workspace.setup.show", title: "Show setup", context: "workspace" },
  { id: "corso/workspace.focus.toggle", title: "Toggle focus mode", context: "workspace" },

  // Tabs
  { id: "corso/workspace.tab.menu.open", title: "New tab", context: "workspace" },
  { id: "corso/workspace.tab.target.agent", title: "New agent", context: "workspace" },
  { id: "corso/workspace.tab.target.browser", title: "New browser", context: "workspace" },
  { id: "corso/workspace.tab.target.changes", title: "Changes", context: "workspace" },
  { id: "corso/workspace.tab.target.files", title: "Files", context: "workspace" },
  { id: "corso/workspace.terminal.new", title: "New terminal", context: "workspace" },
  { id: "corso/workspace.tab.close-current", title: "Close current tab", context: "workspace" },
  { id: "corso/workspace.tab.reopen-closed", title: "Reopen closed tab", context: "workspace" },
  { id: "corso/workspace.tab.navigate.index", title: "Jump to tab", context: "workspace" },
  { id: "corso/workspace.tab.previous", title: "Previous tab", context: "workspace" },
  { id: "corso/workspace.tab.next", title: "Next tab", context: "workspace" },
  { id: "corso/workspace.tab.open.changes", title: "Open changes", context: "workspace" },
  { id: "corso/workspace.tab.open.files", title: "Open files", context: "workspace" },
  { id: "corso/workspace.tab.open.pull-request", title: "Open pull request", context: "workspace" },
  {
    id: "corso/workspace.tab.open.pull-request.side-pane",
    title: "Open pull request in side pane",
    context: "workspace",
  },
  {
    id: "corso/workspace.tab.open.pull-request.focused-pane",
    title: "Open pull request in focused pane",
    context: "workspace",
  },
  { id: "corso/workspace.tab.rename-current", title: "Rename tab", context: "workspace" },
  { id: "corso/workspace.tab.reload-current", title: "Reload agent", context: "workspace" },
  {
    id: "corso/workspace.tab.copy-resume-command",
    title: "Copy resume command",
    context: "workspace",
  },
  { id: "corso/workspace.tab.copy-id", title: "Copy id", context: "workspace" },
  { id: "corso/workspace.tab.copy-file-path", title: "Copy file path", context: "workspace" },
  { id: "corso/workspace.tab.reveal-in-files", title: "Reveal in files", context: "workspace" },
  { id: "corso/workspace.tab.close-left", title: "Close tabs to the left", context: "workspace" },
  { id: "corso/workspace.tab.close-right", title: "Close tabs to the right", context: "workspace" },
  { id: "corso/workspace.tab.close-others", title: "Close other tabs", context: "workspace" },

  // Panes
  { id: "corso/workspace.pane.split.right", title: "Split pane right", context: "workspace" },
  { id: "corso/workspace.pane.split.down", title: "Split pane down", context: "workspace" },
  { id: "corso/workspace.pane.focus.left", title: "Focus pane left", context: "workspace" },
  { id: "corso/workspace.pane.focus.right", title: "Focus pane right", context: "workspace" },
  { id: "corso/workspace.pane.focus.up", title: "Focus pane up", context: "workspace" },
  { id: "corso/workspace.pane.focus.down", title: "Focus pane down", context: "workspace" },
  { id: "corso/workspace.pane.move-tab.left", title: "Move tab left", context: "workspace" },
  { id: "corso/workspace.pane.move-tab.right", title: "Move tab right", context: "workspace" },
  { id: "corso/workspace.pane.move-tab.up", title: "Move tab up", context: "workspace" },
  { id: "corso/workspace.pane.move-tab.down", title: "Move tab down", context: "workspace" },
  {
    id: "corso/workspace.pane.maximize.toggle",
    title: "Toggle maximize pane",
    context: "workspace",
  },
  { id: "corso/workspace.pane.close", title: "Close pane", context: "workspace" },

  // Composer
  { id: "corso/agent.interrupt", title: "Interrupt agent", context: "agent" },
  { id: "corso/message-input.focus", title: "Focus message input", context: "agent" },
  { id: "corso/message-input.model-toggle", title: "Toggle model picker", context: "agent" },
  { id: "corso/message-input.effort-cycle", title: "Cycle effort", context: "agent" },
  { id: "corso/message-input.mode-cycle", title: "Cycle agent mode", context: "agent" },
  { id: "corso/message-input.voice-toggle", title: "Toggle voice mode", context: "agent" },
  { id: "corso/message-input.voice-mute-toggle", title: "Mute voice mode", context: "agent" },
  { id: "corso/message-input.dictation-toggle", title: "Start/stop dictation", context: "agent" },
  { id: "corso/message-input.dictation-confirm", title: "Confirm dictation", context: "agent" },
];
