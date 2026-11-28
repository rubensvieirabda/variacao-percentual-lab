param(
    [Parameter(Mandatory = $false)]
    [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"

Write-Host "[1/5] Verificando ferramentas (git, node)..." -ForegroundColor Cyan
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git não encontrado no PATH."
}

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "[2/5] Executando suite de testes unitarios..." -ForegroundColor Cyan
    node --test tests/*.test.js
} else {
    Write-Warning "Node.js não encontrado. Pulando testes locais (o GitHub Actions executara os testes no push)."
}

if (Get-Command npm -ErrorAction SilentlyContinue) {
    Write-Host "[3/5] Sincronizando assets publicaveis (docs/assets/)..." -ForegroundColor Cyan
    npm run build:docs
}

Write-Host "[4/5] Inicializando repositório Git (branch main)..." -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
    git init -b main
}

git add .
$status = git status --porcelain
if ($status) {
    git commit -m "feat(módulo-01): presentation, math engine, OCR lab, teleprompter and docs/ Pages site"
} else {
    Write-Host "Nenhuma alteração pendente para commit." -ForegroundColor Yellow
}

if ($RepoUrl -ne "") {
    Write-Host "[5/5] Configurando remote origin e enviando para o GitHub..." -ForegroundColor Cyan
    $remotes = git remote
    if ($remotes -contains "origin") {
        git remote set-url origin $RepoUrl
    } else {
        git remote add origin $RepoUrl
    }
    git push -u origin main
    Write-Host "Concluído. No GitHub, acesse Settings > Pages > Source e selecione 'GitHub Actions'." -ForegroundColor Green
} else {
    Write-Host "[5/5] Repositório local pronto. Para publicar:" -ForegroundColor Green
    Write-Host "      git remote add origin https://github.com/SEU_USUARIO/modulo01-variação-percentual-lab.git"
    Write-Host "      git push -u origin main"
}
