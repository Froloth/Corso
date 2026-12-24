---
title: CLI commands
description: Complete reference for Corso CLI commands, flags, defaults, and global options.
nav: CLI commands
order: 70
category: References
---

# CLI commands

Complete reference for Corso CLI commands, subcommands, flags, and defaults. See [The CLI](/docs/cli) for target resolution, output formatting, and multi-agent scripting patterns.

## Agents {#agents}

:::entry[`corso run <prompt>` — Create and start an agent {#corso-run}]
Alias: `corso agent run <prompt>`. Creates an agent with an initial task and waits for completion by default.

| Flag                                | Description                                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `--provider <provider>`             | Agent provider, or `provider/model` (for example `codex` or `codex/gpt-5.4`).                                               |
| `--model <model>`                   | Model ID to use for the run.                                                                                                |
| `--thinking <id>`                   | Thinking option ID. List valid IDs with `corso provider models <provider> --thinking`.                                      |
| `--mode <mode>`                     | Provider-specific operational mode (for example `plan`, `default`, `bypass`).                                               |
| `--title <title>`                   | Assign a display title to the agent.                                                                                        |
| `--no-wait`                         | Return immediately without waiting for completion.                                                                          |
| `--workspace <id>`                  | Run in an existing workspace. Cannot be combined with `--new-workspace`.                                                    |
| `--new-workspace <local\|worktree>` | Explicitly create a separate `local` or `worktree` workspace for the run.                                                   |
| `--worktree-mode <mode>`            | Worktree mode: `branch-off`, `checkout-branch`, or `checkout-pr`. Requires `--new-workspace worktree`.                      |
| `--worktree-slug <slug>`            | Managed worktree path slug. Requires `--new-workspace worktree`.                                                            |
| `--new-branch <name>`               | New branch name for `--worktree-mode branch-off`.                                                                           |
| `--base <ref>`                      | Base ref for `--worktree-mode branch-off`. A bare branch resolves remote-first; pass `refs/heads/<name>` for local commits. |
| `--branch <name>`                   | Existing branch for `--worktree-mode checkout-branch`.                                                                      |
| `--pr-number <n>`                   | Pull request or change request number for `--worktree-mode checkout-pr`.                                                    |
| `--forge <forge>`                   | Forge name for `--worktree-mode checkout-pr` when it cannot be inferred.                                                    |
| `--image <path>`                    | Attach an image file to the initial prompt (repeatable).                                                                    |
| `--cwd <path>`                      | Working directory. Defaults to the current directory.                                                                       |
| `--env <key=value>`                 | Set an environment variable for the agent process (repeatable).                                                             |
| `--label <key=value>`               | Add a label to the agent (repeatable).                                                                                      |
| `--wait-timeout <duration>`         | Maximum wait time (for example `30s`, `5m`, `1h`). Default: no limit.                                                       |
| `--output-schema <schema>`          | Return only JSON matching a schema file path or inline JSON schema object. Cannot be combined with `--no-wait`.             |

**Workspace placement order**: `--new-workspace` (cannot be combined with `--workspace`), then `--workspace <id>`, then the calling agent's workspace when `CORSO_AGENT_ID` is set (making the new agent its subagent), then `CORSO_WORKSPACE_ID`, and finally a new local workspace for `--cwd`.

```bash
corso run --provider codex/gpt-5.4 "fix the flaky test"
corso run --no-wait --workspace ws_123 "review the current diff"
corso run --new-workspace worktree --worktree-mode branch-off --new-branch feat/auth --base origin/main "implement auth"
corso run --output-schema schema.json "extract release notes"
```

:::

:::entry[`corso ls` — List agents {#corso-ls}]
Alias: `corso agent ls`. Lists active, non-archived agents in active workspaces by default.

| Flag                  | Description                                                                       |
| --------------------- | --------------------------------------------------------------------------------- |
| `-a, --all`           | Include archived and background agents. Adds `BACKGROUND` and `ARCHIVED` columns. |
| `-g, --global`        | List agents across all directories and workspaces.                                |
| `--background`        | Include background agents and agents in background workspaces.                    |
| `--label <key=value>` | Filter by exact label match (repeatable).                                         |
| `--thinking <id>`     | Filter by thinking option ID.                                                     |

```bash
corso ls
corso ls -a -g --json
corso ls --background --label team=core
```

:::

:::entry[`corso send <id> [prompt]` — Send a message to an agent {#corso-send}]
Alias: `corso agent send <id> [prompt]`. Sends a follow-up prompt to an existing agent and waits up to 10 minutes for completion unless `--no-wait` is set. Provide exactly one of `[prompt]`, `--prompt`, or `--prompt-file`.

| Flag                                   | Description                                        |
| -------------------------------------- | -------------------------------------------------- |
| `--prompt <text>`                      | Provide the message inline as a flag.              |
| `--prompt-file <path>`                 | Read the message from a UTF-8 text file.           |
| `--image <path>`                       | Attach an image file to the message (repeatable).  |
| `--behavior <queue\|steer\|interrupt>` | Active-turn delivery mode. See defaults below.     |
| `--no-wait`                            | Return immediately without waiting for completion. |

**`--behavior` defaults**:

- When `CORSO_AGENT_ID` is set (agent sender): defaults to `steer`, which joins the running turn or falls back to `queue` if the provider cannot steer. Pass `queue` to wait for turn end, or `interrupt` to stop and replace the turn.
- From a human shell: defaults to `interrupt`. Pass `steer` to join the running turn (falls back to `interrupt` if the provider cannot steer), or `queue` to wait for turn end.

```bash
corso send abc123 "now run the tests"
corso send abc123 --behavior queue --no-wait "follow up after this turn"
corso send abc123 --prompt-file review.md --image screenshot.png
```

:::

:::entry[`corso attach <id>` — Stream live agent output {#corso-attach}]
Alias: `corso agent attach <id>`. Prints the agent's existing timeline and streams live updates until `Ctrl+C`. `<id>` accepts a full agent ID or unambiguous prefix. With `--json`, emits one JSON timeline item per line (NDJSON) and prints status notices to stderr.

```bash
corso attach abc123
corso attach abc123 --json
```

:::

:::entry[`corso logs <id>` — View agent activity and timeline {#corso-logs}]
Alias: `corso agent logs <id>`. Displays the curated timeline for an agent. `<id>` accepts a full agent ID or unambiguous prefix.

| Flag              | Description                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `-f, --follow`    | Stream new timeline entries until `Ctrl+C`.                                                                |
| `--tail <n>`      | Show the last `n` entries. Defaults to `10` in follow mode; omitted in one-shot mode returns full history. |
| `--filter <type>` | Filter entries by `tools`, `text`, `errors`, `permissions`, or a timeline type substring.                  |
| `--since <time>`  | Show entries at or after a timestamp (for example `2026-01-01T00:00:00Z`).                                 |

With `--json`, one-shot mode returns `{ agentId, items }` and follow mode streams NDJSON.

```bash
corso logs abc123 --tail 20
corso logs abc123 -f --filter tools
```

:::

:::entry[`corso wait <id>` — Wait for an agent to finish {#corso-wait}]
Alias: `corso agent wait <id>`. Blocks until the agent becomes idle, requests permission, errors, or reaches `--timeout`. Prints the last 5 activity items on `idle` or `timeout`.

| Flag                   | Description                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `--timeout <duration>` | Maximum wait time in seconds or duration syntax (for example `60`, `30s`, `5m`). Default: no limit. |

```bash
corso wait abc123
corso wait abc123 --timeout 60
```

:::

:::entry[`corso inspect <id>` — Inspect an agent {#corso-inspect}]
Alias: `corso agent inspect <id>`. Prints detailed agent metadata: ID, name, provider, model, thinking option, status, archive state, mode, `cwd`, timestamps, last token usage and cost, capabilities, available modes, pending permissions, worktree, and parent agent ID.

```bash
corso inspect abc123
corso inspect abc123 --json
```

:::

:::entry[`corso stop [id]` — Interrupt a running agent {#corso-stop}]
Alias: `corso agent stop [id]`. Interrupts a running agent's active turn. Idle agents are a no-op. Requires `[id]`, `--all`, or `--cwd`.

| Flag           | Description                                                                  |
| -------------- | ---------------------------------------------------------------------------- |
| `--all`        | Interrupt all non-archived running agents on the host.                       |
| `--cwd <path>` | Interrupt all non-archived running agents in `<path>` or its subdirectories. |

```bash
corso stop abc123
corso stop --cwd ~/dev/my-app
corso stop --all
```

:::

:::entry[`corso archive <id>` — Archive an agent {#corso-archive}]
Alias: `corso agent archive <id>`. Soft-deletes an agent and removes it from active listings. `<id>` accepts an ID, prefix, or name. Fails with `AGENT_RUNNING` on a running agent unless `--force` is passed.

| Flag      | Description                                    |
| --------- | ---------------------------------------------- |
| `--force` | Interrupt a running agent before archiving it. |

```bash
corso archive abc123
corso archive abc123 --force
```

:::

:::entry[`corso delete [id]` — Permanently delete an agent {#corso-delete}]
Alias: `corso agent delete [id]`. Interrupts running agents if needed and permanently removes them from daemon history. Requires `[id]`, `--all`, or `--cwd`.

| Flag           | Description                                                               |
| -------------- | ------------------------------------------------------------------------- |
| `--all`        | Delete all agents on the host, including archived agents.                 |
| `--cwd <path>` | Delete all agents (including archived) in `<path>` or its subdirectories. |

```bash
corso delete abc123
corso delete --cwd ~/dev/my-app
```

:::

:::entry[`corso import <id>` — Import a provider session {#corso-import}]
Alias: `corso agent import <id>`. Imports an existing provider session or thread ID as a Corso agent.

| Flag                    | Description                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `--provider <provider>` | Agent provider ID (required).                                                       |
| `--cwd <path>`          | Working directory for providers that require it. Defaults to the current directory. |
| `--label <key=value>`   | Add a label to the imported agent (repeatable).                                     |

```bash
corso import --provider codex --cwd ~/dev/my-app thread_01abc
```

:::

:::entry[`corso agent <open|mode|reload|detach|update>` — Advanced agent operations {#corso-agent}]
Manages additional agent lifecycle actions. `corso agent` also exposes subcommands for every top-level agent command (`ls`, `run`, `import`, `attach`, `logs`, `stop`, `delete`, `send`, `inspect`, `wait`, `archive`).

| Subcommand                     | Flags and behavior                                                                                                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `corso agent open <agent-id>`  | Open an existing agent in Corso Desktop. `--server <server-id>` overrides the local daemon server ID.                                                                                                  |
| `corso agent mode <id> [mode]` | Switch an agent's operational mode. Pass `--list` to display available modes instead of changing it.                                                                                                   |
| `corso agent reload <id>`      | Restart the underlying provider process for an agent (accepts ID, prefix, or name).                                                                                                                    |
| `corso agent detach <id>`      | Make a subagent independent without stopping or moving it (accepts ID, prefix, or name).                                                                                                               |
| `corso agent update <id>`      | Update metadata (`--name <name>`, `--label <label>`, repeatable or comma-separated) or runtime thinking level (`--thinking <id>`). Do not combine `--thinking` with `--name` or `--label` in one call. |

```bash
corso agent open abc123
corso agent mode abc123 --list
corso agent mode abc123 plan
corso agent reload abc123
corso agent detach abc123
corso agent update abc123 --name "API refactor" --label area=api
corso agent update abc123 --thinking high
```

:::

## Workspaces, projects, and scripts {#workspaces-projects-and-scripts}

:::entry[`corso workspace <create|ls|rename|archive|setup>` — Manage workspaces {#corso-workspace}]
Creates, lists, renames, sets up, and archives workspaces.

| Subcommand                                      | Description                                                                               |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `corso workspace create`                        | Create a workspace backed by a managed directory, local directory, or git worktree.       |
| `corso workspace ls`                            | List active workspaces. Pass `--background` to include background workspaces.             |
| `corso workspace rename <workspace-id> [title]` | Set a workspace title, or pass `--reset` to revert to the branch or directory name.       |
| `corso workspace archive <workspace-id>`        | Archive a workspace and its sessions. Pass `--force` to proceed despite archive warnings. |
| `corso workspace setup <workspace-id>`          | Allow and run workspace setup for a workspace.                                            |

**`workspace create` flags**:

| Flag                                     | Description                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--isolation <local\|worktree\|managed>` | Backing isolation. Defaults to `managed` when `--path`, `--project`, and worktree options are all omitted; required when any of them are provided. |
| `--path <path>`                          | Local directory or source git checkout (default: current directory). Forbidden with `--isolation managed`.                                         |
| `--project <id>`                         | Existing project ID to own the workspace. Forbidden with `--isolation managed`.                                                                    |
| `--title <title>`                        | User-visible workspace title.                                                                                                                      |
| `--mode <mode>`                          | Worktree mode: `branch-off` (default), `checkout-branch`, or `checkout-pr`. Requires `--isolation worktree`.                                       |
| `--worktree-slug <slug>`                 | Managed worktree path slug. Requires `--isolation worktree`.                                                                                       |
| `--new-branch <name>`                    | New branch name for `--mode branch-off`.                                                                                                           |
| `--base <ref>`                           | Base ref for `--mode branch-off`. A bare branch resolves remote-first; use `refs/heads/<name>` for local commits.                                  |
| `--branch <name>`                        | Existing branch for `--mode checkout-branch` (required in that mode).                                                                              |
| `--pr-number <n>`                        | Pull request or change request number for `--mode checkout-pr` (required in that mode).                                                            |
| `--forge <forge>`                        | Forge for `--mode checkout-pr` (defaults to the source checkout's forge).                                                                          |
| `--background`                           | Hide the workspace from default listings and the sidebar. Visibility is fixed at creation.                                                         |
| `--no-background`                        | Force a visible workspace instead of inheriting background visibility from a calling agent.                                                        |

```bash
corso workspace create
corso workspace create --isolation local --path ~/dev/my-app --title main
corso workspace create --isolation worktree --path ~/dev/my-app --mode branch-off --new-branch feat/auth --base origin/main
corso workspace ls --background
corso workspace rename ws_123 "Auth rework"
corso workspace archive ws_123
```

:::

:::entry[`corso project <create|ls|rename|delete>` — Manage projects {#corso-project}]
Registers and manages project roots on the selected daemon.

| Subcommand                                 | Flags and behavior                                                                                                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso project create [path]`              | Register a directory as a project. Defaults to the current directory (pass a daemon-local path when using `--host`).                                                                                                 |
| `corso project ls`                         | List projects known to the daemon.                                                                                                                                                                                   |
| `corso project rename <project-id> [name]` | Set a custom project display name, or pass `--reset` to revert to the directory name.                                                                                                                                |
| `corso project delete <project-id>`        | Archive active workspaces, dispose Corso-managed worktrees, and remove the project without deleting the project directory. Exits `1` with `PROJECT_REMOVE_BLOCKED` on workspace warnings unless `--force` is passed. |

```bash
corso project create ~/dev/my-app
corso project ls
corso project rename prj_0123456789abcdef "My app"
corso project delete prj_0123456789abcdef --force
```

:::

:::entry[`corso clone <repo>` — Clone a repository into a workspace {#corso-clone}]
Clones a GitHub `owner/repo` shorthand or full git remote URL into a target parent directory and registers it as a Corso workspace.

| Flag                      | Description                                                 |
| ------------------------- | ----------------------------------------------------------- |
| `--dir <path>`            | Parent directory to clone into (required).                  |
| `--protocol <https\|ssh>` | Transport protocol for `owner/repo` shorthand repositories. |

```bash
corso clone Froloth/Corso --dir ~/dev --protocol ssh
```

:::

:::entry[`corso script <ls|start|stop>` — Manage workspace scripts {#corso-script}]
Lists, starts, and stops scripts and services configured in a workspace's `corso.json`.

| Subcommand                  | Description                                                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `corso script ls`           | List configured scripts with lifecycle, supervised terminal ID, service port, local URL (`http://localhost:<port>`), and health. |
| `corso script start <name>` | Start a configured script through Corso's managed launcher.                                                                      |
| `corso script stop <name>`  | Stop a running script through its supervised terminal.                                                                           |

**Shared selection flags**:

| Flag                         | Description                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `--cwd <path>`               | Workspace directory. Defaults to the current directory.                      |
| `--workspace <workspace-id>` | Explicit workspace ID (required when multiple workspaces share a directory). |

```bash
corso script ls --workspace ws_123
corso script start web
corso script stop web
```

:::

:::entry[`corso terminal <ls|create|kill|capture|send-keys>` — Manage workspace terminals {#corso-terminal}]
Creates, lists, reads, drives, and kills workspace-scoped PTY terminals.

| Subcommand                                         | Flags and behavior                                                                                                                                                                    |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso terminal ls`                                | List terminals. `--all` lists across all workspaces (conflicts with `--cwd` and `--workspace`); `--workspace <id>` filters by workspace; `--cwd <path>` filters by directory.         |
| `corso terminal create`                            | Create a terminal. `--workspace <id>` sets the owning workspace; `--cwd <path>` sets the process directory (defaults to the workspace directory); `--name <name>` names the terminal. |
| `corso terminal kill <terminal-id>`                | Kill a terminal by ID, ID prefix, or name.                                                                                                                                            |
| `corso terminal capture <terminal-id>`             | Capture output lines. `--start <n>`, `--end <n>`, `-S, --scrollback` (start from beginning of scrollback), `--ansi` (preserve ANSI escape codes), `--json`.                           |
| `corso terminal send-keys <terminal-id> <keys...>` | Send key tokens (`Enter`, `C-c`, `Up`, and so on) or text. `-l, --literal` sends raw text without interpreting special tokens; `--json`.                                              |

```bash
corso terminal create --workspace ws_123 --name Development
corso terminal send-keys term_1 -l "npm test"
corso terminal send-keys term_1 Enter
corso terminal capture term_1 --scrollback
corso terminal kill term_1
```

:::

## Schedules and heartbeats {#schedules-and-heartbeats}

:::entry[`corso schedule <create|ls|inspect|logs|pause|resume|run-once|update|delete>` — Manage schedules {#corso-schedule}]
Manages recurring cron schedules that start a fresh agent on every run. Run workspaces are archived when each run ends by default; pass `--no-archive-on-finish` to `create` or `update` to [keep subsequent run workspaces](/docs/schedules#keep-run-workspaces) active (the **Archive on finish** option in the app).

| Subcommand                       | Description                                                                            |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| `corso schedule create <prompt>` | Create a new-agent schedule.                                                           |
| `corso schedule ls`              | List new-agent schedules. Pass `--all` to include schedules targeting existing agents. |
| `corso schedule inspect <id>`    | Show schedule configuration and run summary.                                           |
| `corso schedule logs <id>`       | Show recent runs and output for a schedule.                                            |
| `corso schedule pause <id>`      | Pause an active schedule.                                                              |
| `corso schedule resume <id>`     | Resume a paused schedule.                                                              |
| `corso schedule run-once <id>`   | Trigger one immediate run without changing the schedule's cadence.                     |
| `corso schedule update <id>`     | Update an existing schedule in place.                                                  |
| `corso schedule delete <id>`     | Permanently delete a schedule.                                                         |

**`schedule create` and `schedule update` flags**:

| Flag                      | Availability       | Description                                                                           |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| `--every <duration>`      | `create`, `update` | Cron-compatible cadence preset (for example `5m`, `1h`). Compiled to five-field cron. |
| `--cron <expr>`           | `create`, `update` | Five-field cron expression.                                                           |
| `--timezone <iana>`       | `create`, `update` | IANA time zone for cron cadence (default `UTC`). Requires `--cron` on `update`.       |
| `--name <name>`           | `create`, `update` | Schedule name. On `update`, an empty string clears the name.                          |
| `--prompt <text>`         | `update`           | Replace the schedule prompt.                                                          |
| `--provider <provider>`   | `create`, `update` | Provider, or `provider/model` (for example `codex/gpt-5.4`).                          |
| `--model <model>`         | `update`           | Model ID for new-agent target.                                                        |
| `--mode <mode>`           | `create`, `update` | Provider-specific operational mode.                                                   |
| `--thinking <id>`         | `create`           | Thinking option ID for new-agent runs.                                                |
| `--cwd <path>`            | `create`, `update` | Working directory (default: current directory; required with `--host`).               |
| `--run-now`               | `create`           | Start one immediate run on creation.                                                  |
| `--archive-on-finish`     | `create`, `update` | Archive each run's workspace when the run ends (default).                             |
| `--no-archive-on-finish`  | `create`, `update` | Keep each run's workspace and agent active (**Archive on finish** off).               |
| `--max-runs <n>`          | `create`, `update` | Maximum number of runs.                                                               |
| `--no-max-runs`           | `update`           | Clear the max-runs limit.                                                             |
| `--expires-in <duration>` | `create`, `update` | Relative time to live (for example `10h`).                                            |
| `--no-expires-in`         | `update`           | Clear the expiration time.                                                            |

```bash
corso schedule create --every 30m --name overnight-refactor --provider codex/gpt-5.4 --cwd ~/dev/my-app --max-runs 16 --expires-in 10h "Continue the refactor."
corso schedule create --cron "0 9 * * 1-5" --timezone America/New_York --no-archive-on-finish --cwd ~/dev/my-app "Triage overnight CI failures."
corso schedule update sched_123 --every 10m --no-max-runs
```

:::

:::entry[`corso heartbeat <create|update|delete>` — Manage agent heartbeats {#corso-heartbeat}]
Creates, updates, or deletes recurring cron prompts sent back into the calling agent's own conversation. Requires `CORSO_AGENT_ID` (must run inside a Corso agent). Heartbeats require a raw five-field `--cron` expression and do not support `--every`.

| Subcommand                        | Flags and behavior                                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `corso heartbeat create <prompt>` | `--cron <expr>` (required), `--timezone <iana>`, `--name <name>`, `--max-runs <n>`, `--expires-in <duration>`. |
| `corso heartbeat update <id>`     | `--cron <expr>` (required), `--timezone <iana>`. Changes cadence only; target and prompt stay fixed.           |
| `corso heartbeat delete <id>`     | Delete a heartbeat owned by the calling agent.                                                                 |

```bash
corso heartbeat create --cron "*/20 * * * *" --name build-watch "Check CI status and report blockers."
corso heartbeat update hb_123 --cron "*/10 * * * *"
corso heartbeat delete hb_123
```

:::

## Daemon and server {#daemon-and-server}

:::entry[`corso onboard` — Run first-time setup {#corso-onboard}]
Runs first-time setup, persists configuration, starts the local daemon (or reloads if already running), and prints pairing instructions. Running bare `corso` (or `corso --relay` / `corso --no-relay`) invokes `corso onboard`. Running `corso <directory>` opens Corso Desktop at that directory instead. Local-only (rejects `--host`).

| Flag                             | Description                                                                                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--home <path>`                  | Local daemon home (default `~/.corso`).                                                                                                                                                                                              |
| `--listen <listen>`              | Listen target (`host:port`, port, or Unix socket path). Cannot be combined with `--port`.                                                                                                                                            |
| `--port <port>`                  | TCP port to listen on (default `7373`). Cannot be combined with `--listen`.                                                                                                                                                          |
| `--relay`                        | Enable relay connection without prompting.                                                                                                                                                                                           |
| `--no-relay`                     | Disable relay connection and skip pairing output.                                                                                                                                                                                    |
| `--no-mcp`                       | Set legacy `daemon.mcp.enabled` to `false`. Ignored if `daemon.tools.enabled` is explicitly `true` (set `daemon.tools.enabled: false` directly instead). Does not disable the external HTTP MCP server (`daemon.mcpServer.enabled`). |
| `--hostnames <hosts>`            | Allowed hostnames (comma-separated, for example `"myhost,.example.com"`, or `"true"` for any).                                                                                                                                       |
| `--timeout <seconds>`            | Maximum time to wait for daemon readiness (default `600`).                                                                                                                                                                           |
| `--voice <ask\|enable\|disable>` | Voice feature setup mode (default `ask`; non-TTY defaults to disabled).                                                                                                                                                              |

```bash
corso onboard --port 7373 --no-relay
corso ~/dev/my-app
```

:::

:::entry[`corso daemon <start|run|stop|status|restart|reload|pair|config|set-password>` — Manage the daemon {#corso-daemon}]
Controls local and remote Corso daemons. Root aliases exist for `corso start`, `corso status`, `corso restart`, `corso reload`, and `corso pair` (root `corso run` and `corso stop` remain agent commands).

| Subcommand                              | Scope             | Flags and behavior                                                                                                                                                                                                                                                               |
| --------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso daemon start`                    | Local (`--home`)  | Start a managed background daemon from `config.json`. Ignores inherited daemon-setting env overrides (`PORT`, `CORSO_LISTEN`, relay, voice, web UI). `--timeout <seconds>` sets the readiness deadline (default `600`).                                                          |
| `corso daemon run`                      | Local (`--home`)  | Run the daemon in the foreground for deployments, honoring environment overrides such as `CORSO_LISTEN` and `CORSO_RELAY_ENABLED`. Returns `already_running` if a live supervisor owns the home.                                                                                 |
| `corso daemon stop`                     | Local or `--host` | Stop the daemon. `--timeout <seconds>` (default `15`), `--force` (local `--home` only; permits forced process-tree cleanup; cannot combine with `--keep-terminals`), `--keep-terminals` (leave terminals running for the next daemon), `--kill-timeout <seconds>` (default `3`). |
| `corso daemon status`                   | Local or `--host` | Report local supervisor state, published endpoint, configured listen address, and RPC reachability.                                                                                                                                                                              |
| `corso daemon restart`                  | Local or `--host` | Request a replacement worker from the existing supervisor while retaining launch arguments. `--timeout <seconds>` (default `600`), `--kill-terminals` (close terminals instead of preserving them).                                                                              |
| `corso daemon reload`                   | Local or `--host` | Validate and apply runtime-safe `config.json` changes without restarting. Reports `appliedPaths`, `restartRequiredPaths`, and `overrideControlledPaths`.                                                                                                                         |
| `corso daemon pair`                     | Local or `--host` | Print the pairing QR code, link, and relay connection URI. Fails with `RELAY_DISABLED` when relay is off unless `--relay` is passed.                                                                                                                                             |
| `corso daemon config <get\|set\|unset>` | Local (`--home`)  | Read or edit `config.json` and reload if running: `get [path]`, `set <path> <value>` (`--string` prevents JSON parsing), `unset <path>`. Sensitive keys are redacted in `get`.                                                                                                   |
| `corso daemon set-password`             | Local (`--home`)  | Set or change the daemon password interactively. Pass `--remove` to clear it.                                                                                                                                                                                                    |

```bash
corso daemon config set daemon.listen 127.0.0.1:6799 --home ~/corso-test
corso daemon start --home ~/corso-test
CORSO_LISTEN=127.0.0.1:6799 CORSO_RELAY_ENABLED=false corso daemon run --home ~/corso-test
corso daemon reload
corso daemon restart --kill-terminals
corso daemon stop --keep-terminals
corso daemon pair --relay
```

:::

## Connected hosts and access {#connected-hosts-and-access}

:::entry[`corso host <ls|add|inspect|update|enable|disable|rm>` — Manage connected hosts {#corso-host}]
Manages remote daemon connections saved on the selected daemon. Targets are addressed by `registrationId`, not by label. Credentials are omitted from JSON output.

| Subcommand                             | Flags and behavior                                                                                                                                                                                                                      |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso host ls`                        | List saved host registrations, including disabled and failed entries.                                                                                                                                                                   |
| `corso host add <connection>`          | Save a host connection (TCP/`host:port`, `ws://`/`wss://`, socket/pipe, `ssh://`, or relay/pairing URL). `--label <name>`, `--meta <key=value>` (repeatable).                                                                           |
| `corso host inspect <registration-id>` | Show safe connection details, status, and recovery guidance.                                                                                                                                                                            |
| `corso host update <registration-id>`  | Update registration fields: `--label <name>`, `--connection <connection>`, `--replace-identity` (accept a changed destination identity), `--meta <key=value>` (repeatable; replaces supplied keys), `--remove-meta <key>` (repeatable). |
| `corso host enable <registration-id>`  | Enable a disabled host registration.                                                                                                                                                                                                    |
| `corso host disable <registration-id>` | Disable a host registration without removing it.                                                                                                                                                                                        |
| `corso host rm <registration-id>`      | Remove a saved registration. Running agents and workspaces on that host continue running.                                                                                                                                               |

```bash
corso host add 'ssh://deploy@build-box' --label build-box --meta team=infra
corso host ls --json
corso host update hst_123 --connection 'ssh://deploy@new-box' --replace-identity
corso host rm hst_123
```

:::

:::entry[`corso access <status|enable|disable|require-relay-invites|invite|ls|revoke>` — Manage daemon access control {#corso-access}]
Turns access control on or off and manages accounts, paired devices, and single-use invitations. Works against a running daemon or directly against `corso.db` when the local daemon is stopped.

| Subcommand                           | Flags and behavior                                                                                                                                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `corso access status`                | Show whether access control is on, whether the relay requires invitations, and which account you are using.                                                                                                                                |
| `corso access enable`                | Require paired devices, invitations, or the daemon password. Also requires invitations over the relay.                                                                                                                                     |
| `corso access disable`               | Let direct network clients connect without pairing. Fails while a daemon password is set.                                                                                                                                                  |
| `corso access require-relay-invites` | Require invitations over the relay and leave direct connections open. Cannot be undone.                                                                                                                                                    |
| `corso access invite`                | Create a single-use invitation. `--account <name>` invites a new person; `--add-device <accountId>` adds a device to an existing account; `--role <collaborator\|owner>` (default `collaborator`); `--expires <duration>` (default `24h`). |
| `corso access ls`                    | List accounts, paired devices, and pending invitations.                                                                                                                                                                                    |
| `corso access revoke <id>`           | Revoke an account (`acc_`), device (`cred_`), or invitation (`inv_`). Disconnects active sessions immediately.                                                                                                                             |

```bash
corso access enable
corso access invite --account Alex --role collaborator --expires 1h
corso access invite --add-device owner
corso access ls
corso access revoke cred_123
```

:::

:::entry[`corso permit <ls|allow|deny>` — Manage permission requests {#corso-permit}]
Lists, approves, or denies pending tool-permission requests from agents.

| Subcommand                            | Flags and behavior                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso permit ls`                     | List all pending permission requests across agents.                                                                                                        |
| `corso permit allow <agent> [req_id]` | Approve a request. `--all` approves all pending requests for `<agent>`; `--input <json>` passes modified tool input parameters.                            |
| `corso permit deny <agent> [req_id]`  | Deny a request. `--all` denies all pending requests for `<agent>`; `--message <msg>` provides a denial reason; `--interrupt` stops the agent after denial. |

```bash
corso permit ls
corso permit allow abc123 --all
corso permit deny abc123 req_456 --message "Do not push directly" --interrupt
```

:::

## Providers, usage, and plugins {#providers-usage-and-plugins}

:::entry[`corso provider <ls|models|diagnostic>` — Inspect agent providers {#corso-provider}]
Inspects configured agent providers, available models, and daemon runtime diagnostics.

| Subcommand                             | Flags and behavior                                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `corso provider ls`                    | List configured providers and availability status.                                                                               |
| `corso provider models <provider>`     | List models for a provider. Pass `--thinking` to include thinking option IDs per model.                                          |
| `corso provider diagnostic <provider>` | Report configured command, daemon `PATH` and shell, matching binaries, resolved path, version, model count, and provider status. |

```bash
corso provider ls
corso provider models codex --thinking
corso provider diagnostic claude --json
```

:::

:::entry[`corso usage [ls|inspect]` — Show account usage reports {#corso-usage}]
Shows account quotas and balances reported by the host's usage sources. Bare `corso usage` is equivalent to `corso usage ls`. Uses the host's five-minute cache unless `--refresh` is passed.

| Subcommand                        | Flags and behavior                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso usage ls`                  | List account usage reports. `--agent <id>` selects the account quota associated with that agent (not token consumption); `--refresh` bypasses the cache.                                    |
| `corso usage inspect <report-id>` | Show the complete report for an exact opaque Report ID, including reset times, balances, plan details, and login errors. `--refresh` bypasses the cache. Cannot be combined with `--agent`. |

```bash
corso usage
corso usage ls --agent abc123 --refresh
corso usage inspect claude:default --json
```

:::

:::entry[`corso plugin <init|ls|logs|install|update|reload|enable|disable|require|unrequire|remove>` — Manage plugins {#corso-plugin}]
Scaffolds and manages trusted, unsandboxed plugins on a daemon. `install` has the alias `add`.

| Subcommand                      | Flags and behavior                                                                                                                                                                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso plugin init <directory>` | Scaffold a typecheckable local plugin. `--id <id>` sets the manifest ID (defaults to directory name); `--server-only` omits client UI files and React dependencies.                                                                                               |
| `corso plugin ls [id]`          | List configured plugins (or one plugin by ID) without contacting remote sources.                                                                                                                                                                                  |
| `corso plugin logs <id>`        | Show recent daemon-side stdout and stderr for a plugin.                                                                                                                                                                                                           |
| `corso plugin install <source>` | Alias `add`. Trust and install from registry (`owner/slug`), local directory (`./plugin`), Git (`git:owner/repo` or URL, optional `:subdir`), or `npm:`. `--id <id>` overrides the runtime ID; `--ref <ref>` pins a Git ref; `--path <path>` sets a subdirectory. |
| `corso plugin update [id]`      | Review and apply updates. `--all` checks all plugins; `--check` lists updates without installing; `--yes` applies without prompting; `--ref <ref>` applies a Git ref; `--version <version>` applies an npm version, tag, or range.                                |
| `corso plugin reload <id>`      | Stop and restart a plugin, waiting behind queued plugin work.                                                                                                                                                                                                     |
| `corso plugin enable <id>`      | Enable a disabled plugin.                                                                                                                                                                                                                                         |
| `corso plugin disable <id>`     | Disable a plugin without removing its configuration.                                                                                                                                                                                                              |
| `corso plugin require <id>`     | Mark a plugin as required for the daemon to start and stay running. Pass `--offline` to edit local `config.json` directly when the daemon is stopped.                                                                                                             |
| `corso plugin unrequire <id>`   | Clear the required flag from a plugin. Pass `--offline` when the local daemon is stopped.                                                                                                                                                                         |
| `corso plugin remove <id>`      | Remove a plugin's configuration from the daemon.                                                                                                                                                                                                                  |

```bash
corso plugin init ./my-plugin --server-only
corso plugin install owner/slug
corso plugin update --all --check
corso plugin require my-plugin --offline
```

:::

:::entry[`corso auth <ls|login|start|observe|input|cancel|disconnect|revoke>` — Manage plugin authentication sources {#corso-auth}]
Signs in to, observes, and disconnects plugin [authentication sources](/docs/reference/plugins#authentication-sources) on the selected host. Independent of agent providers and daemon pairing. Keep the same target and `CORSO_HOME` across a sign-in journey because `CORSO_HOME/cli-client-id` owns attempt observation and input.

| Subcommand                          | Flags and behavior                                                                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `corso auth ls`                     | List authentication sources, method IDs, status, and any environment variable override (`via: "env_override"`, `envKey`).                                                                                                      |
| `corso auth login <source-id>`      | Interactive sign-in. `--method <method-id>` selects a method when more than one exists; `--no-open` keeps browser links closed and sets `isLocalClient: false` for headless or remote clients. Ctrl-C cancels and exits `130`. |
| `corso auth start <source-id>`      | Start an attempt asynchronously and return a receipt immediately. `--method <method-id>`.                                                                                                                                      |
| `corso auth observe <attempt-id>`   | Return the current attempt snapshot and next commands. Pass `--wait` to wait for completion (returns exit code `2` when a non-interactive caller must supply input; resumes interactive prompts on a human terminal).          |
| `corso auth input <attempt-id>`     | Submit prompt input (max 16384 chars; one trailing line ending stripped). `--prompt <prompt-id>` (required), plus either `--file <path>` (UTF-8 file) or `--stdin` (pipe). Never pass secrets as positional arguments.         |
| `corso auth cancel <attempt-id>`    | Request cancellation. Reports `cancelled`, `terminal`, or `too_late` (exit code `2` once the host admits a credential save).                                                                                                   |
| `corso auth disconnect <source-id>` | Clear the local saved login for `<source-id>`. Existing sessions can keep credentials already issued to them.                                                                                                                  |
| `corso auth revoke <source-id>`     | Available when the source supports remote revocation. Revokes remotely before clearing the local login; retains local state if remote revocation fails.                                                                        |

**Exit codes**: `0` for success or an active one-shot receipt, `1` for a failed, expired, or cancelled attempt or command error, `2` for required non-interactive input or `too_late` cancellation, and `130` for Ctrl-C during observation or method selection.

```bash
corso auth ls
corso auth login synthetic-auth --no-open
corso auth start <source-id> --method <method-id> --json
secret-manager read <entry> | corso auth input <attempt-id> --prompt <prompt-id> --stdin --json
corso auth observe <attempt-id> --wait --json
corso auth disconnect <source-id>
```

:::

:::entry[`corso hooks <agent> <event>` — Report terminal agent activity {#corso-hooks}]
Reports terminal agent lifecycle events back to the daemon for terminal activity indicators. Reads `CORSO_TERMINAL_ID`, `CORSO_ACTIVITY_TOKEN`, and `CORSO_TERMINAL_ACTIVITY_URL` from the environment (plus optional event JSON on stdin) and exits silently when those variables are unset.

```bash
corso hooks claude stop
```

:::

## Corso Hub {#hub}

:::entry[`corso hub <login|init|connect|status|disconnect|permissions|projects|export|deploy|run|logout>` — Manage Corso Hub {#corso-hub}]
Authenticates with Corso Hub, enrolls daemons, manages daemon permissions, and exports, deploys, or runs Hub triggers.

| Subcommand                                    | Flags and behavior                                                                                                                                                                                                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `corso hub login [origin]`                    | Open the Hub approval page and store an organization-scoped CLI credential under `CORSO_HOME`.                                                                                                                                                           |
| `corso hub init`                              | Interactive TTY wizard that signs in, connects the daemon, and writes a starter trigger under `.corso/triggers/`.                                                                                                                                        |
| `corso hub connect [origin]`                  | Enroll the selected daemon with a Hub. `--api-key <secret>`, `--permission <permission...>` (grant daemon permissions during enrollment).                                                                                                                |
| `corso hub status`                            | Show the selected daemon's current Hub relationship.                                                                                                                                                                                                     |
| `corso hub disconnect`                        | Disconnect the daemon from its Hub. `--force` removes local authority without notifying the Hub.                                                                                                                                                         |
| `corso hub permissions <list\|grant\|revoke>` | `list` shows granted daemon permissions; `grant <permission>` and `revoke <permission>` update them (for example `hub.execute`).                                                                                                                         |
| `corso hub projects`                          | List legacy projects in the authenticated organization. `--hub <origin>`, `--api-key <secret>`.                                                                                                                                                          |
| `corso hub export [directory]`                | Export active Hub triggers as one YAML file per trigger (default directory: `.corso/triggers`). `--hub <origin>`, `--api-key <secret>`, `--force` (overwrite differing files).                                                                           |
| `corso hub deploy`                            | Validate and install `.corso/triggers/*.yml` from the repository root. `--dry-run` validates without installing; `-p, --project <slug>` deploys a legacy project bundle; `--hub <origin>`, `--api-key <secret>`.                                         |
| `corso hub run [trigger] [prompt]`            | Dispatch a `manual.run` trigger. `-i, --input <name=value>` (repeatable), `--prompt-file <path>`, `--actor <name>` (default `corso-cli`), `--delivery-key <key>` (idempotent retry key), `-p, --project <slug>`, `--hub <origin>`, `--api-key <secret>`. |
| `corso hub logout`                            | Remove the stored Hub CLI login. `--disconnect-daemon` also disconnects a daemon on the same Hub; `--force` removes daemon authority without notifying the Hub.                                                                                          |

**Destination and credential precedence**: origin resolves from `[origin]` / `--hub`, then `CORSO_HUB_URL`, then the active stored login, then `https://hub.corso.invalid`. Credentials resolve from `--api-key`, then `CORSO_HUB_API_KEY`, then a stored login matching the exact origin.

```bash
corso hub login
corso hub connect --permission hub.execute
corso hub deploy --dry-run
corso hub run deploy -i environment=staging "ship the hotfix"
```

:::

## Global options {#global-options}

Global options can be placed before or after the command name.

| Flag                               | Default    | Description                                                                                                                                                   |
| ---------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-v, --version`                    | —          | Print the CLI version and exit.                                                                                                                               |
| `-o, --format <table\|json\|yaml>` | `table`    | Output format: `table`, `json`, or `yaml`.                                                                                                                    |
| `--json`                           | `false`    | Alias for `--format json`.                                                                                                                                    |
| `-q, --quiet`                      | `false`    | Minimal output (IDs only).                                                                                                                                    |
| `--no-headers`                     | `false`    | Omit table header rows.                                                                                                                                       |
| `--no-color`                       | `false`    | Disable ANSI colors in terminal output.                                                                                                                       |
| `--host <host>`                    | —          | Explicit daemon endpoint (`host:port`, `ws://`/`wss://`, Unix socket, Windows pipe, `ssh://`, or pairing offer URL). Overrides `CORSO_HOST` and `CORSO_HOME`. |
| `--home <path>`                    | `~/.corso` | Local daemon home directory. Overrides `CORSO_HOME` and `CORSO_HOST`.                                                                                         |

Passing both `--home` and `--host`, conflicting duplicates of either flag, or setting both `CORSO_HOME` and `CORSO_HOST` without a CLI flag fails with `TARGET_AMBIGUOUS`. Local-only commands (`onboard`, `start`, `daemon run`, `daemon config`, `daemon set-password`) reject `--host` and ignore `CORSO_HOST`.
