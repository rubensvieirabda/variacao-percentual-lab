/**
 * Orquestrador da Interface do Laboratório Interativo — Módulo 1
 * Integra abas de trabalho, captura de manuscrito (arquivo, câmera ou amostra),
 * Visão Computacional, OCR Tesseract.js, revisão humana e Motor Matemático.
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
  renderSyntheticManuscript,
  renderSyntheticCalculations,
  renderSyntheticAndvSheet
} from '../cv/imagePipeline.js';
import {
  auditHandwrittenCalculations,
  parseAndvFromText,
  auditAndvSheet
} from '../math/handwrittenAuditor.js';
import {
  extractSeriesFromText,
  formatSeriesForEditor,
  parseEditorInput
} from '../ocr/parser.js';
import { recognizeManuscript } from '../ocr/ocrService.js';
import { renderSeriesChart } from './chartRenderer.js';
import { renderAndvReplica, buildReplicaText } from './replicaRenderer.js';

const SERIES_PRESETS = {
  notebook: 'Jan: 1200,00\nFev: 1440,00\nMar: 1152,00\nAbr: 1382,40\nMai: 1658,88\nJun: 1824,77',
  volatility: 'T0: 100\nT1: 150\nT2: 75\nT3: 112,50\nT4: 56,25',
  'zero-base': 'Mês 0: 0\nMês 1: 50\nMês 2: 120\nMês 3: 150'
};

const AUDIT_PRESETS = {
  basic: '1440 - 1200 = 240\n1200 * 1,2 = 1440\n240 / 1200 = 20%\n20% de 500 = 100\n15% de 200 = 35',
  traps: '50 + 50% = 100\n100 x 0,5 x 1,5 = 100\n80 -> 100 = +20%\n10,5 -> 12,25 = +16,67%\n(1 + 0,10)^3 - 1 = 30%'
};

const ANDV_PRESETS = {
  reduction: {
    a: 500,
    n: 450,
    d: -50,
    v: -10,
    steps: '450 - 500 = -50\n-50 ÷ 500 = -0,10\n-0,10 × 100 = -10%',
    conclusion: 'Houve um decréscimo ou redução 10%'
  },
  mistake: {
    a: 500,
    n: 450,
    d: 50,
    v: -11.11,
    steps: '450 - 500 = -50\n0,10 × 100 = -10%',
    conclusion: 'Houve um acréscimo de 10%'
  }
};

const state = {
  sourceImage: null,
  cameraStream: null,
  seriesDebounce: null,
  auditDebounce: null,
  andvDebounce: null,
  detectedSplitX: null,
  lastAndvAudit: null
};

const els = {
  // Abas do workspace
  tabBtnOcr: document.getElementById('tabBtnOcr'),
  tabBtnSimulators: document.getElementById('tabBtnSimulators'),
  tabPanelOcr: document.getElementById('tabPanelOcr'),
  tabPanelSimulators: document.getElementById('tabPanelSimulators'),
  // Captura e CV
  fileInput: document.getElementById('fileInput'),
  btnCamera: document.getElementById('btnCamera'),
  btnCapture: document.getElementById('btnCapture'),
  btnSynthetic: document.getElementById('btnSynthetic'),
  btnSyntheticAudit: document.getElementById('btnSyntheticAudit'),
  btnSyntheticAndv: document.getElementById('btnSyntheticAndv'),
  btnRunOcr: document.getElementById('btnRunOcr'),
  btnToggleCvOptions: document.getElementById('btnToggleCvOptions'),
  cvAdvancedDrawer: document.getElementById('cvAdvancedDrawer'),
  cameraVideo: document.getElementById('cameraVideo'),
  sourceCanvas: document.getElementById('sourceCanvas'),
  processedCanvas: document.getElementById('processedCanvas'),
  sensitivity: document.getElementById('sensitivity'),
  sensitivityVal: document.getElementById('sensitivityVal'),
  chkRemoveLines: document.getElementById('chkRemoveLines'),
  chkDenoise: document.getElementById('chkDenoise'),
  chkThicken: document.getElementById('chkThicken'),
  chkNumericOnly: document.getElementById('chkNumericOnly'),
  ocrColumnsMode: document.getElementById('ocrColumnsMode'),
  ocrLang: document.getElementById('ocrLang'),
  cvStatus: document.getElementById('cvStatus'),
  ocrStatus: document.getElementById('ocrStatus'),
  // Revisão, série, auditoria e A-N-D-V
  subTabSeries: document.getElementById('subTabSeries'),
  subTabAudit: document.getElementById('subTabAudit'),
  subTabAndv: document.getElementById('subTabAndv'),
  panelSeriesMode: document.getElementById('panelSeriesMode'),
  panelAuditMode: document.getElementById('panelAuditMode'),
  panelAndvMode: document.getElementById('panelAndvMode'),
  seriesResultsWrap: document.getElementById('seriesResultsWrap'),
  auditResultsWrap: document.getElementById('auditResultsWrap'),
  andvResultsWrap: document.getElementById('andvResultsWrap'),
  ocrRawText: document.getElementById('ocrRawText'),
  btnExtractFromOcr: document.getElementById('btnExtractFromOcr'),
  btnAuditFromOcr: document.getElementById('btnAuditFromOcr'),
  btnAndvFromOcr: document.getElementById('btnAndvFromOcr'),
  seriesEditor: document.getElementById('seriesEditor'),
  btnComputeSeries: document.getElementById('btnComputeSeries'),
  seriesSummary: document.getElementById('seriesSummary'),
  seriesTableBody: document.getElementById('seriesTableBody'),
  seriesChart: document.getElementById('seriesChart'),
  auditEditor: document.getElementById('auditEditor'),
  btnRunAudit: document.getElementById('btnRunAudit'),
  auditBadge: document.getElementById('auditBadge'),
  auditSummary: document.getElementById('auditSummary'),
  auditTableBody: document.getElementById('auditTableBody'),
  // Ficha A-N-D-V & Réplica
  andvBadge: document.getElementById('andvBadge'),
  andvA: document.getElementById('andvA'),
  andvN: document.getElementById('andvN'),
  andvD: document.getElementById('andvD'),
  andvV: document.getElementById('andvV'),
  andvStepsEditor: document.getElementById('andvStepsEditor'),
  andvConclusion: document.getElementById('andvConclusion'),
  andvAuditBody: document.getElementById('andvAuditBody'),
  andvReplicaCanvas: document.getElementById('andvReplicaCanvas'),
  replicaTheme: document.getElementById('replicaTheme'),
  replicaMode: document.getElementById('replicaMode'),
  chkReplicaMarks: document.getElementById('chkReplicaMarks'),
  btnDownloadReplica: document.getElementById('btnDownloadReplica'),
  btnCopyReplica: document.getElementById('btnCopyReplica'),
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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmt(val, digits = 2, suffix = '') {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'Indefinido';
  return `${val.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`;
}

function fmtSigned(val, digits = 2, suffix = '') {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'Indefinido';
  const sign = val > 0 ? '+' : '';
  return `${sign}${fmt(val, digits, suffix)}`;
}

function setStatus(el, prefix, text) {
  el.innerHTML = `<strong>${escapeHtml(prefix)}</strong> ${escapeHtml(text)}`;
}

/* ==================== WORKSPACE TABS ==================== */
function activateTab(tabName, { updateHash = true } = {}) {
  const isSim = tabName === 'simulators';
  els.tabBtnOcr.setAttribute('aria-selected', String(!isSim));
  els.tabBtnSimulators.setAttribute('aria-selected', String(isSim));
  els.tabPanelOcr.hidden = isSim;
  els.tabPanelSimulators.hidden = !isSim;

  if (updateHash && history.replaceState) {
    history.replaceState(null, '', isSim ? '#simuladores' : '#ocr');
  }
}

els.tabBtnOcr?.addEventListener('click', () => activateTab('ocr'));
els.tabBtnSimulators?.addEventListener('click', () => activateTab('simulators'));

function activateAnalysisMode(mode) {
  const isSeries = mode === 'series';
  const isAudit = mode === 'audit';
  const isAndv = mode === 'andv';

  els.subTabSeries.setAttribute('aria-selected', String(isSeries));
  els.subTabAudit.setAttribute('aria-selected', String(isAudit));
  els.subTabAndv?.setAttribute('aria-selected', String(isAndv));

  els.panelSeriesMode.hidden = !isSeries;
  els.panelAuditMode.hidden = !isAudit;
  if (els.panelAndvMode) els.panelAndvMode.hidden = !isAndv;

  els.seriesResultsWrap.hidden = !isSeries;
  els.auditResultsWrap.hidden = !isAudit;
  if (els.andvResultsWrap) els.andvResultsWrap.hidden = !isAndv;
}

els.subTabSeries?.addEventListener('click', () => activateAnalysisMode('series'));
els.subTabAudit?.addEventListener('click', () => activateAnalysisMode('audit'));
els.subTabAndv?.addEventListener('click', () => {
  activateAnalysisMode('andv');
  computeAndRenderAndv();
});

els.btnToggleCvOptions?.addEventListener('click', () => {
  const willOpen = els.cvAdvancedDrawer.hidden;
  els.cvAdvancedDrawer.hidden = !willOpen;
  els.btnToggleCvOptions.setAttribute('aria-expanded', String(willOpen));
});

/* ==================== VISÃO COMPUTACIONAL & OCR ==================== */
function runPreprocess() {
  if (!state.sourceImage) return;
  const sensitivity = parseFloat(els.sensitivity.value);
  els.sensitivityVal.textContent = sensitivity.toFixed(2);

  const report = preprocessManuscript(state.sourceImage, els.processedCanvas, {
    sensitivity,
    removeLines: els.chkRemoveLines ? els.chkRemoveLines.checked : true,
    denoise: els.chkDenoise.checked,
    thickenStrokes: els.chkThicken.checked
  });

  state.detectedSplitX = report.columnSplit ? report.columnSplit.splitX : null;

  setStatus(
    els.cvStatus,
    'CV:',
    `${report.width}×${report.height}px | Tinta: ${(report.inkRatio * 100).toFixed(1)}% | ${report.qualityHint}`
  );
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

els.fileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  stopCamera();
  const objectUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(objectUrl);
    loadSourceCanvasFromImage(img);
    setStatus(els.ocrStatus, 'OCR:', 'Foto carregada. Clique em Executar OCR para reconhecer os valores.');
  };
  img.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    setStatus(els.cvStatus, 'CV:', 'Não foi possível decodificar a imagem selecionada.');
  };
  img.src = objectUrl;
  e.target.value = '';
});

els.btnCamera.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    setStatus(els.cvStatus, 'CV:', 'Câmera não suportada neste navegador. Use Carregar Foto ou Amostra de Caderno.');
    return;
  }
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
    setStatus(els.cvStatus, 'CV:', 'Câmera ativa. Enquadre o manuscrito e clique em Capturar Quadro.');
  } catch (err) {
    setStatus(els.cvStatus, 'CV:', `Câmera indisponível (${err.message}). Use Carregar Foto ou Amostra de Caderno.`);
  }
});

els.btnCapture.addEventListener('click', () => {
  const video = els.cameraVideo;
  if (!state.cameraStream || video.videoWidth === 0 || video.videoHeight === 0) {
    setStatus(els.cvStatus, 'CV:', 'Aguarde o vídeo da câmera inicializar antes de capturar.');
    return;
  }
  els.sourceCanvas.width = video.videoWidth;
  els.sourceCanvas.height = video.videoHeight;
  els.sourceCanvas.getContext('2d').drawImage(video, 0, 0);
  state.sourceImage = els.sourceCanvas;
  stopCamera();
  runPreprocess();
});

els.btnSynthetic.addEventListener('click', () => {
  stopCamera();
  renderSyntheticManuscript(els.sourceCanvas);
  state.sourceImage = els.sourceCanvas;
  runPreprocess();
  activateAnalysisMode('series');
  setStatus(els.ocrStatus, 'OCR:', 'Amostra de série gerada no Canvas. Clique em Executar OCR.');
});

els.btnSyntheticAudit?.addEventListener('click', () => {
  stopCamera();
  renderSyntheticCalculations(els.sourceCanvas);
  state.sourceImage = els.sourceCanvas;
  runPreprocess();
  activateAnalysisMode('audit');
  setStatus(els.ocrStatus, 'OCR:', 'Amostra de contas à mão gerada no Canvas. Clique em Executar OCR.');
});

els.btnSyntheticAndv?.addEventListener('click', () => {
  stopCamera();
  renderSyntheticAndvSheet(els.sourceCanvas);
  state.sourceImage = els.sourceCanvas;
  runPreprocess();
  activateAnalysisMode('andv');
  setStatus(els.ocrStatus, 'OCR:', 'Amostra de ficha A-N-D-V (2 colunas) gerada. Clique em Executar OCR.');
});

['input', 'change'].forEach((evt) => {
  els.sensitivity.addEventListener(evt, runPreprocess);
});
els.chkRemoveLines?.addEventListener('change', runPreprocess);
els.chkDenoise.addEventListener('change', runPreprocess);
els.chkThicken.addEventListener('change', runPreprocess);

els.btnRunOcr.addEventListener('click', async () => {
  if (!state.sourceImage) {
    setStatus(els.ocrStatus, 'OCR:', 'Carregue uma foto ou gere a amostra de caderno antes do OCR.');
    return;
  }

  els.btnRunOcr.disabled = true;
  setStatus(els.ocrStatus, 'OCR:', 'Inicializando worker Tesseract.js (WASM)...');

  try {
    const colMode = els.ocrColumnsMode ? els.ocrColumnsMode.value : 'auto';
    const splitX = colMode === 'single'
      ? null
      : colMode === 'two'
        ? (state.detectedSplitX || Math.round(els.processedCanvas.width * 0.42))
        : state.detectedSplitX;

    const result = await recognizeManuscript(els.processedCanvas, {
      lang: els.ocrLang.value,
      numericOnly: els.chkNumericOnly.checked,
      splitX,
      onProgress: ({ status, progress }) => {
        setStatus(els.ocrStatus, 'OCR:', `${status} (${Math.round(progress * 100)}%)`);
      }
    });

    els.ocrRawText.value = result.text.trim();
    const andvParsed = parseAndvFromText(result.text);
    const hasAndv = andvParsed.a !== null && andvParsed.n !== null;
    const auditReport = auditHandwrittenCalculations(result.text);
    const extracted = auditReport.summary.total > 0 && !/:\s*\d/.test(result.text)
      ? []
      : extractSeriesFromText(result.text);

    if (hasAndv) {
      applyParsedAndv(andvParsed);
    }

    if (auditReport.summary.total > 0) {
      els.auditEditor.value = auditReport.items.map((item) => item.rawLine).join('\n');
      computeAndRenderAudit();
    }

    if (extracted.length >= 2) {
      els.seriesEditor.value = formatSeriesForEditor(extracted);
      computeAndRenderSeries();
    }

    if (hasAndv) {
      activateAnalysisMode('andv');
      setStatus(
        els.ocrStatus,
        'OCR:',
        `Concluído em ${result.elapsedMs} ms (${result.confidence}%) | Ficha A-N-D-V extraída, auditada e replicada.`
      );
    } else if (auditReport.summary.total > 0 && extracted.length < 2) {
      activateAnalysisMode('audit');
      setStatus(
        els.ocrStatus,
        'OCR:',
        `Concluído em ${result.elapsedMs} ms (${result.confidence}%) | ${auditReport.summary.total} contas auditadas (${auditReport.summary.error} divergente(s)).`
      );
    } else if (extracted.length >= 2) {
      activateAnalysisMode('series');
      setStatus(
        els.ocrStatus,
        'OCR:',
        `Concluído em ${result.elapsedMs} ms | Confiança: ${result.confidence}% | ${extracted.length} pontos extraídos.`
      );
    } else {
      setStatus(
        els.ocrStatus,
        'OCR:',
        `Concluído em ${result.elapsedMs} ms (${result.confidence}%). Ajuste o texto bruto e use "→ Série", "→ Auditar" ou "→ A-N-D-V".`
      );
    }
  } catch (err) {
    setStatus(els.ocrStatus, 'OCR:', `Erro: ${err.message}`);
  } finally {
    els.btnRunOcr.disabled = false;
  }
});

els.btnExtractFromOcr?.addEventListener('click', () => {
  const raw = els.ocrRawText.value;
  if (!raw.trim()) {
    setStatus(els.ocrStatus, 'OCR:', 'Nenhum texto bruto para extrair.');
    return;
  }
  const extracted = extractSeriesFromText(raw);
  if (extracted.length < 2) {
    setStatus(els.ocrStatus, 'OCR:', 'Menos de 2 valores reconhecidos no texto bruto. Edite a série diretamente.');
    return;
  }
  els.seriesEditor.value = formatSeriesForEditor(extracted);
  activateAnalysisMode('series');
  computeAndRenderSeries();
  setStatus(els.ocrStatus, 'OCR:', `${extracted.length} pontos extraídos para a série.`);
});

els.btnAuditFromOcr?.addEventListener('click', () => {
  const raw = els.ocrRawText.value;
  if (!raw.trim()) {
    setStatus(els.ocrStatus, 'OCR:', 'Nenhum texto bruto para auditar.');
    return;
  }
  const report = auditHandwrittenCalculations(raw, { allowStandalone: true });
  if (report.summary.total === 0) {
    setStatus(els.ocrStatus, 'OCR:', 'Nenhuma conta aritmética ou variação detectada no texto bruto.');
    return;
  }
  els.auditEditor.value = report.items.map((item) => item.rawLine).join('\n');
  activateAnalysisMode('audit');
  computeAndRenderAudit();
  setStatus(els.ocrStatus, 'OCR:', `${report.summary.total} conta(s) enviada(s) para auditoria.`);
});

els.btnAndvFromOcr?.addEventListener('click', () => {
  const raw = els.ocrRawText.value;
  if (!raw.trim()) {
    setStatus(els.ocrStatus, 'OCR:', 'Nenhum texto bruto para estruturar na ficha A-N-D-V.');
    return;
  }
  const parsed = parseAndvFromText(raw);
  applyParsedAndv(parsed);
  activateAnalysisMode('andv');
  setStatus(els.ocrStatus, 'OCR:', 'Ficha A-N-D-V preenchida a partir do texto bruto.');
});

/* ==================== MOTOR ESTATÍSTICO DA SÉRIE ==================== */
function computeAndRenderSeries() {
  const parsed = parseEditorInput(els.seriesEditor.value);
  if (parsed.length < 2) {
    els.seriesSummary.innerHTML = '<p class="warn">Forneça pelo menos 2 linhas numéricas válidas (ex.: Jan: 1200).</p>';
    els.seriesTableBody.innerHTML = '';
    els.seriesChart.innerHTML = '';
    return;
  }

  const analysis = analyzeSeries(parsed);
  const firstLabel = escapeHtml(parsed[0].label);
  const lastLabel = escapeHtml(parsed[parsed.length - 1].label);

  els.seriesSummary.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Variação Total (${firstLabel} → ${lastLabel})</span>
        <strong class="kpi-value ${analysis.overall.relativePercent === null ? '' : analysis.overall.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(analysis.overall.relativePercent, 2, '%')}</strong>
        <span class="kpi-sub">Fator: ${fmt(analysis.overall.multiplier, 4, 'x')} | Delta: ${fmtSigned(analysis.overall.absoluteDelta, 2)}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Taxa Composta (CAGR / MG)</span>
        <strong class="kpi-value">${fmtSigned(analysis.cagrPercent, 2, '%')}</strong>
        <span class="kpi-sub">Média Aritmética: ${fmtSigned(analysis.arithmeticMeanPercent, 2, '%')}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Arrasto de Volatilidade (MA − MG)</span>
        <strong class="kpi-value">${fmt(analysis.volatilityDragPercent, 3, ' p.p.')}</strong>
        <span class="kpi-sub">Desvio-padrão das taxas: ${fmt(analysis.rateStdDevPercent, 2, ' p.p.')}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Log-Retorno Acumulado (Aditivo)</span>
        <strong class="kpi-value">${fmtSigned(analysis.cumulativeLogReturnPercent, 2, '%')}</strong>
        <span class="kpi-sub">Prova: V0·exp(Σ r_log) = ${fmt(analysis.expLogCheckValue, 2)}</span>
      </div>
    </div>
  `;

  els.seriesTableBody.innerHTML = analysis.steps.map((s) => `
    <tr>
      <td>${escapeHtml(s.fromLabel)} → ${escapeHtml(s.toLabel)}</td>
      <td>${fmt(s.v0, 2)}</td>
      <td>${fmt(s.v1, 2)}</td>
      <td>${fmtSigned(s.absoluteDelta, 2)}</td>
      <td class="${s.relativePercent === null ? '' : s.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(s.relativePercent, 2, '%')}</td>
      <td>${fmt(s.multiplier, 4, 'x')}</td>
      <td>${fmtSigned(s.logReturnPercent, 2, '%')}</td>
      <td>${fmtSigned(s.asymmetryRecoveryPercent, 2, '%')}</td>
    </tr>
  `).join('');

  renderSeriesChart(els.seriesChart, parsed, analysis);
}

els.btnComputeSeries.addEventListener('click', computeAndRenderSeries);
els.seriesEditor.addEventListener('input', () => {
  clearTimeout(state.seriesDebounce);
  state.seriesDebounce = setTimeout(computeAndRenderSeries, 220);
});

document.querySelectorAll('[data-series-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = SERIES_PRESETS[btn.dataset.seriesPreset];
    if (!preset) return;
    els.seriesEditor.value = preset;
    computeAndRenderSeries();
  });
});

/* ==================== AUDITORIA DE CONTAS MANUSCRITAS ==================== */
const AUDIT_STATUS_LABEL = {
  ok: 'Correto',
  error: 'Divergente',
  warning: 'Alerta',
  info: 'Calculado'
};

function computeAndRenderAudit() {
  const report = auditHandwrittenCalculations(els.auditEditor.value, { allowStandalone: true });
  const { summary, items } = report;

  if (els.auditBadge) {
    els.auditBadge.classList.remove('has-errors', 'all-ok');
    if (summary.error > 0) {
      els.auditBadge.textContent = `${summary.error} erro${summary.error > 1 ? 's' : ''}`;
      els.auditBadge.classList.add('has-errors');
    } else if (summary.total > 0) {
      els.auditBadge.textContent = `${summary.ok}/${summary.total}`;
      els.auditBadge.classList.add('all-ok');
    } else {
      els.auditBadge.textContent = '0';
    }
  }

  if (summary.total === 0) {
    els.auditSummary.innerHTML = '<p class="warn">Escreva contas no formato "100 + 25 = 125", "50 + 50% = 100" ou "80 -> 100 = +25%" (uma por linha).</p>';
    els.auditTableBody.innerHTML = '';
    return;
  }

  els.auditSummary.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Contas Auditadas</span>
        <strong class="kpi-value">${summary.total}</strong>
        <span class="kpi-sub">Operações reconhecidas</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Corretas</span>
        <strong class="kpi-value pos">${summary.ok}</strong>
        <span class="kpi-sub">Exatas ou arredondadas</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Divergentes</span>
        <strong class="kpi-value ${summary.error > 0 ? 'neg' : ''}">${summary.error}</strong>
        <span class="kpi-sub">Erros de cálculo detectados</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Alertas / Sem "="</span>
        <strong class="kpi-value">${summary.warning + summary.info}</strong>
        <span class="kpi-sub">Divisão por zero ou avulsas</span>
      </div>
    </div>
  `;

  els.auditTableBody.innerHTML = items.map((item) => `
    <tr>
      <td>L${item.lineNumber}</td>
      <td style="text-align:left;">${escapeHtml(item.expression)}</td>
      <td>${escapeHtml(item.claimedDisplay)}</td>
      <td><strong>${escapeHtml(item.expectedDisplay)}</strong></td>
      <td class="${item.status === 'error' ? 'neg' : ''}">${escapeHtml(item.deltaDisplay)}</td>
      <td><span class="audit-pill ${escapeHtml(item.status)}">${AUDIT_STATUS_LABEL[item.status] || item.status}</span></td>
      <td style="text-align:left; white-space:normal;">${escapeHtml(item.explanation)}</td>
    </tr>
  `).join('');
}

els.btnRunAudit?.addEventListener('click', computeAndRenderAudit);
els.auditEditor?.addEventListener('input', () => {
  clearTimeout(state.auditDebounce);
  state.auditDebounce = setTimeout(computeAndRenderAudit, 200);
});

document.querySelectorAll('[data-audit-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = AUDIT_PRESETS[btn.dataset.auditPreset];
    if (!preset) return;
    els.auditEditor.value = preset;
    computeAndRenderAudit();
  });
});

/* ==================== FICHA A-N-D-V & RÉPLICA ESTRUTURADA ==================== */
function getAndvState() {
  const parseOpt = (inputEl) => {
    const v = parseFloat(inputEl.value);
    return Number.isFinite(v) ? v : null;
  };
  return {
    a: parseOpt(els.andvA),
    n: parseOpt(els.andvN),
    d: parseOpt(els.andvD),
    v: parseOpt(els.andvV),
    stepsText: els.andvStepsEditor.value,
    conclusionText: els.andvConclusion.value
  };
}

function applyParsedAndv(parsed) {
  if (parsed.a !== null) els.andvA.value = String(parsed.a);
  if (parsed.n !== null) els.andvN.value = String(parsed.n);
  if (parsed.d !== null) els.andvD.value = String(parsed.d);
  if (parsed.v !== null) els.andvV.value = String(parsed.v);
  if (parsed.stepsText) els.andvStepsEditor.value = parsed.stepsText;
  if (parsed.conclusionText) els.andvConclusion.value = parsed.conclusionText;
  computeAndRenderAndv();
}

function computeAndRenderAndv() {
  if (!els.andvA || !els.andvReplicaCanvas) return;
  const form = getAndvState();
  const audit = auditAndvSheet(form);
  state.lastAndvAudit = { ...form, audit };

  if (els.andvBadge) {
    els.andvBadge.classList.remove('has-errors', 'all-ok');
    if (audit.summary.error > 0) {
      els.andvBadge.textContent = `${audit.summary.error} erro${audit.summary.error > 1 ? 's' : ''}`;
      els.andvBadge.classList.add('has-errors');
    } else if (audit.valid) {
      els.andvBadge.textContent = `${audit.summary.ok}/${audit.summary.total}`;
      els.andvBadge.classList.add('all-ok');
    } else {
      els.andvBadge.textContent = '!';
    }
  }

  els.andvAuditBody.innerHTML = audit.checks.map((c) => `
    <tr>
      <td>${escapeHtml(c.label)}</td>
      <td>${escapeHtml(c.claimed)}</td>
      <td><strong>${escapeHtml(c.expected)}</strong></td>
      <td><span class="audit-pill ${escapeHtml(c.status)}">${AUDIT_STATUS_LABEL[c.status] || c.status}</span></td>
      <td style="text-align:left; white-space:normal;">${escapeHtml(c.message)}</td>
    </tr>
  `).join('');

  renderAndvReplica(els.andvReplicaCanvas, {
    ...form,
    audit,
    theme: els.replicaTheme ? els.replicaTheme.value : 'paper',
    corrected: els.replicaMode ? els.replicaMode.value === 'corrected' : true,
    showAuditMarks: els.chkReplicaMarks ? els.chkReplicaMarks.checked : true
  });
}

[els.andvA, els.andvN, els.andvD, els.andvV, els.andvStepsEditor, els.andvConclusion].forEach((el) => {
  el?.addEventListener('input', () => {
    clearTimeout(state.andvDebounce);
    state.andvDebounce = setTimeout(computeAndRenderAndv, 180);
  });
});

[els.replicaTheme, els.replicaMode, els.chkReplicaMarks].forEach((el) => {
  el?.addEventListener('change', computeAndRenderAndv);
});

document.querySelectorAll('[data-andv-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = ANDV_PRESETS[btn.dataset.andvPreset];
    if (!p) return;
    els.andvA.value = String(p.a);
    els.andvN.value = String(p.n);
    els.andvD.value = String(p.d);
    els.andvV.value = String(p.v);
    els.andvStepsEditor.value = p.steps;
    els.andvConclusion.value = p.conclusion;
    computeAndRenderAndv();
  });
});

els.btnDownloadReplica?.addEventListener('click', () => {
  if (!els.andvReplicaCanvas) return;
  const link = document.createElement('a');
  link.download = 'replica-ficha-andv.png';
  link.href = els.andvReplicaCanvas.toDataURL('image/png');
  link.click();
});

els.btnCopyReplica?.addEventListener('click', async () => {
  const current = state.lastAndvAudit || { ...getAndvState(), audit: null };
  const txt = buildReplicaText({
    ...current,
    corrected: els.replicaMode ? els.replicaMode.value === 'corrected' : true
  });
  try {
    await navigator.clipboard.writeText(txt);
    setStatus(els.ocrStatus, 'Réplica:', 'Texto estruturado copiado para a área de transferência.');
  } catch {
    setStatus(els.ocrStatus, 'Réplica:', 'Não foi possível copiar automaticamente.');
  }
});

/* ==================== SIMULADORES DIRETOS ==================== */
function updateDirectCalc() {
  const v0 = parseFloat(els.calcV0.value);
  const v1 = parseFloat(els.calcV1.value);
  if (!Number.isFinite(v0) || !Number.isFinite(v1)) {
    els.calcOutput.innerHTML = '<p class="warn">Informe valores numéricos válidos para V0 e V1.</p>';
    return;
  }

  const res = computeTransition(v0, v1);
  const warnHtml = res.warnings.length
    ? `<p class="warn">${res.warnings.map(escapeHtml).join(' ')}</p>`
    : '';

  els.calcOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Variação Absoluta (ΔV):</span> <strong>${fmtSigned(res.absoluteDelta, 2)}</strong></div>
      <div><span>Variação Percentual (r):</span> <strong class="${res.relativePercent === null ? '' : res.relativePercent >= 0 ? 'pos' : 'neg'}">${fmtSigned(res.relativePercent, 2, '%')}</strong></div>
      <div><span>Fator Multiplicativo (1 + r):</span> <strong>${fmt(res.multiplier, 4, 'x')}</strong></div>
      <div><span>Retorno Logarítmico ln(V1/V0):</span> <strong>${fmtSigned(res.logReturnPercent, 2, '%')}</strong></div>
      <div><span>Taxa reversa p/ voltar a V0:</span> <strong>${fmtSigned(res.asymmetryRecoveryPercent, 2, '%')}</strong></div>
      <div><span>Efeito ida-e-volta (+p% e −p%):</span> <strong class="neg">${fmt(res.roundTripNetLossPercent, 2, '%')}</strong></div>
    </div>
    ${warnHtml}
  `;
}

function updatePpCalc() {
  const r0 = parseFloat(els.rate0.value);
  const r1 = parseFloat(els.rate1.value);
  if (!Number.isFinite(r0) || !Number.isFinite(r1)) {
    els.ppOutput.innerHTML = '<p class="warn">Informe duas taxas válidas em %.</p>';
    return;
  }
  const res = compareRates(r0, r1);
  els.ppOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Diferença Absoluta:</span> <strong>${fmtSigned(res.percentagePoints, 2, ' p.p.')}</strong></div>
      <div><span>Variação Relativa da Taxa:</span> <strong>${fmtSigned(res.relativeChangePercent, 2, '%')}</strong></div>
    </div>
  `;
}

function updateChainCalc() {
  const nums = els.chainInput.value
    .split(/[;\s]+/)
    .map((s) => parseFloat(s.replace(',', '.')))
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0) {
    els.chainOutput.innerHTML = '<p class="warn">Digite ao menos uma taxa em % (ex.: 0.42 0.56).</p>';
    return;
  }

  const res = chainRates(nums);
  els.chainOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Acumulado Composto Real:</span> <strong class="pos">${fmtSigned(res.compoundedPercent, 4, '%')}</strong></div>
      <div><span>Soma Ingênua (Erro didático):</span> <strong>${fmtSigned(res.naiveSumPercent, 4, '%')}</strong></div>
      <div><span>Diferença de Encadeamento:</span> <strong>${fmtSigned(res.compoundingSpreadPP, 4, ' p.p.')}</strong></div>
    </div>
  `;
}

function updateRetentionCalc() {
  const startBase = parseFloat(els.retStart.value);
  const lostBase = parseFloat(els.retLost.value);
  const expansionBase = parseFloat(els.retExp.value);
  if (!Number.isFinite(startBase) || startBase <= 0 || !Number.isFinite(lostBase) || !Number.isFinite(expansionBase)) {
    els.retOutput.innerHTML = '<p class="warn">MRR Inicial deve ser maior que zero e os campos precisam ser numéricos.</p>';
    return;
  }

  const res = computeRetentionMetrics({ startBase, lostBase, expansionBase });
  els.retOutput.innerHTML = `
    <div class="mini-metrics">
      <div><span>Churn Rate:</span> <strong class="neg">${fmt(res.churnPercent, 2, '%')}</strong></div>
      <div><span>GRR (Retenção Bruta):</span> <strong>${fmt(res.grrPercent, 2, '%')}</strong></div>
      <div><span>NRR (Retenção Líquida):</span> <strong class="${res.nrrPercent >= 100 ? 'pos' : 'neg'}">${fmt(res.nrrPercent, 2, '%')}</strong></div>
      <div><span>Vida média implícita (1 / Churn):</span> <strong>${Number.isFinite(res.impliedLifetimePeriods) ? fmt(res.impliedLifetimePeriods, 1, ' períodos') : 'Infinito'}</strong></div>
    </div>
  `;
}

document.querySelectorAll('[data-sim-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.simPreset;
    if (key === 'drop50') {
      els.calcV0.value = '100';
      els.calcV1.value = '50';
      updateDirectCalc();
    } else if (key === 'zero') {
      els.calcV0.value = '0';
      els.calcV1.value = '50';
      updateDirectCalc();
    } else if (key === 'neg') {
      els.calcV0.value = '-100';
      els.calcV1.value = '50';
      updateDirectCalc();
    } else if (key === 'selic') {
      els.rate0.value = '10.50';
      els.rate1.value = '12.25';
      updatePpCalc();
    } else if (key === 'ipca6m') {
      els.chainInput.value = '0.42 0.56 0.16 0.38 0.46 0.21';
      updateChainCalc();
    } else if (key === 'three10') {
      els.chainInput.value = '10 10 10';
      updateChainCalc();
    } else if (key === 'saas-healthy') {
      els.retStart.value = '100000';
      els.retLost.value = '3500';
      els.retExp.value = '11500';
      updateRetentionCalc();
    }
  });
});

[els.calcV0, els.calcV1].forEach((el) => el.addEventListener('input', updateDirectCalc));
[els.rate0, els.rate1].forEach((el) => el.addEventListener('input', updatePpCalc));
els.chainInput.addEventListener('input', updateChainCalc);
[els.retStart, els.retLost, els.retExp].forEach((el) => el.addEventListener('input', updateRetentionCalc));

// Inicialização
if (window.location.hash === '#simuladores') {
  activateTab('simulators', { updateHash: false });
} else {
  activateTab('ocr', { updateHash: false });
}

renderSyntheticManuscript(els.sourceCanvas);
state.sourceImage = els.sourceCanvas;
runPreprocess();
computeAndRenderSeries();
computeAndRenderAudit();
computeAndRenderAndv();
updateDirectCalc();
updatePpCalc();
updateChainCalc();
updateRetentionCalc();
