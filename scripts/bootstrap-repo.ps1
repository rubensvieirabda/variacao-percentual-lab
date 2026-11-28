param(
    [Parameter(Mandatory = $false)]
    [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"

Write-Host "[1/4] Verificando ferramentas (git, node)..." -ForegroundColor Cyan
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git nao encontrado no PATH."
}

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "[2/4] Executando suite de testes unitarios..." -ForegroundColor Cyan
    node --test tests/*.test.js
} else {
    Write-Warning "Node.js nao encontrado. Pulando testes locais (o GitHub Actions executara os testes no push)."
}

Write-Host "[3/4] Inicializando repositorio Git (branch main)..." -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
    git init -b main
}

git add .
$status = git status --porcelain
if ($status) {
    git commit -m "feat(modulo-01): inicializa apresentacao, motor matematico e laboratorio OCR client-side"
} else {
    Write-Host "Nenhuma alteracao pendente para commit." -ForegroundColor Yellow
}

if ($RepoUrl -ne "") {
    Write-Host "[4/4] Configurando remote origin e enviando para o GitHub..." -ForegroundColor Cyan
    $remotes = git remote
    if ($remotes -contains "origin") {
        git remote set-url origin $RepoUrl
    } else {
        git remote add origin $RepoUrl
    }
    git push -u origin main
    Write-Host "Concluido. No GitHub, acesse Settings > Pages > Source e selecione 'GitHub Actions'." -ForegroundColor Green
} else {
    Write-Host "[4/4] Repositorio local pronto. Para publicar:" -ForegroundColor Green
    Write-Host "      git remote add origin https://github.com/SEU_USUARIO/modulo01-variacao-percentual-lab.git"
    Write-Host "      git push -u origin main"
}
