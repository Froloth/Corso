---
title: Pi
description: Install Pi and run it in Corso.
nav: Pi
order: 131
category: Features
---

# Pi

Corso runs Pi through your installed `pi` CLI. It uses your existing credentials and settings.

## Getting started

Pi is built into Corso and enabled by default.

1. Install [Pi](https://pi.dev) on your daemon host.
2. Connect Pi to a model provider, and make sure that `pi` runs in a terminal.
3. In Corso, choose **Pi** when you start an agent.

Pi appears in Corso when the daemon can launch `pi`. If `pi` is outside your daemon PATH, use a [command override](/docs/providers/custom#custom-binary).

## Modes and sessions

- Pi has no permission modes, so Corso shows no mode selector for a Pi agent.
- Corso can import sessions that you started in a terminal. It reads them from `~/.pi/agent/sessions`, or from the session directory that you configured in Pi.

## Timeouts

Corso waits 60 seconds for Pi to answer a control request, such as a request for the model list. If Pi needs longer on your host, raise `rpcTimeoutMs` in [Provider options](/docs/providers/custom#provider-options).

## See also

- [Oh My Pi](/docs/providers/omp), a separate provider with its own permission modes.
- [Pi-compatible forks](https://github.com/Froloth/Corso/blob/main/docs/custom-providers.md#omp-profiles-and-pi-compatible-forks) on GitHub, for a provider that keeps Pi's RPC mode under another command.
