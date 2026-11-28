# Módulo 1 — Variação Percentual

[![CI e GitHub Pages](https://github.com/rubensvieirabda/modulo01-variacao-percentual-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/rubensvieirabda/modulo01-variacao-percentual-lab/actions/workflows/deploy-pages.yml)

Aula completa sobre **variação percentual** com Apresentação, Teleprompter e Laboratório de OCR de manuscritos — tudo client-side, sem backend e pronto para GitHub Pages.

**Site:** https://rubensvieirabda.github.io/modulo01-variacao-percentual-lab/  
**Repositório:** https://github.com/rubensvieirabda/modulo01-variacao-percentual-lab

## Acesso rápido

| Recurso | Publicado | Local (`npm run serve`) |
| --- | --- | --- |
| Laboratório OCR | [`/`](https://rubensvieirabda.github.io/modulo01-variacao-percentual-lab/) | `http://localhost:8080/` |
| Slides da aula | [`/slides.html`](https://rubensvieirabda.github.io/modulo01-variacao-percentual-lab/slides.html) | `http://localhost:8080/slides.html` |
| Teleprompter | [`/tp/`](https://rubensvieirabda.github.io/modulo01-variacao-percentual-lab/tp/) | `http://localhost:8080/tp/` |

## O que há no projeto

- **Laboratório OCR:** foto de manuscrito → pré-processamento com *Integral Image* e binarização adaptativa de Bradley-Roth → Tesseract.js v5 no navegador → revisão humana → motor estatístico.
- **Motor matemático:** diferença entre `%` e pontos percentuais, fator multiplicativo, assimetria `1 − r²`, IPCA, CAGR, log-retorno, Churn/GRR/NRR e tratamento de base zero/negativa.
- **Apresentação:** 9 slides com notas do instrutor e atalhos de teclado.
- **Teleprompter Studio:** rolagem 60 fps, espelhamento para vidro 45°, linha guia, contagem regressiva, editor de roteiro em Markdown e sincronização bidirecional com os slides via `BroadcastChannel`.
- **Documentação:** apostila formal, ADR da arquitetura client-side, roteiro da aula e descrição para vídeo — tudo dentro de `docs/`.

## Estrutura

```text
docs/     raiz publicada no GitHub Pages (HTML, assets gerados e documentação)
src/      fonte única de CSS e JavaScript testado
tests/    testes nativos do Node
scripts/  build do site e servidor local
```

> Edite HTML em `docs/` e CSS/JS em `src/`, depois rode `npm run build:docs`.  
> `docs/assets/` e `docs/tp/` são gerados pelo build — não edite esses arquivos diretamente.

## Executar e testar

Requer Node.js 20+.

```bash
npm test        # 15 testes unitários
npm run serve   # build + servidor em http://localhost:8080
```

Use sempre um servidor HTTP: as páginas usam ES modules, Web Workers, câmera e `BroadcastChannel`.

Alternativas: `./scripts/serve-local.ps1` (Windows) ou `./scripts/serve-local.sh` (Linux/WSL).

## Publicar

1. `git push -u origin main`
2. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**
3. O workflow `.github/workflows/deploy-pages.yml` roda os testes, gera `docs/assets/` e `docs/tp/` e publica `docs/`.

## Palavras-chave

`variação percentual` · `estatística` · `matemática aplicada` · `OCR` · `Tesseract.js` · `visão computacional` · `JavaScript` · `teleprompter` · `slides` · `GitHub Pages` · `análise de dados`

## Licença

[MIT](LICENSE) — Rubens Vieira.
