/**
 * Parser e Sanitizador de Texto OCR para Manuscritos Numéricos (pt-BR / Internacional)
 * Extrai pares (V0, V1) ou séries temporais rotuladas a partir de texto bruto do OCR.
 */

/**
 * Normaliza erros típicos de reconhecimento de dígitos manuscritos quando o token
 * apresenta perfil predominantemente numérico.
 * Ex.: "1.2O0,50" -> "1.200,50", "l450" -> "1450", "8S,4" -> "85,4".
 *
 * @param {string} token
 * @returns {string}
 */
export function repairNumericToken(token) {
  const clean = token.trim();
  const digitCount = (clean.match(/\d/g) || []).length;
  if (digitCount === 0) return clean;

  // Não altera tokens com palavras reais (letras não-ambíguas ou sequência de minúsculas como "Sob1")
  const allAlpha = clean.match(/[A-Za-z]/g) || [];
  const nonAmbiguousAlpha = allAlpha.filter((ch) => !/[OoQqIlSsZzBb]/.test(ch)).length;
  if (nonAmbiguousAlpha > 0 || /[a-z]{2,}/.test(clean)) return clean;

  const alphaLetters = allAlpha.length;
  if (alphaLetters > digitCount && !/^\d[\d.,OIlSZB]*$/.test(clean)) return clean;

  return clean
    .replace(/[OoQq]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/[Ss]/g, '5')
    .replace(/[Zz]/g, '2')
    .replace(/[Bb]/g, '8');
}

/**
 * Converte string numérica pt-BR ("1.250,45") ou en-US ("1,250.45") em Number.
 * Retorna null se invalida.
 *
 * @param {string} raw
 * @returns {number|null}
 */
export function parseLocalizedNumber(raw) {
  if (typeof raw !== 'string') return null;
  let s = repairNumericToken(raw)
    .replace(/R\$/gi, '')
    .replace(/%/g, '')
    .replace(/\s+/g, '')
    .replace(/[^0-9.,+-]/g, '');

  if (!s || !/\d/.test(s)) return null;

  const hasComma = s.includes(',');
  const hasDot = s.includes('.');

  if (hasComma && hasDot) {
    // O ultimo separador indica o separador decimal
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      // Padrão pt-BR: 1.250,50
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // Padrão en-US: 1,250.50
      s = s.replace(/,/g, '');
    }
  } else if (hasComma) {
    // Se houver varias virgulas (ex: 1,200,000), trata como milhar; se uma virgula, decimal pt-BR
    const parts = s.split(',');
    if (parts.length > 2) {
      s = parts.join('');
    } else {
      s = s.replace(',', '.');
    }
  } else if (hasDot) {
    const parts = s.split('.');
    // Ex: 1.200.000 -> separador de milhar
    if (parts.length > 2) {
      s = parts.join('');
    }
    // Se for exatamente 3 dígitos apos ponto e parte inteira <= 3 dígitos (ex: 1.200 em contexto pt-BR),
    // mantemos como decimal apenas se não parecer milhar evidente; preferimos manter ponto decimal padrão JS
    // quando houver apenas um ponto, exceto se explicitamente formatado com virgula.
  }

  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

/**
 * Extrai série estruturada [{ label, value, rawLine }] a partir de texto OCR multilinha.
 * Suporta formatos comuns de caderno:
 *  - "Jan: 1200,00"
 *  - "Mês 1 - R$ 850,50"
 *  - "100 -> 125"
 *  - "1200  1450  1390"
 *
 * @param {string} rawText
 * @returns {Array<{label: string, value: number, rawLine: string}>}
 */
export function extractSeriesFromText(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return [];

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const entries = [];
  let autoIndex = 1;

  for (const line of lines) {
    // Ignora linhas de cabecalho sem nenhum digito
    if (!/\d/.test(line)) continue;

    // Caso 1: Formato "Rótulo: Valor", "Rótulo = Valor" ou "Rótulo - Valor"
    const labeledMatch = line.match(/^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9/_\s]{0,23}?)\s*(?:[:=]|\s+-\s+)\s*(.+)$/);
    if (labeledMatch && !line.includes('|')) {
      const label = labeledMatch[1].trim();
      const rhsTokens = labeledMatch[2].match(/[+-]?\d[\d.,OoIlSsBbZz]*/g) || [];
      if (rhsTokens.length === 1) {
        const val = parseLocalizedNumber(rhsTokens[0]);
        if (val !== null) {
          entries.push({ label, value: val, rawLine: line });
          continue;
        }
      }
    }

    // Caso 2: Linha com pares ou multiplos números (ex: "100 -> 125" ou "1200 1440")
    // Ignora linhas mistas com percentual explícito se já temos séries principais,
    // ou extrai todos os tokens numéricos válidos
    const tokens = line.match(/[+-]?\d[\d.,OoIlSsBbZz]*/g) || [];
    for (const token of tokens) {
      const val = parseLocalizedNumber(token);
      if (val !== null) {
        entries.push({
          label: `P${autoIndex++}`,
          value: val,
          rawLine: line
        });
      }
    }
  }

  return entries;
}

/**
 * Converte série estruturada para formato editável simples (uma linha por observação)
 * para revisão humana antes do cálculo.
 */
export function formatSeriesForEditor(series) {
  return series
    .map((item) => `${item.label}: ${item.value}`)
    .join('\n');
}

/**
 * Faz parse do editor revisado pelo usuario (formato "Rótulo: Número" ou apenas "Número").
 */
export function parseEditorInput(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const result = [];
  let idx = 1;
  for (const line of lines) {
    const sepIndex = line.indexOf(':');
    if (sepIndex > 0) {
      const label = line.slice(0, sepIndex).trim();
      const rawVal = line.slice(sepIndex + 1).trim();
      const val = parseLocalizedNumber(rawVal);
      if (val !== null) {
        result.push({ label: label || `P${idx}`, value: val });
        idx++;
      }
    } else {
      const val = parseLocalizedNumber(line);
      if (val !== null) {
        result.push({ label: `P${idx}`, value: val });
        idx++;
      }
    }
  }
  return result;
}
