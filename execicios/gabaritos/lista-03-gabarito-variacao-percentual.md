# ✅ Gabarito Lista 03 — Variação Percentual: Dados e SaaS

> Resolução comentada da lista `../questoes/lista-03-variacao-percentual.md`.
> Abra somente depois de resolver no caderno.

---

## Resolução do Exercício 1 — E-commerce: **+15% de aumento**

**A-N-D-X:**
1. A — Antigo = 40.000
2. N — Novo = 46.000
3. D — Diferença = 46.000 − 40.000 = **6.000** (positivo → aumento)
4. Divide pelo **antigo**: 6.000 ÷ 40.000
   - Truque dos zeros: corta 3 zeros dos dois lados → 6 ÷ 40
   - Simplifica a fração: 6/40 = 3/20
   - 3 ÷ 20 = **0,15**
5. X 100: 0,15 × 100 = **+15%**

**Conferência de sanidade:** 40.000 × 1,15 = 46.000 ✅

⚠️ Erro comum observado no treino: parar no decimal 0,15 e não multiplicar por 100. A resposta em porcentagem é **15%**, não 0,15.

---

## Resolução do Exercício 2 — Vendas: **−10% de redução**

**A-N-D-X:**
1. A — Antigo = 25.000
2. N — Novo = 22.500
3. D — Diferença = 22.500 − 25.000 = **−2.500** (negativo → redução)
4. Divide pelo **antigo**: 2.500 ÷ 25.000
   - Corta 3 zeros → 2,5 ÷ 25 = 25 ÷ 250
   - Simplifica: 25/250 = 1/10
   - Tabela de frações: **1/10 = 0,10 = 10%**
5. X 100 → **−10%**

**Conferência:** 25.000 × 0,90 = 22.500 ✅ (redução de 10% deixa 90% do valor)

⚠️ Atenção ao sinal: a diferença deu negativa. Por isso a taxa é negativa (queda), mesmo a divisão sendo feita com números positivos.

---

## Resolução do Exercício 3 — Clientes SaaS: **+18% de aumento**

**A-N-D-X:**
1. A — Antigo = 12.500
2. N — Novo = 14.750
3. D — Diferença = 14.750 − 12.500 = **2.250**
4. Divide pelo **antigo**: 2.250 ÷ 12.500
   - Simplifica a fração: 2.250/12.500
   - Divide cima e baixo por 250: 9/50
   - 9 ÷ 50 = **0,18**
5. X 100 → **+18%**

**Conferência:** 12.500 × 1,18 = 14.750 ✅ (12.500 × 0,18 = 2.250)

💡 Por que esse exercício "pega": os dois números não terminam em zero redondo. Por isso a simplificação da fração (9/50) é mais segura do que a divisão direta na cabeça.

---

## Resolução do Exercício 4 — FUVEST: **alternativa (C) −4%**

**Essa é a pegadinha mais cobrada: aumento e redução de MESMA porcentagem NÃO cancelam.**

**Etapa 1 — Janeiro → Fevereiro (a base aqui é R$ 200):**
- Aumento de 20% sobre 200: 200 × 0,20 = R$ 40,00
- Preço de fevereiro = 200 + 40 = **R$ 240,00**

**Etapa 2 — Fevereiro → Março (a base MUDOU! agora é R$ 240):**
- Redução de 20% sobre 240: 240 × 0,20 = R$ 48,00
- Preço de março = 240 − 48 = **R$ 192,00**

**Etapa 3 — Variação total (compara março com o original de janeiro):**
1. A — Antigo = 200
2. N — Novo = 192
3. D — Diferença = 192 − 200 = **−8**
4. 8 ÷ 200 = 8/200 = 4/100 = 0,04
5. X 100 → **−4%**

✅ **Alternativa (C) −4% de redução**

**Por que não é 0% (alternativa A, o erro de 90% dos candidatos)?**
O aumento de 20% foi calculado sobre uma base menor (200), e a redução de 20% sobre uma base maior (240). Como as bases são diferentes, os R$ 40 de aumento não equivalem aos R$ 48 de redução.

**Fórmula curta (multiplicadores):** 1,20 × 0,80 = 0,96 → o final ficou com 96% do original → redução de 4% ✅

---

## Resolução do Exercício 5 — Limpeza de dados: **−40% total (30.000 linhas finais)**

**Regra das etapas encadeadas:** cada porcentagem é aplicada sobre o valor QUE RESTOU na etapa anterior, nunca sobre o valor inicial.

**Etapa 1 — Remoção de duplicatas (base = 50.000):**
- Remove 20%: 50.000 × 0,20 = 10.000 linhas
- Restam: 50.000 − 10.000 = **40.000 linhas**

**Etapa 2 — Remoção de nulos (base AGORA = 40.000):**
- Remove 25% de 40.000: 40.000 × 0,25 = 10.000 linhas
- Restam: 40.000 − 10.000 = **30.000 linhas** → resposta (a)

**Variação total (A-N-D-X, comparando final com o início):**
1. A — Antigo = 50.000
2. N — Novo = 30.000
3. D — Diferença = 30.000 − 50.000 = **−20.000**
4. 20.000 ÷ 50.000 = 2/5 = 0,40
5. X 100 → **−40%** → resposta (b)

**Conferência pelos multiplicadores:** 0,80 × 0,75 = 0,60 → restaram 60% das linhas → redução de 40% ✅

⚠️ Erro clássico aqui: somar as porcentagens (20% + 25% = 45%). Isso está errado, porque a segunda porcentagem incide sobre um valor menor. No resultado real, a queda total foi de **40%**, não 45%.

---

## 📌 Resumo dos erros que a gente vem corrigindo no treino

| Erro comum | Regra que corrige |
|---|---|
| Dividir a diferença pelo valor novo | A base da divisão é sempre o **Antigo** |
| Parar no decimal (0,15) e não responder em % | Depois da divisão, sempre **×100** e escrever o símbolo % |
| Esquecer do sinal da diferença | Negativo = redução; positivo = aumento |
| Em etapas encadeadas, calcular a segunda % sobre o valor original | Cada etapa usa **o valor que restou** como nova base |
| Em aumentos/reduções iguais, achar que "se anulam" | Bases diferentes → resultado final com leve queda (pegadinha FUVEST) |

## 📊 Gabarito rápido

| Exercício | Resultado |
|---|---|
| 1 | +15% (aumento) |
| 2 | −10% (redução) |
| 3 | +18% (aumento) |
| 4 | (C) −4% |
| 5 | a) 30.000 linhas · b) −40% |
