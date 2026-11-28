# 📚 Pasta de Referências

Teoria, fórmulas e tabelas de apoio. Consulte antes de começar uma lista e sempre que esquecer uma regra.

## Arquivos atuais

| Arquivo | Conteúdo |
|---|---|
| `caderno-matematica-para-dados.md` | Caderno de estudo: divisão, módulo, porcentagem básica e variação percentual (contexto, nomes das peças, passo a passo, erros comuns, checklist) |
| `referencia-rapida-formulas-e-tabelas.md` | Folha de consulta: fórmula da variação percentual, tabela de frações → decimais → %, âncoras de memorização e erros comuns |

## Fórmula central (Variação Percentual)

> **Variação % = (Valor novo − Valor antigo) ÷ Valor antigo × 100**

- Sinal positivo = aumento; sinal negativo = queda/redução.
- A base da divisão é sempre o **valor antigo** (ponto de partida).
- Em etapas encadeadas, cada porcentagem incide sobre **o valor que restou** na etapa anterior.

## Aplicação prática

- Planilha: `=(Novo-Antigo)/Antigo` e formatar a célula como porcentagem.
- Python / pandas: `(df['novo'] - df['antigo']) / df['antigo'] * 100`.
- Em relatórios, declare sempre a base: "variação de abril frente a março" (a base é março).
