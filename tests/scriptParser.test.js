import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countSpokenWords,
  formatInlineSpokenHtml,
  parseTeleprompterScript,
  formatDuration,
  estimateWpm
} from '../src/js/teleprompter/scriptParser.js';
import { DEFAULT_TELEPROMPTER_SCRIPT } from '../src/js/teleprompter/defaultScript.js';

test('countSpokenWords ignora deixas entre colchetes e marcações markdown', () => {
  const sample = '[PAUSA DE 3 SEGUNDOS] Ola **turma**, vamos calcular *variação*!';
  assert.equal(countSpokenWords(sample), 5);
});

test('formatInlineSpokenHtml escapa HTML malicioso e formata enfase e deixas', () => {
  const html = formatInlineSpokenHtml('<script>alert(1)</script> **Fator** [PAUSA]');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('<strong class="tp-em">Fator</strong>'));
  assert.ok(html.includes('<span class="tp-inline-cue">[PAUSA]</span>'));
});

test('parseTeleprompterScript detecta seções, gatilhos de slide e conta deixas', () => {
  const md = `
### [ABERTURA — SLIDE 1]
[OLHAR PARA A CÂMERA]
Ola turma, bem-vindos ao módulo.

### [ASSIMETRIA — SLIDE 4]
Cair 50% e subir 50% não retorna a base.
  `;
  const parsed = parseTeleprompterScript(md);
  assert.equal(parsed.sections.length, 2);
  assert.equal(parsed.sections[0].slideNumber, 1);
  assert.equal(parsed.sections[1].slideNumber, 4);
  assert.equal(parsed.cueCount, 1);
  assert.ok(parsed.spokenWordCount >= 12);
});

test('roteiro padrão do Módulo 1 cobre todos os 9 slides e possui contagem consistente', () => {
  const parsed = parseTeleprompterScript(DEFAULT_TELEPROMPTER_SCRIPT);
  const detectedSlides = new Set(
    parsed.sections
      .map((s) => s.slideNumber)
      .filter((n) => n !== null)
  );
  for (let i = 1; i <= 9; i++) {
    assert.ok(detectedSlides.has(i), `Slide ${i} deve estar mapeado no roteiro padrão`);
  }
  assert.ok(parsed.spokenWordCount > 800);
});

test('formatDuration e estimateWpm retornam valores finitos e coerentes', () => {
  assert.equal(formatDuration(125), '02:05');
  assert.equal(formatDuration(3661), '01:01:01');
  const wpm = estimateWpm({
    pxPerSecond: 56,
    fontSizePx: 52,
    lineHeight: 1.55,
    columnWidthPx: 850
  });
  assert.ok(wpm > 80 && wpm < 250);
});
