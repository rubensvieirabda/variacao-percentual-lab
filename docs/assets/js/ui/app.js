/**
 * Orquestrador da Interface do Laboratorio Interativo - Modulo 1
 * Integra captura de manuscrito (arquivo, camera ou amostra), Visao Computacional,
 * OCR Tesseract.js, revisao humana e Motor Matematico.
 */

import {
  computeTransition,
  compareRates,
  analyzeSeries,
  chainRates,
  computeRetentionMetrics
} from '../math/percentageEngine.js';
import {
  preprocessManuscript,
  renderSyntheticManuscript
} from '../cv/imagePipeline.js';
import {
  extractSeriesFromText,
  formatSeriesForEditor,
  parseEditorInput
} from '../ocr/parser.js';
import { recognizeManuscript } from '../ocr/ocrService.js';
import { renderSeriesChart } from './chartRenderer.js';

const state = {
  sourceImage: null,
  cameraStream: null
};

const els = {
  fileInput: document.getElementById('fileInput'),
  btnCamera: document.getElementById('btnCamera'),
  btnCapture: document.getElementById('btnCapture'),
  btnSynthetic: document.getElementById('btnSynthetic'),
  btnRunOcr: document.getElementById('btnRunOcr'),
  cameraVideo: document.getElementById('cameraVideo'),
  sourceCanvas: document.getElementById('sourceCanvas'),
  processedCanvas: document.getElementById('processedCanvas'),
  sensitivity: document.getElementById('sensitivity'),
  sensitivityVal: document.getElementById('sensitivityVal'),
  chkDenoise: document.getElementById('chkDenoise'),
  chkThicken: document.getElementById('chkThicken'),
  chkNumericOnly: document.getElementById('chkNumericOnly'),
  ocrLang: document.getElementById('ocrLang'),
  cvStatus: document.getElementById('cvStatus'),
  ocrStatus: document.getElementById('ocrStatus'),
  ocrRawText: document.getElementById('ocrRawText'),
  seriesEditor: document.getElementById('seriesEditor'),
  btnComputeSeries: document.getElementById('btnComputeSeries'),
  seriesSummary: document.getElementById('seriesSummary'),
  seriesTableBody: document.getElementById('seriesTableBody'),
  seriesChart: document.getElementById('seriesChart'),
  // Calculadora direta V0 -> V1
  calcV0: document.getElementById('calcV0'),
  calcV1: document.getElementById('calcV1'),
  calcOutput: document.getElementById('calcOutput'),
  // Comparador p.p. vs %
  rate0: document.getElementById('rate0'),
  rate1: document.getElementById('rate1'),
  ppOutput: document.getElementById('ppOutput'),
  // Encadeamento IPCA / taxas
  chainInput: document.getElementById('chainInput'),
  chainOutput: document.getElementById('chainOutput'),
  // Churn / NRR
  retStart: document.getElementById('retStart'),
  retLost: document.getElementById('retLost'),
  retExp: document.getElementById('retExp'),
  retOutput: document.getElementById('retOutput')
};

function fmt(val, digits = 2, suffix = '') {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'Indefinido';
  return `${val.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`;
}

function fmtSigned(val, digits = 2, suffix = '') {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'Indefinido';
  const sign = val > 0 ? '+' : '';
  return `${sign}${fmt(val, digits, suffix)}`;
}

function runPreprocess() {
  if (!state.sourceImage) return;
  const sensitivity = parseFloat(els.sensitivity.value);
  els.sensitivityVal.textContent = sensitivity.toFixed(2);

  const report = preprocessManuscript(state.sourceImage, els.processedCanvas, {
    sensitivity,
    denoise: els.chkDenoise.checked,
    thickenStrokes: els.chkThicken.checked
  });

  els.cvStatus.textContent = `Resolucao: ${report.width}x${report.height}px | Tinta: ${(report.inkRatio * 100).toFixed(1)}% | ${report.qualityHint}`;
}

function loadSourceCanvasFromImage(img) {
  const ctx = els.sourceCanvas.getContext('2d');
  const maxPreview = 960;
  const scale = img.width > maxPreview ? maxPreview / img.width : 1;
  els.sourceCanvas.width = Math.round(img.width * scale);
  els.sourceCanvas.height = Math.round(img.height * scale);
  ctx.drawImage(img, 0, 0, els.sourceCanvas.width, els.sourceCanvas.height);
  state.sourceImage = els.sourceCanvas;
  runPreprocess();
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  els.cameraVideo.hidden = true;
  els.btnCapture.hidden = true;
}

// Upload de imagem do manuscrito
els.fileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  stopCamera();
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => loadSourceCanvasFromImage(img);
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

// Camera nativa (celulares e webcams)
els.btnCamera.addEventListener('click', async () => {
  try {
    stopCamera();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
      audio: false
    });
    state.cameraStream = stream;
    els.cameraVideo.srcObject = stream;
    els.cameraVideo.hidden = false;
    els.btnCapture.hidden = false;
    els.cvStatus.textContent = 'Camera ativa. Enquadre o manuscrito com boa iluminacao e clique em Capturar Quadro.';
  } catch (err) {
    els.cvStatus.textContent = `Camera indisponivel (${err.message}). Use o botao de upload de foto ou a Amostra Sintetica.`;
  }
});

els.btnCapture.addEventListener('click', () => {
  if (!state.cameraStream) return;
  const video = els.cameraVideo;
  els.sourceCanvas.width = video.videoWidth;
  els.sourceCanvas.height = video.videoHeight;
  els.sourceCanvas.getContext('2d').drawImage(video, 0, 0);
  state.sourceImage = els.sourceCanvas;
  stopCamera();
  runPreprocess();
});

// Amostra sintetica para aula
els.btnSynthetic.addEventListener('click', () => {
  stopCamera();
  renderSyntheticManuscript(els.sourceCanvas);
  state.sourceImage = els.sourceCanvas;
  runPreprocess();
  els.ocrStatus.textContent = 'Amostra sintetica gerada no Canvas. Clique em Executar OCR para testar o pipeline.';
});

// Controles reativos de CV
['input', 'change'].forEach((evt) => {
  els.sensitivity.addEventListener(evt, runPreprocess);
});
els.chkDenoise.addEventListener('change', runPreprocess);
els.chkThicken.addEventListener('change', runPreprocess);

// Execucao do OCR client-side
els.btnRunOcr.addEventListener('click', async () => {
  if (!state.sourceImage) {
    els.ocrStatus.textContent = 'Carregue uma foto do manuscrito ou gere a amostra sintetica antes do OCR.';
    return;
  }

  els.btnRunOcr.disabled = true;
  els.ocrStatus.textContent = 'Inicializando worker Tesseract.js (WASM)...';

  try {
    const result = await recognizeManuscript(els.processedCanvas, {
      lang: els.ocrLang.value,
      numericOnly: els.chkNumericOnly.checked,
      onProgress: ({ status, progress }) => {
        els.ocrStatus.textContent = `OCR: ${status} (${Math.round(progress * 100)}%)`;
      }
    });

    els.ocrRawText.value = result.text.trim();
    els.ocrStatus.textContent = `Concluido em ${result.elapsedMs} ms | Confianca media: ${result.confidence}%`;

    const extracted = extractSeriesFromText(result.text);
    if (extracted.length >= 2) {
      els.seriesEditor.value = formatSeriesForEditor(extracted);
      computeAndRenderSeries();
    } else {
      els.ocrStatus.textContent += ' | Poucos numeros detectados automaticamente: ajuste o texto no editor abaixo.';
    }
  } catch (err) {
    els.ocrStatus.textContent = `Erro no OCR: ${err.message}`;
  } finally {
    els.btnRunOcr.disabled = false;
  }
});

// Calculo da serie revisada
function computeAndRenderSeries() {
  const parsed = parseEditorInput(els.seriesEditor.value);
  if (parsed.length < 2) {
    els.seriesSummary.innerHTML = '<p class="warn">Forneca pelo menos 2 linhas numericas (ex.: Jan: 1200).</p>';
    els.seriesTableBody.innerHTML = '';
    els.seriesChart.innerHTML = '';
    return;
  }

  const analysis = analyzeSeries(parsed);

  els.seriesSummary.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Variacao Total (${parsed[0].label} -> ${parsed[parsed.length - 1].label})</span>
        <strong class="kpi-value ${analysis.overall.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(analysis.overall.relativePercent, 2, '%')}</strong>
        <span class="kpi-sub">Fator: ${fmt(analysis.overall.multiplier, 4, 'x')} | Delta: ${fmtSigned(analysis.overall.absoluteDelta, 2)}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Taxa Composta por Periodo (CAGR / MG)</span>
        <strong class="kpi-value">${fmtSigned(analysis.cagrPercent, 2, '%')}</strong>
        <span class="kpi-sub">Media Aritmetica: ${fmtSigned(analysis.arithmeticMeanPercent, 2, '%')}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Arrasto de Volatilidade (MA - MG)</span>
        <strong class="kpi-value">${fmt(analysis.volatilityDragPercent, 3, ' p.p.')}</strong>
        <span class="kpi-sub">Desvio-padrao das taxas: ${fmt(analysis.rateStdDevPercent, 2, ' p.p.')}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Log-Retorno Acumulado (Aditivo)</span>
        <strong class="kpi-value">${fmtSigned(analysis.cumulativeLogReturnPercent, 2, '%')}</strong>
        <span class="kpi-sub">Prova: V0 * exp(soma r_log) = ${fmt(analysis.expLogCheckValue, 2)}</span>
      </div>
    </div>
  `;

  els.seriesTableBody.innerHTML = analysis.steps.map((s) => `
    <tr>
      <td>${s.fromLabel} -> ${s.toLabel}</td>
      <td>${fmt(s.v0, 2)}</td>
      <td>${fmt(s.v1, 2)}</td>
      <td>${fmtSigned(s.absoluteDelta, 2)}</td>
      <td class="${s.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(s.relativePercent, 2, '%')}</td>
      <td>${fmt(s.multiplier, 4, 'x')}</td>
      <td>${fmtSigned(s.logReturnPercent, 2, '%')}</td>
      <td>${fmtSigned(s.asymmetryRecoveryPercent, 2, '%')}</td>
    </tr>
  `).join('');

  renderSeriesChart(els.seriesChart, parsed, analysis);
}

els.btnComputeSeries.addEventListener('click', computeAndRenderSeries);

// Calculadora direta V0 -> V1
function updateDirectCalc() {
  const v0 = parseFloat(els.calcV0.value);
  const v1 = parseFloat(els.calcV1.value);
  if (!Number.isFinite(v0) || !Number.isFinite(v1)) return;

  const res = computeTransition(v0, v1);
  const warnHtml = res.warnings.length
    ? `<p class="warn">${res.warnings.join(' ')}</p>`
    : '';

  els.calcOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Variacao Absoluta (Delta V):</span> <strong>${fmtSigned(res.absoluteDelta, 2)}</strong></div>
      <div><span>Variacao Percentual (r):</span> <strong class="${res.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(res.relativePercent, 2, '%')}</strong></div>
      <div><span>Fator Multiplicativo (1 + r):</span> <strong>${fmt(res.multiplier, 4, 'x')}</strong></div>
      <div><span>Retorno Logaritmico ln(V1/V0):</span> <strong>${fmtSigned(res.logReturnPercent, 2, '%')}</strong></div>
      <div><span>Taxa reversa p/ voltar a V0:</span> <strong>${fmtSigned(res.asymmetryRecoveryPercent, 2, '%')}</strong></div>
      <div><span>Efeito ida-e-volta (+p% e -p%):</span> <strong class="neg">${fmt(res.roundTripNetLossPercent, 2, '%')}</strong></div>
    </div>
    ${warnHtml}
  `;
}

// Comparador p.p. vs %
function updatePpCalc() {
  const r0 = parseFloat(els.rate0.value);
  const r1 = parseFloat(els.rate1.value);
  if (!Number.isFinite(r0) || !Number.isFinite(r1)) return;
  const res = compareRates(r0, r1);
  els.ppOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Diferenca Absoluta:</span> <strong>${fmtSigned(res.percentagePoints, 2, ' p.p.')}</strong></div>
      <div><span>Variacao Relativa da Taxa:</span> <strong>${fmtSigned(res.relativeChangePercent, 2, '%')}</strong></div>
    </div>
  `;
}

// Encadeamento multiplicativo (IPCA)
function updateChainCalc() {
  const nums = els.chainInput.value
    .split(/[;\s]+/)
    .map((s) => parseFloat(s.replace(',', '.')))
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0) return;

  const res = chainRates(nums);
  els.chainOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Acumulado Composto Real:</span> <strong class="pos">${fmtSigned(res.compoundedPercent, 4, '%')}</strong></div>
      <div><span>Soma Ingenua (Erro didatico):</span> <strong>${fmtSigned(res.naiveSumPercent, 4, '%')}</strong></div>
      <div><span>Diferenca de Encadeamento:</span> <strong>${fmtSigned(res.compoundingSpreadPP, 4, ' p.p.')}</strong></div>
    </div>
  `;
}

// Churn / GRR / NRR
function updateRetentionCalc() {
  const startBase = parseFloat(els.retStart.value);
  const lostBase = parseFloat(els.retLost.value);
  const expansionBase = parseFloat(els.retExp.value);
  if (!Number.isFinite(startBase) || startBase <= 0 || !Number.isFinite(lostBase) || !Number.isFinite(expansionBase)) return;

  const res = computeRetentionMetrics({ startBase, lostBase, expansionBase });
  els.retOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Churn Rate:</span> <strong class="neg">${fmt(res.churnPercent, 2, '%')}</strong></div>
      <div><span>GRR (Retencao Bruta):</span> <strong>${fmt(res.grrPercent, 2, '%')}</strong></div>
      <div><span>NRR (Retencao Liquida):</span> <strong class="${res.nrrPercent >= 100 ? 'pos' : 'neg'}">${fmt(res.nrrPercent, 2, '%')}</strong></div>
      <div><span>Vida media implicita (1 / Churn):</span> <strong>${Number.isFinite(res.impliedLifetimePeriods) ? fmt(res.impliedLifetimePeriods, 1, ' periodos') : 'Infinito'}</strong></div>
    </div>
  `;
}

[els.calcV0, els.calcV1].forEach((el) => el.addEventListener('input', updateDirectCalc));
[els.rate0, els.rate1].forEach((el) => el.addEventListener('input', updatePpCalc));
els.chainInput.addEventListener('input', updateChainCalc);
[els.retStart, els.retLost, els.retExp].forEach((el) => el.addEventListener('input', updateRetentionCalc));

// Estado inicial pronto para demonstracao imediata
renderSyntheticManuscript(els.sourceCanvas);
state.sourceImage = els.sourceCanvas;
runPreprocess();
computeAndRenderSeries();
updateDirectCalc();
updatePpCalc();
updateChainCalc();
updateRetentionCalc();
