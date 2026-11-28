/**
 * Pipeline Leve de Visão Computacional em JavaScript Puro (Zero OpenCV.js)
 * Projetado para preparar fotografias de manuscritos em papel (caderno, folha pautada,
 * quadro branco) antes da inferência OCR via Tesseract.js no navegador.
 *
 * Complexidade: O(W * H) linear no número de pixels via Summed-Area Table (Integral Image).
 */

/**
 * Converte buffer RGBA em luminância escala de cinza (ITU-R BT.601).
 * @param {Uint8ClampedArray} rgba
 * @param {number} width
 * @param {number} height
 * @returns {Uint8Array}
 */
export function toGrayscale(rgba, width, height) {
  const size = width * height;
  const gray = new Uint8Array(size);
  for (let i = 0, p = 0; i < size; i++, p += 4) {
    gray[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) | 0;
  }
  return gray;
}

/**
 * Normalização robusta de contraste por percentis (2% a 98%).
 * Reduz o impacto de reflexos pontuais e sombras suaves no papel.
 * @param {Uint8Array} gray
 */
export function stretchContrast(gray) {
  const hist = new Uint32Array(256);
  const n = gray.length;
  for (let i = 0; i < n; i++) hist[gray[i]]++;

  const lowTarget = Math.floor(n * 0.02);
  const highTarget = Math.floor(n * 0.98);

  let acc = 0;
  let minVal = 0;
  let maxVal = 255;

  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= lowTarget) {
      minVal = v;
      break;
    }
  }

  acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= highTarget) {
      maxVal = v;
      break;
    }
  }

  const out = new Uint8Array(n);
  const range = Math.max(1, maxVal - minVal);
  for (let i = 0; i < n; i++) {
    const stretched = ((gray[i] - minVal) * 255) / range;
    out[i] = stretched < 0 ? 0 : stretched > 255 ? 255 : stretched | 0;
  }
  return out;
}

/**
 * Constroi Integral Image (Summed-Area Table) para consulta de média local em O(1).
 * @param {Uint8Array} gray
 * @param {number} width
 * @param {number} height
 * @returns {Float64Array}
 */
export function buildIntegralImage(gray, width, height) {
  const integral = new Float64Array(width * height);
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      rowSum += gray[rowOffset + x];
      integral[rowOffset + x] = y === 0 ? rowSum : integral[rowOffset - width + x] + rowSum;
    }
  }
  return integral;
}

/**
 * Binarização Adaptativa de Bradley-Roth usando Integral Image.
 * Excelente para manuscritos em papel fotografados sob iluminação irregular ou sombra.
 *
 * @param {Uint8Array} gray Imagem em tons de cinza
 * @param {number} width Largura
 * @param {number} height Altura
 * @param {number} windowRatio Fração da largura para a janela local (padrão 0.045)
 * @param {number} sensitivity Sensibilidade t em (0, 1) — quanto maior, mais seletivo para tinta escura (padrão 0.14)
 * @returns {Uint8Array} Imagem binária (0 = tinta preta, 255 = fundo branco)
 */
export function adaptiveThresholdBradley(gray, width, height, windowRatio = 0.045, sensitivity = 0.14) {
  const integral = buildIntegralImage(gray, width, height);
  const out = new Uint8Array(width * height);
  const s = Math.max(12, Math.floor(Math.min(width, height) * windowRatio));
  const halfS = Math.floor(s / 2);
  const factor = 1.0 - sensitivity;

  for (let y = 0; y < height; y++) {
    const y1 = Math.max(0, y - halfS);
    const y2 = Math.min(height - 1, y + halfS);
    const rowOffset = y * width;

    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - halfS);
      const x2 = Math.min(width - 1, x + halfS);
      const count = (x2 - x1 + 1) * (y2 - y1 + 1);

      const A = (x1 > 0 && y1 > 0) ? integral[(y1 - 1) * width + (x1 - 1)] : 0;
      const B = (y1 > 0) ? integral[(y1 - 1) * width + x2] : 0;
      const C = (x1 > 0) ? integral[y2 * width + (x1 - 1)] : 0;
      const D = integral[y2 * width + x2];

      const localSum = D - B - C + A;
      out[rowOffset + x] = (gray[rowOffset + x] * count <= localSum * factor) ? 0 : 255;
    }
  }
  return out;
}

/**
 * Remove pixels pretos isolados (ruído de textura do papel ou poeira).
 * Um pixel preto só permanece preto se tiver ao menos `minNeighbors` vizinhos pretos na janela 3x3.
 */
export function removeIsolatedNoise(binary, width, height, minNeighbors = 2) {
  const out = new Uint8Array(binary);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      if (binary[idx] === 0) {
        let darkNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (binary[(y + dy) * width + (x + dx)] === 0) darkNeighbors++;
          }
        }
        if (darkNeighbors < minNeighbors) {
          out[idx] = 255;
        }
      }
    }
  }
  return out;
}

/**
 * Dilatação morfologica leve sobre tinta preta (engrossa tracos finos de caneta/lapis).
 * Aplica cruz 4-conectada para não colar dígitos próximos.
 */
export function dilateInk(binary, width, height) {
  const out = new Uint8Array(binary);
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      if (
        binary[idx] === 0 ||
        binary[idx - 1] === 0 ||
        binary[idx + 1] === 0 ||
        binary[idx - width] === 0 ||
        binary[idx + width] === 0
      ) {
        out[idx] = 0;
      }
    }
  }
  return out;
}

/**
 * Suprime pautas horizontais longas de caderno sem apagar traços verticais ou sinais ("-", "=").
 * Só limpa segmentos horizontais contínuos >= 28% da largura quando não há tinta logo acima/abaixo.
 */
export function suppressNotebookLines(binary, width, height) {
  const out = new Uint8Array(binary);
  const minRun = Math.max(80, Math.floor(width * 0.28));

  for (let y = 2; y < height - 2; y++) {
    const row = y * width;
    let x = 0;
    while (x < width) {
      if (binary[row + x] === 0) {
        const start = x;
        while (x < width && binary[row + x] === 0) x++;
        if (x - start >= minRun) {
          for (let k = start; k < x; k++) {
            const above = binary[(y - 2) * width + k];
            const below = binary[(y + 2) * width + k];
            if (above === 255 && below === 255) {
              out[row + k] = 255;
            }
          }
        }
      } else {
        x++;
      }
    }
  }
  return out;
}

/**
 * Detecta um divisor vertical de duas colunas (ex.: traço "|" no meio da folha).
 * Retorna { splitX, coverage } ou null.
 */
export function detectVerticalColumnSplit(binary, width, height) {
  const xMin = Math.floor(width * 0.25);
  const xMax = Math.floor(width * 0.68);
  const yStart = Math.floor(height * 0.12);
  const yEnd = Math.floor(height * 0.85);
  const spanY = Math.max(1, yEnd - yStart);

  let bestX = -1;
  let bestCov = 0;

  for (let x = xMin; x <= xMax; x += 2) {
    let hits = 0;
    for (let y = yStart; y < yEnd; y++) {
      const row = y * width;
      let found = false;
      for (let dx = -4; dx <= 4; dx++) {
        if (binary[row + x + dx] === 0) {
          found = true;
          break;
        }
      }
      if (found) hits++;
    }
    const cov = hits / spanY;
    if (cov > bestCov) {
      bestCov = cov;
      bestX = x;
    }
  }

  return bestCov >= 0.34 ? { splitX: bestX, coverage: bestCov } : null;
}

/**
 * Escreve buffer binario/cinza de volta em ImageData RGBA para renderização no Canvas.
 */
export function grayToImageData(gray, width, height) {
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const v = gray[i];
    rgba[p] = v;
    rgba[p + 1] = v;
    rgba[p + 2] = v;
    rgba[p + 3] = 255;
  }
  return new ImageData(rgba, width, height);
}

/**
 * Executa o pipeline completo de pre-processamento em um elemento de imagem/canvas.
 *
 * @param {HTMLImageElement|HTMLCanvasElement|HTMLVideoElement} source
 * @param {HTMLCanvasElement} targetCanvas Canvas onde a imagem tratada sera desenhada
 * @param {object} options Configurações ajustáveis pelo instrutor
 */
export function preprocessManuscript(source, targetCanvas, options = {}) {
  const {
    maxWidth = 1400,
    sensitivity = 0.14,
    windowRatio = 0.045,
    denoise = true,
    thickenStrokes = false,
    removeLines = true,
    roi = null // { x, y, w, h } normalizado em [0, 1]
  } = options;

  const srcW = source.videoWidth || source.naturalWidth || source.width;
  const srcH = source.videoHeight || source.naturalHeight || source.height;

  const cropX = roi ? Math.floor(roi.x * srcW) : 0;
  const cropY = roi ? Math.floor(roi.y * srcH) : 0;
  const cropW = roi ? Math.max(16, Math.floor(roi.w * srcW)) : srcW;
  const cropH = roi ? Math.max(16, Math.floor(roi.h * srcH)) : srcH;

  const scale = cropW > maxWidth ? maxWidth / cropW : cropW < 700 ? Math.min(2, 1000 / cropW) : 1;
  const width = Math.max(16, Math.round(cropW * scale));
  const height = Math.max(16, Math.round(cropH * scale));

  targetCanvas.width = width;
  targetCanvas.height = height;
  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, width, height);

  const imgData = ctx.getImageData(0, 0, width, height);
  const gray = toGrayscale(imgData.data, width, height);
  const normalized = stretchContrast(gray);
  let processed = adaptiveThresholdBradley(normalized, width, height, windowRatio, sensitivity);

  if (removeLines) {
    processed = suppressNotebookLines(processed, width, height);
  }
  if (denoise) {
    processed = removeIsolatedNoise(processed, width, height, 2);
  }
  if (thickenStrokes) {
    processed = dilateInk(processed, width, height);
  }

  const columnSplit = detectVerticalColumnSplit(processed, width, height);

  const outData = grayToImageData(processed, width, height);
  ctx.putImageData(outData, 0, 0);

  // Calcula proporção de pixels de tinta como diagnostico de qualidade de captura
  let inkCount = 0;
  for (let i = 0; i < processed.length; i++) {
    if (processed[i] === 0) inkCount++;
  }
  const inkRatio = inkCount / processed.length;

  return {
    width,
    height,
    inkRatio,
    columnSplit,
    qualityHint:
      inkRatio < 0.005
        ? 'Pouca tinta detectada: reduza a sensibilidade ou aproxime a folha.'
        : inkRatio > 0.35
          ? 'Excesso de ruído/sombra: aumente a sensibilidade ou melhore a iluminação.'
          : columnSplit
            ? 'Contraste adequado | 2 colunas detectadas.'
            : 'Contraste de tinta adequado para OCR.'
  };
}

/**
 * Gera uma amostra sintética de folha pautada manuscrita no Canvas para demonstração
 * imediata em aula mesmo sem câmera conectada.
 */
export function renderSyntheticManuscript(canvas) {
  const width = 960;
  const height = 520;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fundo simulando papel levemente amarelado com gradiente de iluminação lateral
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#f5f1e6');
  grad.addColorStop(0.65, '#ece6d8');
  grad.addColorStop(1, '#d8d0be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Pautas suaves de caderno
  ctx.strokeStyle = 'rgba(100, 140, 190, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 70; y < height - 30; y += 54) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(width - 40, y);
    ctx.stroke();
  }

  // Margem esquerda vermelha sutil
  ctx.strokeStyle = 'rgba(190, 90, 90, 0.25)';
  ctx.beginPath();
  ctx.moveTo(95, 20);
  ctx.lineTo(95, height - 20);
  ctx.stroke();

  // Escrita simulando caneta azul-escura em bloco legível
  ctx.fillStyle = '#182442';
  ctx.font = 'bold 34px "Courier New", monospace';
  ctx.fillText('VENDAS TRIMESTRAIS - CADERNO DE CAMPO', 115, 62);

  ctx.font = '600 36px "Courier New", monospace';
  const lines = [
    'Jan: 1200,00',
    'Fev: 1440,00',
    'Mar: 1152,00',
    'Abr: 1382,40',
    'Mai: 1658,88',
    'Jun: 1824,77'
  ];

  lines.forEach((line, idx) => {
    const jitterX = (idx % 2 === 0 ? 1 : -1) * 4;
    ctx.save();
    ctx.translate(120 + jitterX, 122 + idx * 54);
    ctx.rotate(((idx % 3) - 1) * 0.008);
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  // Nota de rodape manuscrita
  ctx.font = 'italic 26px "Courier New", monospace';
  ctx.fillText('IPCA mês: 0,48%  |  Selic: 11,25%', 120, 466);
}

/**
 * Gera uma amostra sintética de folha pautada com contas básicas e variações
 * percentuais (incluindo erros clássicos) para demonstrar a auditoria OCR em aula.
 */
export function renderSyntheticCalculations(canvas) {
  const width = 960;
  const height = 520;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#f5f1e6');
  grad.addColorStop(0.65, '#ece6d8');
  grad.addColorStop(1, '#d8d0be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(100, 140, 190, 0.25)';
  ctx.lineWidth = 1.5;
  for (let y = 70; y < height - 30; y += 58) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(width - 40, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(190, 90, 90, 0.25)';
  ctx.beginPath();
  ctx.moveTo(95, 20);
  ctx.lineTo(95, height - 20);
  ctx.stroke();

  ctx.fillStyle = '#182442';
  ctx.font = 'bold 32px "Courier New", monospace';
  ctx.fillText('CONTAS A MAO - AUDITORIA', 115, 58);

  ctx.font = '600 34px "Courier New", monospace';
  const lines = [
    '1440 - 1200 = 240',
    '240 / 1200 = 20%',
    '50 + 50% = 100',
    '100 x 0,5 x 1,5 = 100',
    '80 -> 100 = +20%'
  ];

  lines.forEach((line, idx) => {
    const jitterX = (idx % 2 === 0 ? 1 : -1) * 4;
    ctx.save();
    ctx.translate(120 + jitterX, 122 + idx * 58);
    ctx.rotate(((idx % 3) - 1) * 0.006);
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  ctx.font = 'italic 24px "Courier New", monospace';
  ctx.fillText('Conferir soma, juros e assimetria', 120, 466);
}

/**
 * Gera uma amostra sintética de caderno no método A-N-D-V (2 colunas separadas por "|")
 * com resumo à esquerda e memória de cálculo + conclusão à direita.
 */
export function renderSyntheticAndvSheet(canvas) {
  const width = 960;
  const height = 520;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#f5f1e6');
  grad.addColorStop(0.65, '#ece6d8');
  grad.addColorStop(1, '#dcd4c2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Pautas horizontais
  ctx.strokeStyle = 'rgba(100, 140, 190, 0.28)';
  ctx.lineWidth = 1.5;
  for (let y = 70; y < height - 30; y += 64) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(width - 40, y);
    ctx.stroke();
  }

  // Traço vertical separando as duas colunas
  const splitX = 370;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(splitX, 82);
  ctx.lineTo(splitX + 4, 415);
  ctx.stroke();

  ctx.fillStyle = '#182442';
  ctx.font = '600 32px "Courier New", monospace';
  const leftRows = [
    '(A)  500',
    '(N)  450',
    '(D)  -50',
    '(V)  -10%'
  ];
  leftRows.forEach((txt, idx) => {
    ctx.fillText(txt, 74, 124 + idx * 64);
  });

  const rightRows = [
    '450 - 500 = -50',
    '-50 / 500 = -0,10',
    '-0,10 x 100 = -10%',
    'Houve um decréscimo ou redução 10%'
  ];
  rightRows.forEach((txt, idx) => {
    ctx.font = idx === 3 ? '600 24px "Courier New", monospace' : '600 30px "Courier New", monospace';
    ctx.fillText(txt, splitX + 36, 124 + idx * 64);
  });
}
