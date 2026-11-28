import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateArithmeticExpression,
  auditCalculationLine,
  auditHandwrittenCalculations,
  parseAndvFromText,
  auditAndvSheet
} from '../src/js/math/handwrittenAuditor.js';

test('evaluateArithmeticExpression calcula operacoes basicas, potencias e porcentagens sem eval', () => {
  assert.equal(evaluateArithmeticExpression('12 x 5 + 40').value, 100);
  assert.equal(evaluateArithmeticExpression('1.200,50 - 200,50').value, 1000);
  assert.equal(evaluateArithmeticExpression('(1440 - 1200) / 1200').value, 0.2);
  assert.equal(evaluateArithmeticExpression('20% de 500').value, 100);
  assert.equal(evaluateArithmeticExpression('50 + 50%').value, 75);
  assert.equal(evaluateArithmeticExpression('100 - 20%').value, 80);
  assert.ok(Math.abs(evaluateArithmeticExpression('(1 + 0,10)^3 - 1').value - 0.331) < 1e-12);
});

test('evaluateArithmeticExpression repara digitos ambiguos de OCR e rejeita codigo arbitrario', () => {
  assert.equal(evaluateArithmeticExpression('1.2O0,00 + 5O').value, 1250);
  assert.equal(evaluateArithmeticExpression('12O0 + 5O').value, 1250);
  assert.equal(evaluateArithmeticExpression('1OO / 4').value, 25);
  assert.throws(() => evaluateArithmeticExpression('alert(1)'), /Símbolo não reconhecido/);
  assert.throws(() => evaluateArithmeticExpression('100 / 0'), /Divisão por zero/);
});

test('auditCalculationLine distingue contas exatas, arredondadas, erros e alertas', () => {
  const okExact = auditCalculationLine('1440 - 1200 = 240');
  assert.equal(okExact.status, 'ok');

  const okRatioPct = auditCalculationLine('(1440 - 1200) / 1200 = 20%');
  assert.equal(okRatioPct.status, 'ok');

  const okRounded = auditCalculationLine('10,5 -> 12,25 = +16,67%');
  assert.equal(okRounded.status, 'ok');

  const errAddPct = auditCalculationLine('50 + 50% = 100');
  assert.equal(errAddPct.status, 'error');
  assert.equal(errAddPct.expectedDisplay, '75');

  const errAsym = auditCalculationLine('80 -> 100 = +20%');
  assert.equal(errAsym.status, 'error');
  assert.equal(errAsym.expectedDisplay, '+25,00%');

  const warnZero = auditCalculationLine('0 -> 50 = 50%');
  assert.equal(warnZero.status, 'warning');
});

test('auditHandwrittenCalculations ignora cabecalhos e series sem operadores e resume erros', () => {
  const sheet = `
    CADERNO DE CAMPO - CONFERÊNCIA
    Jan: 1200,00
    1) 1440 - 1200 = 240
    2) 240 / 1200 = 20%
    3) 50 + 50% = 100
    4) 100 * 0,5 * 1,5 = 100
  `;
  const report = auditHandwrittenCalculations(sheet);
  assert.equal(report.summary.total, 4);
  assert.equal(report.summary.ok, 2);
  assert.equal(report.summary.error, 2);
});

test('auditCalculationLine suporta passo x 100 = % e sinaliza omissao de sinal negativo', () => {
  const okStep = auditCalculationLine('-0,10 × 100 = -10%');
  assert.equal(okStep.status, 'ok');

  const droppedSign = auditCalculationLine('0,10 x 100 = -10%');
  assert.equal(droppedSign.status, 'error');
  assert.match(droppedSign.explanation, /Sinal omitido/);
});

test('parseAndvFromText e auditAndvSheet leem e auditam ficha de 2 colunas com conclusao verbal', () => {
  const ocrText = `
    (A) 500
    (N) 450
    (D) -50
    (V) -10%
    450 - 500 = -50
    -50 ÷ 500 = -0,10
    -0,10 × 100 = -10%
    houve um decréscimo ou redução 10%
  `;
  const parsed = parseAndvFromText(ocrText);
  assert.equal(parsed.a, 500);
  assert.equal(parsed.n, 450);
  assert.equal(parsed.d, -50);
  assert.equal(parsed.v, -10);

  const auditOk = auditAndvSheet(parsed);
  assert.equal(auditOk.summary.error, 0);
  assert.equal(auditOk.summary.ok, 6);

  const auditContradiction = auditAndvSheet({
    ...parsed,
    d: 50,
    conclusionText: 'houve um acréscimo de 10%'
  });
  assert.equal(auditContradiction.summary.error, 2);
});
