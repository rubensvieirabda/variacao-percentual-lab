/**
 * Controlador de Apresentação Web (Deck Interativo)
 * Atalhos: Seta Direita/Espaço (proximo), Seta Esquerda (anterior),
 * N (notas do instrutor), F (tela cheia), Home/End (início/fim).
 * Inclui sincronização bidirecional via BroadcastChannel com teleprompter.html.
 */

const SYNC_CHANNEL_NAME = 'modulo01-presentation-sync';
const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel(SYNC_CHANNEL_NAME)
  : null;

const slides = Array.from(document.querySelectorAll('.slide'));
const counterEl = document.getElementById('slideCounter');
const progressBar = document.getElementById('progressBar');
const notesBox = document.getElementById('speakerNotes');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnNotes = document.getElementById('btnNotes');
const btnFullscreen = document.getElementById('btnFullscreen');

let current = 0;

function renderSlide(index, { broadcast = true } = {}) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === current);
    s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
  });

  counterEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  const pct = ((current + 1) / slides.length) * 100;
  progressBar.style.width = `${pct}%`;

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

btnPrev.addEventListener('click', () => renderSlide(current - 1));
btnNext.addEventListener('click', () => renderSlide(current + 1));
btnNotes.addEventListener('click', () => {
  notesBox.hidden = !notesBox.hidden;
});
btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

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
    notesBox.hidden = !notesBox.hidden;
  } else if (e.key.toLowerCase() === 'f') {
    btnFullscreen.click();
  }
});

// Leitura do hash inicial (#slide-3)
const hashMatch = window.location.hash.match(/#slide-(\d+)/);
renderSlide(hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0, { broadcast: false });
