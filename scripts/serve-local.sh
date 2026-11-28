#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-8080}"
echo "Iniciando servidor estatico local em http://localhost:${PORT}"
echo "Laboratorio:  http://localhost:${PORT}/index.html"
echo "Apresentacao: http://localhost:${PORT}/slides.html"

if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "${PORT}"
elif command -v npx >/dev/null 2>&1; then
  npx --yes serve -l "${PORT}" .
else
  echo "Erro: instale python3 ou Node.js para iniciar o servidor local."
  exit 1
fi
