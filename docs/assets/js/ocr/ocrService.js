/**
 * Adaptador Client-Side para Tesseract.js v5 (WASM)
 * Carregado sob demanda via CDN leve, compativel 100% com GitHub Pages (HTTPS estatico).
 * Inclui gerenciamento de Worker reutilizavel, timeout explicito e modo numerico estrito.
 */

const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

let workerInstance = null;
let currentLang = null;

function loadTesseractScript(timeoutMs = 15000) {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TESSERACT_CDN}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Tesseract));
      existing.addEventListener('error', () => reject(new Error('Falha ao carregar Tesseract.js via CDN.')));
      return;
    }

    const script = document.createElement('script');
    script.src = TESSERACT_CDN;
    script.async = true;

    const timer = setTimeout(() => {
      reject(new Error('Timeout ao baixar biblioteca Tesseract.js. Verifique sua conexao.'));
    }, timeoutMs);

    script.onload = () => {
      clearTimeout(timer);
      resolve(window.Tesseract);
    };
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Nao foi possivel carregar Tesseract.js a partir da CDN.'));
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

/**
 * Executa OCR sobre um Canvas pre-processado pelo pipeline de Visao Computacional.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} options
 * @returns {Promise<{text: string, confidence: number, elapsedMs: number}>}
 */
export async function recognizeManuscript(canvas, options = {}) {
  const {
    lang = 'por',
    numericOnly = false,
    psm = '6', // 6 = Assume a single uniform block of text
    timeoutMs = 45000,
    onProgress = null
  } = options;

  const startedAt = performance.now();
  const worker = await getWorker(lang, onProgress);

  const params = {
    tessedit_pageseg_mode: String(psm)
  };

  if (numericOnly) {
    params.tessedit_char_whitelist = '0123456789.,-+:%/ ';
  } else {
    params.tessedit_char_whitelist = '';
  }

  await worker.setParameters(params);

  const recognitionPromise = worker.recognize(canvas);
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Tempo limite de OCR excedido. Tente recortar uma regiao menor da folha.')), timeoutMs)
  );

  const result = await Promise.race([recognitionPromise, timeoutPromise]);
  const elapsedMs = Math.round(performance.now() - startedAt);

  return {
    text: result.data.text || '',
    confidence: Math.round(result.data.confidence || 0),
    elapsedMs
  };
}

export async function disposeOcrWorker() {
  if (workerInstance) {
    await workerInstance.terminate();
    workerInstance = null;
    currentLang = null;
  }
}
