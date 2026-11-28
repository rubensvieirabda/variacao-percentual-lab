/**
 * Renderizador de Gráficos Vetoriais em SVG Puro (Zero Chart.js / D3)
 * Mantem o bundle ultraleve para GitHub Pages e nitidez vetorial em projetores.
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Desenha gráfico de evolução da série e anotações de variação percentual passo a passo.
 *
 * @param {HTMLElement} container
 * @param {Array<{label: string, value: number}>} series
 * @param {object} analysis Saída de analyzeSeries()
 */
export function renderSeriesChart(container, series, analysis) {
  if (!container || !series || series.length < 2) return;

  const width = 760;
  const height = 290;
  const pad = { top: 34, right: 32, bottom: 42, left: 72 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const values = series.map((s) => s.value);
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const span = Math.max(1e-6, maxV - minV);
  const yMin = minV - span * 0.14;
  const yMax = maxV + span * 0.18;

  const tickDigits = span >= 100 ? 0 : span >= 5 ? 1 : 2;
  const xScale = (i) => pad.left + (i / (series.length - 1)) * plotW;
  const yScale = (v) => pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  // Grade horizontal (4 níveis)
  const gridLines = [];
  for (let g = 0; g <= 4; g++) {
    const val = yMin + ((yMax - yMin) * g) / 4;
    const y = yScale(val);
    const labelStr = val.toLocaleString('pt-BR', {
      minimumFractionDigits: tickDigits,
      maximumFractionDigits: tickDigits
    });
    gridLines.push(`
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="#263042" stroke-dasharray="4 4" />
      <text x="${pad.left - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8b9bb4" font-size="11" font-family="JetBrains Mono, monospace">${labelStr}</text>
    `);
  }

  // Polilinha da série
  const pointsAttr = series
    .map((pt, i) => `${xScale(i).toFixed(1)},${yScale(pt.value).toFixed(1)}`)
    .join(' ');

  // Área preenchida sutil
  const areaPath = `M ${xScale(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} ` +
    series.map((pt, i) => `L ${xScale(i).toFixed(1)} ${yScale(pt.value).toFixed(1)}`).join(' ') +
    ` L ${xScale(series.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const xLabelStride = series.length > 10 ? Math.ceil(series.length / 8) : 1;
  const showBadges = series.length <= 12;

  // Pontos e anotações de variação percentual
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

    const showXLabel = i === 0 || i === series.length - 1 || i % xLabelStride === 0;
    const shortLabel = pt.label.length > 10 ? `${pt.label.slice(0, 9)}…` : pt.label;
    const valueFmt = pt.value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

    return `
      <g>
        <title>${escapeXml(pt.label)}: ${valueFmt} (${badge})</title>
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="#0f172a" stroke="${badgeColor}" stroke-width="2.5" />
        ${showBadges ? `<text x="${cx.toFixed(1)}" y="${Math.max(16, cy - 12).toFixed(1)}" text-anchor="middle" fill="${badgeColor}" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">${badge}</text>` : ''}
        ${showXLabel ? `<text x="${cx.toFixed(1)}" y="${(height - 14).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="11" font-family="JetBrains Mono, monospace">${escapeXml(shortLabel)}</text>` : ''}
      </g>
    `;
  }).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Gráfico de evolução da série e variação percentual">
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
