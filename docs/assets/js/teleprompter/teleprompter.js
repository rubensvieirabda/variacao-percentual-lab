/**
 * Controlador Interativo do Teleprompter Studio
 * - Motor 60fps independente de taxa de atualização (requestAnimationFrame + dt)
 * - Sincronização bidirecional com slides.html via BroadcastChannel
 * - Persistência em localStorage, import/export .md, countdown 3-2-1 e controle por voz opcional
 */

import {
  escapeHtml,
  parseTeleprompterScript,
  formatDuration,
  estimateWpm
} from '../teleprompter/scriptParser.js';
import { DEFAULT_TELEPROMPTER_SCRIPT } from '../teleprompter/defaultScript.js';

const STORAGE_SETTINGS_KEY = 'mod01_tp_settings_v1';
const STORAGE_SCRIPT_KEY = 'mod01_tp_script_v1';
const SYNC_CHANNEL_NAME = 'presentation-sync';

const DEFAULT_SETTINGS = {
  theme: 'oled',
  font: 'sans',
  fontSize: 52,
  lineHeight: 1.55,
  letterSpacing: 0.01,
  columnWidth: 68,
  guidePos: 32,
  align: 'left',
  speed: 56,
  mirrorX: false,
  mirrorY: false,
  showGuide: true,
  countdown: true,
  autoHideHud: true,
  slideSync: true
};

const state = {
  settings: loadSettings(),
  rawScript: loadScript(),
  parsed: null,
  isPlaying: false,
  isCountingDown: false,
  scrollFloat: 0,
  lastFrameTs: 0,
  elapsedSeconds: 0,
  lastActiveSlide: null,
  lastActiveSectionId: null,
  hudTimer: null,
  toastTimer: null,
  voiceRecognition: null,
  voiceActive: false
};

const els = {
  html: document.documentElement,
  body: document.body,
  stage: document.getElementById('tpStage'),
  scroller: document.getElementById('tpScroller'),
  scriptColumn: document.getElementById('tpScriptColumn'),
  guideLayer: document.getElementById('tpGuideLayer'),
  liveSectionLabel: document.getElementById('liveSectionLabel'),
  progressLine: document.getElementById('tpProgressLine'),
  // Buttons
  btnPlayPause: document.getElementById('btnPlayPause'),
  playLabel: document.getElementById('playLabel'),
  btnResetTop: document.getElementById('btnResetTop'),
  btnMirrorQuick: document.getElementById('btnMirrorQuick'),
  btnVoiceAssist: document.getElementById('btnVoiceAssist'),
  btnChapters: document.getElementById('btnChapters'),
  btnCloseChapters: document.getElementById('btnCloseChapters'),
  btnSettings: document.getElementById('btnSettings'),
  btnCloseSettings: document.getElementById('btnCloseSettings'),
  btnEditor: document.getElementById('btnEditor'),
  btnCloseEditor: document.getElementById('btnCloseEditor'),
  btnSaveScript: document.getElementById('btnSaveScript'),
  btnLoadDefaultScript: document.getElementById('btnLoadDefaultScript'),
  btnExportScript: document.getElementById('btnExportScript'),
  importScriptInput: document.getElementById('importScriptInput'),
  btnShortcuts: document.getElementById('btnShortcuts'),
  btnCloseShortcuts: document.getElementById('btnCloseShortcuts'),
  btnFullscreen: document.getElementById('btnFullscreen'),
  btnResetSettings: document.getElementById('btnResetSettings'),
  // Drawers & Modals
  chaptersDrawer: document.getElementById('chaptersDrawer'),
  chapterList: document.getElementById('chapterList'),
  settingsDrawer: document.getElementById('settingsDrawer'),
  editorModal: document.getElementById('editorModal'),
  scriptTextarea: document.getElementById('scriptTextarea'),
  shortcutsModal: document.getElementById('shortcutsModal'),
  countdownOverlay: document.getElementById('countdownOverlay'),
  countdownNum: document.getElementById('countdownNum'),
  toast: document.getElementById('tpToast'),
  // Controls
  speedRange: document.getElementById('speedRange'),
  speedVal: document.getElementById('speedVal'),
  fontFamilySelect: document.getElementById('fontFamilySelect'),
  fontSizeRange: document.getElementById('fontSizeRange'),
  fontSizeVal: document.getElementById('fontSizeVal'),
  lineHeightRange: document.getElementById('lineHeightRange'),
  lineHeightVal: document.getElementById('lineHeightVal'),
  letterSpacingRange: document.getElementById('letterSpacingRange'),
  letterSpacingVal: document.getElementById('letterSpacingVal'),
  columnWidthRange: document.getElementById('columnWidthRange'),
  columnWidthVal: document.getElementById('columnWidthVal'),
  guidePosRange: document.getElementById('guidePosRange'),
  guidePosVal: document.getElementById('guidePosVal'),
  chkMirrorX: document.getElementById('chkMirrorX'),
  chkMirrorY: document.getElementById('chkMirrorY'),
  chkGuide: document.getElementById('chkGuide'),
  chkCountdown: document.getElementById('chkCountdown'),
  chkAutoHideHud: document.getElementById('chkAutoHideHud'),
  chkSlideSync: document.getElementById('chkSlideSync'),
  // Telemetry
  wpmVal: document.getElementById('wpmVal'),
  remainingVal: document.getElementById('remainingVal'),
  elapsedVal: document.getElementById('elapsedVal'),
  syncDot: document.getElementById('syncDot'),
  syncText: document.getElementById('syncText')
};

const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel(SYNC_CHANNEL_NAME)
  : null;

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || '{}');
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
  } catch {
    // Ignora falha de quota em modo privado
  }
}

function loadScript() {
  try {
    const saved = localStorage.getItem(STORAGE_SCRIPT_KEY);
    return saved && saved.trim() ? saved : DEFAULT_TELEPROMPTER_SCRIPT;
  } catch {
    return DEFAULT_TELEPROMPTER_SCRIPT;
  }
}

function saveScript(text) {
  state.rawScript = text;
  try {
    localStorage.setItem(STORAGE_SCRIPT_KEY, text);
  } catch {
    // Ignora erro de quota
  }
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2400);
}

/* ==================== RENDERIZAÇÃO DO ROTEIRO ==================== */
function renderScript() {
  state.lastActiveSectionId = null;
  state.lastActiveSlide = null;
  state.parsed = parseTeleprompterScript(state.rawScript);
  const { blocks, sections } = state.parsed;

  if (blocks.length === 0) {
    els.scriptColumn.innerHTML = `
      <div class="tp-empty-state">
        <p>Nenhum roteiro carregado.</p>
        <p>Clique em <strong>Roteiro (E)</strong> para escrever ou restaurar o roteiro completo do Módulo 1.</p>
      </div>
    `;
    els.chapterList.innerHTML = '';
    updateTelemetry();
    return;
  }

  els.scriptColumn.innerHTML = blocks.map((b) => {
    if (b.type === 'section') {
      const pill = b.slideNumber !== null
        ? `<span class="tp-slide-pill">SLIDE ${String(b.slideNumber).padStart(2, '0')}</span>`
        : '';
      return `<div class="tp-section-marker" id="${b.id}" data-section-id="${b.sectionId}" data-slide="${b.slideNumber ?? ''}">${pill}<span>${b.html}</span></div>`;
    }
    if (b.type === 'cue') {
      return `<div class="tp-block" data-slide="${b.slideNumber ?? ''}"><span class="tp-cue">${b.html}</span></div>`;
    }
    return `<p class="tp-block" data-section-id="${b.sectionId ?? ''}" data-slide="${b.slideNumber ?? ''}">${b.html}</p>`;
  }).join('');

  els.chapterList.innerHTML = sections.map((sec) => {
    const badge = sec.slideNumber !== null ? `SL ${String(sec.slideNumber).padStart(2, '0')}` : 'BLOCO';
    return `
      <li>
        <button class="tp-chapter-btn" type="button" data-jump-section="${sec.id}" data-jump-slide="${sec.slideNumber ?? ''}">
          <span>${escapeHtml(sec.title)}</span>
          <strong>${badge}</strong>
        </button>
      </li>
    `;
  }).join('');

  updateTelemetry();
}

/* ==================== APLICAÇÃO DE CONFIGURAÇÕES (DESIGN TOKENS) ==================== */
function applySettings() {
  const s = state.settings;
  els.html.setAttribute('data-theme', s.theme);
  els.html.setAttribute('data-font', s.font);

  els.html.style.setProperty('--tp-font-size', `${s.fontSize}px`);
  els.html.style.setProperty('--tp-line-height', String(s.lineHeight));
  els.html.style.setProperty('--tp-letter-spacing', `${s.letterSpacing}em`);
  els.html.style.setProperty('--tp-column-width', `${s.columnWidth}%`);
  els.html.style.setProperty('--tp-text-align', s.align);
  els.html.style.setProperty('--tp-guide-top', `${s.guidePos}%`);

  els.stage.classList.toggle('mirror-x', s.mirrorX);
  els.stage.classList.toggle('mirror-y', s.mirrorY);
  els.guideLayer.classList.toggle('hidden', !s.showGuide);
  els.btnMirrorQuick.classList.toggle('tp-btn-active', s.mirrorX);

  // Sincroniza controles de formulario
  els.fontFamilySelect.value = s.font;
  els.fontSizeRange.value = String(s.fontSize);
  els.fontSizeVal.textContent = `${s.fontSize} px`;
  els.lineHeightRange.value = String(s.lineHeight);
  els.lineHeightVal.textContent = s.lineHeight.toFixed(2);
  els.letterSpacingRange.value = String(s.letterSpacing);
  els.letterSpacingVal.textContent = `${s.letterSpacing.toFixed(3)} em`;
  els.columnWidthRange.value = String(s.columnWidth);
  els.columnWidthVal.textContent = `${s.columnWidth}%`;
  els.guidePosRange.value = String(s.guidePos);
  els.guidePosVal.textContent = `${s.guidePos}%`;
  els.speedRange.value = String(s.speed);
  els.speedVal.textContent = `${s.speed} px/s`;

  els.chkMirrorX.checked = s.mirrorX;
  els.chkMirrorY.checked = s.mirrorY;
  els.chkGuide.checked = s.showGuide;
  els.chkCountdown.checked = s.countdown;
  els.chkAutoHideHud.checked = s.autoHideHud;
  els.chkSlideSync.checked = s.slideSync;

  els.syncDot.classList.toggle('on', s.slideSync && Boolean(syncChannel));
  els.syncText.textContent = s.slideSync && syncChannel ? 'Sync Slides: Ativo' : 'Sync Slides: Off';

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.classList.toggle('tp-btn-active', btn.dataset.setTheme === s.theme);
  });
  document.querySelectorAll('[data-set-align]').forEach((btn) => {
    btn.classList.toggle('tp-btn-active', btn.dataset.setAlign === s.align);
  });

  if (!s.autoHideHud) {
    els.body.classList.remove('hud-hidden');
  }

  saveSettings();
  updateTelemetry();
}

/* ==================== MOTOR DE ROLAGEM 60FPS & TELEMETRIA ==================== */
function getMaxScroll() {
  return Math.max(0, els.scroller.scrollHeight - els.scroller.clientHeight);
}

function updateTelemetry() {
  const maxScroll = getMaxScroll();
  const currentScroll = els.scroller.scrollTop;
  const pct = maxScroll > 0 ? Math.min(100, (currentScroll / maxScroll) * 100) : 0;
  els.progressLine.style.width = `${pct.toFixed(2)}%`;

  const colWidthPx = els.scriptColumn.clientWidth || (window.innerWidth * state.settings.columnWidth) / 100;
  const wpm = estimateWpm({
    pxPerSecond: state.settings.speed,
    fontSizePx: state.settings.fontSize,
    lineHeight: state.settings.lineHeight,
    columnWidthPx: colWidthPx
  });
  els.wpmVal.textContent = `~${wpm} WPM`;

  const remainingPx = Math.max(0, maxScroll - currentScroll);
  const remainingSec = state.settings.speed > 0 ? remainingPx / state.settings.speed : 0;
  els.remainingVal.textContent = formatDuration(remainingSec);
  els.elapsedVal.textContent = formatDuration(state.elapsedSeconds);
}

function detectActiveMarker() {
  const guideY = (window.innerHeight * state.settings.guidePos) / 100;
  const markers = els.scriptColumn.querySelectorAll('.tp-section-marker');
  let activeMarker = null;

  for (const marker of markers) {
    const rect = marker.getBoundingClientRect();
    if (rect.top <= guideY + 24) {
      activeMarker = marker;
    } else {
      break;
    }
  }

  if (!activeMarker) return;

  const sectionId = activeMarker.dataset.sectionId;
  const slideStr = activeMarker.dataset.slide;

  if (sectionId && sectionId !== state.lastActiveSectionId) {
    state.lastActiveSectionId = sectionId;
    const sec = state.parsed?.sections.find((s) => s.id === sectionId);
    if (sec) {
      els.liveSectionLabel.textContent = sec.title;
    }
    document.querySelectorAll('.tp-chapter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.jumpSection === sectionId);
    });
  }

  if (slideStr) {
    const slideNum = parseInt(slideStr, 10);
    if (Number.isFinite(slideNum) && slideNum !== state.lastActiveSlide) {
      state.lastActiveSlide = slideNum;
      if (state.settings.slideSync && syncChannel) {
        syncChannel.postMessage({ type: 'GO_TO_SLIDE', slideIndex: slideNum - 1 });
      }
    }
  }
}

function tick(ts) {
  if (!state.isPlaying) return;

  if (!state.lastFrameTs) {
    state.lastFrameTs = ts;
  }
  const dt = Math.min(0.1, (ts - state.lastFrameTs) / 1000);
  state.lastFrameTs = ts;

  state.elapsedSeconds += dt;
  state.scrollFloat += state.settings.speed * dt;
  els.scroller.scrollTop = state.scrollFloat;

  updateTelemetry();
  detectActiveMarker();

  if (els.scroller.scrollTop >= getMaxScroll() - 1) {
    pausePlayback('Fim do roteiro alcançado.');
    return;
  }

  requestAnimationFrame(tick);
}

function startPlaybackNow() {
  state.isPlaying = true;
  state.lastFrameTs = 0;
  state.scrollFloat = els.scroller.scrollTop;
  els.playLabel.textContent = 'Pausar';
  els.btnPlayPause.classList.remove('tp-btn-primary');
  els.btnPlayPause.classList.add('tp-btn-active');
  scheduleHudHide();
  requestAnimationFrame(tick);
}

function startPlayback() {
  if (state.isPlaying || state.isCountingDown) return;
  closeDrawers();

  if (!state.settings.countdown) {
    startPlaybackNow();
    return;
  }

  state.isCountingDown = true;
  let count = 3;
  els.countdownNum.textContent = String(count);
  els.countdownOverlay.hidden = false;

  const timer = setInterval(() => {
    if (!state.isCountingDown) {
      clearInterval(timer);
      return;
    }
    count -= 1;
    if (count > 0) {
      els.countdownNum.textContent = String(count);
    } else {
      clearInterval(timer);
      state.isCountingDown = false;
      els.countdownOverlay.hidden = true;
      startPlaybackNow();
    }
  }, 850);
}

function pausePlayback(reason = null) {
  state.isPlaying = false;
  state.isCountingDown = false;
  els.countdownOverlay.hidden = true;
  els.playLabel.textContent = 'Iniciar';
  els.btnPlayPause.classList.add('tp-btn-primary');
  els.btnPlayPause.classList.remove('tp-btn-active');
  els.body.classList.remove('hud-hidden');
  clearTimeout(state.hudTimer);
  if (reason) showToast(reason);
}

function togglePlayback() {
  if (state.isPlaying || state.isCountingDown) {
    pausePlayback();
  } else {
    startPlayback();
  }
}

function jumpToElement(el) {
  if (!el) return;
  const guideOffset = (window.innerHeight * state.settings.guidePos) / 100;
  const scrollerRect = els.scroller.getBoundingClientRect();
  const elRect = el.getBoundingClientRect();
  const absoluteTop = elRect.top - scrollerRect.top + els.scroller.scrollTop;
  const targetTop = Math.max(0, absoluteTop - guideOffset + 12);
  els.scroller.scrollTop = targetTop;
  state.scrollFloat = targetTop;
  updateTelemetry();
  detectActiveMarker();
}

function jumpToSlide(slideNum) {
  const marker = els.scriptColumn.querySelector(`.tp-section-marker[data-slide="${slideNum}"]`);
  if (marker) {
    jumpToElement(marker);
    showToast(`Saltou para Slide ${String(slideNum).padStart(2, '0')}`);
  }
}

/* ==================== AUTO-HIDE HUD ==================== */
function scheduleHudHide() {
  clearTimeout(state.hudTimer);
  if (!state.isPlaying || !state.settings.autoHideHud) return;
  if (els.settingsDrawer.classList.contains('open') || els.chaptersDrawer.classList.contains('open')) return;

  state.hudTimer = setTimeout(() => {
    if (state.isPlaying && state.settings.autoHideHud) {
      els.body.classList.add('hud-hidden');
    }
  }, 2600);
}

function revealHudTemporarily() {
  els.body.classList.remove('hud-hidden');
  scheduleHudHide();
}

/* ==================== CONTROLE POR VOZ (OPCIONAL / WEB SPEECH API) ==================== */
function toggleVoiceAssist() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('Web Speech API indisponível neste navegador. Use Espaço ou Seta Cima/Baixo.');
    return;
  }

  if (state.voiceActive && state.voiceRecognition) {
    state.voiceActive = false;
    state.voiceRecognition.stop();
    els.btnVoiceAssist.textContent = 'Voz: Off';
    els.btnVoiceAssist.classList.remove('tp-btn-active');
    showToast('Controle por voz desativado.');
    return;
  }

  const rec = new SpeechRecognition();
  rec.lang = 'pt-BR';
  rec.continuous = true;
  rec.interimResults = true;

  rec.onresult = (event) => {
    const latest = event.results[event.results.length - 1];
    const transcript = (latest?.[0]?.transcript || '').toLowerCase();
    if (transcript.includes('pausar teleprompter')) {
      pausePlayback('Pausado por comando de voz.');
      return;
    }
    if (transcript.includes('iniciar teleprompter')) {
      if (!state.isPlaying) startPlaybackNow();
      return;
    }
    // Enquanto o apresentador fala e a rolagem estiver pausada, avanca suavemente por pulso de fala
    if (!state.isPlaying && latest?.isFinal) {
      const wordBurst = transcript.trim().split(/\s+/).filter(Boolean).length;
      const stepPx = Math.min(180, wordBurst * (state.settings.fontSize * 0.24));
      els.scroller.scrollTop += stepPx;
      state.scrollFloat = els.scroller.scrollTop;
      updateTelemetry();
      detectActiveMarker();
    }
  };

  rec.onerror = () => {
    state.voiceActive = false;
    els.btnVoiceAssist.textContent = 'Voz: Off';
    els.btnVoiceAssist.classList.remove('tp-btn-active');
  };

  rec.onend = () => {
    if (state.voiceActive) {
      try { rec.start(); } catch { /* noop */ }
    }
  };

  try {
    rec.start();
    state.voiceRecognition = rec;
    state.voiceActive = true;
    els.btnVoiceAssist.textContent = 'Voz: Ativo';
    els.btnVoiceAssist.classList.add('tp-btn-active');
    showToast('Voz ativa: diga "iniciar teleprompter" ou "pausar teleprompter".');
  } catch (err) {
    showToast(`Microfone indisponível (${err.message}).`);
  }
}

/* ==================== DRAWERS & MODALS ==================== */
function closeDrawers() {
  els.chaptersDrawer.classList.remove('open');
  els.settingsDrawer.classList.remove('open');
  els.btnChapters.setAttribute('aria-expanded', 'false');
  els.btnSettings.setAttribute('aria-expanded', 'false');
}

function toggleDrawer(drawer, button, otherDrawer, otherBtn) {
  const willOpen = !drawer.classList.contains('open');
  otherDrawer.classList.remove('open');
  otherBtn.setAttribute('aria-expanded', 'false');
  drawer.classList.toggle('open', willOpen);
  button.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) els.body.classList.remove('hud-hidden');
}

/* ==================== EVENTOS ==================== */
els.btnPlayPause.addEventListener('click', togglePlayback);

els.btnResetTop.addEventListener('click', () => {
  pausePlayback();
  els.scroller.scrollTop = 0;
  state.scrollFloat = 0;
  state.elapsedSeconds = 0;
  updateTelemetry();
  detectActiveMarker();
  showToast('Retornou ao topo do roteiro.');
});

els.btnMirrorQuick.addEventListener('click', () => {
  state.settings.mirrorX = !state.settings.mirrorX;
  applySettings();
  showToast(state.settings.mirrorX ? 'Espelhamento horizontal ativado (Vidro 45°).' : 'Espelhamento desativado.');
});

els.btnVoiceAssist.addEventListener('click', toggleVoiceAssist);

els.btnChapters.addEventListener('click', () =>
  toggleDrawer(els.chaptersDrawer, els.btnChapters, els.settingsDrawer, els.btnSettings)
);
els.btnCloseChapters.addEventListener('click', closeDrawers);

els.btnSettings.addEventListener('click', () =>
  toggleDrawer(els.settingsDrawer, els.btnSettings, els.chaptersDrawer, els.btnChapters)
);
els.btnCloseSettings.addEventListener('click', closeDrawers);

els.chapterList.addEventListener('click', (e) => {
  const btn = e.target.closest('.tp-chapter-btn');
  if (!btn) return;
  const target = document.getElementById(btn.dataset.jumpSection);
  jumpToElement(target);
  closeDrawers();
});

// Controls binding
els.speedRange.addEventListener('input', () => {
  state.settings.speed = Number(els.speedRange.value);
  applySettings();
});
els.fontFamilySelect.addEventListener('change', () => {
  state.settings.font = els.fontFamilySelect.value;
  applySettings();
});
els.fontSizeRange.addEventListener('input', () => {
  state.settings.fontSize = Number(els.fontSizeRange.value);
  applySettings();
});
els.lineHeightRange.addEventListener('input', () => {
  state.settings.lineHeight = Number(els.lineHeightRange.value);
  applySettings();
});
els.letterSpacingRange.addEventListener('input', () => {
  state.settings.letterSpacing = Number(els.letterSpacingRange.value);
  applySettings();
});
els.columnWidthRange.addEventListener('input', () => {
  state.settings.columnWidth = Number(els.columnWidthRange.value);
  applySettings();
});
els.guidePosRange.addEventListener('input', () => {
  state.settings.guidePos = Number(els.guidePosRange.value);
  applySettings();
});

document.querySelectorAll('[data-set-theme]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.settings.theme = btn.dataset.setTheme;
    applySettings();
  });
});

document.querySelectorAll('[data-set-align]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.settings.align = btn.dataset.setAlign;
    applySettings();
  });
});

els.chkMirrorX.addEventListener('change', () => { state.settings.mirrorX = els.chkMirrorX.checked; applySettings(); });
els.chkMirrorY.addEventListener('change', () => { state.settings.mirrorY = els.chkMirrorY.checked; applySettings(); });
els.chkGuide.addEventListener('change', () => { state.settings.showGuide = els.chkGuide.checked; applySettings(); });
els.chkCountdown.addEventListener('change', () => { state.settings.countdown = els.chkCountdown.checked; applySettings(); });
els.chkAutoHideHud.addEventListener('change', () => { state.settings.autoHideHud = els.chkAutoHideHud.checked; applySettings(); });
els.chkSlideSync.addEventListener('change', () => { state.settings.slideSync = els.chkSlideSync.checked; applySettings(); });

els.btnResetSettings.addEventListener('click', () => {
  state.settings = { ...DEFAULT_SETTINGS };
  applySettings();
  showToast('Configurações restauradas para o padrão de estúdio.');
});

// Editor modal
els.btnEditor.addEventListener('click', () => {
  pausePlayback();
  closeDrawers();
  els.scriptTextarea.value = state.rawScript;
  els.editorModal.hidden = false;
  els.scriptTextarea.focus();
});

els.btnCloseEditor.addEventListener('click', () => {
  els.editorModal.hidden = true;
});

els.btnSaveScript.addEventListener('click', () => {
  saveScript(els.scriptTextarea.value);
  renderScript();
  els.editorModal.hidden = true;
  showToast(`Roteiro atualizado (${state.parsed.spokenWordCount} palavras faladas).`);
});

els.btnLoadDefaultScript.addEventListener('click', () => {
  els.scriptTextarea.value = DEFAULT_TELEPROMPTER_SCRIPT;
  saveScript(DEFAULT_TELEPROMPTER_SCRIPT);
  renderScript();
  showToast('Roteiro original do Módulo 1 restaurado.');
});

els.importScriptInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    els.scriptTextarea.value = String(reader.result || '');
    showToast(`Arquivo "${file.name}" carregado no editor. Clique em Aplicar Roteiro.`);
  };
  reader.readAsText(file, 'utf-8');
  e.target.value = '';
});

els.editorModal.addEventListener('click', (e) => {
  if (e.target === els.editorModal) {
    els.editorModal.hidden = true;
  }
});

els.shortcutsModal.addEventListener('click', (e) => {
  if (e.target === els.shortcutsModal) {
    els.shortcutsModal.hidden = true;
  }
});

els.btnExportScript.addEventListener('click', () => {
  const blob = new Blob([els.scriptTextarea.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'roteiro-teleprompter.md';
  a.click();
  URL.revokeObjectURL(url);
});

// Shortcuts modal & Fullscreen
els.btnShortcuts.addEventListener('click', () => {
  els.shortcutsModal.hidden = false;
});
els.btnCloseShortcuts.addEventListener('click', () => {
  els.shortcutsModal.hidden = true;
});

els.btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// Sincronização manual de scroll (roda do mouse ou toque)
els.scroller.addEventListener('scroll', () => {
  if (!state.isPlaying) {
    state.scrollFloat = els.scroller.scrollTop;
  } else if (Math.abs(els.scroller.scrollTop - state.scrollFloat) > 12) {
    state.scrollFloat = els.scroller.scrollTop;
  }
  updateTelemetry();
  detectActiveMarker();
}, { passive: true });

// Auto-reveal HUD ao mover mouse ou tocar na borda
window.addEventListener('mousemove', revealHudTemporarily, { passive: true });
window.addEventListener('resize', updateTelemetry, { passive: true });

// Recebe eventos de mudanca de slide vindos de slides.html
if (syncChannel) {
  syncChannel.onmessage = (event) => {
    const msg = event.data;
    if (!state.settings.slideSync || !msg) return;
    if (msg.type === 'SLIDE_CHANGED' && typeof msg.slideIndex === 'number') {
      const targetSlide = msg.slideIndex + 1;
      if (targetSlide !== state.lastActiveSlide) {
        state.lastActiveSlide = targetSlide;
        jumpToSlide(targetSlide);
      }
    }
  };
}

// Atalhos globais de teclado
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const inInput = tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT';

  if (e.key === 'Escape') {
    els.editorModal.hidden = true;
    els.shortcutsModal.hidden = true;
    closeDrawers();
    if (state.isCountingDown) pausePlayback();
    return;
  }

  if (inInput) return;

  if (e.key === ' ') {
    e.preventDefault();
    togglePlayback();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.settings.speed = Math.min(240, state.settings.speed + 6);
    applySettings();
    showToast(`Velocidade: ${state.settings.speed} px/s`);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.settings.speed = Math.max(10, state.settings.speed - 6);
    applySettings();
    showToast(`Velocidade: ${state.settings.speed} px/s`);
  } else if (e.key === ']' || e.key === '+' || e.key === '=') {
    state.settings.fontSize = Math.min(96, state.settings.fontSize + 4);
    applySettings();
  } else if (e.key === '[' || e.key === '-') {
    state.settings.fontSize = Math.max(28, state.settings.fontSize - 4);
    applySettings();
  } else if (e.key.toLowerCase() === 'r') {
    els.btnResetTop.click();
  } else if (e.key.toLowerCase() === 'm') {
    els.btnMirrorQuick.click();
  } else if (e.key.toLowerCase() === 'g') {
    state.settings.showGuide = !state.settings.showGuide;
    applySettings();
  } else if (e.key.toLowerCase() === 'h') {
    els.body.classList.toggle('hud-hidden');
  } else if (e.key.toLowerCase() === 'f') {
    els.btnFullscreen.click();
  } else if (e.key.toLowerCase() === 'c') {
    els.btnChapters.click();
  } else if (e.key.toLowerCase() === 'e') {
    els.btnEditor.click();
  } else if (e.key === '?') {
    els.shortcutsModal.hidden = !els.shortcutsModal.hidden;
  } else if (/^[1-9]$/.test(e.key)) {
    jumpToSlide(parseInt(e.key, 10));
  }
});

// Inicialização
renderScript();
applySettings();
detectActiveMarker();
