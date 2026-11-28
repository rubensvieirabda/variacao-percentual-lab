# Roteiro do Teleprompter — Aula 01 (Módulo 1: Variação Percentual)

Roteiro completo em Markdown, sincronizado com os 9 slides da apresentação.
Use-o no **Teleprompter Studio** (`teleprompter.html`) por meio do botao *Roteiro > Importar*
ou restaure o roteiro padrão com *Roteiro > Restaurar Roteiro Original*.

Convenções: `### [TÍTULO — SLIDE N]` marca seções e gatilhos de slide;
`[DEIXA DE CÂMERA]` são instruções não faladas; `**palavras**` recebem enfase.

---

### [ABERTURA — SLIDE 1]
[SEGURANDO UMA FOLHA DE CADERNO COM ANOTAÇÕES A MÃO]

Olá, turma. Antes de olhar para qualquer fórmula na tela, olhem para este papel aqui na minha mão. São números escritos a caneta, do jeito que a gente anota numa reunião, num caderno de campo ou num fechamento de mês.

No final desta aula, nós vamos fotografar um manuscrito como este, rodar um código leve em JavaScript direto no navegador e deixar o nosso próprio sistema auditar se o crescimento escrito no papel é real — ou se é uma ilusão matemática.

[MOSTRAR SLIDE 1]

Este é o **Módulo 1: Variação Percentual** — a taxa de aumento e queda. Muita gente acha que porcentagem é "conta de escola" ou regra de três básica. Mas é exatamente na variação percentual que nascem alguns dos erros mais caros em finanças, em análise de dados, em saúde pública e até em balanços de grandes empresas. Hoje nós vamos dominar esse conceito pela raiz, sem furos.

### [ATO 1: A INVENÇÃO — SLIDE 2]
[AVANCAR PARA SLIDE 2]

De onde veio isso? A porcentagem não nasceu dentro de uma sala de aula abstrata. Ela nasceu da dor de cabeça real de comerciantes na Europa entre os séculos XV e XVI, especialmente nas cidades-estado italianas como Veneza, Florença e Gênova.

Cada cidade tinha sua própria moeda, seu próprio peso e suas próprias regras de câmbio. Para calcular juros, descontos e lucros sem enlouquecer, os mercadores adotaram uma escala comum: a base 100. Em italiano, *per cento* — "por cem". Nos livros-razão manuscritos da época, de tanto abreviar *per cento* rápido a pena, o texto foi virando um traço com dois zeros até chegar ao símbolo **%** que usamos hoje.

Dois nomes ajudam a ancorar essa história: **Luca Pacioli**, que em 1494 publicou a *Summa de aritmética* e sistematizou a contabilidade moderna com o método das partidas dobradas; e **Simon Stevin**, que em 1585 popularizou as frações decimais e as tabelas de juros compostos.

Quando esses registros passaram a comparar dois momentos no tempo — "quanto vendi este mês em relação ao mês passado?" — nasceu a **variação percentual**. O grande salto conceitual foi criar uma régua sem unidade: ela permite comparar o crescimento de uma padaria de bairro com o de uma multinacional na mesma linguagem.

### [ANATOMIA E DOMÍNIO — SLIDE 3]
[AVANCAR PARA SLIDE 3]

Agora vamos colocar a fórmula na mesa de cirurgia.

Temos dois estados: o valor inicial **V0**, que é a nossa base de comparação, e o valor final **V1**.

Primeiro, existe a **variação absoluta**: Delta V = V1 - V0. Ela carrega a unidade do problema — reais, clientes, pacientes, litros.

Segundo, existe a **variação relativa**: r = (V1 - V0) / V0. Ela é adimensional. Passar de 10 para 12 é passar de 10 mil para 12 mil gera exatamente a mesma taxa: +20%.

E guardem este terceiro elemento, porque ele é o protagonista real de tudo o que vem pela frente: o **fator multiplicativo**, F = 1 + r = V1 / V0. Subir 20% significa multiplicar por 1,20. Cair 20% significa multiplicar por 0,80.

[PAUSA — OLHAR DIRETO PARA A CÂMERA]

Mas atenção às fronteiras onde a fórmula quebra — e onde muito relatório corporativo erra feio:

Primeiro furo: **base igual a zero (V0 = 0)**. Se uma startup faturou zero reais no mês passado e 50 mil neste mês, qual foi o crescimento percentual? Não existe. É divisão por zero, matematicamente indefinida. Nesse caso, você reporta variação absoluta ou compara contra uma meta, nunca inventa "crescimento infinito".

Segundo furo: **base negativa (V0 < 0)**. Se um negócio sai de um prejuízo de menos 100 mil para um lucro de mais 50 mil, aplicar a fórmula algébrica cegamente dá menos 150%. Ler isso como "queda de 150%" é um absurdo lógico. Toda vez que a base cruza o zero, a interpretação exige cuidado explícito.

### [ATO 2: O CONFLITO — SLIDE 4]
[AVANCAR PARA SLIDE 4]

Agora vem o ponto em que a nossa intuição costuma nos trair — mesmo quando todos os números são positivos e comportados.

Respondam mentalmente antes de olhar a resposta: se uma ação, um fundo ou o faturamento de uma loja **cai 50%** em um mês e **sobe 50%** no mês seguinte, voltamos ao zero a zero?

[PAUSA DE 3 SEGUNDOS]

Não. De jeito nenhum.

Se você tem 100 reais e perde 50%, cai para 50 reais. No mês seguinte, quando sobe 50%, esse percentual incide sobre a nova base de 50 — você ganha só 25 reais e termina com 75. Você ainda está 25% no prejuízo.

A prova algébrica cabe em uma linha: **(1 - r) vezes (1 + r) = 1 - r ao quadrado**. Como r ao quadrado é sempre positivo para qualquer variação diferente de zero, subir e cair a mesma porcentagem **sempre** destrói valor.

Olhem a assimetria da recuperação: para zerar uma queda de 10%, você precisa subir 11,11%. Para zerar uma queda de 20%, precisa de 25%. Para recuperar uma queda de 50%, precisa dobrar o capital — mais 100%. E se perder 80%, precisa subir 400% só para voltar ao ponto de partida.

Por isso, em finanças e em dados, o mundo não é linear. Ele é multiplicativo.

### [ARMADILHAS DE MIDIA E RELATORIOS — SLIDE 5]
[AVANCAR PARA SLIDE 5]

Esse mesmo vício do cérebro linear aparece toda semana em manchetes econômicas e apresentações executivas. Há dois erros clássicos que vocês nunca mais podem cometer.

O primeiro é confundir **pontos percentuais (p.p.)** com **variação percentual (%)**. Imaginem a Taxa Selic saindo de 10,50% para 12,25% ao ano. Dizer que "a Selic subiu 1,75%" está tecnicamente errado. A diferença absoluta entre duas taxas já expressas em porcentagem é de **+1,75 ponto percentual** — ou 175 *basis points*. Em termos relativos, o juro nominal saltou de 10,50 para 12,25: isso representa um aumento relativo de **+16,67%** no custo do juro. Percebem a diferença de impacto entre falar "+1,75 p.p." e "+16,67%"?

O segundo erro é **somar taxas sequenciais**. Três meses seguidos de inflação de 10% não acumulam 30%. Como o segundo mês incide sobre um preço já inflacionado, multiplicamos os fatores: 1,10 vezes 1,10 vezes 1,10 menos 1, que dá **33,10%**. Aqueles 3,10 pontos percentuais extras são o efeito do encadeamento composto. Em inflação e juros, nunca se somam taxas simples: multiplicam-se fatores.

### [A RESOLUÇÃO MATEMÁTICA — SLIDE 6]
[AVANCAR PARA SLIDE 6]

Então, se somar taxas simples distorce a realidade e a média aritmética engana quando há oscilação, como estatísticos e econometristas resumem séries longas com rigor?

Com duas ferramentas fundamentais.

A primeira é o **CAGR** — a taxa composta efetiva por período, que nada mais é do que a **Média Geométrica** dos fatores menos 1. Existe um teorema clássico da matemática chamado desigualdade entre Média Aritmética e Média Geométrica (MA >= MG). Sempre que uma série oscila, a média aritmética das taxas mensais é maior que o crescimento composto real. Essa diferença tem até nome em finanças quantitativas: **arrasto de volatilidade**, ou *volatility drag*, aproximado por sigma ao quadrado sobre 2. Quanto mais um negócio oscila, mais a média simples maquia a realidade para cima.

A segunda ferramenta é o **Log-Retorno**, ou retorno contínuo: r_log = ln(V_t / V_{t-1}). O logaritmo faz duas mágicas de engenharia matemática. Primeiro, transforma multiplicação em soma exata: somar todos os log-retornos mensais devolve exatamente o log-retorno do período inteiro. Segundo, devolve a simetria: cair pela metade da ln(0,5), cerca de -0,6931; dobrar de volta da ln(2), +0,6931. Soma zero. E, pela Série de Taylor, quando a variação é pequena — abaixo de 5% — o log-retorno é quase idêntico a variação percentual simples.

### [ATO 3: INDICADORES ATUAIS — SLIDE 7]
[AVANCAR PARA SLIDE 7]

Onde toda essa matemática está rodando hoje, neste exato momento? Em três grandes painéis:

Na **macroeconomia brasileira**: o **IPCA e o INPC** do IBGE usam encadeamento multiplicativo de um índice de preços baseado em cesta fixa; a **Taxa Selic** do Banco Central é comunicada em pontos percentuais e pontos-base; o **PIB** e o **IBC-Br** são lidos em variação trimestre contra trimestre dessazonalizada (QoQ) e ano contra ano (YoY).

Nas **empresas de tecnologia e dados**: o vocabulário diário é **MoM, QoQ, YoY e YTD**, além das métricas de sobrevivência de receita recorrente — **Churn Rate** (a taxa de cancelamento), **GRR** (Retenção Bruta de Receita, que nunca passa de 100%) e **NRR** (Retenção Líquida, que soma o *upsell* e mostra se a base atual cresce sozinha mesmo sem clientes novos).

E na **ciência, saúde e bioinformática**: a mesma álgebra rege a taxa de crescimento proporcional de casos em surtos epidemiológicos e o *Fold-Change* (log2FC) em análise de expressão gênica. Muda o jaleco, mas a equação é a mesma.

### [REFERÊNCIAS E LINHAGEM TEÓRICA — SLIDE 8]
[AVANCAR PARA SLIDE 8]

Para ninguém nunca mais reduzir este tema a "continha simples", olhem o peso da linhagem teórica por trás dele:

**Luca Pacioli** (1494) estruturou a álgebra mercantil; **Jacob Bernoulli** (1683) e **Leonhard Euler** levaram a capitalização de taxas percentuais ao limite contínuo e descobriram o número *e*; no século XIX e início do século XX, **Étienne Laspeyres**, **Hermann Paasche** e **Irving Fisher** criaram a Teoria dos Números-Índices — que sustenta até hoje os manuais do IBGE para medir o IPCA; e, em 1970, **George Box e Gwilym Jenkins** consolidaram a diferenciação logarítmica como padrão na modelagem moderna de séries temporais.

### [PRÁTICA AO VIVO — SLIDE 9 + LABORATÓRIO OCR]
[AVANCAR PARA SLIDE 9]

E agora nós fechamos o ciclo completo. Começamos a história com livros-razão escritos a mão no século XV. Vamos pegar uma folha escrita a mão hoje e auditar os números em tempo real usando um laboratório estático feito para rodar no GitHub Pages — sem servidor, sem custo de nuvem e sem enviar a foto para terceiros.

O fluxo tem quatro estágios: a foto entra no **Canvas** e passa por um pipeline leve de Visão Computacional em JavaScript puro com binarização adaptativa de **Bradley-Roth**; o **Tesseract.js em WebAssembly** lê o texto dentro de um *Web Worker*; nosso parser corrige ruídos típicos de letra manuscrita; e entramos na etapa mais importante de todas: o **Human-in-the-Loop**. Nenhum analista de dados sério confia cegamente na leitura automática sem auditar a entrada antes de rodar o modelo.

[TROCAR TELA PARA O LABORATÓRIO OCR - index.html]
[GERAR AMOSTRA OU FOTOGRAFAR PAPEL E AJUSTAR SLIDER BRADLEY-ROTH]
[CLICAR EM EXECUTAR OCR E AGUARDAR EXTRAÇÃO]

O sistema extraiu a série, jogou no editor revisável e já plotou o gráfico vetorial, a tabela de transições, o CAGR, o arrasto de volatilidade e a prova de aditividade do log-retorno.

### [AUDITORIA: ERRO PROPOSITAL E CONTAS MAQUIADAS]
[MANTER TELA NO LABORATÓRIO — SEÇÃO 2 E SEÇÃO 3]

Agora eu quero fazer um experimento proposital com vocês. Vamos "sabotar" os dados de entrada aqui ao vivo para ver o que o nosso sistema acusa — e conectar isso a um problema muito real do mercado corporativo.

[EXPERIMENTO 1: DIGITAR V0 = 0 E V1 = 50000; DEPOIS V0 = -100 E V1 = 50]

Observem o alerta amarelo imediato na tela. Quando a base é zero, o sistema trava o percentual e recusa inventar taxa. Quando a base é negativa, ele avisa que a fórmula algébrica padrão inverte o sinal intuitivo.

[EXPERIMENTO 2: NA SÉRIE, DIGITAR T0: 100 / T1: 150 / T2: 75 E CALCULAR]

Olhem para estes três números: 100, depois 150 (+50%), depois 75 (-50%). Se alguém apresentar apenas a **média aritmética das variações**, aparece **0,00%** — parece que o negócio ficou estável. Mas olhem o **CAGR real** e a **variação total** que o nosso motor acusou: queda real acumulada de **-25%**, taxa composta de **-13,40% por período**, e um **arrasto de volatilidade de +13,40 pontos percentuais**.

[PAUSA — TOM SÉRIO E ANALÍTICO]

Por que isso importa tanto fora da sala de aula? Porque números percentuais e projeções corporativas podem ser **maquiados** de duas formas: manipulando o método estatístico ou, mais grave ainda, **alterando a integridade contábil da própria base (V0 e V1)**.

Um exemplo público e emblemático no Brasil foi o caso da **Americanas S.A.** (Lojas Americanas), que veio a tona em janeiro de 2023 e gerou investigações públicas da CVM, processos judiciais e uma das maiores recuperações judiciais do país.

Sob a ótica de auditoria de dados, a companhia reportou inicialmente cerca de 20 bilhões de reais em inconsistências contábeis — valor posteriormente apurado acima de 25 bilhões — ligadas principalmente a operações de **risco sacado** e lançamentos indevidos de **verbas de propaganda cooperada (VPC)** que reduziam artificialmente os custos.

Quando você desloca bilhões de reais de dívida financeira ou infla artificialmente o lucro operacional na origem, **todas as porcentagens calculadas em cima desse balanço ficam distorcidas**. A margem operacional parece saudável e o crescimento percentual parece consistente — não porque a divisão estava errada, mas porque o numerador e o denominador não representavam o fluxo econômico real.

Código nenhum salva um dado adulterado na origem. O papel de um analista de dados ou cientista não é apenas gerar um gráfico bonito — é questionar a base, verificar o denominador, testar o encadeamento e perguntar: *de onde veio esse número antes de virar porcentagem?*

### [FECHAMENTO]
[OLHAR DIRETO PARA A CÂMERA]

Todo este material — os slides, a apostila formal, o código-fonte do motor matemático, os testes unitários, o laboratório de OCR e este teleprompter — está disponível no repositório aberto aqui na descrição. Baixem, testem com o caderno de vocês, quebrem as fórmulas de propósito e confiram as referências nos links abaixo.

