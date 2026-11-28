import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTransition,
  compareRates,
  analyzeSeries,
  chainRates,
  computeRetentionMetrics
} from '../src/js/math/percentageEngine.js';

test('computeTransition calcula variação, fator, log-retorno e assimetria corretamente', () => {
  const res = computeTransition(100, 50);
  assert.equal(res.absoluteDelta, -50);
  assert.equal(res.relativePercent, -50);
  assert.equal(res.multiplier, 0.5);
  assert.ok(Math.abs(res.asymmetryRecoveryPercent - 100) < 1e-9);
  assert.ok(Math.abs(res.roundTripNetLossPercent - (-25)) < 1e-9);
  assert.ok(Math.abs(res.logReturn - Math.log(0.5)) < 1e-12);
});

test('computeTransition trata base zero sem lancar NaN/Infinity silencioso', () => {
  const res = computeTransition(0, 40);
  assert.equal(res.relativeRate, null);
  assert.equal(res.relativePercent, null);
  assert.equal(res.warnings.length, 1);
});

test('compareRates separa pontos percentuais de variação relativa', () => {
  const res = compareRates(10.5, 12.25);
  assert.ok(Math.abs(res.percentagePoints - 1.75) < 1e-9);
  assert.ok(Math.abs(res.relativeChangePercent - (1.75 / 10.5) * 100) < 1e-9);
});

test('chainRates realiza encadeamento multiplicativo (IPCA/juros) corretamente', () => {
  const res = chainRates([10, 10, 10]);
  assert.ok(Math.abs(res.compoundedPercent - 33.1) < 1e-9);
  assert.ok(Math.abs(res.naiveSumPercent - 30) < 1e-9);
  assert.ok(Math.abs(res.compoundingSpreadPP - 3.1) < 1e-9);
});

test('analyzeSeries demonstra desigualdade MA >= MG e aditividade do log-retorno', () => {
  const series = [
    { label: 'T0', value: 100 },
    { label: 'T1', value: 150 }, // +50%
    { label: 'T2', value: 75 }   // -50%
  ];
  const res = analyzeSeries(series);
  // Média aritmética = 0%, mas CAGR real e negativo (-13.397%)
  assert.ok(Math.abs(res.arithmeticMeanPercent - 0) < 1e-9);
  assert.ok(res.cagrPercent < -13.3 && res.cagrPercent > -13.5);
  assert.ok(res.volatilityDragPercent > 13.3);
  // Prova exata de aditividade: V0 * exp(soma log-retornos) == V_n
  assert.ok(Math.abs(res.expLogCheckValue - 75) < 1e-9);
});

test('computeRetentionMetrics calcula Churn, GRR e NRR corretamente', () => {
  const res = computeRetentionMetrics({
    startBase: 100000,
    lostBase: 5000,
    expansionBase: 12000
  });
  assert.equal(res.churnPercent, 5);
  assert.equal(res.grrPercent, 95);
  assert.equal(res.nrrPercent, 107);
  assert.equal(res.impliedLifetimePeriods, 20);
});
