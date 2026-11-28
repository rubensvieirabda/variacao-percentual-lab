# Modulo 1 — Variacao Percentual (Apresentacao + Laboratorio OCR + Teleprompter para GitHub Pages)

Repositorio estatico completo para ministrar o **Modulo 1 — Variacao Percentual (a taxa de aumento e queda)** com rigor matematico-estatistico, apresentacao web interativa, teleprompter sincronizado e um laboratorio client-side de **Visao Computacional + OCR** em JavaScript leve capaz de ler anotacoes manuscritas em papel diretamente no navegador.

O site publicado no GitHub Pages tem sua raiz em **`docs/`**. O codigo-fonte (CSS/JS testado) vive em `src/` e e sincronizado para `docs/assets/` por `npm run build:docs` — inclusive no CI, antes do deploy.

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
    H --> I[docs/index.html<br/>Laboratorio Publicado]
    J[Teleprompter Studio] <-->|BroadcastChannel| K[docs/slides.html<br/>Apresentacao Publicada]
```

### Principais Caracteristicas

- **100% Client-Side (GitHub Pages):** zero backend, zero banco de dados, zero custo de API e privacidade total das imagens.
- **Visao Computacional Leve:** implementacao pura em JavaScript usando *Summed-Area Table* (Integral Image) e limiarizacao adaptativa de Bradley-Roth para eliminar sombras e pautas de caderno sem carregar OpenCV.js (~10 MB).
- **Motor Matematico Rigoroso (`src/js/math/percentageEngine.js`):** trata divisao por zero, alerta sobre base negativa, demonstra assimetria multiplicativa ($1 - r^2$), separa pontos percentuais (p.p.) de variacao relativa (%), calcula encadeamento composto (IPCA), CAGR vs. media aritmetica (*volatility drag*), log-retorno continuo e Churn/GRR/NRR.
- **Deck de Slides Integrado (`docs/slides.html`):** 9 slides com atalhos de teclado (`Setas`, `N` para notas do instrutor, `F` para tela cheia).
- **Teleprompter Studio (`docs/teleprompter.html`):** rolagem 60fps, temas de estudio, espelhamento para vidro 45°, linha guia, contagem 3-2-1, editor/import/export de roteiro em Markdown, telemetria WPM e **sincronizacao bidirecional** com os slides via `BroadcastChannel`.
- **CI/CD com Quality Gate:** GitHub Actions executa os testes unitarios nativos do Node (`node --test`) antes de publicar **somente o conteudo de `docs/`** no GitHub Pages.

---

## Estrutura de Pastas

```text
modulo01-variacao-percentual-lab/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml          # CI (testes + build) e CD de docs/ no GitHub Pages
├── docs/                             # RAIZ PUBLICADA NO GITHUB PAGES
│   ├── index.html                    # Laboratorio Interativo + Leitor OCR
│   ├── slides.html                   # Apresentacao de Aula (9 slides)
│   ├── teleprompter.html             # Teleprompter Studio sincronizado
│   ├── tp/                           # Gerado: alias curto /tp/ para o teleprompter
│   │   └── index.html                # Copia do teleprompter com caminhos relativos ajustados
│   ├── assets/                       # Gerado por npm run build:docs (nao editar a mao)
│   │   ├── css/                      # Copia de src/css
│   │   └── js/                       # Copia de src/js
│   ├── ADR-001-client-side-cv-ocr.md # Decisao arquitetural e trade-offs
│   ├── FUNDAMENTACAO_MATEMATICA.md   # Apostila formal completa do Modulo 1
│   ├── TELEPROMPTER_AULA01.md        # Roteiro integral para importar no teleprompter
│   └── DESCRICAO_YOUTUBE.txt         # Descricao e capitulos do video
├── scripts/
│   ├── build-docs.mjs                # Sincroniza assets e gera o alias docs/tp/index.html
│   ├── bootstrap-repo.ps1            # Inicializacao Git + testes + remote (PowerShell 7)
│   ├── bootstrap-repo.sh             # Inicializacao Git + testes + remote (Bash / WSL)
│   ├── serve-local.ps1               # Servidor HTTP local (PowerShell)
│   └── serve-local.sh                # Servidor HTTP local (Bash / WSL)
├── src/
│   ├── css/
│   │   ├── style.css                 # Design system dark mode do laboratorio/slides
│   │   └── teleprompter.css          # Design system do Teleprompter Studio
│   └── js/
│       ├── cv/imagePipeline.js       # Pipeline CV puro (Integral Image, Bradley-Roth)
│       ├── math/percentageEngine.js  # Nucleo matematico-estatistico
│       ├── ocr/ocrService.js         # Adaptador Tesseract.js v5 WASM com Worker
│       ├── ocr/parser.js             # Extrator pt-BR e correcao heuristica de manuscrito
│       ├── teleprompter/defaultScript.js  # Roteiro padrao do Modulo 1
│       ├── teleprompter/scriptParser.js   # Parser/telemetria do roteiro (puro e testado)
│       ├── teleprompter/teleprompter.js   # Controller do Teleprompter Studio
│       ├── ui/app.js                 # Controlador do laboratorio interativo
│       ├── ui/chartRenderer.js       # Grafico vetorial SVG puro
│       └── ui/slides.js              # Controlador da apresentacao + BroadcastChannel
├── tests/
│   ├── parser.test.js                # Testes do parser OCR
│   ├── percentageEngine.test.js      # Testes do motor matematico
│   └── scriptParser.test.js          # Testes do parser de roteiro do teleprompter
├── package.json                      # scripts: test, build:docs, serve
├── LICENSE
└── README.md
```

> **Regra de ouro:** edite HTML em `docs/` e CSS/JS em `src/`. Depois rode `npm run build:docs`. Os arquivos em `docs/assets/` e `docs/tp/` sao gerados e nunca devem ser editados diretamente. A raiz do repositorio nao contem HTML — tudo o que e publicado esta em `docs/`.

---

## Execucao Local

> **Importante:** Por usar ES Modules (`type="module"`), Web Workers, `BroadcastChannel` e acesso a camera (`getUserMedia`), abra o projeto via servidor HTTP local (`http://localhost:8080`), nunca clicando diretamente em `file://`.

### Todos os sistemas (Node.js >= 20)

```bash
# 1. Rodar testes unitarios
npm test

# 2. Sincronizar assets e servir exatamente o que sera publicado (http://localhost:8080)
npm run serve
```

`npm run serve` executa `npm run build:docs` e serve a pasta `docs/` com `npx serve`.

### Windows (PowerShell 7) / Linux (Bash/WSL)

```powershell
./scripts/serve-local.ps1
```

```bash
chmod +x scripts/*.sh
./scripts/serve-local.sh
```

---

## Publicacao no GitHub Pages

1. Crie o repositorio no GitHub e faca `git push -u origin main`.
2. Acesse **Settings -> Pages -> Build and deployment**.
3. Em **Source**, selecione **GitHub Actions**.
4. O workflow `.github/workflows/deploy-pages.yml` executa os testes, roda `npm run build:docs` e publica **o conteudo de `docs/`** em:
   - Laboratorio: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/`
   - Apresentacao: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/slides.html`
   - Teleprompter: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/teleprompter.html`
   - Atalho: `https://SEU_USUARIO.github.io/modulo01-variacao-percentual-lab/tp/` (`/tp` redireciona para `/tp/`)

---

## Teleprompter x Slides (sincronizacao)

Ambas as paginas usam o canal `modulo01-presentation-sync`:

- Avancar/retornar slides em `slides.html` publica `SLIDE_CHANGED`.
- O teleprompter publica `GO_TO_SLIDE` quando o roteiro cruza um marcador `SLIDE N`.
- A sincronizacao pode ser desligada em **Ajustes > Sincronizar com slides**.

O roteiro padrao esta em `src/js/teleprompter/defaultScript.js` e uma copia legivel para importacao esta em `docs/TELEPROMPTER_AULA01.md`.

---

## Licenca

MIT — veja [LICENSE](LICENSE).
