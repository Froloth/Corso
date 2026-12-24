<h1 align="center">Corso</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">One interface for Claude Code, Codex, Copilot, OpenCode, Pi, Gemini CLI, Qwen Code, Grok, Kimi, Cursor and other ACP agents</p>

Run coding agents in parallel on your own machine. Watch and steer them from the desktop, your phone, a browser or the terminal.

Corso is a fork of [Paseo](https://github.com/getpaseo/paseo) by Mohamed Boudra (Apache-2.0), and most of its code is theirs. It is not affiliated with or endorsed by the Paseo project. See [NOTICE](NOTICE) for what changed.

- **Self-hosted:** agents run on your machine with your tools, config and skills.
- **Every current model:** Claude (Fable 5.2, Opus 5.6, Sonnet 5.6, Haiku 5.5), the Codex catalog, and whatever models each installed agent CLI reports. ACP agents found on `PATH` show up without configuration.
- **No hosted services:** Corso does not call any server run by the Paseo project. Connect over the local network, Tailscale or another VPN, or point it at a relay you host yourself.
- **Multi-device:** iOS, Android, desktop, web and CLI.
- **Voice:** dictate tasks or talk a problem through in voice mode.

## Getting started

Corso runs a local server called the daemon that manages your agents. The desktop app, mobile app, web app and CLI connect to it.

### Prerequisites

- Node.js 22.16 or later, npm 11
- At least one agent CLI, installed and signed in:
  - [Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex), [GitHub Copilot](https://github.com/features/copilot/cli/), [OpenCode](https://github.com/anomalyco/opencode), [Pi](https://pi.dev)
  - ACP agents registered automatically when their binary is on `PATH`: Gemini CLI (`gemini`), Qwen Code (`qwen`), Grok (`grok`), Kimi (`kimi`), Cursor (`cursor-agent`), Kiro (`kiro-cli`) and others. See [docs/custom-providers.md](docs/custom-providers.md#acp-providers).

### Build from source

```bash
git clone https://github.com/Froloth/Corso.git
cd Corso
npm ci
npm run build:server
```

Start the daemon and open the web UI:

```bash
npm run dev             # daemon on 127.0.0.1:7374 with a checkout-local home (.dev/corso-home)
npm run dev:app         # Expo web/mobile client against the dev daemon
npm run dev:desktop     # Electron desktop app
```

A production-style daemon uses `~/.corso` and port `7373`, so it can run next to an existing Paseo install on 6767.

### Docker

```bash
docker build -f docker/base/Dockerfile -t corso .
docker run -d --name corso \
  -p 7373:7373 \
  -e CORSO_PASSWORD=change-me \
  -v "$PWD/corso-home:/home/corso" \
  -v "$PWD:/workspace" \
  corso
```

See [docs/docker.md](docs/docker.md).

## CLI

```bash
corso run --provider claude/opus-5.6 "implement user authentication"
corso run --provider codex --worktree feature-x "implement feature X"
corso run --provider gemini "summarize the open TODOs"

corso ls                           # list running agents
corso attach abc123                # stream live output
corso send abc123 "also add tests" # send a follow-up

corso --host workstation.local:7373 run "run the full test suite"
```

See [public-docs/cli.md](public-docs/cli.md).

## Development

- `packages/server`: daemon (agent processes, WebSocket API, MCP server)
- `packages/app`: Expo client (iOS, Android, web)
- `packages/cli`: `corso` CLI
- `packages/desktop`: Electron desktop app
- `packages/relay`: relay transport and encryption, for a relay you host yourself

```bash
npm run build:server   # protocol, client, server, CLI
npm run typecheck
npm run lint
```

Contributor docs live in [docs/](docs/). Start with [docs/development.md](docs/development.md).

## License

Apache-2.0. Corso includes code from Paseo, Copyright (c) 2025-present Mohamed Boudra. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
