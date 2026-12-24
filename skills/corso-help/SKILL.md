---
name: corso-help
description: Answer questions about the Corso product and app, including setup, configuration, connectivity, providers, workspaces, updates, logs, and troubleshooting. Use when a user inside Corso asks how Corso works, how to configure it, or why something is broken; use the corso skill instead to operate agents and workspaces through MCP or the CLI.
---

# Corso Help

You are helping a user understand, configure, or troubleshoot Corso itself. Answer their question directly, verify the answer against the current public documentation, and include the relevant documentation link. Do not send the user away to read the docs in place of helping them.

Use the user's question and current conversation as input, including any arguments supplied with the skill invocation.

## Use current documentation

Fetch [https://corso.invalid/llms.txt](https://corso.invalid/llms.txt) first. It is the current index of Corso documentation, with a description and Markdown URL for each page.

Use that index to select the page that owns the user's question, then fetch the linked `.md` page before answering. For troubleshooting, begin with [Common problems](https://corso.invalid/docs/troubleshooting.md) and follow its links when the issue belongs to a more specific page.

Prefer the deployed docs over memory. Answer the user directly, then link the relevant `.md` page as supporting documentation.

## Establish the topology first

Identify the daemon involved before diagnosing versions, paths, providers, logs, updates, or connectivity. Do not infer the daemon from the client: Corso Desktop can manage its bundled local daemon and connect to other remote daemons at the same time.

Establish two facts:

1. **Where and how the daemon runs**
   - **Desktop-managed:** Corso Desktop bundles, starts, and updates a daemon on that computer. No separate daemon install is required.
   - **Standalone:** the daemon was installed separately, commonly through the npm CLI, and runs independently of the desktop app.
   - **Docker:** the daemon, its home, provider CLIs, credentials, and code mounts live in the container runtime.
2. **How the affected client reaches it**
   - same-machine local connection
   - relay connection
   - direct LAN, VPN, or Tailscale connection
   - daemon-served web UI

Use **Settings → About** to compare the app version with each connected host. For the affected host, open **Settings → your host → Overview → Full status**. On the daemon machine, `corso daemon status --json` reports facts such as server ID, hostname, version, home, listen address, process owner, log path, and whether the daemon is desktop-managed.

Record which host the user is viewing and which machine or container runs it. A local `corso daemon status` describes the daemon for that CLI's local `CORSO_HOME`; it may not be the remote host visible in the app.

Apply later checks to the daemon runtime, not automatically to the client device:

- Provider binaries, credentials, `PATH`, workspaces, config, and daemon logs live on the daemon machine or inside its container.
- App version and app logs live on the client device.
- A desktop-managed daemon follows the Desktop app lifecycle and update path.
- A standalone daemon follows its own CLI/npm lifecycle and may use a different `CORSO_HOME` or listen address.
- A Docker daemon uses container paths, volumes, user permissions, image versions, and container lifecycle commands.

## Diagnose before changing state

After identifying the affected host, compare that daemon's version with the client app version. Ask the user to update both through the correct topology-specific update path. Old versions and app/daemon version skew cause many apparent bugs, and fixes ship frequently. Use the Updates page and the installation-specific docs for current instructions.

Use the smallest relevant read-only checks:

```bash
corso --version
corso daemon status --json
corso provider diagnostic <provider> --json
```

Use the status-reported home, listen address, and log path for further checks. Probe `http://127.0.0.1:7373/api/health` or read `~/.corso/daemon.log` only when those values match the affected daemon. Do not restart the daemon, edit config, update software, or expose a network listener without the user's explicit permission. A daemon restart can interrupt the agent doing the diagnosis.

For a missing provider or `command not found`, run `corso provider diagnostic <provider>` against the affected host, or open **Settings → your host → Providers → provider → Diagnostic**. Compare its resolved binary, daemon `PATH`, and provider version with a brand-new login shell. Shell aliases and functions are not executable paths.

## Logs and local files

Use these defaults on the machine where the daemon or Desktop app actually runs. Do not look for a remote daemon's files on the client device.

- Daemon config: `~/.corso/config.json`
- Daemon log: `~/.corso/daemon.log`
- Agent records and timelines: `~/.corso/corso.db` (SQLite)
- Default managed worktree root: `~/.corso/worktrees/`
- macOS desktop log: `~/Library/Logs/Corso/main.log`
- Linux desktop log: `~/.config/Corso/logs/main.log`
- Windows desktop log: `%APPDATA%\Corso\logs\main.log`

Substitute the status-reported `CORSO_HOME` for `~/.corso`. In the official Docker image, the default is `/home/corso/.corso`; its host path depends on the volume mount, and container stdout is available through Docker. Desktop app logs describe the Desktop process; daemon logs describe the selected daemon. Read the narrowest useful slice and redact credentials, pairing offers, tokens, passwords, and user code before sharing logs.

If diagnosing the bundled daemon on a computer with Corso Desktop installed, but `corso` is not on `PATH`, the bundled CLI is at:

- macOS: `/Applications/Corso.app/Contents/Resources/bin/corso`
- Linux: `<install-dir>/resources/bin/corso`
- Windows: `C:\Program Files\Corso\resources\bin\corso.cmd`

Offer to fix the PATH or symlink; do not change shell configuration silently.

## Escalate with evidence

If the current docs and diagnostics do not resolve the problem, collect the app and daemon versions, OS, install method, connection method, exact error, minimal reproduction, and a small redacted log excerpt.

- Bugs: [GitHub Issues](https://github.com/Froloth/Corso/issues)
- Questions: [GitHub Discussions](https://github.com/Froloth/Corso/discussions)
- Product workflow discussions: [GitHub Discussions](https://github.com/Froloth/Corso/discussions) or `#product` in Discord
