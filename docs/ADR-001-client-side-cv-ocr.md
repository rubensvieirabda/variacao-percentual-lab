# ADR-001: Arquitetura Client-Side de Visão Computacional e OCR para GitHub Pages

- **Status:** Aprovado
- **Data:** 2026-11-28
- **Responsável:** Rubens Vieira

## Contexto

O repositório hospeda o material didatico do Módulo 1 (Variação Percentual) no **GitHub Pages**, um ambiente estritamente estático (HTML/CSS/JS), sem servidor backend, sem custos recorrentes de infraestrutura e sem exposição de chaves de API.

O instrutor precisa fotografar anotações numericas manuscritas em papel durante a aula, limpar sombras/pautas do papel e converter os números em dados estruturados para cálculo imediato de variação percentual, CAGR, assimetria e log-retorno.

## Decisão

Adotar uma arquitetura **100% client-side** composta por:

1. **Pre-processamento de Visão Computacional em JavaScript Puro (Canvas 2D):**
   - Conversao para luminância (ITU-R BT.601);
   - Normalização de contraste por percentis (2% - 98%);
   - Construção de *Integral Image* (Summed-Area Table) em $O(W \cdot H)$;
   - Binarização adaptativa de **Bradley-Roth** em $O(1)$ por pixel;
   - Remoção de ruído isolado e dilatação morfologica opcional.
2. **Motor OCR via Tesseract.js v5 (WebAssembly / Web Worker)** carregado sob demanda via CDN com reutilização de worker e timeout explícito.
3. **Parser pt-BR com Human-in-the-Loop:** correção heurística de confusoes de manuscrito (`O->0`, `l->1`, `S->5`) seguida de revisão editável pelo instrutor antes do cálculo matemático.

## Alternativas Consideradas

| Criterio | Decisão: Canvas Pure JS + Tesseract.js v5 | Alt. A: OpenCV.js + Tesseract.js | Alt. B: Cloud Vision / Multimodal LLM API |
| :--- | :--- | :--- | :--- |
| **Compatibilidade GitHub Pages** | Total (estático) | Total (estático) | Requer proxy backend para proteger API Key |
| **Peso Inicial (Bundle)** | ~15 KB JS próprio + WASM sob demanda | ~8 a 12 MB de `opencv.js` no carregamento | Baixo no cliente, alto acoplamento de rede |
| **Privacidade dos Dados** | 100% local no navegador | 100% local no navegador | Imagens trafegam para servidores externos |
| **Custo Operacional** | Zero | Zero | Variável por requisição / cota |
| **Precisão em Manuscrito Cursivo** | Boa para letra de forma/blocada com revisão humana | Similar (depende do motor OCR final) | Superior em cursiva muito irregular |

## Consequencias

- **Positivas:** Carregamento quase instantaneo da página, zero dependências de build (`webpack`/`vite` dispensáveis), privacidade integral em sala de aula e pipeline CI/CD simples com testes unitários nativos em Node.
- **Limitações conhecidas:** O Tesseract LSTM apresenta desempenho otimo em escrita blocada/legível e papel bem iluminado; para manuscrito cursivo muito inclinado, o fluxo exige revisão rapida no editor *Human-in-the-Loop* (decisão intencional também sob o ponto de vista pedagogico de auditoria de dados).
