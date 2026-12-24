---
title: MCP server
description: Configure built-in Corso agent tools, provider tool policies, and the external HTTP MCP server with Bearer tokens, OAuth 2.1, and isolated tunnels.
nav: MCP server
order: 33
category: Automate
---

# MCP server

Corso exposes its automation surface in two places: built-in Corso tools for agents running inside Corso, and an optional external HTTP MCP server for clients outside Corso. Use the [MCP tools reference](/docs/reference/mcp) for every tool name, scope, parameter, and permission requirement.

## Built-in Corso tools

Agents launched by Corso receive Corso's built-in tool catalog automatically (`daemon.tools.enabled: true` by default). The catalog includes 71 built-in tools across four groups, plus any tools registered by installed plugins.

| Setting                              | Default | Tools included                                                                                                                          |
| ------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `daemon.tools.enabled`               | `true`  | Master switch for built-in Corso tools and plugin tools in Corso-launched agents.                                                       |
| `daemon.tools.groups.orchestration`  | `true`  | Hosts, providers, profiles, [workspaces](/docs/reference/mcp#workspaces), [agents](/docs/reference/mcp#agents), scripts, and terminals. |
| `daemon.tools.groups.schedules`      | `true`  | [Schedules and heartbeats](/docs/reference/mcp#schedules-and-heartbeats).                                                               |
| `daemon.tools.groups.changeRequests` | `true`  | Pull request and merge request watches.                                                                                                 |
| `daemon.tools.groups.browser`        | `false` | [Browser tools](/docs/reference/mcp#browser-tools) (requires [browser automation](/docs/browser)).                                      |

Manage these toggles in **Settings → Host → Tools & prompts** under **Enable tools**, or under `daemon.tools` in [`config.json`](/docs/reference/configuration#configjson). If `daemon.tools` is absent, Corso reads the older `daemon.mcp.injectIntoAgents` and `daemon.browserTools.enabled` settings. Start a new agent or reload an existing agent after changing tool settings.

Corso delivers built-in tools natively in-process for Claude, Pi, OpenCode, and Oh My Pi. Other providers connect over the daemon's internal HTTP endpoint (`/_internal/mcp/agents`) authenticated with a per-agent 256-bit capability token. Because Claude receives built-in tools in-process through the Claude Agent SDK, built-in tools work on older Claude Code binaries without extra configuration. External HTTP or stdio MCP servers injected by Corso (such as custom or plugin MCP servers) require Claude Code `2.1.326` or later. On older binaries, Corso skips those external servers with a session warning while keeping built-in tools and `.mcp.json` active.

Workspaces decide where work runs, and parentage decides who owns it:

- An agent calling `create_agent` without `workspaceId` launches a subagent in its own workspace.
- Passing `workspaceId` places that subagent in another workspace without detaching it from its parent.
- An external MCP caller without `workspaceId` gets a new local workspace.

## Limit Corso tools by provider

Use `agents.providers.<id>.corsoTools` when different provider configurations should receive different subsets of the built-in tool catalog. Keep `daemon.tools.enabled` set to `true`, then attach `corsoTools` to the exact provider IDs you launch:

```json
{
  "$schema": "https://raw.githubusercontent.com/Froloth/Corso/main/schemas/corso.config.v1.json",
  "version": 1,
  "daemon": {
    "tools": {
      "enabled": true
    }
  },
  "agents": {
    "providers": {
      "codex-lead": {
        "extends": "codex",
        "label": "Codex Lead"
      },
      "codex-worker": {
        "extends": "codex",
        "label": "Codex Worker",
        "corsoTools": {
          "disabledTools": ["create_agent", "send_agent_prompt", "kill_agent"]
        }
      },
      "codex-isolated": {
        "extends": "codex",
        "label": "Codex Isolated",
        "corsoTools": {
          "enabled": false
        }
      }
    }
  }
}
```

Run `corso reload` after editing [`config.json`](/docs/reference/configuration#configjson), then start a new agent or reload an existing agent. Running sessions keep the catalog they received at launch.

- Omitting `corsoTools` exposes the full enabled catalog.
- Setting `enabled: false` removes built-in Corso tools for that provider ID.
- Listing exact tool IDs in `disabledTools` hides only those tools.
- Custom provider definitions do not inherit `corsoTools` through `extends`. Configure each custom provider ID separately.
- Browser tools still require `daemon.tools.groups.browser: true` and a connected browser host. The voice-only `speak` tool is separate from this policy.

This setting limits the tool catalog presented to an agent. It is not a security boundary for an agent that can access the host through a shell.

## External MCP server

The external MCP server exposes Corso's top-level tools over stateless JSON-RPC HTTP so clients outside Corso (such as Claude, ChatGPT, Claude Code, Codex, Cursor, or custom scripts) can read state and orchestrate agents. It is off by default (`daemon.mcpServer.enabled: false`).

When enabled, the server mounts `POST /mcp` on the daemon's HTTP address (`http://127.0.0.1:7373/mcp` by default, with `/mcp/agents` aliased to `/mcp` on the daemon port for older client configurations). Non-`POST` requests return `405`. Requests to `/mcp` carrying a browser `Origin` header are rejected with `403` even when authentication is off, so web pages cannot call the endpoint.

The external server exposes up to 40 top-level tools filtered strictly by caller permissions. It does not depend on `daemon.tools.enabled` and never exposes agent-only tools such as `browser_*`, heartbeats, durable agent subscriptions, `speak`, or plugin tools.

There is no `corso mcp` CLI command. Configure the external server in **Settings → Host → MCP Server**, or edit `daemon.mcpServer` in [`config.json`](/docs/reference/configuration#configjson) and run `corso reload`.

### Isolated ephemeral tunnel and custom URL

Every active URL shown under **URLs** in **Settings → Host → MCP Server** works at the same time:

- **Local and network addresses:** served directly on the daemon's `daemon.listen` address.
- **Tunnel:** select **Add tunnel** and pick a tunnel provider to publish an HTTPS URL for cloud clients. Enabling a tunnel requires **Bearer tokens** or **OAuth** to be on. Corso starts a dedicated loopback HTTP server on `127.0.0.1:0` (an OS-assigned ephemeral port) exposing only `/mcp` and OAuth routes. Every other path returns `404`, so the web UI, `/ws`, `/api/*`, and `/_internal/*` are never exposed through the tunnel. Ephemeral tunnel URLs change when restarted, so cloud clients must reconnect after a tunnel restart.
- **Custom URL:** set `daemon.mcpServer.publicUrl` (must use `https`, or `http` for loopback) when forwarding through your own reverse proxy. Add the proxy's hostname to `daemon.hostnames` in `config.json` so DNS-rebinding checks permit it.

### Authentication

`daemon.mcpServer.auth` provides two independent authentication switches:

- **Bearer tokens** (`daemon.mcpServer.auth.bearerTokens`, default `true`): clients send `Authorization: Bearer <token>`. Tokens use the `pmcp_...` format, are displayed once when created, and are stored only as SHA-256 hashes in `$CORSO_HOME/corso.db`. Revoking a token ends its access on the next request.
- **OAuth 2.1 with PKCE (`S256`)** (`daemon.mcpServer.auth.oauth`, default `false`): exposes OAuth discovery metadata at `/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server` and stateless RFC 7591 dynamic client registration at `POST /oauth/register`. When a client opens `/oauth/authorize`, the browser displays a 6-digit verification code (`ddd-ddd`, pending for 3 minutes) that the owner matches and approves in any connected Corso client under **Waiting for approval**. Alternatively, generate a single-use 10-character approval code (`XXXXX-XXXXX`, 10-minute TTL) from **OAuth → Create approval code** and enter it on the browser sign-in page. Token exchange issues a non-expiring Bearer token with no refresh tokens. Revoke the sign-in to end access.
- **Default access** (`daemon.mcpServer.auth.defaultPermissions`): applies only when both `bearerTokens` and `oauth` are `false`, and starts empty (exposing no tools). Presented tokens are ignored in this mode, and tunnels cannot run while both switches are off.

When either `bearerTokens` or `oauth` is on, missing, unknown, or revoked tokens return `401` and never fall back to `defaultPermissions`. A daemon stores at most 200 credentials across Bearer tokens and OAuth sign-ins combined. Turning a switch off keeps its saved credentials so they work again if you re-enable that switch.

### Access presets

Tokens, OAuth approvals, and approval codes store explicit [daemon permissions](/docs/server/access-and-permissions) expanded at creation time, so updating a preset later never widens existing credentials.

| Preset      | Key           | Permissions granted                          | Tools exposed |
| ----------- | ------------- | -------------------------------------------- | ------------- |
| Read-only   | `read`        | `daemon.read`, `workspace.read`              | 14            |
| Orchestrate | `orchestrate` | Adds `workspace.write`                       | 27            |
| Full        | `full`        | Adds `workspace.manage`, `automation.manage` | 40            |

### Connect a client

1. Open **Settings → Host → MCP Server** and turn on **Enable MCP Server**.
2. Choose **Connect a client** and pick your app. When **Bearer tokens** is on for local apps, the guide creates a token and inserts it into the setup snippet.

Supported setup guides include:

- **Cloud clients (OAuth, require a tunnel or Custom URL):** Claude, ChatGPT, Poke, and Grok Bot.
- **Local clients (Bearer token or OAuth):** Claude Code, Codex, Cursor, OpenClaw, Hermes Agent, and Other MCP client.

For Claude Code with a Bearer token:

```bash
claude mcp add --transport http corso http://127.0.0.1:7373/mcp --header 'Authorization: Bearer <token>'
```

For Codex, store the token in an environment variable so it stays out of `config.toml` (also add `CORSO_MCP_TOKEN` to your shell profile):

```bash
export CORSO_MCP_TOKEN='<token>'
codex mcp add corso --url http://127.0.0.1:7373/mcp --bearer-token-env-var CORSO_MCP_TOKEN
```
