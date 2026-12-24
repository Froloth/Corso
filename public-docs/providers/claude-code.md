---
title: Claude Code
description: Run Claude Code in Corso using your existing Claude plan.
nav: Claude Code
order: 122
category: Features
---

# Claude Code

Corso runs Claude Code through the official `claude` CLI and the Claude Agent SDK. It uses your local installation and existing Claude account.

## Getting started

Claude Code is built into Corso and enabled by default.

1. Install the [Claude Code CLI](https://code.claude.com/docs/en/setup#install-claude-code) on your daemon host.
2. Run `claude` in a terminal and sign in.
3. In Corso, choose **Claude** when you start an agent.

If `claude` is outside your daemon PATH, use a [command override](/docs/providers/custom#custom-binary).

If your Claude login expires, sign in again in the Claude Code CLI and start a new session in Corso. Running sessions keep the authentication they started with, so signing in again does not update an active session.

## Does Claude Code cost extra in Corso?

No. Claude Code usage in Corso counts against your normal Claude plan limits. It does not require a separate pool of Agent SDK credits.

You still need a Claude plan that includes Claude Code, and your plan's normal usage limits apply.

## Use Claude Code in the Corso terminal

Claude Code also works inside the Corso terminal. Open a terminal in your workspace and run `claude` for the standard CLI experience.

You can use the terminal from Corso's desktop, web, or mobile app. You keep access to your workspace, git changes, and other Corso tools.

## See also

- [Providers](/docs/providers), for other agents you can run alongside Claude Code.
- [Custom providers](/docs/providers/custom), for custom binaries, third-party endpoints, or multiple Claude provider entries.
- [Corso vs Claude Desktop](/alternatives/claude-desktop), for a feature comparison.
