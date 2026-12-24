---
title: Docker
description: Run the Corso daemon and bundled web UI with the official Docker image.
nav: Docker
order: 61
category: Server
---

# Docker

The official Corso Docker image runs the daemon and serves the bundled browser UI from the same HTTP origin. Use it on servers, dev boxes, NAS devices, and homelab hosts where you want Corso running without the desktop app.

Docker images follow the stable Corso release cadence. `ghcr.io/froloth/corso:latest` points at the latest stable release, not an arbitrary `main` build.

```bash
docker run -d --name corso \
  -p 7373:7373 \
  -e CORSO_PASSWORD=change-me \
  -v "$PWD/corso-home:/home/corso" \
  -v "$PWD:/workspace" \
  ghcr.io/froloth/corso:latest
```

Then open:

```text
http://localhost:7373
```

If you set `CORSO_PASSWORD`, enter that same password when adding the direct daemon connection in the web UI, mobile app, or CLI.

## What the image includes

The official image:

- Installs the Corso daemon and CLI
- Serves the bundled web UI with `CORSO_WEB_UI_ENABLED=true`
- Listens on `0.0.0.0:7373` inside the container
- Stores daemon state under `/home/corso/.corso`
- Runs the daemon and launched agents as the non-root `corso` user (uid/gid `1000:1000`)

The base image does not bundle agent CLIs such as Claude Code, Codex, OpenCode, GitHub Copilot, Pi, or Muse Code. Add the agents you use in a child image.

Host-side CLI commands must target the container explicitly over TCP and pass `CORSO_PASSWORD` when a password is set, for example `CORSO_PASSWORD=change-me corso --host 127.0.0.1:7373 project ls`. Without an endpoint selector, the CLI looks for a local home supervisor. Container environment variables act as deployment overrides that worker restarts preserve; your container manager owns full supervisor replacement.

## Docker Compose

```yaml
services:
  corso:
    image: ghcr.io/froloth/corso:latest
    container_name: corso
    restart: unless-stopped
    ports:
      - "7373:7373"
    environment:
      CORSO_PASSWORD: "change-me"
      # CORSO_HOSTNAMES: "corso.example.com,.lan"
    volumes:
      - ./corso-home:/home/corso
      - ./workspace:/workspace
```

Start the service:

```bash
docker compose up -d
```

## Install agent CLIs

Create a child image for the providers you want available:

```Dockerfile
FROM ghcr.io/froloth/corso:latest

USER root
RUN npm install -g @openai/codex @anthropic-ai/claude-code opencode-ai
```

Build the image:

```bash
docker build -t corso-with-agents .
```

Then set `image: corso-with-agents` in your Compose file.

Leave the child image user as `root`. The base entrypoint uses `root` only for first-run mounted-volume setup, then drops the daemon and launched agents to the non-root `corso` user.

Authenticate agents either by passing provider environment variables (such as `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`) or by running each provider login flow inside the container:

```bash
docker exec -it --user corso corso codex
docker exec -it --user corso corso claude
```

Agent credentials persist in `/home/corso`.

## Volumes

Mount two paths for most deployments:

| Mount         | Purpose                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------- |
| `/home/corso` | Corso state under `.corso` plus agent configuration and credentials (`.codex`, `.claude`) |
| `/workspace`  | Repositories and files that Corso and launched agents can read and write                  |

On Linux, the built-in `corso` user runs as uid/gid `1000:1000`. Make mounted directories writable by `1000:1000`, or run the container with Docker's `--user` flag or Compose `user:` option to match your host uid/gid.

## Reverse proxy

Forward normal HTTP traffic and WebSocket upgrades to the container.

### Caddy

```caddy
corso.example.com {
  reverse_proxy 127.0.0.1:7373
}
```

### Nginx

```nginx
server {
    listen 443 ssl;
    server_name corso.example.com;

    ssl_certificate     /etc/letsencrypt/live/corso.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/corso.example.com/privkey.pem;

    client_max_body_size 100m;

    location / {
        proxy_pass http://127.0.0.1:7373;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $http_host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        proxy_read_timeout 3600s;
        proxy_send_timeout 3600s;
    }
}
```

If you reach Corso by DNS name, add that host to `CORSO_HOSTNAMES`:

```yaml
environment:
  CORSO_HOSTNAMES: "corso.example.com,.lan"
```

IP addresses and `localhost` are allowed by default. If your reverse proxy runs in another container rather than on loopback, also set `CORSO_TRUSTED_PROXIES` so the daemon trusts `X-Forwarded-Proto`. See [Self-hosted web UI](/docs/server/web-ui#https-and-tls).

## Security

Set `CORSO_PASSWORD` for any published port or network-reachable deployment. Terminate HTTPS at your reverse proxy for browser access outside localhost.

The static web UI files load without daemon authentication so the login screen can render. The daemon API and WebSocket require the configured password before returning data or accepting commands.

The container is the isolation boundary. Launched agents can read and write whatever you mount into `/workspace` and any credentials you store in `/home/corso`. Scope both mounts to what the agents should access.

See [Security overview](/docs/security) for the full daemon trust model and [Access & permissions](/docs/server/access-and-permissions) for password and device access controls.

## Troubleshooting

- **The UI loads but cannot connect**: If `CORSO_PASSWORD` is set, enter the same password when adding the direct connection.
- **403 Host not allowed**: Set `CORSO_HOSTNAMES` to the DNS names you use. See [DNS rebinding protection](/docs/security#dns-rebinding-protection).
- **Provider not available**: Install that agent CLI in a child image or make sure its binary is on `PATH`.
- **Permission errors in `/workspace`**: Make the mounted directory writable by uid/gid `1000:1000`, or run the container with your host uid/gid.
- **Logs**: Run `docker logs corso`, or inspect `/home/corso/.corso/daemon.log` inside the container.
