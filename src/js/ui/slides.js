/**
 * Controlador de Apresentação Web (Deck Interativo)
 * Atalhos: Seta Direita/Espaço (próximo), Seta Esquerda (anterior),
 * N (notas do instrutor), F (tela cheia), Home/End (início/fim).
 * Inclui sincronização bidirecional via BroadcastChannel com teleprompter.html.
 */

const SYNC_CHANNEL_NAME = 'presentation-sync';
const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel(SYNC_CHANNEL_NAME)
  : null;

const slides = Array.from(document.querySelectorAll('.slide'));
const deckStage = document.getElementById('deckStage');
const counterEl = document.getElementById('slideCounter');
const slideDotsEl = document.getElementById('slideDots');
const progressBar = document.getElementById('progressBar');
const notesBox = document.getElementById('speakerNotes');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnNotes = document.getElementById('btnNotes');
const btnFullscreen = document.getElementById('btnFullscreen');

let current = 0;

if (slideDotsEl) {
  slideDotsEl.innerHTML = slides
    .map((_, i) => `<button class="slide-dot" type="button" data-slide-dot="${i}" aria-label="Ir para slide ${i + 1}"></button>`)
    .join('');

  slideDotsEl.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-slide-dot]');
    if (!dot) return;
    renderSlide(parseInt(dot.dataset.slideDot, 10));
  });
}

function renderSlide(index, { broadcast = true } = {}) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === current);
    s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
  });

  if (slideDotsEl) {
    slideDotsEl.querySelectorAll('.slide-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  counterEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  progressBar.style.width = `${((current + 1) / slides.length) * 100}%`;
  btnPrev.disabled = current === 0;
  btnNext.disabled = current === slides.length - 1;

  const note = slides[current].dataset.note || 'Sem notas adicionais para este slide.';
  notesBox.textContent = `NOTAS DO INSTRUTOR: ${note}`;

  if (history.replaceState) {
    history.replaceState(null, '', `#slide-${current + 1}`);
  }

  if (broadcast && syncChannel) {
    syncChannel.postMessage({ type: 'SLIDE_CHANGED', slideIndex: current });
  }
}

if (syncChannel) {
  syncChannel.onmessage = (event) => {
    const msg = event.data;
    if (msg && msg.type === 'GO_TO_SLIDE' && typeof msg.slideIndex === 'number') {
      if (msg.slideIndex !== current) {
        renderSlide(msg.slideIndex, { broadcast: false });
      }
    }
  };
}

function toggleNotes() {
  notesBox.hidden = !notesBox.hidden;
  btnNotes.setAttribute('aria-pressed', String(!notesBox.hidden));
  btnNotes.classList.toggle('active', !notesBox.hidden);
}

btnPrev.addEventListener('click', () => renderSlide(current - 1));
btnNext.addEventListener('click', () => renderSlide(current + 1));
btnNotes.addEventListener('click', toggleNotes);
btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// Suporte a gesto de deslize em dispositivos táteis
let touchStartX = null;
deckStage?.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches?.[0]?.clientX ?? null;
}, { passive: true });
deckStage?.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const dx = (e.changedTouches?.[0]?.clientX ?? touchStartX) - touchStartX;
  touchStartX = null;
  if (Math.abs(dx) > 48) {
    renderSlide(dx < 0 ? current + 1 : current - 1);
  }
}, { passive: true });

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
    e.preventDefault();
    renderSlide(current + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
    e.preventDefault();
    renderSlide(current - 1);
  } else if (e.key === 'Home') {
    renderSlide(0);
  } else if (e.key === 'End') {
    renderSlide(slides.length - 1);
  } else if (e.key.toLowerCase() === 'n') {
    toggleNotes();
  } else if (e.key.toLowerCase() === 'f') {
    btnFullscreen.click();
  }
});

const hashMatch = window.location.hash.match(/#slide-(\d+)/);
renderSlide(hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0, { broadcast: false });
