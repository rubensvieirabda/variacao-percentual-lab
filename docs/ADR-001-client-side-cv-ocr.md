# ADR-001: Arquitetura Client-Side de Visao Computacional e OCR para GitHub Pages

- **Status:** Aprovado
- **Data:** 2026-11-28
- **Responsavel:** Rubens Vieira

## Contexto

O repositorio hospeda o material didatico do Modulo 1 (Variacao Percentual) no **GitHub Pages**, um ambiente estritamente estatico (HTML/CSS/JS), sem servidor backend, sem custos recorrentes de infraestrutura e sem exposicao de chaves de API.

O instrutor precisa fotografar anotacoes numericas manuscritas em papel durante a aula, limpar sombras/pautas do papel e converter os numeros em dados estruturados para calculo imediato de variacao percentual, CAGR, assimetria e log-retorno.

## Decisao

Adotar uma arquitetura **100% client-side** composta por:

1. **Pre-processamento de Visao Computacional em JavaScript Puro (Canvas 2D):**
   - Conversao para luminancia (ITU-R BT.601);
   - Normalizacao de contraste por percentis (2% - 98%);
   - Construcao de *Integral Image* (Summed-Area Table) em $O(W \cdot H)$;
   - Binarizacao adaptativa de **Bradley-Roth** em $O(1)$ por pixel;
   - Remocao de ruido isolado e dilatacao morfologica opcional.
2. **Motor OCR via Tesseract.js v5 (WebAssembly / Web Worker)** carregado sob demanda via CDN com reutilizacao de worker e timeout explicito.
3. **Parser pt-BR com Human-in-the-Loop:** correcao heuristica de confusoes de manuscrito (`O->0`, `l->1`, `S->5`) seguida de revisao editavel pelo instrutor antes do calculo matematico.

## Alternativas Consideradas

| Criterio | Decisao: Canvas Pure JS + Tesseract.js v5 | Alt. A: OpenCV.js + Tesseract.js | Alt. B: Cloud Vision / Multimodal LLM API |
| :--- | :--- | :--- | :--- |
| **Compatibilidade GitHub Pages** | Total (estatico) | Total (estatico) | Requer proxy backend para proteger API Key |
| **Peso Inicial (Bundle)** | ~15 KB JS proprio + WASM sob demanda | ~8 a 12 MB de `opencv.js` no carregamento | Baixo no cliente, alto acoplamento de rede |
| **Privacidade dos Dados** | 100% local no navegador | 100% local no navegador | Imagens trafegam para servidores externos |
| **Custo Operacional** | Zero | Zero | Variavel por requisicao / cota |
| **Precisao em Manuscrito Cursivo** | Boa para letra de forma/blocada com revisao humana | Similar (depende do motor OCR final) | Superior em cursiva muito irregular |

## Consequencias

- **Positivas:** Carregamento quase instantaneo da pagina, zero dependencias de build (`webpack`/`vite` dispensaveis), privacidade integral em sala de aula e pipeline CI/CD simples com testes unitarios nativos em Node.
- **Limitacoes conhecidas:** O Tesseract LSTM apresenta desempenho otimo em escrita blocada/legivel e papel bem iluminado; para manuscrito cursivo muito inclinado, o fluxo exige revisao rapida no editor *Human-in-the-Loop* (decisao intencional tambem sob o ponto de vista pedagogico de auditoria de dados).
