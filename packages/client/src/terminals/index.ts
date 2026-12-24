import type { DaemonClientCore } from "../daemon-client-core.js";

export interface CorsoTerminal {
  id: string;
  workspaceId: string;
  cwd: string;
  name: string;
}

function parseTerminal(value: unknown): CorsoTerminal {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid terminal payload");
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    typeof record.workspaceId !== "string" ||
    typeof record.cwd !== "string" ||
    typeof record.name !== "string"
  ) {
    throw new Error("Invalid terminal payload");
  }
  return {
    id: record.id,
    workspaceId: record.workspaceId,
    cwd: record.cwd,
    name: record.name,
  };
}

export interface CorsoTerminalCreateOptions {
  workspaceId: string;
  /** Process working directory; defaults to the workspace directory. */
  cwd?: string;
  name?: string;
  command?: string;
  args?: string[];
  size?: { rows: number; cols: number };
  requestId?: string;
}

export interface CorsoTerminalListOptions {
  /** Ownership filter. When supplied, cwd does not restrict the results. */
  workspaceId?: string;
  /** Workspace root directory filter for unscoped listings. */
  cwd?: string;
  requestId?: string;
}

export interface CorsoTerminalListResult {
  entries: CorsoTerminal[];
  requestId: string;
}

export interface CorsoTerminalCaptureOptions {
  start?: number;
  end?: number;
  stripAnsi?: boolean;
  requestId?: string;
}

export type CorsoTerminalCaptureResult = Awaited<ReturnType<DaemonClientCore["captureTerminal"]>>;

export interface CorsoTerminalHandle {
  readonly id: string;
  current(): CorsoTerminal | null;
  refresh(options?: { requestId?: string }): Promise<CorsoTerminal | null>;
  /** Sends literal input and returns its UTF-16 length. Does not await command execution. */
  write(data: string): number;
  /** Expands CLI key tokens; other strings are literal. Returns the input's UTF-16 length. */
  sendKeys(keys: readonly string[]): number;
  capture(options?: CorsoTerminalCaptureOptions): Promise<CorsoTerminalCaptureResult>;
  kill(requestId?: string): Promise<void>;
}

export interface CorsoTerminalActions {
  create(options: CorsoTerminalCreateOptions): Promise<CorsoTerminalHandle>;
  list(options?: CorsoTerminalListOptions): Promise<CorsoTerminalListResult>;
  ref(terminal: string | CorsoTerminal): CorsoTerminalHandle;
}

export interface CorsoWorkspaceTerminalActions {
  create(options?: Omit<CorsoTerminalCreateOptions, "workspaceId">): Promise<CorsoTerminalHandle>;
  list(options?: { requestId?: string }): Promise<CorsoTerminalListResult>;
}

type TerminalClient = Pick<
  DaemonClientCore,
  | "ensureConnected"
  | "getLastServerInfoMessage"
  | "createTerminal"
  | "listTerminals"
  | "sendTerminalInput"
  | "captureTerminal"
  | "killTerminal"
>;

/** @package */
export function createTerminalActions(
  daemonClient: TerminalClient,
  resolveWorkspaceDirectory: (workspaceId: string) => Promise<string>,
): CorsoTerminalActions {
  function client(): TerminalClient {
    daemonClient.ensureConnected();
    // COMPAT(workspaceTerminals): added in v0.7.3, remove gate after 2027-09-05.
    if (daemonClient.getLastServerInfoMessage()?.features?.workspaceTerminals !== true) {
      throw new Error("Update the host to use workspace terminals through the SDK.");
    }
    return daemonClient;
  }

  const list = async (options: CorsoTerminalListOptions = {}): Promise<CorsoTerminalListResult> => {
    const result = await client().listTerminals(options.cwd, options.requestId, {
      workspaceId: options.workspaceId,
    });
    return {
      entries: result.terminals.map((terminal) => parseTerminal(terminal)),
      requestId: result.requestId,
    };
  };

  const ref = (terminal: string | CorsoTerminal): CorsoTerminalHandle => {
    const id = typeof terminal === "string" ? terminal : terminal.id;
    let current = typeof terminal === "string" ? null : terminal;
    const write = (data: string): number => {
      client().sendTerminalInput(id, { type: "input", data });
      return data.length;
    };
    return {
      id,
      current: () => current,
      refresh: async (options) => {
        const result = await list(options);
        current = result.entries.find((entry) => entry.id === id) ?? null;
        return current;
      },
      write,
      sendKeys: (keys) => write(keys.map(resolveKeyToken).join("")),
      capture: (options = {}) => {
        const { requestId, ...captureOptions } = options;
        return client().captureTerminal(id, captureOptions, requestId);
      },
      kill: async (requestId) => {
        const result = await client().killTerminal(id, requestId);
        if (!result.success) throw new Error(`Failed to kill terminal ${id}`);
        current = null;
      },
    };
  };

  return {
    create: async ({ workspaceId, cwd, name, requestId, ...options }) => {
      const driver = client();
      if (!workspaceId) throw new Error("workspaceId is required");
      const directory = cwd ?? (await resolveWorkspaceDirectory(workspaceId));
      const result = await driver.createTerminal(directory, name, requestId, {
        ...options,
        workspaceId,
      });
      if (result.error || !result.terminal) {
        throw new Error(result.error ?? "The daemon did not create a terminal");
      }
      return ref(parseTerminal(result.terminal));
    },
    list,
    ref,
  };
}

function resolveKeyToken(key: string): string {
  switch (key) {
    case "Enter":
      return "\r";
    case "Tab":
      return "\t";
    case "Escape":
      return "\u001b";
    case "Space":
      return " ";
    case "BSpace":
      return "\u007f";
    case "C-c":
      return "\u0003";
    case "C-d":
      return "\u0004";
    case "C-z":
      return "\u001a";
    case "C-l":
      return "\u000c";
    case "C-a":
      return "\u0001";
    case "C-e":
      return "\u0005";
    default:
      return key;
  }
}
