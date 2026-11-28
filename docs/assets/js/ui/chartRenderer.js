/**
 * Renderizador de Graficos Vetoriais em SVG Puro (Zero Chart.js / D3)
 * Mantem o bundle ultraleve para GitHub Pages e nitidez vetorial em projetores.
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Desenha grafico duplo: linha de valores absolutos e barras de variacao percentual passo a passo.
 *
 * @param {HTMLElement} container
 * @param {Array<{label: string, value: number}>} series
 * @param {object} analysis Saida de analyzeSeries()
 */
export function renderSeriesChart(container, series, analysis) {
  if (!container || !series || series.length < 2) return;

  const width = 760;
  const height = 290;
  const pad = { top: 28, right: 28, bottom: 42, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = series.map((s) => s.value);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const span = Math.max(1e-6, maxV - minV);
  const yMin = minV - span * 0.12;
  const yMax = maxV + span * 0.14;

  const xScale = (i) => pad.left + (i / (series.length - 1)) * plotW;
  const yScale = (v) => pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  // Grade horizontal (4 niveis)
  const gridLines = [];
  for (let g = 0; g <= 4; g++) {
    const val = yMin + ((yMax - yMin) * g) / 4;
    const y = yScale(val);
    gridLines.push(`
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="#263042" stroke-dasharray="4 4" />
      <text x="${pad.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8b9bb4" font-size="11" font-family="JetBrains Mono, monospace">${val.toFixed(1)}</text>
    `);
  }

  // Polilinha da serie
  const pointsAttr = series
    .map((pt, i) => `${xScale(i).toFixed(1)},${yScale(pt.value).toFixed(1)}`)
    .join(' ');

  // Area preenchida sutil
  const areaPath = `M ${xScale(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} ` +
    series.map((pt, i) => `L ${xScale(i).toFixed(1)} ${yScale(pt.value).toFixed(1)}`).join(' ') +
    ` L ${xScale(series.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  // Pontos e anotacoes de variacao percentual
  const nodes = series.map((pt, i) => {
    const cx = xScale(i);
    const cy = yScale(pt.value);
    const step = i > 0 ? analysis.steps[i - 1] : null;
    const badge = step && step.relativePercent !== null
      ? `${step.relativePercent >= 0 ? '+' : ''}${step.relativePercent.toFixed(1)}%`
      : 'BASE';
    const badgeColor = !step || step.relativePercent === null
      ? '#94a3b8'
      : step.relativePercent >= 0 ? '#34d399' : '#f87171';

    return `
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="#0f172a" stroke="${badgeColor}" stroke-width="2.5" />
      <text x="${cx.toFixed(1)}" y="${(cy - 12).toFixed(1)}" text-anchor="middle" fill="${badgeColor}" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">${badge}</text>
      <text x="${cx.toFixed(1)}" y="${(height - 14).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="JetBrains Mono, monospace">${escapeXml(pt.label)}</text>
    `;
  }).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Grafico de evolucao da serie e variacao percentual">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridLines.join('')}
      <path d="${areaPath}" fill="url(#areaGrad)" />
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${pointsAttr}" />
      ${nodes}
    </svg>
  `;
}
