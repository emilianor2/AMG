#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Levantando PostgreSQL con Docker..."
(
  cd "$ROOT_DIR"
  docker compose up -d
)

echo "Sincronizando scraper -> base..."
"$ROOT_DIR/scripts/run-scrape-sync.sh"

echo "Iniciando web..."
(
  cd "$ROOT_DIR/apps/web"
  pnpm dev
)
