# Modulo 1 — Variacao Percentual: Fundamentacao Matematica, Estatistica e Aplicacoes

## 1. Contexto Historico e Epistemologico

A representacao em centesimos nasceu na pratica mercantil europeia entre os seculos XV e XVI, sobretudo nas cidades-estado italianas (Veneza, Florenca e Genova). Comerciantes precisavam padronizar calculos de juros, descontos, impostos e margens comerciais em uma escala comum de base 100. A locucao italiana *per cento* ("por cem") foi abreviada progressivamente em livros-razao manuscritos (`p cento` -> `p c°` -> `0/0` -> `%`).

Marcos historicos fundamentais:

- **Luca Pacioli (1494):** em *Summa de arithmetica, geometria, proportioni et proportionalita*, sistematizou o calculo mercantil, as proporcoes comerciais e o metodo das partidas dobradas.
- **Simon Stevin (1585):** popularizou o sistema decimal (*De Thiende*) e publicou tabelas sistematicas de juros compostos.
- **Jacob Bernoulli (1683) e Leonhard Euler (sec. XVIII):** ao estudar capitalizacao continua de taxas percentuais, Bernoulli descobriu o limite fundamental $\lim_{n \to \infty} (1 + 1/n)^n = e$, conectando taxas discretas ao calculo exponencial e logaritmico.
- **Etienne Laspeyres (1871), Hermann Paasche (1874) e Irving Fisher (1922):** estabeleceram a Teoria dos Numeros-Indices, base metodologica dos indices modernos de inflacao (como o IPCA do IBGE).

---

## 2. Formalismo Matematico

Sejam $V_0 \in \mathbb{R}$ o estado inicial (base em $t-1$) e $V_1 \in \mathbb{R}$ o estado final (em $t$).

### 2.1 Variacao Absoluta, Relativa e Fator Multiplicativo

$$\Delta V = V_1 - V_0$$

Para $V_0 > 0$:

$$r = \frac{V_1 - V_0}{V_0} = \frac{V_1}{V_0} - 1, \qquad r_{\%} = 100 \cdot r$$

$$F = 1 + r = \frac{V_1}{V_0} \implies V_1 = V_0 \cdot F$$

**Restricoes de dominio (furos comuns a evitar):**
1. **Base nula ($V_0 = 0$):** a razao $r$ e matematicamente indefinida.
2. **Base negativa ($V_0 < 0$):** a formula algebrica direta inverte o sinal da variacao. Exemplo: lucro passando de $-100$ para $+50$ produz $(50 - (-100))/(-100) = -1,50$, o que gera interpretacao absurda se lido como "queda de 150%".

### 2.2 Assimetria Multiplicativa

Aplicar um aumento de $p$ ($p > 0$) seguido de uma queda de $p$ (ou vice-versa) **sempre** produz perda liquida:

$$V_2 = V_0 (1 + p)(1 - p) = V_0 (1 - p^2) < V_0$$

Para recuperar exatamente o valor inicial $V_0$ apos uma queda de magnitude $p \in (0, 1)$, exige-se:

$$(1 - p)(1 + r_{\text{rec}}) = 1 \implies r_{\text{rec}} = \frac{p}{1 - p}$$

### 2.3 Encadeamento de Taxas e Desigualdade MA >= MG

Dada uma sequencia de $n$ variacoes $r_1, r_2, \dots, r_n > -1$, o retorno acumulado composto e:

$$R_{\text{acum}} = \left(\prod_{t=1}^{n} (1 + r_t)\right) - 1$$

A taxa media composta efetiva por periodo (**CAGR** ou media geometrica dos fatores menos 1) e:

$$\bar{r}_G = \left(\frac{V_n}{V_0}\right)^{1/n} - 1 = \left(\prod_{t=1}^{n} (1 + r_t)\right)^{1/n} - 1$$

Pela desigualdade entre Media Aritmetica e Media Geometrica (MA $\ge$ MG), com igualdade apenas se todas as taxas forem identicas:

$$\bar{r}_A = \frac{1}{n}\sum_{t=1}^{n} r_t \ge \bar{r}_G$$

A diferenca $\bar{r}_A - \bar{r}_G \approx \frac{\sigma^2}{2}$ e conhecida em financas quantitativas como **arrasto de volatilidade** (*volatility drag*).

### 2.4 Retorno Logaritmico (Taxa Continua)

Para $V_0, V_1 > 0$, define-se o retorno continuamente composto (log-retorno):

$$r_{\log} = \ln\left(\frac{V_1}{V_0}\right) = \ln(V_1) - \ln(V_0)$$

Propriedades estruturais usadas em econometria e series temporais (Box & Jenkins):
- **Aditividade temporal exata:** $\sum_{t=1}^{n} \ln(V_t / V_{t-1}) = \ln(V_n / V_0)$.
- **Simetria perfeita:** uma queda de $-\delta$ seguida de alta de $+\delta$ em escala logaritmica soma exatamente zero.
- **Aproximacao linear (Serie de Taylor):** $\ln(1 + r) = r - \frac{r^2}{2} + \frac{r^3}{3} - \cdots \approx r$ quando $|r|$ e pequeno.

---

## 3. Pontos Percentuais (p.p.) vs. Variacao Percentual (%)

Quando a propria grandeza observada ja e uma taxa (ex.: Taxa Selic passando de $10{,}50\%$ para $12{,}25\%$):

- **Variacao em pontos percentuais (diferenca absoluta):** $12{,}25 - 10{,}50 = +1{,}75\text{ p.p.}$ (ou $+175\text{ bps}$, *basis points*).
- **Variacao percentual relativa:** $\frac{12{,}25 - 10{,}50}{10{,}50} \approx +16{,}67\%$.

---

## 4. Indicadores Atuais Baseados em Variacao Percentual

| Dominio | Indicador | Definicao Operacional |
| :--- | :--- | :--- |
| **Macroeconomia (BR)** | IPCA / INPC (IBGE) | Variacao do indice de precos ao consumidor via formula de Laspeyres encadeada (mensal e acumulada em 12 meses). |
| **Politica Monetaria** | Taxa Selic (BCB) | Taxa basica de juros anualizada; ajustes medidos em p.p. ou pontos-base (bps). |
| **Atividade Economica** | PIB / IBC-Br | Variacao real trimestre contra trimestre (QoQ) e ano contra ano (YoY). |
| **Dados & Produto** | MoM, QoQ, YoY, YTD | Taxas de crescimento comparativas por janela de calendario. |
| **SaaS & Assinaturas** | Churn Rate | Proporcao de clientes ou receita recorrente (MRR) cancelada sobre a base inicial do periodo. |
| **SaaS & Assinaturas** | GRR e NRR | Retencao bruta (sem expansao, teto 100%) e retencao liquida (inclui expansao/upsell). |
| **Bioestatistica / Saude** | Taxa de Crescimento ($r$) e $\log_2\text{FC}$ | Variacao proporcional de incidencia epidemiologica e razao logaritmica de expressao genica. |
