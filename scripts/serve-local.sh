#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${1:-8080}"

if command -v npm >/dev/null 2>&1; then
  (cd "$ROOT" && npm run build:docs)
fi

echo "Iniciando servidor estático local em http://localhost:${PORT} (raiz: docs/)"
echo "Laboratório:  http://localhost:${PORT}/index.html"
echo "Apresentação: http://localhost:${PORT}/slides.html"
echo "Teleprompter: http://localhost:${PORT}/teleprompter.html (atalho: /tp/)"

cd "$ROOT/docs"

if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "${PORT}"
elif command -v npx >/dev/null 2>&1; then
  npx --yes serve -l "${PORT}" .
else
  echo "Erro: instale python3 ou Node.js para iniciar o servidor local."
  exit 1
fi
