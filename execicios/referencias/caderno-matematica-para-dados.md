# 📘 Caderno de Estudo — Matemática para Análise de Dados
> Ritmo: um tema por vez, com nomes, contexto, truque de memorização e prática por ordem de grandeza.
> Idioma: Português (BR)

---

# 🧭 ESQUEMA PADRÃO DE CADA TEMA (usar em toda a aula)

Toda vez que a gente abrir um assunto novo, ele vem nesta ordem:

1. **De onde veio?** — contexto curto: quando e por que esse conceito apareceu.
2. **Quais são os nomes?** — cada peça da operação, com analogia (como fizemos com dividendo, divisor e quociente).
3. **O que isso resolve no dia a dia?** — aplicações reais, com foco em análise de dados, planilhas e programação.
4. **Âncoras para memorizar** — números pequenos e fáceis que a gente decora primeiro, antes de qualquer conta grande.
5. **Passo a passo da técnica** — a receita, com exemplo resolvido.
6. **Prática por ordem de grandeza** — fáceis → médios → números grandes / quebrados.
7. **Checagem rápida** — como conferir se a resposta faz sentido, sem professor por perto.

---

# ✅ MÓDULO 0 — O que já foi visto (referência rápida)

## 0.1 Partes da divisão

`Dividendo ÷ Divisor = Quociente` (sobra o **Resto**)

- **Dividendo**: o número que vai ser dividido.
- **Divisor**: o número que divide.
- **Quociente**: o resultado.
- **Resto**: o que sobra. Regra de ouro: **o resto sempre é menor que o divisor**.

Fórmula da divisão inteira:

> **Dividendo = Divisor × Quociente inteiro + Resto**

## 0.2 Módulo (operação `mod`)

- `A mod B` = **o resto da divisão inteira de A por B**.
- B (o divisor) é chamado de **módulo** da operação.
- Passo a passo:
  1. Multiplique B por números inteiros até achar o maior valor que **não ultrapassa** A.
  2. Resto = A − (B × quociente).
  3. Confira: o resto tem que ser menor que B.

Exemplo: `38 mod 7 = 3` → 7 × 5 = 35; 38 − 35 = 3.

## 0.3 Porcentagem básica

**Fórmula 1 — achar a parte (sabendo o total e a porcentagem):**

> Parte = (Total × Porcentagem) ÷ 100

Exemplo: 15% de 200 = (200 × 15) ÷ 100 = 30.

**Fórmula 2 — achar a porcentagem (sabendo total e parte):**

> Porcentagem = (Parte ÷ Total) × 100

Exemplo: 80 de 400 = (80 ÷ 400) × 100 = 20%.

> Atenção: `Parte ÷ Total` dá um **número decimal** (0,2). A porcentagem é esse decimal **×100**, ou seja, **20%**. Não responda com 0,2 nem com 200 — essas são formas diferentes da mesma informação.

---

# 🆕 MÓDULO 1 — VARIAÇÃO PERCENTUAL (a taxa de aumento e queda)

## 1.1 De onde veio?

- A porcentagem surgiu no **comércio da Europa (séculos XV–XVI)**: mercadores precisavam calcular juros, descontos e lucros. A expressão italiana *per cento* ("por cem") virou o símbolo **%**.
- A **variação percentual** nasceu da necessidade de comparar dois momentos: "quanto cresceu esse mês em relação ao mês passado?". Hoje é a base de indicadores de inflação (IPCA), taxa Selic, crescimento de vendas, crescimento de usuários e churn nas empresas de dados.

## 1.2 Os nomes das peças

Exemplo: a receita saiu de R$ 600 para R$ 480.

| Nome | Também chamado | No exemplo |
|---|---|---|
| **Valor antigo** | valor base, referência, ponto de partida | 600 |
| **Valor novo** | valor atual, comparado | 480 |
| **Variação absoluta** | diferença em números reais (novo − antigo) | 480 − 600 = −120 |
| **Variação percentual** | a taxa, em % | −20% |

Sinal: **positivo = aumento**, **negativo = queda/redução**.

## 1.3 O que isso resolve na análise de dados?

1. **Crescimento mês a mês (MoM) e ano a ano (YoY)** de receita, usuários, acessos.
2. **Taxa de conversão e evasão (churn)** entre duas campanhas ou períodos.
3. **Planilhas**: `=(B2-A2)/A2` e formatar a célula como porcentagem.
4. **Python / pandas**: `(df['novo'] - df['antigo']) / df['antigo'] * 100`.
5. **Interpretar relatórios**: "vendas subiram 12%", "base caiu 3,5%" — saber se isso é pouco ou muito.

## 1.4 Âncoras para memorizar (decorar estes números primeiro)

| Taxa | Fração | Como calcular na cabeça |
|---|---|---|
| 10% | 1/10 | divide o total por 10 |
| 20% | 1/5 | divide por 5 |
| 25% | 1/4 | divide por 4 |
| 50% | 1/2 | é a metade |
| 75% | 3/4 | a metade mais a metade da metade |
| 100% | o total inteiro | não muda nada |

Âncoras de variação (decorar os pares):

- 100 → 120 = **+20%**
- 200 → 180 = **−10%**
- 100 → 150 = **+50%**
- 150 → 100 = **≈ −33%** (importante: voltar de 150 a 100 **não** é −50%, porque a base é 150)

## 1.5 Passo a passo da técnica

**Fórmula:**

> **Variação % = (Valor novo − Valor antigo) ÷ Valor antigo × 100**

**Truque mnemônico — A-N-D:**

- **A**ntigo = a **base** (é por ele que a gente divide, sempre!)
- **N**ovo = o valor atual
- **D**iferença = novo − antigo

Frase-guia: *"A mudança é comparada com o **ponto de partida**."*

**Exemplo resolvido — 600 → 480 (o exercício que ficou pendente):**

1. Antigo = 600 | Novo = 480
2. Diferença = 480 − 600 = **−120** (sinal negativo = queda)
3. Divide pela base antiga: 120 ÷ 600 = **0,2**
4. Multiplica por 100: **20% de redução** ✅
5. Checagem de sanidade: 20% de 600 = 120; 600 − 120 = 480. Bateu.

**Exemplo 300 → 390:**

1. Diferença = 90
2. 90 ÷ 300 = 0,3
3. ×100 = **+30% de aumento** ✅

## 1.6 Erros comuns (e como se corrigir)

1. **Parar no decimal**: 0,2 não é a resposta final; a porcentagem é **20%**.
2. **Dividir pelo valor novo**: a base é sempre o valor **antigo** (ponto de partida).
3. **Esquecer do sinal**: diferença negativa = queda.
4. **Confundir tamanho da base**: 50% de 100 = 50; 50% de 200 = 100. A porcentagem depende do tamanho da base.

## 1.7 Prática por ordem de grandeza

**Nível fácil (números redondos, base 100/200):**

1. 100 → 130
2. 200 → 190
3. 100 → 160

**Nível médio:**

4. 600 → 480
5. 300 → 390
6. 400 → 460

**Nível grandeza alta / quebrada:**

7. 12.500 → 15.000
8. 8.400 → 7.980
9. 25.000 → 21.250

## 1.8 Gabarito

1. +30%
2. −5%
3. +60%
4. −20%
5. +30%
6. +15%
7. +20%
8. −5%
9. −15%

## 1.9 Checklist de conferência antes de enviar a resposta

- [ ] Identifiquei qual é o **antigo** e qual é o **novo**?
- [ ] A diferença tem sinal (subi ou desci)?
- [ ] Dividi a diferença **pelo antigo**, não pelo novo?
- [ ] Multipliquei por 100 e escrevi com o símbolo %?
- [ ] A checagem fecha? (voltar pela porcentagem e reconstruir o número original)

---

# 📌 Próximos temas na fila
- Potenciação e expoente (base × expoente)
- Frações: numerador e denominador, operações básicas
- Média, mediana e moda (primeiras métricas estatísticas)
