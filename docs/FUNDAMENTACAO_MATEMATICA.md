# Módulo 1 — Variação Percentual: Fundamentação Matemática, Estatística e Aplicações

## 1. Contexto Histórico e Epistemologico

A representação em centesimos nasceu na prática mercantil europeia entre os séculos XV e XVI, sobretudo nas cidades-estado italianas (Veneza, Florenca e Genova). Comerciantes precisavam padronizar calculos de juros, descontos, impostos e margens comerciais em uma escala comum de base 100. A locução italiana *per cento* ("por cem") foi abreviada progressivamente em livros-razao manuscritos (`p cento` -> `p c°` -> `0/0` -> `%`).

Marcos historicos fundamentais:

- **Luca Pacioli (1494):** em *Summa de aritmética, geometria, proportioni et proportionalita*, sistematizou o cálculo mercantil, as proporções comerciais e o método das partidas dobradas.
- **Simon Stevin (1585):** popularizou o sistema decimal (*De Thiende*) e publicou tabelas sistematicas de juros compostos.
- **Jacob Bernoulli (1683) e Leonhard Euler (sec. XVIII):** ao estudar capitalização continua de taxas percentuais, Bernoulli descobriu o limite fundamental $\lim_{n \to \infty} (1 + 1/n)^n = e$, conectando taxas discretas ao cálculo exponencial e logarítmico.
- **Etienne Laspeyres (1871), Hermann Paasche (1874) e Irving Fisher (1922):** estabeleceram a Teoria dos Números-Índices, base metodologica dos índices modernos de inflação (como o IPCA do IBGE).

---

## 2. Formalismo Matemático

Sejam $V_0 \in \mathbb{R}$ o estado inicial (base em $t-1$) e $V_1 \in \mathbb{R}$ o estado final (em $t$).

### 2.1 Variação Absoluta, Relativa e Fator Multiplicativo

$$\Delta V = V_1 - V_0$$

Para $V_0 > 0$:

$$r = \frac{V_1 - V_0}{V_0} = \frac{V_1}{V_0} - 1, \qquad r_{\%} = 100 \cdot r$$

$$F = 1 + r = \frac{V_1}{V_0} \implies V_1 = V_0 \cdot F$$

**Restrições de domínio (furos comuns a evitar):**
1. **Base nula ($V_0 = 0$):** a razao $r$ é matematicamente indefinida.
2. **Base negativa ($V_0 < 0$):** a fórmula algébrica direta inverte o sinal da variação. Exemplo: lucro passando de $-100$ para $+50$ produz $(50 - (-100))/(-100) = -1,50$, o que gera interpretação absurda se lido como "queda de 150%".

### 2.2 Assimetria Multiplicativa

Aplicar um aumento de $p$ ($p > 0$) seguido de uma queda de $p$ (ou vice-versa) **sempre** produz perda líquida:

$$V_2 = V_0 (1 + p)(1 - p) = V_0 (1 - p^2) < V_0$$

Para recuperar exatamente o valor inicial $V_0$ apos uma queda de magnitude $p \in (0, 1)$, exige-se:

$$(1 - p)(1 + r_{\text{rec}}) = 1 \implies r_{\text{rec}} = \frac{p}{1 - p}$$

### 2.3 Encadeamento de Taxas e Desigualdade MA >= MG

Dada uma sequência de $n$ variações $r_1, r_2, \dots, r_n > -1$, o retorno acumulado composto e:

$$R_{\text{acum}} = \left(\prod_{t=1}^{n} (1 + r_t)\right) - 1$$

A taxa média composta efetiva por período (**CAGR** ou média geométrica dos fatores menos 1) e:

$$\bar{r}_G = \left(\frac{V_n}{V_0}\right)^{1/n} - 1 = \left(\prod_{t=1}^{n} (1 + r_t)\right)^{1/n} - 1$$

Pela desigualdade entre Média Aritmética e Média Geométrica (MA $\ge$ MG), com igualdade apenas se todas as taxas forem identicas:

$$\bar{r}_A = \frac{1}{n}\sum_{t=1}^{n} r_t \ge \bar{r}_G$$

A diferença $\bar{r}_A - \bar{r}_G \approx \frac{\sigma^2}{2}$ e conhecida em finanças quantitativas como **arrasto de volatilidade** (*volatility drag*).

### 2.4 Retorno Logarítmico (Taxa Continua)

Para $V_0, V_1 > 0$, define-se o retorno continuamente composto (log-retorno):

$$r_{\log} = \ln\left(\frac{V_1}{V_0}\right) = \ln(V_1) - \ln(V_0)$$

Propriedades estruturais usadas em econometria e séries temporais (Box & Jenkins):
- **Aditividade temporal exata:** $\sum_{t=1}^{n} \ln(V_t / V_{t-1}) = \ln(V_n / V_0)$.
- **Simetria perfeita:** uma queda de $-\delta$ seguida de alta de $+\delta$ em escala logarítmica soma exatamente zero.
- **Aproximação linear (Série de Taylor):** $\ln(1 + r) = r - \frac{r^2}{2} + \frac{r^3}{3} - \cdots \approx r$ quando $|r|$ e pequeno.

---

## 3. Pontos Percentuais (p.p.) vs. Variação Percentual (%)

Quando a propria grandeza observada já e uma taxa (ex.: Taxa Selic passando de $10{,}50\%$ para $12{,}25\%$):

- **Variação em pontos percentuais (diferença absoluta):** $12{,}25 - 10{,}50 = +1{,}75\text{ p.p.}$ (ou $+175\text{ bps}$, *basis points*).
- **Variação percentual relativa:** $\frac{12{,}25 - 10{,}50}{10{,}50} \approx +16{,}67\%$.

---

## 4. Indicadores Atuais Baseados em Variação Percentual

| Domínio | Indicador | Definição Operacional |
| :--- | :--- | :--- |
| **Macroeconomia (BR)** | IPCA / INPC (IBGE) | Variação do índice de preços ao consumidor via fórmula de Laspeyres encadeada (mensal e acumulada em 12 meses). |
| **Política Monetária** | Taxa Selic (BCB) | Taxa básica de juros anualizada; ajustes medidos em p.p. ou pontos-base (bps). |
| **Atividade Econômica** | PIB / IBC-Br | Variação real trimestre contra trimestre (QoQ) e ano contra ano (YoY). |
| **Dados & Produto** | MoM, QoQ, YoY, YTD | Taxas de crescimento comparativas por janela de calendario. |
| **SaaS & Assinaturas** | Churn Rate | Proporção de clientes ou receita recorrente (MRR) cancelada sobre a base inicial do período. |
| **SaaS & Assinaturas** | GRR e NRR | Retenção bruta (sem expansão, teto 100%) e retenção líquida (inclui expansão/upsell). |
| **Bioestatística / Saúde** | Taxa de Crescimento ($r$) e $\log_2\text{FC}$ | Variação proporcional de incidência epidemiologica e razao logarítmica de expressão genica. |
