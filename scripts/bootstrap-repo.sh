#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${1:-}"

echo "[1/5] Verificando ferramentas (git, node)..."
command -v git >/dev/null 2>&1 || { echo "Erro: git não encontrado."; exit 1; }

if command -v node >/dev/null 2>&1; then
  echo "[2/5] Executando suite de testes unitarios..."
  node --test tests/*.test.js
else
  echo "Aviso: Node.js não encontrado. Os testes serao executados no GitHub Actions."
fi

if command -v npm >/dev/null 2>&1; then
  echo "[3/5] Sincronizando assets publicaveis (docs/assets/)..."
  npm run build:docs
fi

echo "[4/5] Inicializando repositório Git (branch main)..."
if [ ! -d ".git" ]; then
  git init -b main
fi

git add .
if [ -n "$(git status --porcelain)" ]; then
  git commit -m "feat(módulo-01): presentation, math engine, OCR lab, teleprompter and docs/ Pages site"
else
  echo "Nenhuma alteração pendente para commit."
fi

if [ -n "$REPO_URL" ]; then
  echo "[5/5] Configurando remote origin e enviando para o GitHub..."
  if git remote | grep -q "^origin$"; then
    git remote set-url origin "$REPO_URL"
  else
    git remote add origin "$REPO_URL"
  fi
  git push -u origin main
  echo "Concluído. No GitHub, acesse Settings > Pages > Source e selecione 'GitHub Actions'."
else
  echo "[5/5] Repositório local pronto. Para publicar:"
  echo "      git remote add origin https://github.com/SEU_USUARIO/modulo01-variação-percentual-lab.git"
  echo "      git push -u origin main"
fi
