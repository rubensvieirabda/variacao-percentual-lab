# Roteiro do Teleprompter — Aula 01 (Modulo 1: Variacao Percentual)

Roteiro completo em Markdown, sincronizado com os 9 slides da apresentacao.
Use-o no **Teleprompter Studio** (`teleprompter.html`) por meio do botao *Roteiro > Importar*
ou restaure o roteiro padrao com *Roteiro > Restaurar Roteiro Original*.

Convencoes: `### [TITULO — SLIDE N]` marca secoes e gatilhos de slide;
`[DEIXA DE CAMERA]` sao instrucoes nao faladas; `**palavras**` recebem enfase.

---

### [ABERTURA — SLIDE 1]
[SEGURANDO UMA FOLHA DE CADERNO COM ANOTACOES A MAO]

Ola, turma. Antes de olhar para qualquer formula na tela, olhem para este papel aqui na minha mao. Sao numeros escritos a caneta, do jeito que a gente anota numa reuniao, num caderno de campo ou num fechamento de mes.

No final desta aula, nos vamos fotografar um manuscrito como este, rodar um codigo leve em JavaScript direto no navegador e deixar o nosso proprio sistema auditar se o crescimento escrito no papel e real — ou se e uma ilusao matematica.

[MOSTRAR SLIDE 1]

Este e o **Modulo 1: Variacao Percentual** — a taxa de aumento e queda. Muita gente acha que porcentagem e "conta de escola" ou regra de tres basica. Mas e exatamente na variacao percentual que nascem alguns dos erros mais caros em financas, em analise de dados, em saude publica e ate em balancos de grandes empresas. Hoje nos vamos dominar esse conceito pela raiz, sem furos.

### [ATO 1: A INVENCAO — SLIDE 2]
[AVANCAR PARA SLIDE 2]

De onde veio isso? A porcentagem nao nasceu dentro de uma sala de aula abstrata. Ela nasceu da dor de cabeca real de comerciantes na Europa entre os seculos XV e XVI, especialmente nas cidades-estado italianas como Veneza, Florenca e Genova.

Cada cidade tinha sua propria moeda, seu proprio peso e suas proprias regras de cambio. Para calcular juros, descontos e lucros sem enlouquecer, os mercadores adotaram uma escala comum: a base 100. Em italiano, *per cento* — "por cem". Nos livros-razao manuscritos da epoca, de tanto abreviar *per cento* rapido a pena, o texto foi virando um traco com dois zeros ate chegar ao simbolo **%** que usamos hoje.

Dois nomes ajudam a ancorar essa historia: **Luca Pacioli**, que em 1494 publicou a *Summa de arithmetica* e sistematizou a contabilidade moderna com o metodo das partidas dobradas; e **Simon Stevin**, que em 1585 popularizou as fracoes decimais e as tabelas de juros compostos.

Quando esses registros passaram a comparar dois momentos no tempo — "quanto vendi este mes em relacao ao mes passado?" — nasceu a **variacao percentual**. O grande salto conceitual foi criar uma regua sem unidade: ela permite comparar o crescimento de uma padaria de bairro com o de uma multinacional na mesma linguagem.

### [ANATOMIA E DOMINIO — SLIDE 3]
[AVANCAR PARA SLIDE 3]

Agora vamos colocar a formula na mesa de cirurgia.

Temos dois estados: o valor inicial **V0**, que e a nossa base de comparacao, e o valor final **V1**.

Primeiro, existe a **variacao absoluta**: Delta V = V1 - V0. Ela carrega a unidade do problema — reais, clientes, pacientes, litros.

Segundo, existe a **variacao relativa**: r = (V1 - V0) / V0. Ela e adimensional. Passar de 10 para 12 e passar de 10 mil para 12 mil gera exatamente a mesma taxa: +20%.

E guardem este terceiro elemento, porque ele e o protagonista real de tudo o que vem pela frente: o **fator multiplicativo**, F = 1 + r = V1 / V0. Subir 20% significa multiplicar por 1,20. Cair 20% significa multiplicar por 0,80.

[PAUSA — OLHAR DIRETO PARA A CAMERA]

Mas atencao as fronteiras onde a formula quebra — e onde muito relatorio corporativo erra feio:

Primeiro furo: **base igual a zero (V0 = 0)**. Se uma startup faturou zero reais no mes passado e 50 mil neste mes, qual foi o crescimento percentual? Nao existe. E divisao por zero, matematicamente indefinida. Nesse caso, voce reporta variacao absoluta ou compara contra uma meta, nunca inventa "crescimento infinito".

Segundo furo: **base negativa (V0 < 0)**. Se um negocio sai de um prejuizo de menos 100 mil para um lucro de mais 50 mil, aplicar a formula algebrica cegamente da menos 150%. Ler isso como "queda de 150%" e um absurdo logico. Toda vez que a base cruza o zero, a interpretacao exige cuidado explicito.

### [ATO 2: O CONFLITO — SLIDE 4]
[AVANCAR PARA SLIDE 4]

Agora vem o ponto em que a nossa intuicao costuma nos trair — mesmo quando todos os numeros sao positivos e comportados.

Respondam mentalmente antes de olhar a resposta: se uma acao, um fundo ou o faturamento de uma loja **cai 50%** em um mes e **sobe 50%** no mes seguinte, voltamos ao zero a zero?

[PAUSA DE 3 SEGUNDOS]

Nao. De jeito nenhum.

Se voce tem 100 reais e perde 50%, cai para 50 reais. No mes seguinte, quando sobe 50%, esse percentual incide sobre a nova base de 50 — voce ganha so 25 reais e termina com 75. Voce ainda esta 25% no prejuizo.

A prova algebrica cabe em uma linha: **(1 - r) vezes (1 + r) = 1 - r ao quadrado**. Como r ao quadrado e sempre positivo para qualquer variacao diferente de zero, subir e cair a mesma porcentagem **sempre** destroi valor.

Olhem a assimetria da recuperacao: para zerar uma queda de 10%, voce precisa subir 11,11%. Para zerar uma queda de 20%, precisa de 25%. Para recuperar uma queda de 50%, precisa dobrar o capital — mais 100%. E se perder 80%, precisa subir 400% so para voltar ao ponto de partida.

Por isso, em financas e em dados, o mundo nao e linear. Ele e multiplicativo.

### [ARMADILHAS DE MIDIA E RELATORIOS — SLIDE 5]
[AVANCAR PARA SLIDE 5]

Esse mesmo vicio do cerebro linear aparece toda semana em manchetes economicas e apresentacoes executivas. Ha dois erros classicos que voces nunca mais podem cometer.

O primeiro e confundir **pontos percentuais (p.p.)** com **variacao percentual (%)**. Imaginem a Taxa Selic saindo de 10,50% para 12,25% ao ano. Dizer que "a Selic subiu 1,75%" esta tecnicamente errado. A diferenca absoluta entre duas taxas ja expressas em porcentagem e de **+1,75 ponto percentual** — ou 175 *basis points*. Em termos relativos, o juro nominal saltou de 10,50 para 12,25: isso representa um aumento relativo de **+16,67%** no custo do juro. Percebem a diferenca de impacto entre falar "+1,75 p.p." e "+16,67%"?

O segundo erro e **somar taxas sequenciais**. Tres meses seguidos de inflacao de 10% nao acumulam 30%. Como o segundo mes incide sobre um preco ja inflacionado, multiplicamos os fatores: 1,10 vezes 1,10 vezes 1,10 menos 1, que da **33,10%**. Aqueles 3,10 pontos percentuais extras sao o efeito do encadeamento composto. Em inflacao e juros, nunca se somam taxas simples: multiplicam-se fatores.

### [A RESOLUCAO MATEMATICA — SLIDE 6]
[AVANCAR PARA SLIDE 6]

Entao, se somar taxas simples distorce a realidade e a media aritmetica engana quando ha oscilacao, como estatisticos e econometristas resumem series longas com rigor?

Com duas ferramentas fundamentais.

A primeira e o **CAGR** — a taxa composta efetiva por periodo, que nada mais e do que a **Media Geometrica** dos fatores menos 1. Existe um teorema classico da matematica chamado desigualdade entre Media Aritmetica e Media Geometrica (MA >= MG). Sempre que uma serie oscila, a media aritmetica das taxas mensais e maior que o crescimento composto real. Essa diferenca tem ate nome em financas quantitativas: **arrasto de volatilidade**, ou *volatility drag*, aproximado por sigma ao quadrado sobre 2. Quanto mais um negocio oscila, mais a media simples maquia a realidade para cima.

A segunda ferramenta e o **Log-Retorno**, ou retorno continuo: r_log = ln(V_t / V_{t-1}). O logaritmo faz duas magicas de engenharia matematica. Primeiro, transforma multiplicacao em soma exata: somar todos os log-retornos mensais devolve exatamente o log-retorno do periodo inteiro. Segundo, devolve a simetria: cair pela metade da ln(0,5), cerca de -0,6931; dobrar de volta da ln(2), +0,6931. Soma zero. E, pela Serie de Taylor, quando a variacao e pequena — abaixo de 5% — o log-retorno e quase identico a variacao percentual simples.

### [ATO 3: INDICADORES ATUAIS — SLIDE 7]
[AVANCAR PARA SLIDE 7]

Onde toda essa matematica esta rodando hoje, neste exato momento? Em tres grandes paineis:

Na **macroeconomia brasileira**: o **IPCA e o INPC** do IBGE usam encadeamento multiplicativo de um indice de precos baseado em cesta fixa; a **Taxa Selic** do Banco Central e comunicada em pontos percentuais e pontos-base; o **PIB** e o **IBC-Br** sao lidos em variacao trimestre contra trimestre dessazonalizada (QoQ) e ano contra ano (YoY).

Nas **empresas de tecnologia e dados**: o vocabulario diario e **MoM, QoQ, YoY e YTD**, alem das metricas de sobrevivencia de receita recorrente — **Churn Rate** (a taxa de cancelamento), **GRR** (Retencao Bruta de Receita, que nunca passa de 100%) e **NRR** (Retencao Liquida, que soma o *upsell* e mostra se a base atual cresce sozinha mesmo sem clientes novos).

E na **ciencia, saude e bioinformatica**: a mesma algebra rege a taxa de crescimento proporcional de casos em surtos epidemiologicos e o *Fold-Change* (log2FC) em analise de expressao genica. Muda o jaleco, mas a equacao e a mesma.

### [REFERENCIAS E LINHAGEM TEORICA — SLIDE 8]
[AVANCAR PARA SLIDE 8]

Para ninguem nunca mais reduzir este tema a "continha simples", olhem o peso da linhagem teorica por tras dele:

**Luca Pacioli** (1494) estruturou a algebra mercantil; **Jacob Bernoulli** (1683) e **Leonhard Euler** levaram a capitalizacao de taxas percentuais ao limite continuo e descobriram o numero *e*; no seculo XIX e inicio do seculo XX, **Etienne Laspeyres**, **Hermann Paasche** e **Irving Fisher** criaram a Teoria dos Numeros-Indices — que sustenta ate hoje os manuais do IBGE para medir o IPCA; e, em 1970, **George Box e Gwilym Jenkins** consolidaram a diferenciacao logaritmica como padrao na modelagem moderna de series temporais.

### [PRATICA AO VIVO — SLIDE 9 + LABORATORIO OCR]
[AVANCAR PARA SLIDE 9]

E agora nos fechamos o ciclo completo. Comecamos a historia com livros-razao escritos a mao no seculo XV. Vamos pegar uma folha escrita a mao hoje e auditar os numeros em tempo real usando um laboratorio estatico feito para rodar no GitHub Pages — sem servidor, sem custo de nuvem e sem enviar a foto para terceiros.

O fluxo tem quatro estagios: a foto entra no **Canvas** e passa por um pipeline leve de Visao Computacional em JavaScript puro com binarizacao adaptativa de **Bradley-Roth**; o **Tesseract.js em WebAssembly** le o texto dentro de um *Web Worker*; nosso parser corrige ruidos tipicos de letra manuscrita; e entramos na etapa mais importante de todas: o **Human-in-the-Loop**. Nenhum analista de dados serio confia cegamente na leitura automatica sem auditar a entrada antes de rodar o modelo.

[TROCAR TELA PARA O LABORATORIO OCR - index.html]
[GERAR AMOSTRA OU FOTOGRAFAR PAPEL E AJUSTAR SLIDER BRADLEY-ROTH]
[CLICAR EM EXECUTAR OCR E AGUARDAR EXTRACAO]

O sistema extraiu a serie, jogou no editor revisavel e ja plotou o grafico vetorial, a tabela de transicoes, o CAGR, o arrasto de volatilidade e a prova de aditividade do log-retorno.

### [AUDITORIA: ERRO PROPOSITAL E CONTAS MAQUIADAS]
[MANTER TELA NO LABORATORIO — SECAO 2 E SECAO 3]

Agora eu quero fazer um experimento proposital com voces. Vamos "sabotar" os dados de entrada aqui ao vivo para ver o que o nosso sistema acusa — e conectar isso a um problema muito real do mercado corporativo.

[EXPERIMENTO 1: DIGITAR V0 = 0 E V1 = 50000; DEPOIS V0 = -100 E V1 = 50]

Observem o alerta amarelo imediato na tela. Quando a base e zero, o sistema trava o percentual e recusa inventar taxa. Quando a base e negativa, ele avisa que a formula algebrica padrao inverte o sinal intuitivo.

[EXPERIMENTO 2: NA SERIE, DIGITAR T0: 100 / T1: 150 / T2: 75 E CALCULAR]

Olhem para estes tres numeros: 100, depois 150 (+50%), depois 75 (-50%). Se alguem apresentar apenas a **media aritmetica das variacoes**, aparece **0,00%** — parece que o negocio ficou estavel. Mas olhem o **CAGR real** e a **variacao total** que o nosso motor acusou: queda real acumulada de **-25%**, taxa composta de **-13,40% por periodo**, e um **arrasto de volatilidade de +13,40 pontos percentuais**.

[PAUSA — TOM SERIO E ANALITICO]

Por que isso importa tanto fora da sala de aula? Porque numeros percentuais e projecoes corporativas podem ser **maquiados** de duas formas: manipulando o metodo estatistico ou, mais grave ainda, **alterando a integridade contabil da propria base (V0 e V1)**.

Um exemplo publico e emblematico no Brasil foi o caso da **Americanas S.A.** (Lojas Americanas), que veio a tona em janeiro de 2023 e gerou investigacoes publicas da CVM, processos judiciais e uma das maiores recuperacoes judiciais do pais.

Sob a otica de auditoria de dados, a companhia reportou inicialmente cerca de 20 bilhoes de reais em inconsistencias contabeis — valor posteriormente apurado acima de 25 bilhoes — ligadas principalmente a operacoes de **risco sacado** e lancamentos indevidos de **verbas de propaganda cooperada (VPC)** que reduziam artificialmente os custos.

Quando voce desloca bilhoes de reais de divida financeira ou infla artificialmente o lucro operacional na origem, **todas as porcentagens calculadas em cima desse balanco ficam distorcidas**. A margem operacional parece saudavel e o crescimento percentual parece consistente — nao porque a divisao estava errada, mas porque o numerador e o denominador nao representavam o fluxo economico real.

Codigo nenhum salva um dado adulterado na origem. O papel de um analista de dados ou cientista nao e apenas gerar um grafico bonito — e questionar a base, verificar o denominador, testar o encadeamento e perguntar: *de onde veio esse numero antes de virar porcentagem?*

### [FECHAMENTO]
[OLHAR DIRETO PARA A CAMERA]

Todo este material — os slides, a apostila formal, o codigo-fonte do motor matematico, os testes unitarios, o laboratorio de OCR e este teleprompter — esta disponivel no repositorio aberto aqui na descricao. Baixem, testem com o caderno de voces, quebrem as formulas de proposito e confiram as referencias nos links abaixo.

