/**
 * Adaptador Client-Side para Tesseract.js v5 (WASM)
 * Carregado sob demanda via CDN leve, compatível 100% com GitHub Pages (HTTPS estático).
 * Inclui gerenciamento de Worker reutilizável, timeout explícito e modo numérico estrito.
 */

const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

let workerInstance = null;
let currentLang = null;

function loadTesseractScript(timeoutMs = 15000) {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TESSERACT_CDN}"]`);
    if (existing) {
      if (existing.dataset.failed === 'true') {
        existing.remove();
      } else {
        const timer = setTimeout(() => {
          reject(new Error('Timeout ao aguardar carregamento do Tesseract.js.'));
        }, timeoutMs);
        existing.addEventListener('load', () => {
          clearTimeout(timer);
          resolve(window.Tesseract);
        }, { once: true });
        existing.addEventListener('error', () => {
          clearTimeout(timer);
          existing.remove();
          reject(new Error('Falha ao carregar Tesseract.js via CDN.'));
        }, { once: true });
        return;
      }
    }

    const script = document.createElement('script');
    script.src = TESSERACT_CDN;
    script.async = true;

    const timer = setTimeout(() => {
      script.dataset.failed = 'true';
      script.remove();
      reject(new Error('Timeout ao baixar biblioteca Tesseract.js. Verifique sua conexão.'));
    }, timeoutMs);

    script.onload = () => {
      clearTimeout(timer);
      resolve(window.Tesseract);
    };
    script.onerror = () => {
      clearTimeout(timer);
      script.dataset.failed = 'true';
      script.remove();
      reject(new Error('Não foi possível carregar Tesseract.js a partir da CDN.'));
    };

    document.head.appendChild(script);
  });
}

/**
 * Inicializa ou reutiliza Worker WASM do Tesseract.
 * @param {string} lang Idioma ('por' ou 'eng')
 * @param {function} onProgress Callback de progresso ({ status, progress })
 */
async function getWorker(lang, onProgress) {
  const Tesseract = await loadTesseractScript();

  if (workerInstance && currentLang === lang) {
    return workerInstance;
  }

  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
  }

  workerInstance = await Tesseract.createWorker(lang, 1, {
    logger: (msg) => {
      if (typeof onProgress === 'function') {
        onProgress({
          status: msg.status || 'processando',
          progress: typeof msg.progress === 'number' ? msg.progress : 0
        });
      }
    }
  });
  currentLang = lang;
  return workerInstance;
}

function cropCanvasRegion(sourceCanvas, x, y, w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(16, Math.round(w));
  c.height = Math.max(16, Math.round(h));
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(sourceCanvas, x, y, w, h, 0, 0, c.width, c.height);
  return c;
}

/**
 * Executa OCR sobre um Canvas pre-processado pelo pipeline de Visão Computacional.
 * Suporta divisão automática em 2 colunas (ex.: ficha A-N-D-V | Cálculos).
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} options
 * @returns {Promise<{text: string, leftText?: string, rightText?: string, confidence: number, elapsedMs: number}>}
 */
export async function recognizeManuscript(canvas, options = {}) {
  const {
    lang = 'por',
    numericOnly = false,
    psm = '6', // 6 = Assume a single uniform block of text
    splitX = null,
    timeoutMs = 45000,
    onProgress = null
  } = options;

  const startedAt = performance.now();
  const useTwoColumns = Number.isFinite(splitX) && splitX > 48 && splitX < canvas.width - 48;

  let activePart = 0;
  const worker = await getWorker(lang, (info) => {
    if (typeof onProgress === 'function') {
      const scaledProgress = useTwoColumns
        ? (activePart * 0.5) + (info.progress * 0.5)
        : info.progress;
      onProgress({ status: info.status, progress: scaledProgress });
    }
  });

  const params = {
    tessedit_pageseg_mode: String(psm)
  };

  if (numericOnly) {
    params.tessedit_char_whitelist = '0123456789.,-+:%/ ';
  } else {
    params.tessedit_char_whitelist = '';
  }

  await worker.setParameters(params);

  let timeoutId = null;
  const runJob = async () => {
    if (!useTwoColumns) {
      const res = await worker.recognize(canvas);
      return {
        text: res.data.text || '',
        confidence: Math.round(res.data.confidence || 0)
      };
    }

    const margin = 8;
    const leftCanvas = cropCanvasRegion(canvas, 0, 0, Math.max(16, splitX - margin), canvas.height);
    const rightCanvas = cropCanvasRegion(
      canvas,
      Math.min(canvas.width - 16, splitX + margin),
      0,
      Math.max(16, canvas.width - (splitX + margin)),
      canvas.height
    );

    activePart = 0;
    const leftRes = await worker.recognize(leftCanvas);
    activePart = 1;
    const rightRes = await worker.recognize(rightCanvas);

    const leftText = (leftRes.data.text || '').trim();
    const rightText = (rightRes.data.text || '').trim();
    const avgConf = Math.round(((leftRes.data.confidence || 0) + (rightRes.data.confidence || 0)) / 2);

    return {
      text: [leftText, rightText].filter(Boolean).join('\n'),
      leftText,
      rightText,
      confidence: avgConf
    };
  };

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(async () => {
      await disposeOcrWorker().catch(() => {});
      reject(new Error('Tempo limite de OCR excedido. Tente recortar uma região menor da folha.'));
    }, timeoutMs);
  });

  try {
    const out = await Promise.race([runJob(), timeoutPromise]);
    const elapsedMs = Math.round(performance.now() - startedAt);

    return {
      ...out,
      elapsedMs
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function disposeOcrWorker() {
  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
    currentLang = null;
  }
}
