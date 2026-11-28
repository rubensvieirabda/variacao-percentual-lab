/**
 * Motor Matematico e Estatistico - Modulo 1: Variacao Percentual
 * Implementacao pura, deterministica e livre de dependencias de DOM.
 *
 * Premissas formais:
 * - Para variacao percentual simples r = (V1 - V0) / V0, exige-se V0 != 0.
 * - Para retorno logaritmico continuo r_log = ln(V1 / V0), exige-se V0 > 0 e V1 > 0.
 * - Pontos percentuais (p.p.) representam diferenca absoluta entre duas taxas ja expressas em %.
 */

const EPSILON = 1e-12;

/**
 * Valida se o valor e um numero finito utilizavel.
 * @param {number} value
 * @param {string} label
 */
function assertFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`Parametro invalido (${label}): esperado numero finito.`);
  }
}

/**
 * Calcula variacao absoluta, relativa, fator multiplicativo,
 * log-retorno e taxa de recuperacao/assimetria entre dois estados.
 *
 * @param {number} v0 Valor inicial (base t-1)
 * @param {number} v1 Valor final (estado t)
 * @returns {object} Metricas completas da transicao
 */
export function computeTransition(v0, v1) {
  assertFiniteNumber(v0, 'v0');
  assertFiniteNumber(v1, 'v1');

  const absoluteDelta = v1 - v0;

  if (Math.abs(v0) < EPSILON) {
    return {
      v0,
      v1,
      absoluteDelta,
      relativeRate: null,
      relativePercent: null,
      multiplier: null,
      logReturn: null,
      logReturnPercent: null,
      linearApproxError: null,
      asymmetryRecoveryRate: null,
      asymmetryRecoveryPercent: null,
      roundTripNetLossPercent: null,
      direction: absoluteDelta > 0 ? 'aumento' : absoluteDelta < 0 ? 'queda' : 'estavel',
      warnings: ['Base inicial igual a zero (V0 = 0): variacao percentual e matematicamente indefinida (divisao por zero). Utilize variacao absoluta ou analise de fluxo.']
    };
  }

  const warnings = [];
  if (v0 < 0) {
    warnings.push('Base inicial negativa (V0 < 0): a formula padrao (V1 - V0) / V0 inverte o sinal intuitivo. Em financas/contabilidade, prefira |V0| no denominador ou analise a variacao absoluta.');
  }

  // Usa |v0| opcional? Mantemos definicao padrao + alerta explicito quando v0 < 0
  const relativeRate = absoluteDelta / Math.abs(v0);
  const signedStandardRate = absoluteDelta / v0;
  const multiplier = v1 / v0;

  let logReturn = null;
  let linearApproxError = null;
  if (v0 > 0 && v1 > 0) {
    logReturn = Math.log(v1 / v0);
    linearApproxError = signedStandardRate - logReturn;
  } else {
    warnings.push('Log-retorno indefinido no dominio real: requer V0 > 0 e V1 > 0.');
  }

  // Assimetria multiplicativa: se r e a variacao a partir de V0 > 0, qual taxa r_rev traz V1 de volta a V0?
  // (1 + r)(1 + r_rev) = 1 => r_rev = -r / (1 + r)
  let asymmetryRecoveryRate = null;
  let roundTripNetLossPercent = null;
  if (v0 > 0 && v1 > 0) {
    const r = signedStandardRate;
    asymmetryRecoveryRate = -r / (1 + r);
    // Se subir p% e depois cair p% (ou vice-versa): (1 + r)(1 - r) = 1 - r^2
    roundTripNetLossPercent = -(r * r) * 100;
  }

  return {
    v0,
    v1,
    absoluteDelta,
    relativeRate: v0 > 0 ? signedStandardRate : relativeRate,
    relativePercent: (v0 > 0 ? signedStandardRate : relativeRate) * 100,
    standardAlgebraicPercent: signedStandardRate * 100,
    multiplier,
    logReturn,
    logReturnPercent: logReturn !== null ? logReturn * 100 : null,
    linearApproxErrorPercent: linearApproxError !== null ? linearApproxError * 100 : null,
    asymmetryRecoveryRate,
    asymmetryRecoveryPercent: asymmetryRecoveryRate !== null ? asymmetryRecoveryRate * 100 : null,
    roundTripNetLossPercent,
    direction: absoluteDelta > EPSILON ? 'aumento' : absoluteDelta < -EPSILON ? 'queda' : 'estavel',
    warnings
  };
}

/**
 * Compara duas taxas expressas em porcentagem (ex.: Selic de 10.5% para 12.25%).
 * Evita a confusao classica entre pontos percentuais (p.p.) e variacao relativa (%).
 *
 * @param {number} rate0Percent Taxa inicial em % (ex: 10.5)
 * @param {number} rate1Percent Taxa final em % (ex: 12.25)
 */
export function compareRates(rate0Percent, rate1Percent) {
  assertFiniteNumber(rate0Percent, 'rate0Percent');
  assertFiniteNumber(rate1Percent, 'rate1Percent');

  const percentagePoints = rate1Percent - rate0Percent;
  const relativeChangePercent = Math.abs(rate0Percent) < EPSILON
    ? null
    : ((rate1Percent - rate0Percent) / Math.abs(rate0Percent)) * 100;

  return {
    rate0Percent,
    rate1Percent,
    percentagePoints,
    relativeChangePercent
  };
}

/**
 * Analisa uma serie temporal numerica completa (ex.: vendas mensais, IPCA indice, usuarios).
 * Calcula variacoes periodo a periodo (MoM/step), fator acumulado, CAGR por passo,
 * media aritmetica das taxas vs. media geometrica (taxa composta efetiva) e soma dos log-retornos.
 *
 * @param {Array<{label: string, value: number}>} series
 */
export function analyzeSeries(series) {
  if (!Array.isArray(series) || series.length < 2) {
    throw new Error('A serie precisa conter pelo menos 2 observacoes validas.');
  }

  const steps = [];
  const validRates = [];
  let logReturnSum = 0;
  let allPositive = true;

  for (let i = 0; i < series.length; i++) {
    assertFiniteNumber(series[i].value, `series[${i}].value`);
    if (series[i].value <= 0) allPositive = false;
  }

  for (let i = 1; i < series.length; i++) {
    const prev = series[i - 1];
    const curr = series[i];
    const transition = computeTransition(prev.value, curr.value);

    steps.push({
      index: i,
      fromLabel: prev.label,
      toLabel: curr.label,
      ...transition
    });

    if (transition.relativeRate !== null) {
      validRates.push(transition.relativeRate);
    }
    if (transition.logReturn !== null) {
      logReturnSum += transition.logReturn;
    }
  }

  const first = series[0].value;
  const last = series[series.length - 1].value;
  const periods = series.length - 1;
  const overall = computeTransition(first, last);

  // Media aritmetica das taxas simples (viesada para cima quando ha volatilidade)
  const arithmeticMeanRate = validRates.length > 0
    ? validRates.reduce((acc, r) => acc + r, 0) / validRates.length
    : null;

  // Taxa composta efetiva por periodo (CAGR / Media Geometrica dos fatores - 1)
  let cagrRate = null;
  let volatilityDragPercent = null;
  if (allPositive && first > 0 && last > 0) {
    cagrRate = Math.pow(last / first, 1 / periods) - 1;
    if (arithmeticMeanRate !== null) {
      volatilityDragPercent = (arithmeticMeanRate - cagrRate) * 100;
    }
  }

  // Variancia amostral das taxas simples (dispersao da variacao)
  let rateStdDevPercent = null;
  if (validRates.length >= 2 && arithmeticMeanRate !== null) {
    const variance = validRates.reduce((acc, r) => acc + Math.pow(r - arithmeticMeanRate, 2), 0) / (validRates.length - 1);
    rateStdDevPercent = Math.sqrt(variance) * 100;
  }

  return {
    count: series.length,
    periods,
    first,
    last,
    overall,
    steps,
    arithmeticMeanPercent: arithmeticMeanRate !== null ? arithmeticMeanRate * 100 : null,
    cagrPercent: cagrRate !== null ? cagrRate * 100 : null,
    volatilityDragPercent,
    rateStdDevPercent,
    cumulativeLogReturnPercent: allPositive ? logReturnSum * 100 : null,
    expLogCheckValue: allPositive ? first * Math.exp(logReturnSum) : null
  };
}

/**
 * Calcula taxa de juros/inflacao acumulada por encadeamento multiplicativo de taxas periodicas.
 * Ex.: IPCA mensal [0.42, 0.56, 0.16] -> ((1.0042 * 1.0056 * 1.0016) - 1) * 100.
 *
 * @param {number[]} percentRates Lista de taxas em porcentagem
 */
export function chainRates(percentRates) {
  if (!Array.isArray(percentRates) || percentRates.length === 0) {
    throw new Error('Forneca ao menos uma taxa percentual para encadeamento.');
  }
  let factor = 1;
  let naiveSum = 0;
  for (const r of percentRates) {
    assertFiniteNumber(r, 'rate');
    factor *= (1 + r / 100);
    naiveSum += r;
  }
  const compoundedPercent = (factor - 1) * 100;
  return {
    compoundedFactor: factor,
    compoundedPercent,
    naiveSumPercent: naiveSum,
    compoundingSpreadPP: compoundedPercent - naiveSum
  };
}

/**
 * Calcula taxa de Churn e Retencao (GRR / NRR) para dados de negocio/SaaS.
 */
export function computeRetentionMetrics({
  startBase,
  lostBase,
  expansionBase = 0,
  contractionBase = 0
}) {
  assertFiniteNumber(startBase, 'startBase');
  assertFiniteNumber(lostBase, 'lostBase');
  assertFiniteNumber(expansionBase, 'expansionBase');
  assertFiniteNumber(contractionBase, 'contractionBase');

  if (startBase <= 0) {
    throw new RangeError('A base inicial deve ser estritamente positiva.');
  }

  const churnPercent = (lostBase / startBase) * 100;
  const grrPercent = Math.min(100, ((startBase - lostBase - contractionBase) / startBase) * 100);
  const nrrPercent = ((startBase - lostBase - contractionBase + expansionBase) / startBase) * 100;

  return {
    churnPercent,
    grrPercent,
    nrrPercent,
    impliedLifetimePeriods: churnPercent > 0 ? 100 / churnPercent : Infinity
  };
}
