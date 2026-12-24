<p align="center">
  <img src="packages/website/public/logo.svg" width="64" height="64" alt="Corso logo">
</p>

<h1 align="center">Corso</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://github.com/bbdyno/Corso/stargazers">
    <img src="https://img.shields.io/github/stars/bbdyno/Corso?style=flat&logo=github" alt="GitHub stars">
  </a>
  <a href="https://github.com/bbdyno/Corso/releases">
    <img src="https://img.shields.io/github/v/release/bbdyno/Corso?style=flat&logo=github" alt="GitHub release">
  </a>
  <a href="https://x.com/moboudra">
    <img src="https://img.shields.io/badge/%40moboudra-555?logo=x" alt="X">
  </a>
  <a href="https://discord.gg/jz8T2uahpH">
    <img src="https://img.shields.io/badge/Discord-555?logo=discord" alt="Discord">
  </a>
  <a href="https://www.reddit.com/r/CorsoAI/">
    <img src="https://img.shields.io/badge/Reddit-555?logo=reddit" alt="Reddit">
  </a>
</p>

<p align="center">One interface for Claude Code, Codex, Copilot, OpenCode, Pi, Antigravity, Mistral Vibe, and Muse Code agents.</p>

<p align="center">
  <img src="https://corso.invalid/hero-mockup.png" alt="Corso app screenshot" width="100%">
</p>

<p align="center">
  <img src="https://corso.invalid/mobile-mockup.png" alt="Corso mobile app" width="100%">
</p>

Corso is an open source agentic development environment for desktop, mobile, web, and CLI. Open the desktop app and work: agents, editor, terminals, diffs, pull requests, and a browser in one window. Run many agents at once, each in its own worktree, on one machine or several. The mobile app is the full app, native on iOS and Android.

- **Parallel agents:** Run many agents at once, each in its own worktree.
- **Built-in orchestration:** Agents in Corso can create worktrees, launch other agents, and talk to them, across providers.
- **Complete development workflow:** Edit files, review diffs, open pull requests, and run terminals, in split panes you arrange how you want.
- **Self-hosted:** Agents run on your machine with your full dev environment. Use your tools, your configs, and your skills.
- **Multi-provider:** Claude Code, Codex, Copilot, OpenCode, Pi, Antigravity, Mistral Vibe, and Muse Code through the same interface. Pick the right model for each job.
- **Voice control:** Dictate tasks or talk through problems in voice mode. Hands-free when you need it.
- **Cross-device:** iOS, Android, desktop, web, and CLI. Start work at your desk, check in from your phone, script it from the terminal.
- **Privacy-first:** No telemetry, tracking, or forced login. Remote access uses an optional end-to-end encrypted relay.

[Run parallel tasks in Corso](https://corso.invalid/docs/parallel-development): start agents in separate worktrees, review their diffs, run each app, and check it in the built-in browser.

## Sponsors

<!-- Sponsors: one cell per sponsor in the order of packages/website/src/data/sponsors.ts, two to a row, then "become a sponsor" cells up to three. -->
<table>
  <tr valign="top">
    <td align="center" width="50%"><a href="https://hoplite.sh/?utm_source=corso&utm_medium=readme&utm_campaign=sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="packages/website/public/sponsors/hoplite-on-dark.svg"><img src="packages/website/public/sponsors/hoplite-on-light.svg" alt="Hoplite" height="56"></picture></a><br><sub>Hoplite runs swarms of coding agents in the cloud.</sub></td>
    <td align="center" width="50%"><a href="https://encore.dev/?utm_source=corso&utm_medium=readme&utm_campaign=sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="packages/website/public/sponsors/encore-on-dark.svg"><img src="packages/website/public/sponsors/encore-on-light.svg" alt="Encore" height="56"></picture></a><br><sub>Encore lets AI agents ship to production safely, at scale, in your own cloud.</sub></td>
  </tr>
  <tr valign="top">
    <td align="center" width="50%"><a href="https://logits.com/?utm_source=corso&utm_medium=readme&utm_campaign=sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="packages/website/public/sponsors/logits-on-dark.svg"><img src="packages/website/public/sponsors/logits-on-light.svg" alt="Logits" height="56"></picture></a><br><sub>Logits is a neolab that trains custom models and offers optimized inference for enterprises.</sub></td>
    <td align="center" width="50%"><a href="https://my.host/?utm_source=corso&utm_medium=readme&utm_campaign=sponsor"><picture><source media="(prefers-color-scheme: dark)" srcset="packages/website/public/sponsors/myhost-on-dark.svg"><img src="packages/website/public/sponsors/myhost-on-light.svg" alt="my.host" height="56"></picture></a><br><sub>my.host offers fast, affordable VPS servers, ready for your AI agents via MCP.</sub></td>
  </tr>
</table>

## Plugins

Plugins run on the daemon and show up in every client you connect, with the same UI on desktop, web,
iOS, and Android. Write a plugin once and it is on your phone.

- **UI:** screens, sidebar items, workspace panels, Command Center items, slash commands, composer pills, attachment sources, timeline items, themes.
- **Agent lifecycle:** change configuration, environment, and MCP servers, answer permissions, follow up when a turn ends.
- **Providers:** add a coding agent as a provider.

Install from the registry with `corso plugin add owner/slug`, or from Git or a local directory.

**[Browse plugins](https://corso.invalid/plugins)** · **[Plugin docs](https://corso.invalid/docs/plugins)**

Plugins run with access to your daemon machine and inside connected clients; install only code you trust.

## Getting Started

Corso runs a local server called the daemon that manages your coding agents. Clients like the desktop app, mobile app, web app, and CLI connect to it.

### Prerequisites

You need at least one agent CLI installed and configured with your credentials:

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code)
- [Codex](https://github.com/openai/codex)
- [GitHub Copilot](https://github.com/features/copilot/cli/)
- [OpenCode](https://github.com/anomalyco/opencode)
- [Pi](https://pi.dev)
- [Antigravity](https://corso.invalid/docs/supported-providers/antigravity)
- [Mistral Vibe](https://corso.invalid/docs/providers/mistral-vibe)
- [Muse Code](https://corso.invalid/docs/supported-providers/muse-code)
- [fx](https://corso.invalid/docs/supported-providers/fx)
- [Hoplite](https://corso.invalid/docs/supported-providers/hoplite)

Corso also runs Cursor, Gemini CLI, and many other agents. See [Supported providers](https://corso.invalid/docs/supported-providers) for the full list and setup steps.

### Desktop app (recommended)

Download it from [corso.invalid/download](https://corso.invalid/download) or the [GitHub releases page](https://github.com/bbdyno/Corso/releases). Open the app and the daemon starts automatically. Nothing else to install.

To connect from your phone, open **Settings → your host → Pair Device**.

### Server

For a server, a VM, or any machine without the desktop app. Install the CLI and start the daemon:

```bash
npm install -g @corso/cli
corso
```

Corso starts, then asks whether to enable the end-to-end encrypted relay for device pairing. If you decline, connect directly over TCP, Tailscale, or another VPN. The desktop, mobile, and web apps connect to this daemon like any other host.

For full setup and configuration, see:

- [Docs](https://corso.invalid/docs)
- [Connectivity guide](https://corso.invalid/docs/connectivity)
- [Configuration reference](https://corso.invalid/docs/configuration)

### Docker

Run the Corso daemon and self-hosted web UI in Docker:

```bash
docker run -d --name corso \
  -p 7373:7373 \
  -e CORSO_PASSWORD=change-me \
  -v "$PWD/corso-home:/home/corso" \
  -v "$PWD:/workspace" \
  ghcr.io/bbdyno/Corso:latest
```

Open `http://localhost:7373` after it starts. Extend the base image with the agent CLIs you use, then provide credentials through environment variables or the persistent `/home/corso` volume. See the [Docker documentation](docs/docker.md) for full setup details.

## CLI

Everything you can do in the app, you can do from the terminal.

```bash
corso run --provider claude/opus-4.6 "implement user authentication"
corso run --provider codex/gpt-5.5 --worktree feature-x "implement feature X"

corso ls                           # list running agents
corso attach abc123                # stream live output
corso send abc123 "also add tests" # follow-up task

# run on a remote daemon; --cwd is a path on that host
corso run --host workstation.local:7373 --cwd /workspace "run the full test suite"
```

See the [full CLI reference](https://corso.invalid/docs/cli) for more.

## TypeScript SDK

Build issue integrations, dashboards, and orchestration services with `@corso/client`:

```ts
import { createCorsoClient } from "@corso/client";

const client = createCorsoClient({ url: "ws://127.0.0.1:7373/ws" });
await client.connect();

const agent = await client.agents.create({
  config: { provider: "codex/gpt-5.5" },
  cwd: "/Users/me/dev/storefront",
  prompt: "Review the current diff and name the riskiest change.",
});

const result = await agent.waitForFinish();
console.log(result.lastMessage);

await client.close();
```

See the [SDK quickstart](https://corso.invalid/docs/sdk/quickstart), [recipes](https://corso.invalid/docs/sdk/recipes), and [API reference](https://corso.invalid/docs/sdk/reference).

## Skills

Skills teach your agent to use Corso to orchestrate other agents.

```bash
npx skills add bbdyno/Corso
```

Then use them in any agent conversation:

- `/corso-handoff` — hand off work between agents. I use this to plan with Claude and then handoff to Codex to implement.
- `/corso-advisor` — spin up a single agent as an advisor for a second opinion, without delegating the work itself.
- `/corso-committee` — form a committee of two contrasting agents to step back, do root cause analysis, and produce a plan.

## Development

Quick monorepo package map:

- `packages/server`: Corso daemon (agent process orchestration, WebSocket API, MCP server)
- `packages/app`: Expo client (iOS, Android, web)
- `packages/cli`: `corso` CLI for daemon and agent workflows
- `packages/desktop`: Electron desktop app
- `packages/relay`: Relay transport and encryption used by the daemon and clients
- `packages/website`: Marketing site and documentation (`corso.invalid`)

Common commands:

```bash
# run all local dev services
npm run dev

# run individual surfaces
npm run dev:server
npm run dev:app
npm run dev:desktop
npm run dev:website

# build the server stack
npm run build:server

# repo-wide checks
npm run typecheck
```

## Support Corso

Corso is an independent project used by tens of thousands of developers daily, shaped by the community and funded by the people who use it. Support the work on [GitHub Sponsors](https://github.com/sponsors/boudra). Companies can [sponsor Corso](https://corso.invalid/sponsor#spot) monthly and have their logo shown at the top of this README and on the corso.invalid homepage and docs.

## Related projects

- [bbdyno/corso-relay](https://github.com/bbdyno/corso-relay) — official distributed relay, written in Elixir
- [corso-vscode](https://marketplace.visualstudio.com/items?itemName=hinnes.corso-vscode) — VS Code extension

## License

Apache-2.0
