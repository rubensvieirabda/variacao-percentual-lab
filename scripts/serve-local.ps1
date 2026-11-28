param(
    [int]$Port = 8080
)

$root = Split-Path -Parent $PSScriptRoot

if (Get-Command npm -ErrorAction SilentlyContinue) {
    Push-Location $root
    try { npm run build:docs } finally { Pop-Location }
}

Write-Host "Iniciando servidor estático local em http://localhost:$Port (raiz: docs/)" -ForegroundColor Cyan
Write-Host "Laboratório:  http://localhost:$Port/index.html" -ForegroundColor Green
Write-Host "Apresentação: http://localhost:$Port/slides.html" -ForegroundColor Green
Write-Host "Teleprompter: http://localhost:$Port/teleprompter.html (atalho: /tp/)" -ForegroundColor Green

Set-Location (Join-Path $root 'docs')

if (Get-Command python -ErrorAction SilentlyContinue) {
    python -m http.server $Port
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    py -m http.server $Port
} elseif (Get-Command npx -ErrorAction SilentlyContinue) {
    npx --yes serve -l $Port .
} else {
    Write-Error "Instale Python 3 ou Node.js para subir o servidor estático local."
}
