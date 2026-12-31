#!/usr/bin/env bash
# Invoke with Blood 0.0.28, Clang and LLD on PATH.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
compiler=${BLOOD:-blood}
export XDG_CACHE_HOME="${GLOAM_CACHE:-$root/.private/build-cache}"
export BLOOD_DB="$XDG_CACHE_HOME/wrangler-store"
mkdir -p "$BLOOD_DB"
node tools/layout.mjs
(
  cd wrangler
  "$compiler" --version
  clang --version
  wasm-ld --version
  "$compiler" check
  "$compiler" test
  "$compiler" lint
  "$compiler" build wrangler --emit cdylib --target wasm32-unknown-unknown --release -o ../docs/play/game.wasm
  chmod 0644 ../docs/play/game.wasm
)
node --test tests/*.test.mjs
