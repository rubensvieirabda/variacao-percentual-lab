# Modulo 1 — Variacao Percentual (Apresentacao + Laboratorio OCR para GitHub Pages)

Repositorio estatico completo para ministrar o **Modulo 1 — Variacao Percentual (a taxa de aumento e queda)** com rigor matematico-estatistico, apresentacao web interativa e um laboratorio client-side de **Visao Computacional + OCR** em JavaScript leve capaz de ler anotacoes manuscritas em papel diretamente no navegador.

---

## Arquitetura do Sistema

```mermaid
flowchart LR
    A[Manuscrito em Papel / Camera / Upload] --> B[Canvas 2D Pipeline<br/>Luminancia + Contraste + Integral Image]
    B --> C[Binarizacao Adaptativa<br/>Bradley-Roth O(W*H) + Denoise]
    C --> D[Tesseract.js v5 WASM<br/>Web Worker Client-Side]
    D --> E[Parser pt-BR<br/>Correcao Heuristica OCR]
    E --> F[Revisao Humana<br/>Human-in-the-Loop]
    F --> G[Motor Matematico<br/>Var %, Fator, CAGR, Log-Retorno, Assimetria]
    G --> H[Dashboard KPIs + Tabela + Grafico SVG]
```

### Principais Caracteristicas

- **100% Client-Side (GitHub Pages):** zero backend, zero banco de dados, zero custo de API e privacidade total das imagens.
- **Visao Computacional Leve:** implementacao pura em JavaScript usando *Summed-Area Table* (Integral Image) e limiarizacao adaptativa de Bradley-Roth para eliminar sombras e pautas de caderno sem carregar OpenCV.js (~10 MB).
- **Motor Matematico Rigoroso (`src/js/math/percentageEngine.js`):** trata divisao por zero, alerta sobre base negativa, demonstra assimetria multiplicativa ($1 - r^2$), separa pontos percentuais (p.p.) de variacao relativa (%), calcula encadeamento composto (IPCA), CAGR vs. media aritmetica (*volatility drag*), log-retorno continuo e Churn/GRR/NRR.
- **Deck de Slides Integrado (`slides.html`):** 9 slides com atalhos de teclado (`Setas`, `N` para notas do instrutor, `F` para tela cheia) e acesso direto ao laboratorio.
- **CI/CD com Quality Gate:** GitHub Actions executa os testes unitarios nativos do Node (`node --test`) antes de publicar no GitHub Pages.

---

## Estrutura de Pastas

```text
modulo01-variacao-percentual-lab/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml          # CI (testes) + CD automatico para GitHub Pages
├── docs/
│   ├── ADR-001-client-side-cv-ocr.md # Decisao arquitetural e comparativo de trade-offs
│   └── FUNDAMENTACAO_MATEMATICA.md   # Apostila formal completa do Modulo 1
├── scripts/
│   ├── bootstrap-repo.ps1            # Inicializacao Git + testes + remote (PowerShell 7)
│   ├── bootstrap-repo.sh             # Inicializacao Git + testes + remote (Bash / WSL)
│   ├── serve-local.ps1               # Servidor HTTP local para testes (PowerShell)
│   └── serve-local.sh                # Servidor HTTP local para testes (Bash / WSL)
├── src/
│   ├── css/
│   │   └── style.css                 # Design system dark mode (alta legibilidade em projetor)
│   └── js/
│       ├── cv/
│       │   └── imagePipeline.js      # Pipeline CV puro (Luminancia, Integral Image, Bradley-Roth)
│       ├── math/
│       │   └── percentageEngine.js   # Nucleo matematico-estatistico testado unitariamente
│       ├── ocr/
│       │   ├── ocrService.js         # Adaptador Tesseract.js v5 WASM com Worker e timeout
│       │   └── parser.js             # Extrator pt-BR e correcao heuristica de manuscrito
│       └── ui/
│           ├── app.js                # Controlador do laboratorio interativo
│           ├── chartRenderer.js      # Grafico vetorial SVG puro
│           └── slides.js             # Controlador da apresentacao
├── tests/
│   ├── parser.test.js                # Testes unitarios do parser OCR
│   └── percentageEngine.test.js      # Testes unitarios do motor matematico
├── index.html                        # Laboratorio Interativo + Leitor OCR
├── slides.html                       # Apresentacao de Aula (9 slides)
├── package.json                      # Scripts de teste (sem build obrigatorio)
├── LICENSE
└── README.md
```

---

## Execucao Local

> **Importante:** Por usar ES Modules (`type="module"`), Web Workers e acesso a camera (`getUserMedia`), abra o projeto via servidor HTTP local (`http://localhost:8080`), nunca clicando diretamente em `file://`.

### Windows (PowerShell 7)

```powershell
# 1. Rodar testes unitarios (requer Node.js >= 20)
node --test tests/*.test.js

# 2. Subir servidor local em http://localhost:8080
./scripts/serve-local.ps1
```

### Linux / WSL (Ubuntu)

```bash
# 1. Rodar testes unitarios
node --test tests/*.test.js

# 2. Subir servidor local em http://localhost:8080
chmod +x scripts/*.sh
./scripts/serve-local.sh
```

---

## Publicacao no GitHub Pages

### Opcao 1: Script Automatizado

**PowerShell 7:**
```powershell
./scripts/bootstrap-repo.ps1 -RepoUrl "https://github.com/SEU_USUARIO/modulo01-variacao-percentual-lab.git"
```

**Bash / WSL:**
```bash
./scripts/bootstrap-repo.sh "https://github.com/SEU_USUARIO/modulo01-variacao-percentual-lab.git"
```

### Opcao 2: Ativacao no GitHub

1. Crie o repositorio no GitHub e faca `git push -u origin main`.
2. Acesse **Settings -> Pages -> Build and deployment**.
3. Em **Source**, selecione **GitHub Actions**.
4. O workflow `.github/workflows/deploy-pages.yml` executara os testes unitarios e publicara o site automaticamente em:
   - Laboratorio: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/`
   - Apresentacao: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/slides.html`
