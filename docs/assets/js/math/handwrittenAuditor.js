/**
 * Auditor de Contas Básicas e Variações Percentuais Manuscritas
 * Módulo puro, determinístico, livre de DOM e sem uso de eval()/Function().
 *
 * Suporta:
 * - Operações aritméticas: +, -, *, ×, x, /, ÷, ^, parênteses (...)
 * - Números em pt-BR (1.250,50) e en-US (1,250.50), com reparo heurístico de OCR (O->0, l->1, S->5)
 * - Percentuais: "20% de 500", "100 + 20%", "50 - 50%", "(1440 - 1200) / 1200 = 20%"
 * - Transições diretas: "100 -> 80 = -20%", "10,5 para 12,25 = +16,67%"
 */

import { computeTransition } from './percentageEngine.js';
import { parseLocalizedNumber, repairNumericToken } from '../ocr/parser.js';

const MATH_OPERATORS_RE = /[+\-*/^×÷]/;

function normalizeMathInput(raw) {
  return String(raw || '')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/→|=>/g, '->')
    .replace(/R\$/gi, '')
    .replace(/\$/g, '')
    // "20% de 500" ou "20% of 500" -> "20% * 500"
    .replace(/%\s*(?:de|of)\s*/gi, '% * ')
    // Multiplicação com "x" entre números/parênteses/porcentagem: "12 x 5" -> "12 * 5"
    .replace(/([\d)%])\s*[xX]\s*(?=[\d(+-])/g, '$1 * ')
    .trim();
}

/**
 * Tokeniza expressão aritmética de forma segura (zero eval).
 * @param {string} expr
 */
function tokenizeExpression(expr) {
  const normalized = normalizeMathInput(expr);
  const tokens = [];
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if ('+-*/^()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    // Token numérico (pode conter separadores . , e ruído OCR típico se contiver ao menos 1 dígito)
    const rest = normalized.slice(i);
    const numMatch = rest.match(/^\d[\d.,OoIlSsBbZz]*%?/);
    if (numMatch) {
      const rawToken = numMatch[0];
      const isPercent = rawToken.endsWith('%');
      const numericPart = isPercent ? rawToken.slice(0, -1) : rawToken;
      const repaired = repairNumericToken(numericPart);
      const parsed = parseLocalizedNumber(repaired);
      if (parsed === null) {
        throw new Error(`Número inválido próximo a "${rawToken}".`);
      }
      tokens.push({
        type: 'num',
        value: isPercent ? parsed / 100 : parsed,
        isPercent
      });
      i += rawToken.length;
      continue;
    }

    throw new Error(`Símbolo não reconhecido na expressão: "${ch}"`);
  }

  return tokens;
}

/**
 * Avalia expressão aritmética por descida recursiva.
 * @param {string} expr
 * @returns {{ value: number, isPercent: boolean }}
 */
export function evaluateArithmeticExpression(expr) {
  const tokens = tokenizeExpression(expr);
  if (tokens.length === 0) {
    throw new Error('Expressão vazia.');
  }

  let pos = 0;
  const peek = () => tokens[pos] || null;
  const consume = () => tokens[pos++];

  function parseExpression() {
    let left = parseTerm();
    while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseTerm();

      if (!left.isPercent && right.isPercent) {
        // Convenção comercial/calculadora: 100 + 20% = 120; 50 + 50% = 75
        left = {
          value: op === '+' ? left.value * (1 + right.value) : left.value * (1 - right.value),
          isPercent: false
        };
      } else {
        left = {
          value: op === '+' ? left.value + right.value : left.value - right.value,
          isPercent: left.isPercent && right.isPercent
        };
      }
    }
    return left;
  }

  function parseTerm() {
    let left = parsePower();
    while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = consume().value;
      const right = parsePower();
      if (op === '/') {
        if (Math.abs(right.value) < 1e-12) {
          throw new Error('Divisão por zero.');
        }
        left = { value: left.value / right.value, isPercent: false };
      } else {
        left = { value: left.value * right.value, isPercent: false };
      }
    }
    return left;
  }

  function parsePower() {
    let base = parseUnary();
    if (peek() && peek().type === 'op' && peek().value === '^') {
      consume();
      const exp = parsePower(); // associativo à direita
      const powered = Math.pow(base.value, exp.value);
      if (!Number.isFinite(powered)) {
        throw new Error('Resultado exponencial inválido.');
      }
      return { value: powered, isPercent: false };
    }
    return base;
  }

  function parseUnary() {
    if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const inner = parseUnary();
      return {
        value: op === '-' ? -inner.value : inner.value,
        isPercent: inner.isPercent
      };
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) {
      throw new Error('Expressão incompleta.');
    }
    if (tok.type === 'num') {
      consume();
      return { value: tok.value, isPercent: tok.isPercent };
    }
    if (tok.type === 'op' && tok.value === '(') {
      consume();
      const inner = parseExpression();
      const close = peek();
      if (!close || close.type !== 'op' || close.value !== ')') {
        throw new Error('Parêntese não fechado.');
      }
      consume();
      return inner;
    }
    throw new Error(`Token inesperado: "${tok.value}"`);
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error(`Trecho inesperado após "${tokens[pos].value}".`);
  }
  if (!Number.isFinite(result.value)) {
    throw new Error('Resultado numérico indefinido.');
  }
  return result;
}

function countDecimalsInRaw(raw) {
  const clean = repairNumericToken(String(raw || '').replace(/%/g, '').trim());
  const lastComma = clean.lastIndexOf(',');
  const lastDot = clean.lastIndexOf('.');
  const sepIdx = Math.max(lastComma, lastDot);
  if (sepIdx === -1) return 0;
  const frac = clean.slice(sepIdx + 1).replace(/\D/g, '');
  // Se houver exatamente 3 dígitos após ponto sem vírgula (ex.: 1.200), pode ser milhar
  if (lastDot === sepIdx && lastComma === -1 && frac.length === 3 && clean.split('.').length > 2) {
    return 0;
  }
  return frac.length;
}

function fmtNum(val, digits = 2) {
  if (!Number.isFinite(val)) return 'Indefinido';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: Math.max(digits, 4)
  });
}

function fmtSmartNum(val, preferredDecimals = 2) {
  if (!Number.isFinite(val)) return 'Indefinido';
  const isAlmostInt = Math.abs(val - Math.round(val)) < 1e-9;
  const minDigits = isAlmostInt ? 0 : Math.min(2, preferredDecimals);
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: 4
  });
}

function isWithinRoundingTolerance(expected, claimed, decimals) {
  const absDiff = Math.abs(expected - claimed);
  if (absDiff <= 1e-9 * Math.max(1, Math.abs(expected))) {
    return { match: true, rounded: false };
  }
  // Aceita apenas se o esperado realmente possui dígitos além da casa arredondada
  const factor = Math.pow(10, decimals);
  const hasRemainder = Math.abs(expected * factor - Math.round(expected * factor)) > 1e-7;
  if (hasRemainder && absDiff <= 0.5001 / factor) {
    return { match: true, rounded: true };
  }
  return { match: false, rounded: false };
}

function stripOptionalLabelPrefix(line) {
  // Remove prefixos como "1)" ou "a)" ou "Conta 1:" se houver operação depois
  const parenNum = line.match(/^\s*(?:\d+|[a-zA-Z])\)\s*(.+)$/);
  if (parenNum) return parenNum[1].trim();

  const colonLabel = line.match(/^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9_\s]{0,18}):\s*(.+)$/);
  if (colonLabel && (colonLabel[2].includes('=') || colonLabel[2].includes('->') || MATH_OPERATORS_RE.test(normalizeMathInput(colonLabel[2])))) {
    return colonLabel[2].trim();
  }
  return line.trim();
}

function parseClaimedToken(rawRhs) {
  const trimmed = String(rawRhs || '').trim();
  const isPercent = trimmed.endsWith('%');
  const num = parseLocalizedNumber(trimmed);
  if (num === null) return null;
  return {
    raw: trimmed,
    isPercent,
    value: isPercent ? num / 100 : num,
    rawNumber: num,
    decimals: countDecimalsInRaw(trimmed)
  };
}

/**
 * Audita uma única linha de cálculo manuscrito (transição percentual ou equação aritmética).
 */
export function auditCalculationLine(rawLine, lineNumber = 1, { allowStandalone = false } = {}) {
  const cleanedLine = stripOptionalLabelPrefix(normalizeMathInput(rawLine));
  if (!cleanedLine || !/\d/.test(cleanedLine)) return null;

  // 1. Transição percentual manuscrita: "100 -> 80 = -20%" ou "10,5 para 12,25 = +16,67%"
  const transMatch = cleanedLine.match(
    /^(?:r\s*[:=]?\s*)?([+-]?\d[\d.,OoIlSsBbZz]*)\s*(?:->|\bpara\b)\s*([+-]?\d[\d.,OoIlSsBbZz]*)\s*(?:[:=])\s*([+-]?\d[\d.,OoIlSsBbZz]*\s*%?)$/i
  );
  if (transMatch) {
    const v0 = parseLocalizedNumber(transMatch[1]);
    const v1 = parseLocalizedNumber(transMatch[2]);
    const claimed = parseClaimedToken(transMatch[3]);
    if (v0 === null || v1 === null || !claimed) return null;

    const trans = computeTransition(v0, v1);
    const exprLabel = `${fmtSmartNum(v0)} → ${fmtSmartNum(v1)}`;

    if (trans.relativePercent === null) {
      return {
        lineNumber,
        rawLine: rawLine.trim(),
        expression: exprLabel,
        kind: 'transition',
        status: 'warning',
        expectedDisplay: 'Indefinido (V0 = 0)',
        claimedDisplay: claimed.isPercent ? `${fmtSmartNum(claimed.rawNumber)}%` : fmtSmartNum(claimed.rawNumber),
        deltaDisplay: '—',
        explanation: trans.warnings[0]
      };
    }

    const expectedPct = trans.relativePercent;
    const claimedPct = claimed.isPercent ? claimed.rawNumber : claimed.rawNumber * 100;
    const check = isWithinRoundingTolerance(expectedPct, claimedPct, claimed.isPercent ? claimed.decimals : claimed.decimals + 2);
    const diffPP = claimedPct - expectedPct;

    return {
      lineNumber,
      rawLine: rawLine.trim(),
      expression: exprLabel,
      kind: 'transition',
      status: check.match ? 'ok' : 'error',
      expectedDisplay: `${expectedPct > 0 ? '+' : ''}${fmtNum(expectedPct, 2)}%`,
      claimedDisplay: `${claimedPct > 0 ? '+' : ''}${fmtSmartNum(claimedPct, 2)}%`,
      deltaDisplay: check.match ? '0,00 p.p.' : `${diffPP > 0 ? '+' : ''}${fmtNum(diffPP, 2)} p.p.`,
      explanation: check.match
        ? (check.rounded ? 'Variação percentual correta (arredondada).' : 'Variação percentual exata.')
        : `Divergência na taxa de variação: esperado ${expectedPct > 0 ? '+' : ''}${fmtNum(expectedPct, 2)}%.`
    };
  }

  // 2. Equação aritmética: "LHS = RHS"
  const eqIndex = cleanedLine.indexOf('=');
  if (eqIndex > 0) {
    const lhsRaw = cleanedLine.slice(0, eqIndex).trim();
    const rhsRaw = cleanedLine.slice(eqIndex + 1).trim();

    // Ignora definições simples como "V0 = 100" ou "Selic = 11,25%" onde LHS não tem operação
    const hasOperation = MATH_OPERATORS_RE.test(lhsRaw) || /%/.test(lhsRaw);
    if (!hasOperation) return null;

    const claimed = parseClaimedToken(rhsRaw);
    if (!claimed) return null;

    try {
      const lhsEval = evaluateArithmeticExpression(lhsRaw);
      const isPercentScaleStep = claimed.isPercent && /(?:^\s*100\s*\*|\*\s*100\s*$)/.test(normalizeMathInput(lhsRaw));
      const expectedValue = claimed.isPercent
        ? (isPercentScaleStep ? lhsEval.value : lhsEval.value * 100)
        : lhsEval.value;
      const claimedValue = claimed.rawNumber;
      const check = isWithinRoundingTolerance(expectedValue, claimedValue, claimed.decimals);
      const delta = claimedValue - expectedValue;
      const suffix = claimed.isPercent ? '%' : '';

      // Caso didático comum: estudante escreveu "0,10 × 100 = -10%" omitindo o sinal de -0,10
      const signFlipped = !check.match && Math.abs(expectedValue + claimedValue) <= 1e-6 * Math.max(1, Math.abs(expectedValue));

      return {
        lineNumber,
        rawLine: rawLine.trim(),
        expression: lhsRaw,
        kind: 'equation',
        status: check.match ? 'ok' : 'error',
        expectedDisplay: `${fmtSmartNum(expectedValue, 2)}${suffix}`,
        claimedDisplay: `${fmtSmartNum(claimedValue, 2)}${suffix}`,
        deltaDisplay: check.match
          ? `0${claimed.isPercent ? ' p.p.' : ''}`
          : `${delta > 0 ? '+' : ''}${fmtSmartNum(delta, 2)}${claimed.isPercent ? ' p.p.' : ''}`,
        explanation: check.match
          ? (check.rounded ? 'Conta correta (arredondada).' : 'Conta exata.')
          : signFlipped
            ? `Sinal omitido à esquerda: "${lhsRaw}" resulta em ${fmtSmartNum(expectedValue, 2)}${suffix}, não ${fmtSmartNum(claimedValue, 2)}${suffix}.`
            : `Conta divergente: resultado correto é ${fmtSmartNum(expectedValue, 2)}${suffix}.`
      };
    } catch (err) {
      return {
        lineNumber,
        rawLine: rawLine.trim(),
        expression: lhsRaw,
        kind: 'equation',
        status: 'warning',
        expectedDisplay: 'Indefinido',
        claimedDisplay: claimed.raw,
        deltaDisplay: '—',
        explanation: err.message
      };
    }
  }

  // 3. Expressão isolada sem "=" (apenas quando explicitamente habilitado no editor de auditoria)
  if (allowStandalone && MATH_OPERATORS_RE.test(cleanedLine)) {
    try {
      const res = evaluateArithmeticExpression(cleanedLine);
      return {
        lineNumber,
        rawLine: rawLine.trim(),
        expression: cleanedLine,
        kind: 'expression',
        status: 'info',
        expectedDisplay: res.isPercent ? `${fmtSmartNum(res.value * 100, 2)}%` : fmtSmartNum(res.value, 2),
        claimedDisplay: 'Sem "="',
        deltaDisplay: '—',
        explanation: 'Expressão avaliada automaticamente (sem resultado manuscrito para comparar).'
      };
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Audita todas as linhas de cálculo encontradas em um texto manuscrito/OCR.
 *
 * @param {string} rawText
 * @param {{ allowStandalone?: boolean }} options
 */
export function auditHandwrittenCalculations(rawText, options = {}) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      items: [],
      summary: { total: 0, ok: 0, error: 0, warning: 0, info: 0 }
    };
  }

  const lines = rawText.split(/\r?\n/);
  const items = [];

  lines.forEach((line, idx) => {
    const item = auditCalculationLine(line, idx + 1, options);
    if (item) items.push(item);
  });

  const summary = {
    total: items.length,
    ok: items.filter((i) => i.status === 'ok').length,
    error: items.filter((i) => i.status === 'error').length,
    warning: items.filter((i) => i.status === 'warning').length,
    info: items.filter((i) => i.status === 'info').length
  };

  return { items, summary };
}

const INCREASE_WORDS_RE = /\b(acr[eé]scimo|aumento|aumentou|crescimento|cresceu|alta|subida|subiu|ganho)\b/i;
const DECREASE_WORDS_RE = /\b(decr[eé]scimo|redu[cç][aã]o|reduziu|queda|caiu|diminui[cç][aã]o|diminuiu|perda|desconto)\b/i;

/**
 * Extrai estrutura da ficha A-N-D-V (Antigo, Novo, Diferença, Variação + passos + conclusão)
 * a partir de texto OCR (de 1 ou 2 colunas).
 *
 * @param {string} rawText
 */
export function parseAndvFromText(rawText) {
  const result = {
    a: null,
    n: null,
    d: null,
    v: null,
    stepsLines: [],
    conclusionLines: []
  };

  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      ...result,
      stepsText: '',
      conclusionText: ''
    };
  }

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    // Se a linha vier misturada com "|" (sem split de coluna), divide esquerda | direita
    const parts = line.includes('|')
      ? line.split('|').map((p) => p.trim()).filter(Boolean)
      : [line];

    for (const part of parts) {
      // Marcadores da coluna esquerda: (A) 500, A: 500, (N) 450, (D) -50, (V) -10%
      const aMatch = part.match(/^[\(\[\{]?\s*[A@]\s*[\)\]\}.:-]?\s*([+-]?\s*\d[\d.,OoIlSsBbZz]*)$/i);
      if (aMatch && result.a === null) {
        const val = parseLocalizedNumber(aMatch[1]);
        if (val !== null) {
          result.a = val;
          continue;
        }
      }

      const nMatch = part.match(/^[\(\[\{]?\s*[N]\s*[\)\]\}.:-]?\s*([+-]?\s*\d[\d.,OoIlSsBbZz]*)$/i);
      if (nMatch && result.n === null) {
        const val = parseLocalizedNumber(nMatch[1]);
        if (val !== null) {
          result.n = val;
          continue;
        }
      }

      const dMatch = part.match(/^[\(\[\{]?\s*[D]\s*[\)\]\}.:-]?\s*([+-]?\s*\d[\d.,OoIlSsBbZz]*)$/i);
      if (dMatch && result.d === null) {
        const val = parseLocalizedNumber(dMatch[1]);
        if (val !== null) {
          result.d = val;
          continue;
        }
      }

      const vMatch = part.match(/^[\(\[\{]?\s*[VU]\s*[\)\]\}.:-]?\s*([+-]?\s*\d[\d.,OoIlSsBbZz]*\s*%?)$/i);
      if (vMatch && result.v === null) {
        const val = parseLocalizedNumber(vMatch[1]);
        if (val !== null) {
          result.v = val;
          continue;
        }
      }

      // Linha de cálculo (contém '=' ou operador aritmético com número)
      if (part.includes('=') || /->/.test(part)) {
        result.stepsLines.push(part);
        continue;
      }

      // Linha de conclusão textual (contém palavras de interpretação percentual)
      if (
        INCREASE_WORDS_RE.test(part) ||
        DECREASE_WORDS_RE.test(part) ||
        /\bhouve\b/i.test(part)
      ) {
        result.conclusionLines.push(part);
      }
    }
  }

  return {
    a: result.a,
    n: result.n,
    d: result.d,
    v: result.v,
    stepsText: result.stepsLines.join('\n'),
    conclusionText: result.conclusionLines.join(' ')
  };
}

/**
 * Audita uma ficha completa no método A-N-D-V:
 *  - A (Antigo / Base) e N (Novo / Atual)
 *  - D (Diferença = N - A)
 *  - V (Variação % = ((N - A) / A) * 100)
 *  - Passos de cálculo à direita
 *  - Conclusão verbal (direção acréscimo/decréscimo e valor %)
 */
export function auditAndvSheet({
  a,
  n,
  d = null,
  v = null,
  stepsText = '',
  conclusionText = ''
}) {
  const checks = [];
  const hasA = typeof a === 'number' && Number.isFinite(a);
  const hasN = typeof n === 'number' && Number.isFinite(n);

  if (!hasA || !hasN) {
    return {
      valid: false,
      expected: null,
      checks: [{
        label: 'Dados base (A e N)',
        status: 'warning',
        claimed: 'Incompleto',
        expected: 'Informe A e N',
        message: 'Preencha os valores Antigo (A) e Novo (N) para auditar a ficha.'
      }],
      stepAudit: auditHandwrittenCalculations(stepsText),
      summary: { total: 1, ok: 0, error: 0, warning: 1 }
    };
  }

  const transition = computeTransition(a, n);
  const expectedD = transition.absoluteDelta;
  const expectedV = transition.relativePercent;
  const expectedRatio = expectedV !== null ? expectedV / 100 : null;

  // 1. Checagem de D (Diferença)
  if (typeof d === 'number' && Number.isFinite(d)) {
    const okD = Math.abs(d - expectedD) <= 1e-6 * Math.max(1, Math.abs(expectedD));
    checks.push({
      label: '(D) Diferença (N − A)',
      status: okD ? 'ok' : 'error',
      claimed: fmtSmartNum(d, 2),
      expected: fmtSmartNum(expectedD, 2),
      message: okD
        ? 'Diferença absoluta correta.'
        : `Divergência: ${fmtSmartNum(n)} − ${fmtSmartNum(a)} = ${fmtSmartNum(expectedD, 2)}.`
    });
  }

  // 2. Checagem de V (Variação %)
  if (expectedV === null) {
    checks.push({
      label: '(V) Variação %',
      status: 'warning',
      claimed: typeof v === 'number' && Number.isFinite(v) ? `${fmtSmartNum(v, 2)}%` : '—',
      expected: 'Indefinido (A = 0)',
      message: transition.warnings[0]
    });
  } else if (typeof v === 'number' && Number.isFinite(v)) {
    const decimalsV = countDecimalsInRaw(String(v));
    const checkV = isWithinRoundingTolerance(expectedV, v, Math.max(2, decimalsV));
    checks.push({
      label: '(V) Variação %',
      status: checkV.match ? 'ok' : 'error',
      claimed: `${v > 0 ? '+' : ''}${fmtSmartNum(v, 2)}%`,
      expected: `${expectedV > 0 ? '+' : ''}${fmtNum(expectedV, 2)}%`,
      message: checkV.match
        ? 'Variação percentual correta.'
        : `Divergência: (${fmtSmartNum(expectedD)} ÷ ${fmtSmartNum(a)}) × 100 = ${expectedV > 0 ? '+' : ''}${fmtNum(expectedV, 2)}%.`
    });
  }

  // 3. Passos de cálculo à direita
  const stepAudit = auditHandwrittenCalculations(stepsText);
  for (const item of stepAudit.items) {
    checks.push({
      label: `Cálculo L${item.lineNumber}`,
      status: item.status,
      claimed: item.claimedDisplay,
      expected: item.expectedDisplay,
      message: `${item.expression} → ${item.explanation}`
    });
  }

  // 4. Conclusão verbal
  const cleanConc = String(conclusionText || '').trim();
  if (cleanConc && expectedV !== null) {
    const saysInc = INCREASE_WORDS_RE.test(cleanConc);
    const saysDec = DECREASE_WORDS_RE.test(cleanConc);
    const pctMatch = cleanConc.match(/([+-]?\d[\d.,]*)\s*%/);
    const claimedConcPct = pctMatch ? parseLocalizedNumber(pctMatch[1]) : null;

    const expectedDir = expectedV > 1e-9 ? 'inc' : expectedV < -1e-9 ? 'dec' : 'flat';
    let concStatus = 'ok';
    const concMessages = [];

    if (expectedDir === 'dec' && saysInc && !saysDec) {
      concStatus = 'error';
      concMessages.push('Direção invertida: o cálculo indica decréscimo/redução, mas o texto afirma acréscimo.');
    } else if (expectedDir === 'inc' && saysDec && !saysInc) {
      concStatus = 'error';
      concMessages.push('Direção invertida: o cálculo indica acréscimo/aumento, mas o texto afirma redução.');
    } else if (!saysInc && !saysDec && expectedDir !== 'flat') {
      concStatus = 'warning';
      concMessages.push('Falta explicitar se houve acréscimo ou redução na conclusão.');
    }

    if (claimedConcPct !== null) {
      const absExpected = Math.abs(expectedV);
      const absClaimed = Math.abs(claimedConcPct);
      const checkPct = isWithinRoundingTolerance(absExpected, absClaimed, Math.max(2, countDecimalsInRaw(pctMatch[1])));
      if (!checkPct.match) {
        concStatus = 'error';
        concMessages.push(`Percentual citado na conclusão (${fmtSmartNum(absClaimed, 2)}%) difere do calculado (${fmtNum(absExpected, 2)}%).`);
      }
    }

    checks.push({
      label: 'Conclusão Textual',
      status: concStatus,
      claimed: cleanConc,
      expected: expectedDir === 'dec'
        ? `Redução de ${fmtNum(Math.abs(expectedV), 2)}%`
        : expectedDir === 'inc'
          ? `Acréscimo de ${fmtNum(Math.abs(expectedV), 2)}%`
          : 'Sem variação (0,00%)',
      message: concMessages.length ? concMessages.join(' ') : 'Conclusão coerente em direção e magnitude.'
    });
  }

  return {
    valid: true,
    expected: {
      a,
      n,
      d: expectedD,
      ratio: expectedRatio,
      v: expectedV,
      direction: transition.direction,
      warnings: transition.warnings
    },
    checks,
    stepAudit,
    summary: {
      total: checks.length,
      ok: checks.filter((c) => c.status === 'ok').length,
      error: checks.filter((c) => c.status === 'error').length,
      warning: checks.filter((c) => c.status === 'warning').length
    }
  };
}
