/**
 * Parser e Motor de Telemetria de Roteiro para Teleprompter
 * Módulo puro, livre de dependências de DOM e protegido contra XSS.
 *
 * Convenções suportadas:
 * - Cabecalhos de seção: "### [TÍTULO — SLIDE 4]" ou "## TÍTULO"
 * - Deixas de direção/câmera (não faladas): "[PAUSA DE 3 SEGUNDOS]"
 * - Gatilhos automaticos de slide: detecção de "SLIDE N" em cabecalhos ou deixas
 * - Enfase falada: **trecho destacado**
 */

const SLIDE_PATTERN = /\bSLIDE\s*(\d{1,2})\b/i;

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Remove deixas entre colchetes e marcadores markdown para contar apenas palavras faladas.
 * @param {string} text
 * @returns {number}
 */
export function countSpokenWords(text) {
  if (typeof text !== 'string' || !text.trim()) return 0;
  const cleaned = text
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1$2')
    .replace(/^#{1,6}\s+/, '')
    .replace(/[`>_~|]/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Converte marcações inline (**enfase**, *italico*, [deixa]) em HTML seguro.
 * @param {string} line
 * @returns {string}
 */
export function formatInlineSpokenHtml(line) {
  let safe = escapeHtml(line);
  // Deixas inline [PAUSA]
  safe = safe.replace(/\[([^\]]+)\]/g, '<span class="tp-inline-cue">[$1]</span>');
  // Enfase forte **palavra**
  safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="tp-em">$1</strong>');
  // Italico *termo*
  safe = safe.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  return safe;
}

/**
 * Faz o parse estruturado do roteiro completo.
 * @param {string} rawText
 */
export function parseTeleprompterScript(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      sections: [],
      blocks: [],
      spokenWordCount: 0,
      cueCount: 0
    };
  }

  const lines = rawText.split(/\r?\n/);
  const blocks = [];
  const sections = [];
  let spokenWordCount = 0;
  let cueCount = 0;
  let currentSectionId = null;
  let currentSlide = null;
  let blockIndex = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^-{3,}$/.test(line)) continue;

    // 1. Cabecalho de seção (## ou ###)
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      const titleClean = headingMatch[1].replace(/^\[|\]$/g, '').trim();
      const slideMatch = titleClean.match(SLIDE_PATTERN);
      const slideNumber = slideMatch ? parseInt(slideMatch[1], 10) : null;
      if (slideNumber !== null) currentSlide = slideNumber;

      const sectionId = `sec-${sections.length + 1}`;
      currentSectionId = sectionId;

      const section = {
        id: sectionId,
        title: titleClean,
        slideNumber,
        blockIndex
      };
      sections.push(section);

      blocks.push({
        id: sectionId,
        type: 'section',
        sectionId,
        slideNumber,
        raw: titleClean,
        html: escapeHtml(titleClean)
      });
      blockIndex++;
      continue;
    }

    // 2. Deixa isolada em linha propria: [TEXTO] ou `[TEXTO]`
    const cueMatch = line.match(/^`?\[([^\]]+)\]`?$/);
    if (cueMatch) {
      const cueText = cueMatch[1].trim();
      const slideMatch = cueText.match(SLIDE_PATTERN);
      const slideNumber = slideMatch ? parseInt(slideMatch[1], 10) : null;
      if (slideNumber !== null) currentSlide = slideNumber;

      cueCount++;
      blocks.push({
        id: `blk-${blockIndex}`,
        type: 'cue',
        sectionId: currentSectionId,
        slideNumber,
        raw: cueText,
        html: escapeHtml(cueText)
      });
      blockIndex++;
      continue;
    }

    // 3. Paragrafo falado
    const words = countSpokenWords(line);
    spokenWordCount += words;
    const inlineCues = line.match(/\[[^\]]+\]/g);
    if (inlineCues) cueCount += inlineCues.length;

    blocks.push({
      id: `blk-${blockIndex}`,
      type: 'paragraph',
      sectionId: currentSectionId,
      slideNumber: currentSlide,
      words,
      raw: line,
      html: formatInlineSpokenHtml(line)
    });
    blockIndex++;
  }

  return {
    sections,
    blocks,
    spokenWordCount,
    cueCount
  };
}

/**
 * Formata segundos em MM:SS ou HH:MM:SS.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const sec = Math.round(totalSeconds);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Estima palavras por minuto (WPM) com base na velocidade de rolagem em px/s,
 * altura de linha e densidade média de palavras por linha no viewport.
 */
export function estimateWpm({ pxPerSecond, fontSizePx, lineHeight, columnWidthPx }) {
  if (pxPerSecond <= 0 || fontSizePx <= 0 || lineHeight <= 0 || columnWidthPx <= 0) {
    return 0;
  }
  const linePx = fontSizePx * lineHeight;
  const linesPerMinute = (pxPerSecond * 60) / linePx;
  // Estimativa conservadora: largura média de caractere ~0.52 * fontSize, palavra média + espaço ~6.2 caracteres
  const charsPerLine = Math.max(12, columnWidthPx / (fontSizePx * 0.52));
  const wordsPerLine = charsPerLine / 6.2;
  return Math.round(linesPerMinute * wordsPerLine);
}
