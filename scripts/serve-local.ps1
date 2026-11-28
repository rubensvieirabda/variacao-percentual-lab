param(
    [int]$Port = 8080
)

Write-Host "Iniciando servidor estatico local em http://localhost:$Port" -ForegroundColor Cyan
Write-Host "Laboratorio:  http://localhost:$Port/index.html" -ForegroundColor Green
Write-Host "Apresentacao: http://localhost:$Port/slides.html" -ForegroundColor Green

if (Get-Command python -ErrorAction SilentlyContinue) {
    python -m http.server $Port
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    py -m http.server $Port
} elseif (Get-Command npx -ErrorAction SilentlyContinue) {
    npx --yes serve -l $Port .
} else {
    Write-Error "Instale Python 3 ou Node.js para subir o servidor estatico local."
}
