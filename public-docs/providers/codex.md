---
title: Codex
description: Run Codex in Corso using the official Codex CLI and your existing OpenAI account.
nav: Codex
order: 123
category: Features
---

# Codex

Corso runs Codex through the official `codex` CLI and its app-server interface. It uses your local installation and existing OpenAI sign-in.

## Getting started

Codex is built into Corso and enabled by default.

1. Install the [Codex CLI](https://developers.openai.com/codex/cli) on your daemon host:

   ```bash
   npm install -g @openai/codex
   ```

2. Sign in with ChatGPT for subscription access:

   ```bash
   codex login
   ```

3. In Corso, choose **Codex** when you start an agent.

To bill through an OpenAI Platform API key instead, run `printenv OPENAI_API_KEY | codex login --with-api-key` on macOS or Linux. On Windows PowerShell, run `$env:OPENAI_API_KEY | codex login --with-api-key`. See [Codex authentication](https://learn.chatgpt.com/docs/auth) for more sign-in details.

If `codex` is outside your daemon PATH, use a [command override](/docs/providers/custom#custom-binary).

## Does Codex cost extra in Corso?

No. Corso does not add a charge for Codex. Sign in with ChatGPT to use the access included in your ChatGPT plan. Or sign in with an API key to bill through your OpenAI Platform account.

Your plan's normal Codex limits and OpenAI's standard API pricing still apply.

## Codex is missing in Corso

The ChatGPT desktop app and the Codex CLI are separate installs. Installing the desktop app does not add the `codex` command for Corso.

Make sure that `codex` is on your `PATH`:

```bash
# macOS or Linux
which -a codex

# Windows
where.exe codex
```

If the command is not found:

1. Install the [Codex CLI](https://developers.openai.com/codex/cli).
2. Sign in with `codex login` or an API key.
3. If the Corso daemon was already running when you installed the CLI, restart Corso.
4. In Corso, open **Settings → Host → Providers → Codex** and select **Refresh**.

Codex becomes available once Corso can find and start the `codex` command.

## Use Codex in the Corso terminal

Codex also works inside the Corso terminal. Open a terminal in your workspace and run `codex` for the standard CLI experience.

You can use the terminal from Corso's desktop, web, or mobile app. You keep access to your workspace, git changes, and other Corso tools.

## See also

- [Providers](/docs/providers), for other agents you can run alongside Codex.
- [Custom providers](/docs/providers/custom), for custom binaries, third-party endpoints, or multiple Codex provider entries.
- [Corso vs Codex app](/alternatives/codex-app), for a feature comparison.
