#!/usr/bin/env bash
set -euo pipefail

if ! docker info >/dev/null 2>&1; then
  echo "==> Starting OrbStack..."
  open -a OrbStack
  printf "==> Waiting for Docker"
  until docker info >/dev/null 2>&1; do
    printf "."
    sleep 1
  done
  echo " ready."
fi

if curl -sf -m 2 http://127.0.0.1:54321/rest/v1/ >/dev/null 2>&1; then
  echo "==> Supabase already running."
else
  echo "==> Starting Supabase..."
  if ! supabase start; then
    echo "==> Supabase start failed, resetting..."
    supabase stop || true
    supabase start
  fi
fi

echo "==> Starting dev server..."
exec bun run dev
