/**
 * Parser e Sanitizador de Texto OCR para Manuscritos Numericos (pt-BR / Internacional)
 * Extrai pares (V0, V1) ou series temporais rotuladas a partir de texto bruto do OCR.
 */

/**
 * Normaliza erros tipicos de reconhecimento de digitos manuscritos quando o token
 * apresenta perfil predominantemente numerico.
 * Ex.: "1.2O0,50" -> "1.200,50", "l450" -> "1450", "8S,4" -> "85,4".
 *
 * @param {string} token
 * @returns {string}
 */
export function repairNumericToken(token) {
  const clean = token.trim();
  const digitCount = (clean.match(/\d/g) || []).length;
  if (digitCount === 0) return clean;

  // So corrige letras ambiguas se o token for majoritariamente numerico/pontuacao
  const alphaLetters = (clean.match(/[A-Za-z]/g) || []).length;
  if (alphaLetters > digitCount) return clean;

  return clean
    .replace(/[OoQq]/g, '0')
    .replace(/[Il|]/g, '1')
    .replace(/[Ss]/g, '5')
    .replace(/[Zz]/g, '2')
    .replace(/[Bb]/g, '8');
}

/**
 * Converte string numerica pt-BR ("1.250,45") ou en-US ("1,250.45") em Number.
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
      // Padrao pt-BR: 1.250,50
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // Padrao en-US: 1,250.50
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
    // Se for exatamente 3 digitos apos ponto e parte inteira <= 3 digitos (ex: 1.200 em contexto pt-BR),
    // mantemos como decimal apenas se nao parecer milhar evidente; preferimos manter ponto decimal padrao JS
    // quando houver apenas um ponto, exceto se explicitamente formatado com virgula.
  }

  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

/**
 * Extrai serie estruturada [{ label, value, rawLine }] a partir de texto OCR multilinha.
 * Suporta formatos comuns de caderno:
 *  - "Jan: 1200,00"
 *  - "Mes 1 - R$ 850,50"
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

    // Caso 1: Formato "Rotulo: Valor" ou "Rotulo = Valor" ou "Rotulo - Valor"
    const labeledMatch = line.match(/^([A-Za-zÀ-ÿ0-9/_\s]{1,24})\s*[:=]\s*(.+)$/);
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

    // Caso 2: Linha com pares ou multiplos numeros (ex: "100 -> 125" ou "1200 1440")
    // Ignora linhas mistas com percentual explicito se ja temos series principais,
    // ou extrai todos os tokens numericos validos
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
 * Converte serie estruturada para formato editavel simples (uma linha por observacao)
 * para revisao humana antes do calculo.
 */
export function formatSeriesForEditor(series) {
  return series
    .map((item) => `${item.label}: ${item.value}`)
    .join('\n');
}

/**
 * Faz parse do editor revisado pelo usuario (formato "Rotulo: Numero" ou apenas "Numero").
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
