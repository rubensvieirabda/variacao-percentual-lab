import test from 'node:test';
import assert from 'node:assert/strict';
import {
  repairNumericToken,
  parseLocalizedNumber,
  extractSeriesFromText,
  parseEditorInput
} from '../src/js/ocr/parser.js';

test('repairNumericToken corrige confusoes comuns de OCR manuscrito', () => {
  assert.equal(repairNumericToken('1.2O0,50'), '1.200,50');
  assert.equal(repairNumericToken('l450'), '1450');
  assert.equal(repairNumericToken('Jan'), 'Jan');
});

test('parseLocalizedNumber interpreta formatos pt-BR e en-US', () => {
  assert.equal(parseLocalizedNumber('R$ 1.250,45'), 1250.45);
  assert.equal(parseLocalizedNumber('1,250.45'), 1250.45);
  assert.equal(parseLocalizedNumber('0,48%'), 0.48);
  assert.equal(parseLocalizedNumber('-12,5'), -12.5);
});

test('extractSeriesFromText extrai série rotulada de texto OCR multilinha', () => {
  const raw = `
    VENDAS DO SEMESTRE
    Jan: 1.200,00
    Fev: 1.44O,00
    Mar - R$ 1.152,00
  `;
  const series = extractSeriesFromText(raw);
  assert.equal(series.length, 3);
  assert.deepEqual(
    series.map((s) => ({ label: s.label, value: s.value })),
    [
      { label: 'Jan', value: 1200 },
      { label: 'Fev', value: 1440 },
      { label: 'Mar', value: 1152 }
    ]
  );
});

test('parseEditorInput suporta linhas com e sem rótulo', () => {
  const parsed = parseEditorInput('Mês 1: 100,5\n120,6\nMes 3: 150');
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].value, 100.5);
  assert.equal(parsed[1].label, 'P2');
  assert.equal(parsed[2].value, 150);
});
