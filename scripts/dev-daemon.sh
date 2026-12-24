#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$SCRIPT_DIR/../node_modules/.bin:$PATH"

source "$SCRIPT_DIR/dev-home.sh"

export CORSO_LISTEN="${CORSO_LISTEN:-127.0.0.1:7374}"
configure_dev_corso_home

if [ -z "${CORSO_LOCAL_MODELS_DIR}" ]; then
  export CORSO_LOCAL_MODELS_DIR="$HOME/.corso/models/local-speech"
  mkdir -p "$CORSO_LOCAL_MODELS_DIR"
fi

echo "══════════════════════════════════════════════════════"
echo "  Corso Dev Daemon"
echo "══════════════════════════════════════════════════════"
echo "  Home:    ${CORSO_HOME}"
echo "  Models:  ${CORSO_LOCAL_MODELS_DIR}"
echo "  Listen:  ${CORSO_LISTEN}"
echo "══════════════════════════════════════════════════════"

export CORSO_CORS_ORIGINS="${CORSO_CORS_ORIGINS:-*}"
export CORSO_NODE_INSPECT="${CORSO_NODE_INSPECT:---inspect=0}"

if [ "${CORSO_SKIP_DEV_SERVER_BUILD:-0}" = "1" ]; then
  exec npm run dev:server:watch
fi

exec sh -c 'npm run build:server-deps && npm run dev:server:watch'
