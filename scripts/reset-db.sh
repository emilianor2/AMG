#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "Bajando contenedores y borrando volumen de PostgreSQL..."
docker compose -f "$ROOT_DIR/compose.yaml" down -v

echo "Levantando PostgreSQL limpio..."
docker compose -f "$ROOT_DIR/compose.yaml" up -d

echo "Esperando a que PostgreSQL responda..."
sleep 3

echo "Aplicando esquema..."
(
  cd "$ROOT_DIR/apps/web"
  pnpm exec node scripts/setup-db.mjs
)

echo "Base reiniciada correctamente."
