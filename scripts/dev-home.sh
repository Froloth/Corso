#!/usr/bin/env bash

default_dev_corso_root() {
  git rev-parse --show-toplevel 2>/dev/null || pwd
}

seed_worktree_corso_home() {
  local script_dir
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  node "$script_dir/seed-dev-home.mjs" "${CORSO_DEV_SEED_HOME:-$HOME/.corso}" "$1"
}

configure_dev_daemon_config() {
  if [ -z "${CORSO_LISTEN:-}" ]; then
    return
  fi

  mkdir -p "$CORSO_HOME"
  node -e '
const fs = require("fs");
const [path, listen] = [process.argv[1], process.argv[2]];
let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path, "utf8")); } catch {}
cfg.version = cfg.version || 1;
cfg.daemon = cfg.daemon || {};
cfg.daemon.listen = listen;
cfg.daemon.cors = cfg.daemon.cors || {};
cfg.daemon.cors.allowedOrigins = ["*"];
fs.writeFileSync(path, JSON.stringify(cfg, null, 2));
' "$CORSO_HOME/config.json" "$CORSO_LISTEN"
}

resolve_dev_daemon_endpoint() {
  if [ -n "${CORSO_DEV_DAEMON_ENDPOINT:-}" ]; then
    echo "$CORSO_DEV_DAEMON_ENDPOINT"
    return
  fi

  case "${CORSO_LISTEN:-127.0.0.1:7374}" in
    0.0.0.0:*) echo "localhost:${CORSO_LISTEN#0.0.0.0:}" ;;
    127.0.0.1:*) echo "localhost:${CORSO_LISTEN#127.0.0.1:}" ;;
    *) echo "$CORSO_LISTEN" ;;
  esac
}

configure_dev_corso_home() {
  # A blank value counts as unset, as it does in the daemon's home resolver.
  if [[ "${CORSO_HOME:-}" =~ [^[:space:]] ]]; then
    export CORSO_HOME
    if [ -n "${CORSO_DEV_SEED_HOME:-}" ]; then
      seed_worktree_corso_home "$CORSO_HOME"
    fi
    mkdir -p "$CORSO_HOME"
    if [ "${CORSO_DEV_MANAGED_HOME:-0}" = "1" ] || [ -n "${CORSO_DEV_SEED_HOME:-}" ]; then
      configure_dev_daemon_config
    fi
    return
  fi

  export CORSO_HOME
  local dev_root
  dev_root="${CORSO_DEV_ROOT:-$(default_dev_corso_root)}"
  CORSO_HOME="$dev_root/.dev/corso-home"
  export CORSO_DEV_MANAGED_HOME=1

  if [ -n "${CORSO_DEV_SEED_HOME:-}" ]; then
    seed_worktree_corso_home "$CORSO_HOME"
  fi

  mkdir -p "$CORSO_HOME"
  configure_dev_daemon_config
}

configure_dev_command_env() {
  if [ -z "${CORSO_LISTEN:-}" ]; then
    if [ -n "${CORSO_SERVICE_DAEMON_PORT:-}" ]; then
      export CORSO_LISTEN="0.0.0.0:${CORSO_SERVICE_DAEMON_PORT}"
    else
      export CORSO_LISTEN="127.0.0.1:7374"
    fi
  fi

  configure_dev_corso_home
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
  if [ "$#" -gt 0 ]; then
    configure_dev_command_env
    exec "$@"
  fi

  configure_dev_corso_home
fi
