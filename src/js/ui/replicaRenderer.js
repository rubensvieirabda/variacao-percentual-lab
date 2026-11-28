/**
 * Renderizador de Réplica Estruturada (Método A-N-D-V) em Canvas de Alta Resolução
 * Reproduz a estrutura de duas colunas da folha manuscrita com tipografia digital nítida,
 * sinais matemáticos padronizados (−, ÷, ×, =) e exportação direta em PNG.
 */

function fmtBr(val, digits = 2, signed = false) {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const absInt = Math.abs(val - Math.round(val)) < 1e-9;
  const minD = absInt ? 0 : digits;
  const body = val.toLocaleString('pt-BR', {
    minimumFractionDigits: minD,
    maximumFractionDigits: Math.max(digits, 4)
  });
  if (signed && val > 0) return `+${body}`;
  return body;
}

function prettifyExpression(expr) {
  return String(expr || '')
    .replace(/\s*-\s*/g, ' − ')
    .replace(/\s*\/\s*/g, ' ÷ ')
    .replace(/\s*(?:\*|×|[xX](?=\s*\d))\s*/g, ' × ')
    .replace(/\s*=\s*/g, ' = ')
    .replace(/^\s*−\s+/, '−')
    .replace(/=\s+−\s+/g, '= −')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Gera representação textual/Markdown limpa da ficha replicada (corrigida ou original).
 */
export function buildReplicaText({ a, n, d, v, stepsText, conclusionText, audit, corrected = true }) {
  const exp = audit?.expected;
  const valA = a;
  const valN = n;
  const valD = corrected && exp ? exp.d : d;
  const valV = corrected && exp ? exp.v : v;

  let linesRight = [];
  if (corrected && exp && Number.isFinite(valA) && Number.isFinite(valN)) {
    linesRight = [
      `${fmtBr(valN)} − ${fmtBr(valA)} = ${fmtBr(exp.d)}`,
      exp.v !== null
        ? `${fmtBr(exp.d)} ÷ ${fmtBr(valA)} = ${fmtBr(exp.ratio, 2)}`
        : `${fmtBr(exp.d)} ÷ ${fmtBr(valA)} = Indefinido (A = 0)`,
      exp.v !== null
        ? `${fmtBr(exp.ratio, 2)} × 100 = ${fmtBr(exp.v, 2, true)}%`
        : '—'
    ];
  } else {
    linesRight = String(stepsText || '')
      .split(/\r?\n/)
      .map((l) => prettifyExpression(l))
      .filter(Boolean);
  }

  let conclusion = String(conclusionText || '').trim();
  if (corrected && exp && exp.v !== null) {
    const absV = fmtBr(Math.abs(exp.v), 2);
    if (exp.v < -1e-9) {
      conclusion = `Houve um decréscimo ou redução de ${absV}%.`;
    } else if (exp.v > 1e-9) {
      conclusion = `Houve um acréscimo ou aumento de ${absV}%.`;
    } else {
      conclusion = 'Não houve variação percentual (0%).';
    }
  }

  return [
    'FICHA A-N-D-V (VARIAÇÃO PERCENTUAL)',
    '-----------------------------------',
    `(A) Antigo:    ${fmtBr(valA)}`,
    `(N) Novo:      ${fmtBr(valN)}`,
    `(D) Diferença: ${fmtBr(valD)}`,
    `(V) Variação:  ${valV !== null && Number.isFinite(valV) ? `${fmtBr(valV, 2, true)}%` : 'Indefinido'}`,
    '',
    'MEMÓRIA DE CÁLCULO:',
    ...linesRight,
    '',
    `CONCLUSÃO: ${conclusion || '—'}`
  ].join('\n');
}

/**
 * Desenha a réplica estruturada da ficha A-N-D-V em um Canvas 1200x660.
 */
export function renderAndvReplica(canvas, {
  a,
  n,
  d,
  v,
  stepsText = '',
  conclusionText = '',
  audit = null,
  theme = 'paper',
  corrected = true,
  showAuditMarks = true
}) {
  if (!canvas) return;
  const width = 1200;
  const height = 660;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const isPaper = theme === 'paper';
  const palette = isPaper
    ? {
        bg: '#fcfaf4',
        bgGrad: '#f4efe2',
        ruleLine: 'rgba(100, 145, 205, 0.28)',
        marginLine: 'rgba(210, 85, 85, 0.35)',
        divider: '#334155',
        ink: '#0f172a',
        inkSoft: '#475569',
        badgeBg: '#e2e8f0',
        badgeBorder: '#1e293b',
        badgeText: '#0f172a',
        accent: '#0284c7',
        ok: '#059669',
        err: '#dc2626',
        warn: '#d97706'
      }
    : {
        bg: '#0c1322',
        bgGrad: '#111827',
        ruleLine: 'rgba(56, 189, 248, 0.10)',
        marginLine: 'rgba(248, 113, 113, 0.25)',
        divider: '#334563',
        ink: '#f8fafc',
        inkSoft: '#94a3b8',
        badgeBg: '#162033',
        badgeBorder: '#38bdf8',
        badgeText: '#38bdf8',
        accent: '#38bdf8',
        ok: '#34d399',
        err: '#f87171',
        warn: '#fbbf24'
      };

  // Fundo
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.bg);
  grad.addColorStop(1, palette.bgGrad);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Pautas horizontais
  ctx.strokeStyle = palette.ruleLine;
  ctx.lineWidth = 1.5;
  const headerY = 92;
  const rowHeight = 82;
  for (let y = headerY; y <= height - 48; y += rowHeight) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(width - 42, y);
    ctx.stroke();
  }

  // Margem esquerda sutil (estilo caderno)
  ctx.strokeStyle = palette.marginLine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(86, 24);
  ctx.lineTo(86, height - 24);
  ctx.stroke();

  // Cabeçalho
  ctx.fillStyle = palette.inkSoft;
  ctx.font = '600 17px "JetBrains Mono", Consolas, monospace';
  ctx.fillText(
    corrected ? 'RÉPLICA ESTRUTURADA // MÉTODO A-N-D-V (CORRIGIDA)' : 'RÉPLICA ESTRUTURADA // TRANSCRIÇÃO AUDITADA',
    108,
    56
  );

  // Linha dupla de cabeçalho
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, headerY - 6);
  ctx.lineTo(width - 42, headerY - 6);
  ctx.stroke();

  // Divisor vertical entre coluna A-N-D-V e Memória de Cálculo
  const splitX = 450;
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(splitX, headerY + 10);
  ctx.lineTo(splitX, height - 56);
  ctx.stroke();

  const exp = audit?.expected;
  const valA = a;
  const valN = n;
  const valD = corrected && exp ? exp.d : d;
  const valV = corrected && exp ? exp.v : v;

  const checkD = audit?.checks?.find((c) => c.label.startsWith('(D)'));
  const checkV = audit?.checks?.find((c) => c.label.startsWith('(V)'));

  const leftItems = [
    { letter: 'A', role: 'Antigo', value: fmtBr(valA), status: null },
    { letter: 'N', role: 'Novo', value: fmtBr(valN), status: null },
    { letter: 'D', role: 'Diferença', value: fmtBr(valD), status: corrected ? 'ok' : checkD?.status },
    {
      letter: 'V',
      role: 'Variação %',
      value: valV !== null && Number.isFinite(valV) ? `${fmtBr(valV, 2, true)}%` : 'Indefinido',
      status: corrected && exp?.v !== null ? 'ok' : checkV?.status
    }
  ];

  // Desenha coluna esquerda: (A), (N), (D), (V)
  leftItems.forEach((item, idx) => {
    const baselineY = headerY + 56 + idx * rowHeight;
    const circleX = 142;
    const circleY = baselineY - 12;

    // Círculo do marcador (A/N/D/V)
    ctx.beginPath();
    ctx.arc(circleX, circleY, 24, 0, Math.PI * 2);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = palette.badgeBorder;
    ctx.stroke();

    ctx.fillStyle = palette.badgeText;
    ctx.font = '700 22px "Inter", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.letter, circleX, circleY + 1);

    // Valor numérico alinhado
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = palette.ink;
    ctx.font = '700 34px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(item.value, 186, baselineY);

    // Sub-rótulo discreto
    ctx.fillStyle = palette.inkSoft;
    ctx.font = '500 13px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(item.role.toUpperCase(), 186, baselineY + 19);

    if (showAuditMarks && item.status) {
      ctx.fillStyle = item.status === 'ok' ? palette.ok : item.status === 'error' ? palette.err : palette.warn;
      ctx.font = '700 22px "Inter", system-ui, sans-serif';
      ctx.fillText(item.status === 'ok' ? '✓' : item.status === 'error' ? '✗' : '!', splitX - 42, baselineY);
    }
  });

  // Coluna direita: Memória de Cálculo
  let rightRows = [];
  if (corrected && exp && Number.isFinite(valA) && Number.isFinite(valN)) {
    rightRows = [
      { text: `${fmtBr(valN)} − ${fmtBr(valA)} = ${fmtBr(exp.d)}`, status: 'ok' },
      {
        text: exp.v !== null
          ? `${fmtBr(exp.d)} ÷ ${fmtBr(valA)} = ${fmtBr(exp.ratio, 2)}`
          : `${fmtBr(exp.d)} ÷ ${fmtBr(valA)} = Indefinido (A = 0)`,
        status: exp.v !== null ? 'ok' : 'warning'
      },
      {
        text: exp.v !== null
          ? `${fmtBr(exp.ratio, 2)} × 100 = ${fmtBr(exp.v, 2, true)}%`
          : 'Divisão por zero impede cálculo percentual',
        status: exp.v !== null ? 'ok' : 'warning'
      }
    ];
  } else {
    const rawStepLines = String(stepsText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const stepItems = audit?.stepAudit?.items || [];
    rightRows = rawStepLines.slice(0, 3).map((line, i) => ({
      text: prettifyExpression(line),
      status: stepItems[i]?.status || null
    }));
  }

  rightRows.forEach((row, idx) => {
    const baselineY = headerY + 56 + idx * rowHeight;
    ctx.fillStyle = palette.ink;
    ctx.font = '600 30px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(row.text, splitX + 42, baselineY);

    if (showAuditMarks && row.status) {
      ctx.fillStyle = row.status === 'ok' ? palette.ok : row.status === 'error' ? palette.err : palette.warn;
      ctx.font = '700 22px "Inter", system-ui, sans-serif';
      ctx.fillText(row.status === 'ok' ? '✓' : row.status === 'error' ? '✗' : '!', width - 64, baselineY);
    }
  });

  // Linha 4..5 da coluna direita: Conclusão Verbal
  let finalConclusion = String(conclusionText || '').trim();
  if (corrected && exp && exp.v !== null) {
    const absV = fmtBr(Math.abs(exp.v), 2);
    if (exp.v < -1e-9) {
      finalConclusion = `Houve um decréscimo ou redução de ${absV}%.`;
    } else if (exp.v > 1e-9) {
      finalConclusion = `Houve um acréscimo ou aumento de ${absV}%.`;
    } else {
      finalConclusion = 'Não houve variação percentual (0%).';
    }
  }

  const concCheck = audit?.checks?.find((c) => c.label === 'Conclusão Textual');
  const concStatus = corrected && exp?.v !== null ? 'ok' : concCheck?.status;

  if (finalConclusion) {
    ctx.fillStyle = palette.ink;
    ctx.font = '600 26px "Inter", system-ui, -apple-system, sans-serif';
    const wrapped = wrapTextLines(ctx, finalConclusion, width - splitX - 125);
    wrapped.slice(0, 2).forEach((line, idx) => {
      const y = headerY + 56 + (3 + idx) * rowHeight;
      ctx.fillText(line, splitX + 42, y);
    });

    if (showAuditMarks && concStatus) {
      const y = headerY + 56 + 3 * rowHeight;
      ctx.fillStyle = concStatus === 'ok' ? palette.ok : concStatus === 'error' ? palette.err : palette.warn;
      ctx.font = '700 22px "Inter", system-ui, sans-serif';
      ctx.fillText(concStatus === 'ok' ? '✓' : concStatus === 'error' ? '✗' : '!', width - 64, y);
    }
  }

  // Rodapé discreto
  ctx.fillStyle = palette.inkSoft;
  ctx.font = '500 14px "JetBrains Mono", Consolas, monospace';
  ctx.fillText('Módulo 01 — Variação Percentual | Laboratório OCR & Auditoria Client-Side', 108, height - 18);
}
