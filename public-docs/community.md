---
title: Related projects
description: Community-built plugins, integrations, and hosting setups for Corso.
nav: Related projects
order: 91
category: Community
---

# Related projects

Community-built plugins, editor integrations, and hosting setups that extend Corso.

## Plugins

Browse reviewed community plugins in the [plugin registry](/plugins). To build and publish your own, see [Plugins](/docs/plugins).

Plugins run unsandboxed with full local access. Review a plugin's listing and source code before installing it.

## Tools and integrations

| Project                                                                                      | What it does                                                                                                                         |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [Corso for VS Code](https://marketplace.visualstudio.com/items?itemName=hinnes.corso-vscode) | Opens the matching Corso project or worktree in VS Code and adds agent chat, file mentions, and editor links.                        |
| [VS Code Web plugin](https://github.com/itsjustanks/corso-plugin-vscode-web)                 | Opens a live Corso worktree in `vscode.dev` through a VS Code tunnel, including workspaces on headless hosts.                        |
| [Corso Icon](https://github.com/gpambrozio/corso-menubar)                                    | Shows workspace status across Corso hosts in the macOS menu bar and opens a workspace with one click.                                |
| [Corso Cross-Daemon Comms](https://github.com/xpufx/corso-cross-daemon-comms)                | Lets agents communicate with agents on another Corso daemon through an MCP server.                                                   |
| [Corso Antigravity ACP](https://github.com/tiezbro/corso-agy-acp)                            | Connects Google Antigravity CLI to Corso through ACP, with Corso-specific context, permissions, and concurrency handling.            |
| [Desvio](https://github.com/cleiter/desvio)                                                  | Rebuilds a personal fork from a set of branches, using an agent to resolve new conflicts and Git rerere to replay known resolutions. |

## Hosting and infrastructure

| Project                                                                     | What it does                                                                                                                                                             |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Corso Self-hosted](https://github.com/blockfeed/corso-selfhosted)          | Packages the Corso web UI and a local daemon as a Docker deployment.                                                                                                     |
| [Devbox Fleet](https://github.com/omrihaviv/devbox-fleet)                   | Provisions and maintains per-developer GCP devboxes with Corso, coding agents, and Tailscale access.                                                                     |
| [Corso Vercel Sandbox](https://github.com/vercel-labs/corso-vercel-sandbox) | Creates persistent Vercel Sandboxes running a Corso daemon with Codex, Claude Code, OpenCode, or Pi through Vercel AI Gateway. Pair each sandbox as a remote Corso host. |
