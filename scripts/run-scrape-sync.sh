#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Ejecutando scraper Python..."
(
  cd "$ROOT_DIR"
  python3 apps/inmoup_scraper/main.py
)

echo "Aplicando esquema de base..."
(
  cd "$ROOT_DIR/apps/web"
  pnpm exec node scripts/setup-db.mjs
)

echo "Importando resultados a PostgreSQL..."
(
  cd "$ROOT_DIR/apps/web"
  pnpm exec node scripts/import-scrape.mjs
)

echo "Sincronización completa."
