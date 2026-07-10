#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20 or newer is required: https://nodejs.org/"
  exit 1
fi

if [[ ! -d node_modules/@electron/asar ]]; then
  echo "Preparing Codex Smart RTL…"
  npm install --omit=dev
fi

command_name="${1:-install}"
if [[ "$command_name" == "--help" || "$command_name" == "-h" ]]; then
  command_name="help"
elif [[ "$command_name" == -* ]]; then
  command_name="install"
fi

if [[ "$EUID" -ne 0 && ( "$command_name" == "install" || "$command_name" == "restore" ) && ! -w /Applications ]]; then
  echo "Administrator permission is needed to update /Applications."
  exec sudo "$(command -v node)" "$ROOT/bin/codex-rtl.js" "$@"
fi

exec "$(command -v node)" "$ROOT/bin/codex-rtl.js" "$@"
