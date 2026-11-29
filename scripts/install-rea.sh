#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REV=4dafa3a58e0b7d023798bc669142be0b3f259b43
npm ci --prefix "$ROOT/.tools"
export PATH="$ROOT/.tools/node_modules/node/bin:$PATH"
if [[ ! -e "$ROOT/rea" ]]; then
  mkdir "$ROOT/rea"
  git -C "$ROOT/rea" init
  git -C "$ROOT/rea" remote add origin https://github.com/morluto/rea.git
  git -C "$ROOT/rea" fetch --depth 1 origin "$REV"
  git -C "$ROOT/rea" checkout --detach FETCH_HEAD
fi
if [[ "$(git -C "$ROOT/rea" rev-parse HEAD)" != "$REV" ]]; then
  echo "Existing rea checkout differs from pinned revision; leaving it untouched." >&2
  exit 1
fi
cd "$ROOT/rea"
npm ci
npm run build
"$ROOT/scripts/rea" --version
