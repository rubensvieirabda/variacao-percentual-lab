# ⚡ Referência Rápida — Fórmulas, Tabelas e Âncoras

> Folha de consulta do tema **Variação Percentual**. Teoria completa em `caderno-matematica-para-dados.md`.

---

## 1. Fórmulas principais

### Porcentagem básica

- **Achar a parte** (sabendo total e porcentagem): `Parte = (Total × Porcentagem) ÷ 100`
  - Ex.: 15% de 200 = (200 × 15) ÷ 100 = 30.
- **Achar a porcentagem** (sabendo total e parte): `Porcentagem = (Parte ÷ Total) × 100`
  - Ex.: 80 de 400 = (80 ÷ 400) × 100 = 20%.

### Variação percentual (tema atual)

> **Variação % = (Valor novo − Valor antigo) ÷ Valor antigo × 100**

- Sinal **positivo = aumento**; sinal **negativo = queda/redução**.
- A base da divisão é sempre o **valor antigo** (ponto de partida).
- Checagem: `Valor antigo × (1 + taxa) = Valor novo`.

### Etapas encadeadas e multiplicadores

- Cada etapa usa **o valor que restou** como nova base (nunca o valor original).
- Multiplicador de aumento: `1 + i`; de redução: `1 − i`.
- Aumentar X% e depois reduzir X%: `(1 + i) × (1 − i) = 1 − i²` → resultado sempre abaixo de 1 (queda pequena). Ex.: 1,20 × 0,80 = 0,96 = −4%.

---

## 2. Método A-N-D-X

| Passo | Significado | Atenção |
|---|---|---|
| **A**ntigo | Base de referência | É ele que fica **embaixo** da divisão |
| **N**ovo | Valor atual | |
| **D**iferença | Novo − Antigo | Positivo = aumento; negativo = redução |
| **D**ividir | Diferença ÷ Antigo | Nunca dividir pelo novo |
| **X**100 | Decimal → porcentagem | Escrever com o símbolo `%` |

---

## 3. Tabela de frações → decimal → porcentagem

| Fração | Decimal | % |
|---|---|---|
| 1/2 | 0,50 | 50% |
| 1/3 | 0,333… | 33,3% |
| 1/4 | 0,25 | 25% |
| 1/5 | 0,20 | 20% |
| 3/20 | 0,15 | 15% |
| 1/8 | 0,125 | 12,5% |
| 3/40 | 0,075 | 7,5% |
| 1/10 | 0,10 | 10% |
| 1/20 | 0,05 | 5% |
| 1/100 | 0,01 | 1% |

---

## 4. Âncoras de memorização (decorar primeiro)

| Taxa | Fração | Como calcular na cabeça |
|---|---|---|
| 10% | 1/10 | Divide o total por 10 |
| 20% | 1/5 | Divide por 5 |
| 25% | 1/4 | Divide por 4 |
| 50% | 1/2 | É a metade |
| 75% | 3/4 | A metade mais a metade da metade |
| 100% | O total inteiro | Não muda nada |

Pares de variação para decorar:

- 100 → 120 = **+20%**
- 200 → 180 = **−10%**
- 100 → 150 = **+50%**
- 150 → 100 = **≈ −33%** (voltar de 150 a 100 **não** é −50%, porque a base é 150)

---

## 5. Erros comuns e regra de correção

| Erro comum | Regra que corrige |
|---|---|
| Dividir a diferença pelo valor novo | A base da divisão é sempre o **Antigo** |
| Parar no decimal (0,15) e não responder em % | Depois da divisão, sempre **×100** e escrever `%` |
| Esquecer do sinal da diferença | Negativo = redução; positivo = aumento |
| Em etapas encadeadas, calcular a 2ª % sobre o valor original | Cada etapa usa **o valor que restou** como nova base |
| Aumentar e reduzir a mesma taxa achando que "se anulam" | Bases diferentes → resultado final com leve queda (pegadinha FUVEST) |
| Reportar só a taxa ou só o valor absoluto | Em dados, mostrar os dois: "+12% no trimestre (+1.200 clientes)" |

---

## 6. Aplicação em dados

- **Planilha:** `=(Novo-Antigo)/Antigo` e formatar a célula como porcentagem.
- **Python / pandas:** `(df['novo'] - df['antigo']) / df['antigo'] * 100`.
- **Interpretação de relatórios:** "vendas subiram 12%", "base caiu 3,5%" — sempre verificar qual é a base de comparação.
- **Termos do mundo real:** MoM (mês a mês), YoY (ano a ano), churn (evasão de assinantes), taxa de conversão.

---

## 7. Checklist antes de enviar a resposta

- [ ] Identifiquei qual é o **antigo** e qual é o **novo**?
- [ ] A diferença tem sinal (subi ou desci)?
- [ ] Dividi a diferença **pelo antigo**, não pelo novo?
- [ ] Multipliquei por 100 e escrevi com o símbolo `%`?
- [ ] A checagem fecha? (voltar pela porcentagem e reconstruir o número original)
