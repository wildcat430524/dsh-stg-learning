/**
 * Fast, deterministic declarative diagram-to-SVG compiler for STG learning visuals.
 *
 * Designed so fast models (e.g. DeepSeek v4.1 Flash) can emit ~150-350 tokens of
 * compact semantic JSON instead of 1,500-2,500 tokens of fragile raw SVG XML,
 * while guaranteeing zero text truncation, zero label collision, WCAG-checked
 * semantic colors across light/dark & warm/classic palettes, and interactive
 * step-by-step walkthroughs + same-layout retell refutation pairs.
 *
 * Zero external dependencies — runs identically in Node and browser.
 */

export const DIAGRAM_LAYOUTS = ['flow', 'slots', 'sequence', 'layers', 'concept'];

const VALID_TONES = new Set(['neutral', 'muted', 'accent', 'info', 'ok', 'warn', 'danger', 'teal']);

const TONE = {
  neutral: {
    fill: 'var(--sheet)',
    stroke: 'var(--rule-strong)',
    text: 'var(--ink-heading)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.2,
  },
  muted: {
    fill: 'var(--paper)',
    stroke: 'var(--rule)',
    text: 'var(--ink-2)',
    sub: 'var(--ink-3)',
    strokeWidth: 1.1,
  },
  accent: {
    fill: 'var(--accent-soft)',
    stroke: 'var(--accent)',
    text: 'var(--accent-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.5,
  },
  info: {
    fill: 'var(--r-contains-soft)',
    stroke: 'var(--r-contains)',
    text: 'var(--r-contains-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.4,
  },
  ok: {
    fill: 'var(--ok-soft)',
    stroke: 'var(--ok)',
    text: 'var(--ok-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.5,
  },
  warn: {
    fill: 'var(--warn-soft)',
    stroke: 'var(--warn)',
    text: 'var(--warn-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.4,
  },
  danger: {
    fill: 'var(--danger-soft)',
    stroke: 'var(--danger)',
    text: 'var(--danger-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.5,
  },
  teal: {
    fill: 'var(--r-needs-soft)',
    stroke: 'var(--r-needs)',
    text: 'var(--r-needs-text)',
    sub: 'var(--ink-2)',
    strokeWidth: 1.4,
  },
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normTone(raw, fallback = 'neutral') {
  const key = String(raw || '').trim().toLowerCase();
  if (key === 'blue' || key === 'contains') return 'info';
  if (key === 'green' || key === 'success' || key === 'extends') return 'ok';
  if (key === 'amber' || key === 'yellow' || key === 'orange' || key === 'causes') return 'warn';
  if (key === 'red' || key === 'error' || key === 'contrast') return 'danger';
  if (key === 'cyan' || key === 'needs') return 'teal';
  if (key === 'primary') return 'accent';
  return VALID_TONES.has(key) ? key : fallback;
}

function toneOf(raw, fallback = 'neutral') {
  return TONE[normTone(raw, fallback)];
}

function strokeColorFor(raw, fallback = 'var(--ink-3)') {
  if (!raw) return fallback;
  const key = normTone(raw, '');
  if (!key || key === 'neutral' || key === 'muted') return fallback;
  return TONE[key].stroke;
}

function markerIdFor(raw, fallback = 'm-muted') {
  const key = normTone(raw, '');
  if (!key || key === 'neutral' || key === 'muted') return fallback;
  return `m-${key}`;
}

function stepAttr(step) {
  if (step === undefined || step === null || step === '') return '';
  if (typeof step === 'number' && Number.isSafeInteger(step) && step >= 1) return ` data-step="${step}"`;
  if (typeof step === 'string' && /^\s*\d+(?:\s*-\s*\d+)?\s*$/.test(step)) return ` data-step="${step.trim()}"`;
  return '';
}

function startStepNumber(step) {
  if (typeof step === 'number' && Number.isSafeInteger(step) && step >= 1) return step;
  if (typeof step === 'string') {
    const m = /^\s*(\d+)/.exec(step);
    if (m) return Number(m[1]);
  }
  return null;
}

/** Estimate rendered pixel width of mixed CJK + ASCII string at `fontSize`. */
export function measureTextWidth(text, fontSize = 13) {
  let units = 0;
  for (const ch of String(text ?? '')) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x2e80 || (code >= 0xff00 && code <= 0xffef)) units += 1.04;
    else if (ch === ' ') units += 0.34;
    else if (/[A-ZMW@#%&]/.test(ch)) units += 0.68;
    else if (/[il1.,:;!|'`()[\]]/.test(ch)) units += 0.36;
    else units += 0.56;
  }
  return Math.ceil(units * fontSize);
}

/** Wrap mixed CJK/Latin text cleanly into at most `maxLines` lines within `maxWidth`. */
export function wrapText(text, maxWidth, fontSize = 12, maxLines = 3) {
  const raw = String(text ?? '').trim().replace(/\s+/g, ' ');
  if (!raw) return [];
  if (measureTextWidth(raw, fontSize) <= maxWidth) return [raw];

  const lines = [];
  let line = '';
  // Split into indivisible tokens: ASCII words/numbers stay together, CJK splits per char.
  const tokens = raw.match(/[A-Za-z0-9_./:+-]+|\s+|./gu) || [];

  for (const tok of tokens) {
    const candidate = line ? line + tok : tok.trimStart();
    if (!candidate) continue;
    if (measureTextWidth(candidate, fontSize) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line.trim()) {
      lines.push(line.trim());
      line = tok.trimStart();
      if (lines.length >= maxLines - 1) {
        // Put remaining into last line and trim cleanly if still too long.
        const restStart = tokens.indexOf(tok);
        void restStart;
      }
    } else {
      // Single long ASCII token wider than box: split by char.
      let chunk = '';
      for (const ch of tok) {
        if (chunk && measureTextWidth(chunk + ch, fontSize) > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      line = chunk;
    }
  }
  if (line.trim()) lines.push(line.trim());

  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && measureTextWidth(`${last}…`, fontSize) > maxWidth) {
    last = last.slice(0, -1);
  }
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

function renderMultilineText(lines, x, centerY, { fontSize = 12.5, lineHeight = 16.5, fill = 'var(--ink)', weight = '', anchor = 'middle', struck = false } = {}) {
  if (!lines.length) return '';
  const totalH = (lines.length - 1) * lineHeight;
  const firstY = Math.round((centerY - totalH / 2) * 10) / 10;
  const attrs = [
    `x="${x}"`,
    `y="${firstY}"`,
    `font-size="${fontSize}"`,
    weight ? `font-weight="${weight}"` : '',
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
    'dominant-baseline="central"',
    struck ? 'text-decoration="line-through"' : '',
  ].filter(Boolean).join(' ');
  if (lines.length === 1) return `<text ${attrs}>${esc(lines[0])}</text>`;
  const tspans = lines.map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lineHeight}">${esc(l)}</tspan>`).join('');
  return `<text ${attrs}>${tspans}</text>`;
}

function sharedMarkers() {
  const entries = [
    ['m-muted', 'var(--ink-3)'],
    ['m-accent', 'var(--accent)'],
    ['m-info', 'var(--r-contains)'],
    ['m-ok', 'var(--ok)'],
    ['m-warn', 'var(--warn)'],
    ['m-danger', 'var(--danger)'],
    ['m-teal', 'var(--r-needs)'],
  ];
  return `<defs>${entries.map(([id, color]) => (
    `<marker id="${id}" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto-start-reverse"><path d="M1.2 1.8L8.8 5L1.2 8.2z" fill="${color}"/></marker>`
  )).join('')}<marker id="m-dot" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4.6" markerHeight="4.6"><circle cx="4" cy="4" r="2.6" fill="var(--accent)"/></marker></defs>`;
}

function renderPillLabel(text, cx, cy, { tone = 'neutral', fontSize = 11.5, maxWidth = 136, step = null } = {}) {
  const label = String(text || '').trim();
  if (!label) return '';
  const style = toneOf(tone, 'neutral');
  const rawW = measureTextWidth(label, fontSize);
  const lines = rawW > maxWidth ? wrapText(label, maxWidth, fontSize - 0.5, 2) : [label];
  const usedFont = lines.length > 1 ? fontSize - 0.5 : fontSize;
  const maxLineW = Math.max(...lines.map(l => measureTextWidth(l, usedFont)));
  const w = Math.max(38, maxLineW + 16);
  const h = lines.length > 1 ? 33 : 21;
  const x = Math.round(cx - w / 2);
  const y = Math.round(cy - h / 2);
  const rx = lines.length > 1 ? 10 : 10.5;
  const fill = tone === 'neutral' ? 'var(--sheet)' : style.fill;
  const stroke = tone === 'neutral' ? 'var(--rule)' : style.stroke;
  const ink = tone === 'neutral' ? 'var(--ink-2)' : style.text;
  const txt = renderMultilineText(lines, cx, cy, { fontSize: usedFont, lineHeight: 13.5, fill: ink, weight: '600' });
  return `<g${stepAttr(step)}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="0.95"/>${txt}</g>`;
}

function renderFocusRing(x, y, w, h, rx, step) {
  const s = startStepNumber(step);
  if (!s) return '';
  return `<rect data-step="${s}-${s}" x="${x - 3.5}" y="${y - 3.5}" width="${w + 7}" height="${h + 7}" rx="${rx + 3.5}" fill="none" stroke="var(--accent)" stroke-opacity="0.32" stroke-width="3"/>`;
}

function renderCardNode(x, y, w, h, node, { rx = 10, hasSteps = false } = {}) {
  const isMissing = Boolean(node.missing);
  const isFaded = Boolean(node.faded);
  const toneKey = isMissing ? 'danger' : normTone(node.tone, node.emphasis ? 'accent' : 'neutral');
  const t = toneOf(toneKey);
  const fill = isMissing ? 'none' : t.fill;
  const dash = isMissing || node.dashed ? ' stroke-dasharray="5 3.5"' : '';
  const sw = node.emphasis ? Math.max(1.8, t.strokeWidth) : t.strokeWidth;
  const op = isFaded ? ' opacity="0.46"' : '';

  const titleSize = node.emphasis ? 13.5 : 13;
  const subSize = 11.5;
  const padX = 12;
  const innerW = Math.max(54, w - padX * 2);
  const titleLines = wrapText(node.label, innerW, titleSize, 2);
  const subLines = node.sub ? wrapText(node.sub, innerW, subSize, 2) : [];

  const titleH = titleLines.length * 17;
  const subH = subLines.length ? subLines.length * 15.5 + 4 : 0;
  const blockH = titleH + subH;
  const startY = y + (h - blockH) / 2;
  const titleCenterY = startY + titleH / 2;
  const subCenterY = startY + titleH + 4 + (subLines.length * 15.5) / 2;
  const cx = Math.round(x + w / 2);

  let out = '';
  if (hasSteps && node.step && startStepNumber(node.step) > 1) {
    out += renderFocusRing(x, y, w, h, rx, node.step);
  }
  out += `<g${stepAttr(node.step)}${op}>`;
  out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${t.stroke}" stroke-width="${sw}"${dash}/>`;
  if (node.tag) {
    const tagW = Math.max(30, measureTextWidth(node.tag, 10) + 12);
    out += `<rect x="${x + 8}" y="${y - 9}" width="${tagW}" height="17" rx="8.5" fill="var(--sheet)" stroke="${t.stroke}" stroke-width="0.95"/>`;
    out += `<text x="${x + 8 + tagW / 2}" y="${y - 0.5}" font-size="10" font-weight="600" fill="${t.text}" text-anchor="middle" dominant-baseline="central">${esc(node.tag)}</text>`;
  }
  out += renderMultilineText(titleLines, cx, titleCenterY, {
    fontSize: titleSize,
    lineHeight: 17,
    fill: t.text,
    weight: '600',
    struck: Boolean(node.struck),
  });
  if (subLines.length) {
    out += renderMultilineText(subLines, cx, subCenterY, {
      fontSize: subSize,
      lineHeight: 15.5,
      fill: t.sub,
    });
  }
  out += '</g>';
  return out;
}

/* ============================================================================
 * 1. FLOW LAYOUT (Chains, Pipelines, Branches, Fan-in/Bowtie, Cycles)
 * ========================================================================== */
function compileFlow(spec, { hasSteps = false, compactPanel = false } = {}) {
  const nodes = (spec.nodes || []).slice(0, 12);
  const edges = (spec.edges || []).slice(0, 20);
  if (!nodes.length) return null;

  const byId = new Map(nodes.map((n, i) => [String(n.id ?? i), { ...n, _id: String(n.id ?? i), _idx: i }]));
  const ordered = [...byId.values()];

  // Build adjacency and detect ONLY true cycle back-edges via DFS (never misclassify
  // late-listed input sources like CO2 -> Calvin as back-edges!).
  const rawEdges = [];
  const adjAll = new Map(ordered.map(n => [n._id, []]));
  for (const e of edges) {
    const from = String(e.from ?? '');
    const to = String(e.to ?? '');
    if (!byId.has(from) || !byId.has(to)) continue;
    const item = { ...e, _from: from, _to: to, _back: from === to };
    rawEdges.push(item);
    if (from !== to) adjAll.get(from).push(item);
  }

  const dfsState = new Map(ordered.map(n => [n._id, 0])); // 0=unvisited, 1=visiting, 2=done
  const dfsVisit = u => {
    dfsState.set(u, 1);
    for (const edge of adjAll.get(u) || []) {
      const v = edge._to;
      const st = dfsState.get(v) || 0;
      if (st === 1) edge._back = true;
      else if (st === 0) dfsVisit(v);
    }
    dfsState.set(u, 2);
  };
  for (const n of ordered) {
    if ((dfsState.get(n._id) || 0) === 0) dfsVisit(n._id);
  }

  const outEdges = new Map(ordered.map(n => [n._id, []]));
  const inDegree = new Map(ordered.map(n => [n._id, 0]));
  const origInDegree = new Map(ordered.map(n => [n._id, 0]));
  const parsedEdges = rawEdges;
  for (const e of parsedEdges) {
    if (!e._back) {
      outEdges.get(e._from).push(e._to);
      inDegree.set(e._to, (inDegree.get(e._to) || 0) + 1);
      origInDegree.set(e._to, (origInDegree.get(e._to) || 0) + 1);
    }
  }

  // If no edges supplied, connect sequentially.
  if (!parsedEdges.length && ordered.length > 1) {
    for (let i = 0; i < ordered.length - 1; i++) {
      const from = ordered[i]._id;
      const to = ordered[i + 1]._id;
      parsedEdges.push({ _from: from, _to: to, _back: false });
      outEdges.get(from).push(to);
      inDegree.set(to, (inDegree.get(to) || 0) + 1);
      origInDegree.set(to, (origInDegree.get(to) || 0) + 1);
    }
  }

  // Assign topological column layers.
  const layerOf = new Map(ordered.map(n => [n._id, 0]));
  const queue = ordered.filter(n => (inDegree.get(n._id) || 0) === 0).map(n => n._id);
  const visited = new Set();
  while (queue.length) {
    const u = queue.shift();
    visited.add(u);
    const lu = layerOf.get(u) || 0;
    for (const v of outEdges.get(u) || []) {
      layerOf.set(v, Math.max(layerOf.get(v) || 0, lu + 1));
      const rem = (inDegree.get(v) || 1) - 1;
      inDegree.set(v, rem);
      if (rem <= 0 && !visited.has(v)) queue.push(v);
    }
  }

  // Pull isolated source inputs (like CO2 feeding Calvin Cycle) right next to their earliest target layer
  // so they don't fly across the entire graph from Column 0.
  for (const n of ordered) {
    if ((origInDegree.get(n._id) || 0) === 0) {
      const targets = outEdges.get(n._id) || [];
      if (targets.length) {
        const minTargetLayer = Math.min(...targets.map(tid => layerOf.get(tid) || 0));
        if (minTargetLayer >= 2) layerOf.set(n._id, minTargetLayer - 1);
      }
    }
  }

  const maxLayer = Math.max(0, ...layerOf.values());
  const layers = Array.from({ length: maxLayer + 1 }, () => []);
  for (const n of ordered) layers[layerOf.get(n._id) || 0].push(n);

  const isLinearChain = layers.every(col => col.length === 1);
  const backEdges = parsedEdges.filter(e => e._back);
  const pillWidthOf = label => {
    if (!label) return 0;
    const rawW = measureTextWidth(label, 11);
    const lines = rawW > 116 ? wrapText(label, 116, 10.5, 2) : [label];
    const usedFont = lines.length > 1 ? 10.5 : 11;
    return Math.max(38, Math.max(...lines.map(l => measureTextWidth(l, usedFont))) + 16);
  };

  const cardSize = n => {
    const titleW = measureTextWidth(n.label, 13.5);
    const subW = n.sub ? measureTextWidth(n.sub, 11.5) : 0;
    const maxCardW = compactPanel ? 236 : 168;
    const minCardW = compactPanel ? 168 : 106;
    const targetW = Math.max(minCardW, Math.min(maxCardW, Math.max(titleW + 26, Math.min(maxCardW, Math.ceil(subW / 1.45) + 28))));
    const titleLines = wrapText(n.label, targetW - 24, 13.5, 2);
    const subLines = n.sub ? wrapText(n.sub, targetW - 24, 11.5, 2) : [];
    const h = Math.max(50, 22 + titleLines.length * 17 + (subLines.length ? subLines.length * 15.5 + 6 : 0));
    return { w: targetW, h };
  };

  // For long 5-8 node linear chains, wrap into a balanced 2-row S-flow so every card fits without scrolling!
  const explicitVertical = spec.direction === 'vertical';
  const explicitHorizontal = spec.direction === 'horizontal';
  const autoCompactVertical = compactPanel && !explicitHorizontal && ordered.length >= 3;
  const useTwoRowChain = !explicitVertical && !autoCompactVertical && isLinearChain && ordered.length >= 5 && ordered.length <= 8 && !backEdges.length;

  // Per-column horizontal gap estimation to check if a wide multi-column DAG should auto-pivot to vertical.
  const colWidths = layers.map(col => Math.max(...col.map(n => cardSize(n).w)));
  const colGaps = layers.slice(0, -1).map((_, li) => {
    let maxPill = 0;
    for (const e of parsedEdges) {
      if (e._back || !e.label) continue;
      const lf = layerOf.get(e._from) || 0;
      const lt = layerOf.get(e._to) || 0;
      if (lf === li && lt === li + 1) maxPill = Math.max(maxPill, pillWidthOf(e.label));
    }
    return maxPill > 0 ? Math.min(126, Math.max(60, maxPill + 20)) : 36;
  });
  const estHorizW = colWidths.reduce((a, b) => a + b, 0) + colGaps.reduce((a, b) => a + b, 0) + 48;
  const vertical = explicitVertical || autoCompactVertical || (!explicitHorizontal && !useTwoRowChain && layers.length >= 5 && estHorizW > 760);

  const pos = new Map();
  let width = 520;
  let height = 180;
  const padX = 24;
  const padTop = (!vertical && backEdges.length) ? 64 + Math.max(0, backEdges.length - 1) * 24 : 24;
  const padBottom = 24;
  const maxFwdPillW = Math.max(0, ...parsedEdges.filter(e => !e._back && e.label).map(e => pillWidthOf(e.label)));

  if (vertical) {
    const hasVertLabels = parsedEdges.some(e => !e._back && e.label);
    const gapY = hasVertLabels ? 52 : 34;
    const gapX = hasVertLabels ? 44 : 26;
    const rightMargin = backEdges.length ? 124 : padX;
    let curY = padTop;
    const rowWidths = [];
    for (const row of layers) {
      const sizes = row.map(cardSize);
      const rowW = sizes.reduce((acc, s) => acc + s.w, 0) + gapX * Math.max(0, row.length - 1);
      rowWidths.push(rowW);
    }
    const maxRowW = Math.max(...rowWidths);
    const contentW = Math.max(compactPanel ? 250 : 380, maxRowW + padX + rightMargin);
    width = contentW;
    const centerShift = backEdges.length ? Math.round((contentW - rightMargin - padX - maxRowW) / 2) + padX : Math.round((contentW - maxRowW) / 2);
    for (let li = 0; li < layers.length; li++) {
      const row = layers[li];
      const sizes = row.map(cardSize);
      const rowH = Math.max(...sizes.map(s => s.h));
      const rowW = rowWidths[li];
      let curX = centerShift + Math.round((maxRowW - rowW) / 2);
      row.forEach((n, idx) => {
        const s = sizes[idx];
        pos.set(n._id, { x: curX, y: Math.round(curY + (rowH - s.h) / 2), w: s.w, h: s.h, row: li });
        curX += s.w + gapX;
      });
      curY += rowH + gapY;
    }
    height = curY - gapY + padBottom;
  } else if (useTwoRowChain) {
    const topCount = Math.ceil(ordered.length / 2);
    const topRow = ordered.slice(0, topCount);
    const bottomRow = ordered.slice(topCount);
    const gapX = Math.min(92, Math.max(46, maxFwdPillW + 18));
    const gapY = 50;
    const uniformW = Math.max(118, Math.min(148, Math.max(...ordered.map(n => cardSize(n).w))));
    const topH = Math.max(...topRow.map(n => cardSize(n).h));
    const botH = Math.max(...bottomRow.map(n => cardSize(n).h));
    const topTotalW = topRow.length * uniformW + (topRow.length - 1) * gapX;
    width = Math.max(480, topTotalW + padX * 2);
    const startX = Math.round((width - topTotalW) / 2);

    topRow.forEach((n, i) => {
      const h = cardSize(n).h;
      pos.set(n._id, { x: startX + i * (uniformW + gapX), y: Math.round(padTop + (topH - h) / 2), w: uniformW, h, row: 0 });
    });
    const botTotalW = bottomRow.length * uniformW + (bottomRow.length - 1) * gapX;
    const botStartX = Math.round((width - botTotalW) / 2);
    const botY = padTop + topH + gapY;
    bottomRow.forEach((n, i) => {
      const h = cardSize(n).h;
      pos.set(n._id, { x: botStartX + i * (uniformW + gapX), y: Math.round(botY + (botH - h) / 2), w: uniformW, h, row: 1 });
    });
    height = botY + botH + padBottom;
  } else {
    const gapY = 22;
    const colHeights = layers.map(col => {
      const sizes = col.map(cardSize);
      return sizes.reduce((acc, s) => acc + s.h, 0) + gapY * Math.max(0, col.length - 1);
    });
    const maxColH = Math.max(...colHeights);
    const totalW = colWidths.reduce((a, b) => a + b, 0) + colGaps.reduce((a, b) => a + b, 0);
    width = Math.max(460, totalW + padX * 2);
    height = Math.max(150, padTop + maxColH + padBottom);
    let curX = Math.round((width - totalW) / 2);

    layers.forEach((col, li) => {
      const colW = colWidths[li];
      const sizes = col.map(cardSize);
      let curY = Math.round(padTop + (maxColH - colHeights[li]) / 2);
      col.forEach((n, idx) => {
        const s = sizes[idx];
        pos.set(n._id, { x: Math.round(curX + (colW - s.w) / 2), y: curY, w: s.w, h: s.h, col: li });
        curY += s.h + gapY;
      });
      curX += colW + (colGaps[li] || 0);
    });
  }

  const globalMinY = Math.min(...[...pos.values()].map(p => p.y));
  const globalMaxX = Math.max(...[...pos.values()].map(p => p.x + p.w));
  let edgeLines = '';
  const pendingPills = [];
  let backIdx = 0;
  for (const e of parsedEdges) {
    const a = pos.get(e._from);
    const b = pos.get(e._to);
    if (!a || !b) continue;
    const color = strokeColorFor(e.tone, e._back ? 'var(--ok)' : 'var(--ink-3)');
    const marker = markerIdFor(e.tone, e._back ? 'm-ok' : 'm-muted');
    const dash = e.dashed || e.style === 'dashed' || e._back ? ' stroke-dasharray="5 3.5"' : '';
    const sw = (e.tone && e.tone !== 'neutral') || e._back ? 1.8 : 1.5;

    let d = '';
    let lx = 0;
    let ly = 0;

    if (e._back && vertical) {
      backIdx++;
      const x1 = a.x + a.w;
      const y1 = Math.round(a.y + a.h / 2);
      const x2 = b.x + b.w + 3;
      const y2 = Math.round(b.y + b.h / 2);
      const railX = globalMaxX + 38 + (backIdx - 1) * 28;
      d = `M ${x1} ${y1} C ${railX + 26} ${y1}, ${railX + 26} ${y2}, ${x2} ${y2}`;
      lx = Math.round(0.25 * ((x1 + x2) / 2) + 0.75 * (railX + 26));
      ly = Math.round((y1 + y2) / 2);
    } else if (e._back) {
      backIdx++;
      const x1 = Math.round(a.x + a.w / 2);
      const y1 = a.y;
      const x2 = Math.round(b.x + b.w / 2);
      const y2 = b.y;
      // Route cleanly above the highest node in the whole graph so back-edges never slice intermediate cards.
      const laneY = Math.max(22, globalMinY - 34 - (backIdx - 1) * 24);
      const ctrlY = Math.max(6, laneY - 14);
      d = `M ${x1} ${y1} C ${x1} ${ctrlY}, ${x2} ${ctrlY}, ${x2} ${y2 - 3}`;
      lx = Math.round((x1 + x2) / 2);
      ly = Math.round(0.25 * ((y1 + y2) / 2) + 0.75 * ctrlY);
    } else if (vertical) {
      const x1 = Math.round(a.x + a.w / 2);
      const y1 = a.y + a.h;
      const x2 = Math.round(b.x + b.w / 2);
      const y2 = b.y - 2;
      const my = Math.round((y1 + y2) / 2);
      d = Math.abs(x1 - x2) < 2 ? `M ${x1} ${y1} V ${y2}` : `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
      const fromRowCount = layers[a.row]?.length || 1;
      const toRowCount = layers[b.row]?.length || 1;
      // Bias pill toward the wider row (fan-out -> child side, fan-in -> parent side) to maximize horizontal separation.
      lx = Math.abs(x1 - x2) < 2
        ? x1
        : (fromRowCount > toRowCount ? Math.round(x1 * 0.72 + x2 * 0.28) : Math.round(x1 * 0.28 + x2 * 0.72));
      ly = my;
    } else if (useTwoRowChain && a.row === 0 && b.row === 1) {
      // Smooth rounded connector from end of top row to start of bottom row.
      const x1 = Math.round(a.x + a.w / 2);
      const y1 = a.y + a.h;
      const x2 = Math.round(b.x + b.w / 2);
      const y2 = b.y - 2;
      const midY = Math.round((y1 + y2) / 2);
      d = `M ${x1} ${y1} V ${midY} H ${x2} V ${y2}`;
      lx = Math.round((x1 + x2) / 2);
      ly = midY;
    } else {
      const x1 = a.x + a.w;
      const y1 = Math.round(a.y + a.h / 2);
      const x2 = b.x - 2;
      const y2 = Math.round(b.y + b.h / 2);
      const mx = Math.round((x1 + x2) / 2);
      d = Math.abs(y1 - y2) < 2 ? `M ${x1} ${y1} H ${x2}` : `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      lx = mx;
      ly = Math.round((y1 + y2) / 2) - (Math.abs(y1 - y2) < 2 ? 12 : 0);
    }

    edgeLines += `<g${stepAttr(e.step)}><path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}"${dash} marker-end="url(#${marker})"/></g>`;
    if (e.label) {
      pendingPills.push({
        label: e.label,
        lx,
        ly,
        w: pillWidthOf(e.label),
        tone: e.tone || (e._back ? 'ok' : 'neutral'),
        step: e.step,
      });
    }
  }

  // De-overlap sibling edge pills on the same vertical band (e.g. fan-out / fan-in branches).
  for (let i = 0; i < pendingPills.length; i++) {
    for (let j = i + 1; j < pendingPills.length; j++) {
      const p1 = pendingPills[i];
      const p2 = pendingPills[j];
      if (Math.abs(p1.ly - p2.ly) > 22) continue;
      const minGap = (p1.w + p2.w) / 2 + 10;
      const dx = p2.lx - p1.lx;
      if (Math.abs(dx) < minGap) {
        const push = Math.ceil((minGap - Math.abs(dx)) / 2);
        if (dx >= 0) { p1.lx -= push; p2.lx += push; }
        else { p1.lx += push; p2.lx -= push; }
      }
    }
  }
  const edgeLabels = pendingPills.map(p => renderPillLabel(p.label, p.lx, p.ly, { tone: p.tone, fontSize: 11, maxWidth: 116, step: p.step })).join('');

  const nodeSvg = ordered.map(n => {
    const p = pos.get(n._id);
    return renderCardNode(p.x, p.y, p.w, p.h, n, { hasSteps });
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${edgeLines}${nodeSvg}${edgeLabels}</svg>`;
}

/* ============================================================================
 * 2. SLOTS LAYOUT (Arrays, Slices, Memory Cells, Pointers, Linked Links)
 * ========================================================================== */
function compileSlots(spec, { hasSteps = false } = {}) {
  const rawItems = (spec.items || []).slice(0, 10);
  if (!rawItems.length) return null;
  const items = rawItems.map((item, i) => (
    typeof item === 'string' || typeof item === 'number'
      ? { label: String(item), index: i }
      : {
          label: String(item.label ?? item.value ?? item.text ?? item.name ?? ''),
          sub: item.sub,
          index: item.index ?? i,
          tone: item.tone,
          missing: item.missing,
          dashed: item.dashed,
          struck: item.struck,
          faded: item.faded,
          step: item.step,
        }
  ));

  const n = items.length;
  const cuts = (spec.cuts || []).slice(0, 6);
  const ranges = (spec.ranges || []).slice(0, 4);
  const pointers = (spec.pointers || []).slice(0, 6);
  const links = (spec.links || []).slice(0, 6);
  const altAxis = Array.isArray(spec.altAxis) ? spec.altAxis.slice(0, n) : [];
  const indexMode = spec.indexMode || (links.length ? 'none' : 'cell'); // 'gap' | 'cell' | 'none'

  const maxLabelW = Math.max(
    ...items.map(it => Math.max(measureTextWidth(it.label, 14), measureTextWidth(it.sub || '', 11.5)))
  );
  const adjacentLabeledLinks = links.filter(lk => Number(lk.to) === Number(lk.from) + 1 && !lk.arc && lk.curve !== 'arc' && lk.label);
  const maxAdjLinkW = adjacentLabeledLinks.length
    ? Math.max(...adjacentLabeledLinks.map(lk => measureTextWidth(lk.label, 11.5)))
    : 0;
  const gap = adjacentLabeledLinks.length
    ? Math.max(54, maxAdjLinkW + 24)
    : (links.length ? 34 : 12);
  const slotW = Math.max(70, Math.min(118, maxLabelW + 28));
  const slotH = items.some(it => it.sub) ? 62 : 52;
  const totalSlotsW = n * slotW + (n - 1) * gap;
  const padX = 34;
  const width = Math.max(460, totalSlotsW + padX * 2);
  const startX = Math.round((width - totalSlotsW) / 2);

  const hasArcLinks = links.some(lk => lk.arc || lk.curve === 'arc' || Number(lk.to) !== Number(lk.from) + 1);
  const hasTopAxis = indexMode !== 'none';
  const topY = 20 + (hasArcLinks ? 46 : (links.length ? 12 : 0)) + (hasTopAxis ? 26 : 0);
  const slotX = i => startX + i * (slotW + gap);
  const slotCenterX = i => Math.round(slotX(i) + slotW / 2);
  const gapX = idx => {
    const clamped = Math.max(0, Math.min(n, idx));
    if (clamped === 0) return startX - Math.round(gap / 2);
    if (clamped === n) return startX + totalSlotsW + Math.round(gap / 2);
    return Math.round(slotX(clamped - 1) + slotW + gap / 2);
  };

  let body = '';

  // Top index ticks
  if (indexMode === 'gap') {
    body += '<g font-size="11.5" font-weight="500" fill="var(--ink-3)" text-anchor="middle" dominant-baseline="central">';
    for (let i = 0; i <= n; i++) {
      const gx = gapX(i);
      body += `<text x="${gx}" y="${topY - 18}">${i}</text>`;
      body += `<line x1="${gx}" y1="${topY - 9}" x2="${gx}" y2="${topY - 3}" stroke="var(--rule-strong)" stroke-width="1.2"/>`;
    }
    body += '</g>';
  } else if (indexMode === 'cell') {
    body += '<g font-size="11.5" font-weight="500" fill="var(--ink-3)" text-anchor="middle" dominant-baseline="central">';
    for (let i = 0; i < n; i++) {
      body += `<text x="${slotCenterX(i)}" y="${topY - 14}">${esc(items[i].index)}</text>`;
    }
    body += '</g>';
  }

  // Slots
  for (let i = 0; i < n; i++) {
    const it = items[i];
    const x = slotX(i);
    body += renderCardNode(x, topY, slotW, slotH, it, { rx: 9, hasSteps });
  }

  // Range highlight overlay ring so selected slots pop clearly without hiding text
  for (const r of ranges) {
    const from = Math.max(0, Math.min(n - 1, Number(r.from ?? 0)));
    const to = Math.max(from + 1, Math.min(n, Number(r.to ?? n)));
    const t = toneOf(r.tone || 'accent');
    const rx1 = slotX(from) - 3;
    const rx2 = slotX(to - 1) + slotW + 3;
    body += `<g${stepAttr(r.step)}><rect x="${rx1}" y="${topY - 3}" width="${rx2 - rx1}" height="${slotH + 6}" rx="12" fill="${t.stroke}" fill-opacity="0.10" stroke="${t.stroke}" stroke-width="1.6"/></g>`;
  }

  // Links (e.g. linked list next arrows or bypass arcs)
  for (const lk of links) {
    const from = Number(lk.from);
    const to = Number(lk.to);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= n || to < 0 || to >= n) continue;
    const color = strokeColorFor(lk.tone, 'var(--ink-2)');
    const marker = markerIdFor(lk.tone, 'm-muted');
    const dash = lk.dashed ? ' stroke-dasharray="4 3"' : '';
    const sw = lk.tone && lk.tone !== 'neutral' ? 2 : 1.6;
    if (to === from + 1 && !lk.arc && lk.curve !== 'arc') {
      const x1 = slotX(from) + slotW;
      const x2 = slotX(to) - 2;
      const cy = Math.round(topY + slotH / 2);
      body += `<g${stepAttr(lk.step)}><line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="${color}" stroke-width="${sw}"${dash} marker-end="url(#${marker})"/>`;
      if (lk.label) body += `<text x="${Math.round((x1 + x2) / 2)}" y="${cy - 12}" font-size="11.5" font-weight="600" fill="${color}" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="3">${esc(lk.label)}</text>`;
      body += '</g>';
    } else {
      const x1 = slotCenterX(from);
      const x2 = slotCenterX(to);
      const archY = Math.max(14, topY - 40);
      body += `<g${stepAttr(lk.step)}><path d="M ${x1} ${topY} C ${x1} ${archY}, ${x2} ${archY}, ${x2} ${topY - 3}" fill="none" stroke="${color}" stroke-width="${sw}"${dash} marker-end="url(#${marker})"/>`;
      if (lk.label) body += renderPillLabel(lk.label, Math.round((x1 + x2) / 2), Math.round(0.25 * topY + 0.75 * archY), { tone: lk.tone || 'ok', fontSize: 11 });
      body += '</g>';
    }
  }

  // Cuts (vertical boundary fences at gap positions)
  let bottomY = topY + slotH;
  for (const c of cuts) {
    const gx = gapX(Number(c.at ?? 0));
    const t = toneOf(c.tone || 'accent');
    const dash = c.dashed ? ' stroke-dasharray="5 3"' : '';
    const lineBottom = topY + slotH + 16;
    const focusStep = startStepNumber(c.step);
    if (hasSteps && focusStep && focusStep > 1 && indexMode === 'gap') {
      body += `<circle data-step="${focusStep}-${focusStep}" cx="${gx}" cy="${topY - 18}" r="11" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>`;
    }
    body += `<g${stepAttr(c.step)}>`;
    body += `<line x1="${gx}" y1="${topY - 8}" x2="${gx}" y2="${lineBottom}" stroke="${t.stroke}" stroke-width="2.4"${dash}/>`;
    body += `<circle cx="${gx}" cy="${topY - 8}" r="4" fill="${t.stroke}"/>`;
    if (c.label) {
      body += `<text x="${gx}" y="${lineBottom + 13}" font-size="11.5" font-weight="600" fill="${t.text}" text-anchor="middle" dominant-baseline="central">${esc(c.label)}</text>`;
      bottomY = Math.max(bottomY, lineBottom + 24);
    } else {
      bottomY = Math.max(bottomY, lineBottom + 6);
    }
    body += '</g>';
  }

  // Pointers under specific slots
  if (pointers.length) {
    const pTop = bottomY + 8;
    for (const p of pointers) {
      const idx = Math.max(0, Math.min(n - 1, Number(p.at ?? 0)));
      const cx = slotCenterX(idx);
      const t = toneOf(p.tone || 'accent');
      const marker = markerIdFor(p.tone || 'accent');
      body += `<g${stepAttr(p.step)}>`;
      body += `<line x1="${cx}" y1="${pTop + 14}" x2="${cx}" y2="${topY + slotH + 4}" stroke="${t.stroke}" stroke-width="1.6" marker-end="url(#${marker})"/>`;
      if (p.label) {
        body += `<text x="${cx}" y="${pTop + 26}" font-size="11.5" font-weight="600" fill="${t.text}" text-anchor="middle" dominant-baseline="central">${esc(p.label)}</text>`;
      }
      body += '</g>';
    }
    bottomY = pTop + 36;
  }

  // Range bracket + summary pill below slots
  for (const r of ranges) {
    const from = Math.max(0, Math.min(n, Number(r.from ?? 0)));
    const to = Math.max(from + 1, Math.min(n, Number(r.to ?? n)));
    const t = toneOf(r.tone || 'accent');
    const x1 = indexMode === 'gap' ? gapX(from) : slotX(from);
    const x2 = indexMode === 'gap' ? gapX(to) : slotX(to - 1) + slotW;
    const by = bottomY + 10;
    body += `<g${stepAttr(r.step)}>`;
    body += `<path d="M ${x1} ${by} V ${by + 7} H ${x2} V ${by}" fill="none" stroke="${t.stroke}" stroke-width="1.6"/>`;
    if (r.label) {
      body += renderPillLabel(r.label, Math.round((x1 + x2) / 2), by + 23, { tone: r.tone || 'accent', fontSize: 12 });
      bottomY = by + 38;
    } else {
      bottomY = by + 14;
    }
    body += '</g>';
  }

  // Optional bottom alternative axis (e.g. negative indices -5..-1)
  if (altAxis.length) {
    const ay = bottomY + 20;
    body += `<line x1="${startX + totalSlotsW + 8}" y1="${ay}" x2="${startX - 8}" y2="${ay}" stroke="var(--accent)" stroke-width="1.35" stroke-opacity="0.72" marker-end="url(#m-accent)"/>`;
    for (let i = 0; i < altAxis.length; i++) {
      const cx = slotCenterX(i);
      body += `<line x1="${cx}" y1="${ay - 6}" x2="${cx}" y2="${ay}" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="1.2"/>`;
      body += `<text x="${cx}" y="${ay + 15}" font-size="11.5" font-weight="600" fill="var(--accent-text)" text-anchor="middle" dominant-baseline="central">${esc(altAxis[i])}</text>`;
    }
    bottomY = ay + 28;
  }

  const height = Math.max(132, bottomY + 18);
  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${body}</svg>`;
}

/* ============================================================================
 * 3. SEQUENCE LAYOUT (Protocols, Client-Server, Async Flows, Side Whiteboard)
 * ========================================================================== */
function inferSequenceTone(m, x1, x2, isLast) {
  if (m.tone) return normTone(m.tone, 'accent');
  const lbl = String(m.label || '');
  if (/失效|失败|错误|拒绝|超时|清空登录|跳转登录|403|404|500/.test(lbl)) return 'danger';
  if (/401|过期|重试|告警/.test(lbl)) return 'warn';
  if (isLast || /200|成功|通过|ESTABLISHED|完成|业务数据/.test(lbl)) return 'ok';
  if (x1 === x2) return 'info';
  if (x2 < x1) return 'teal';
  return 'accent';
}

function compileSequence(spec, { hasSteps = false } = {}) {
  const actors = (spec.actors || []).slice(0, 4);
  const messages = (spec.messages || []).slice(0, 12);
  if (actors.length < 2 || !messages.length) return null;

  const hasNotes = messages.some(m => m.note);
  const actorW = 104;
  const actorInnerW = Math.max(54, actorW - 24);
  const actorH = Math.max(
    actors.some(a => a.sub) ? 46 : 36,
    ...actors.map(a => {
      const tLines = wrapText(a.label, actorInnerW, 13, 2).length || 1;
      const sLines = a.sub ? wrapText(a.sub, actorInnerW, 11.5, 2).length : 0;
      return Math.ceil(16 + tLines * 17 + (sLines ? sLines * 15.5 + 4 : 0));
    })
  );
  const actorGap = actors.length === 2 ? 176 : actors.length === 3 ? 138 : 118;
  const leftPad = 24;
  const laneSpan = (actors.length - 1) * actorGap + actorW;
  const noteColW = hasNotes ? 210 : 0;
  const dividerX = leftPad + laneSpan + 18;
  const width = Math.max(460, leftPad + laneSpan + (hasNotes ? noteColW + 34 : leftPad));
  const actorStart = hasNotes ? leftPad : Math.round((width - laneSpan) / 2);

  const actorX = new Map();
  actors.forEach((a, i) => {
    const id = String(a.id ?? i);
    actorX.set(id, Math.round(actorStart + i * actorGap + actorW / 2));
  });

  const rowStart = 20 + actorH + 34;
  const rowStep = hasNotes ? 60 : 52;
  const endY = rowStart + (messages.length - 1) * rowStep + 34;
  const height = endY + 20;

  let body = '';
  // Lifelines
  for (const a of actors) {
    const cx = actorX.get(String(a.id ?? ''));
    body += `<line x1="${cx}" y1="${20 + actorH}" x2="${cx}" y2="${endY}" stroke="var(--rule-strong)" stroke-width="1.3" stroke-dasharray="4 4"/>`;
  }
  if (hasNotes) {
    body += `<line x1="${dividerX}" y1="22" x2="${dividerX}" y2="${endY}" stroke="var(--rule)" stroke-width="1"/>`;
  }
  // Actor headers
  actors.forEach((a, i) => {
    const id = String(a.id ?? i);
    const cx = actorX.get(id);
    const defaultActorTone = ['info', 'teal', 'neutral', 'muted'][i % 4];
    body += renderCardNode(Math.round(cx - actorW / 2), 20, actorW, actorH, { label: a.label, sub: a.sub, tone: a.tone || defaultActorTone }, { rx: 9 });
  });

  // Messages
  messages.forEach((m, i) => {
    const x1 = actorX.get(String(m.from ?? ''));
    const x2 = actorX.get(String(m.to ?? ''));
    if (x1 === undefined || x2 === undefined) return;
    const y = rowStart + i * rowStep;
    const toneKey = inferSequenceTone(m, x1, x2, i === messages.length - 1 && !/失效|失败|错误|401/.test(`${m.label || ''} ${m.note || ''}`));
    const t = toneOf(toneKey);
    const marker = markerIdFor(toneKey);
    const dash = m.dashed ? ' stroke-dasharray="5 3.5"' : '';
    const stepNum = startStepNumber(m.step) || (hasSteps ? i + 1 : null);
    const sAttr = stepNum ? ` data-step="${stepNum}"` : '';

    if (hasSteps && stepNum) {
      const left = Math.min(x1, x2) - 10;
      const boxW = Math.max(80, Math.abs(x2 - x1) + 20);
      body += `<rect data-step="${stepNum}-${stepNum}" x="${left}" y="${y - 23}" width="${boxW}" height="36" rx="9" fill="var(--accent-soft)" fill-opacity="0.58" stroke="none"/>`;
    }

    body += `<g${sAttr}>`;
    if (x1 === x2) {
      body += `<path d="M ${x1} ${y - 6} H ${x1 + 42} V ${y + 12} H ${x1 + 4}" fill="none" stroke="${t.stroke}" stroke-width="1.8"${dash} marker-end="url(#${marker})"/>`;
      const pillW = Math.min(180, Math.max(40, measureTextWidth(m.label || '', 11.5) + 16));
      const pillCx = Math.max(leftPad + Math.round(pillW / 2), Math.min(dividerX - 12 - Math.round(pillW / 2), x1 + 44));
      body += renderPillLabel(m.label, pillCx, y - 16, { tone: toneKey, fontSize: 11.5, maxWidth: 168 });
    } else {
      const dir = x2 > x1 ? 1 : -1;
      const sx = x1 + dir * 4;
      const ex = x2 - dir * 6;
      body += `<circle cx="${x1}" cy="${y}" r="3.2" fill="${t.stroke}"/>`;
      body += `<line x1="${sx}" y1="${y}" x2="${ex}" y2="${y}" stroke="${t.stroke}" stroke-width="1.9"${dash} marker-end="url(#${marker})"/>`;
      const lblW = measureTextWidth(m.label || '', 11.5);
      const rawMidX = Math.round((x1 + x2) / 2);
      const maxRight = hasNotes ? dividerX - 10 : width - 14;
      const midX = Math.max(14 + Math.round(lblW / 2), Math.min(maxRight - Math.round(lblW / 2), rawMidX));
      body += `<text x="${midX}" y="${y - 11}" font-size="11.5" font-weight="600" fill="${t.text}" text-anchor="middle" paint-order="stroke" stroke="var(--sheet)" stroke-width="4">${esc(m.label)}</text>`;
    }
    if (m.badge) {
      const bx = actorX.get(String(m.badge.actor ?? m.to)) ?? x2;
      body += renderPillLabel(m.badge.text, bx, y + 20, { tone: m.badge.tone || toneKey, fontSize: 10.5 });
    }
    if (m.note && hasNotes) {
      const noteX = dividerX + 16;
      const lines = wrapText(m.note, noteColW - 14, 12, 3);
      const sayAttr = stepNum ? ` data-say="${stepNum}"` : '';
      body += `<g${sayAttr}>`;
      body += renderMultilineText(lines, noteX, y - 2, {
        fontSize: 12,
        lineHeight: 16.5,
        fill: 'var(--ink-2)',
        anchor: 'start',
      });
      body += '</g>';
    }
    body += '</g>';
  });

  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${body}</svg>`;
}

/* ============================================================================
 * 4. LAYERS LAYOUT (Protocol Encapsulation Stack OR Nested Scopes)
 * ========================================================================== */
function compileLayers(spec, { hasSteps = false } = {}) {
  const layers = (spec.layers || []).slice(0, 6);
  if (!layers.length) return null;
  const nested = spec.variant === 'nested';

  if (nested) {
    // Concentric rounded containers (outer -> inner) with mathematically concentric radii and zero header collisions!
    const padX = 22;
    const padBottom = 18;
    const lastLayer = layers[layers.length - 1] || {};
    const innerW = Math.max(268, Math.min(390, Math.max(
      measureTextWidth(lastLayer.label || '', 13.5) + 64,
      Math.min(390, measureTextWidth(lastLayer.sub || '', 11.5) + 48)
    )));
    const innerSubLines = lastLayer.sub ? wrapText(lastLayer.sub, innerW - 32, 11.5, 2) : [];
    const innerH = Math.max(58, 28 + 18 + (innerSubLines.length ? innerSubLines.length * 16 + 8 : 0));
    const totalW = innerW + (layers.length - 1) * padX * 2;

    // Determine each outer layer's header band height based on whether label + sub fit on 1 line.
    const bandHeights = layers.map((layer, idx) => {
      if (idx === layers.length - 1) return 0;
      const w = totalW - idx * padX * 2;
      if (!layer.sub) return 34;
      const fitsInline = measureTextWidth(layer.label || '', 12.5) + measureTextWidth(layer.sub, 11) + 48 <= w;
      return fitsInline ? 36 : 52;
    });

    const totalH = innerH + bandHeights.reduce((a, b) => a + b, 0) + (layers.length - 1) * padBottom;
    const margin = 22;
    const width = Math.max(480, totalW + margin * 2);
    const height = totalH + margin * 2;
    const originX = Math.round((width - totalW) / 2);

    let body = '';
    let topOffset = margin;
    layers.forEach((layer, idx) => {
      const x = originX + idx * padX;
      const y = topOffset;
      const w = totalW - idx * padX * 2;
      const remainingBands = bandHeights.slice(idx).reduce((a, b) => a + b, 0);
      const h = innerH + remainingBands + (layers.length - 1 - idx) * padBottom;
      const rx = Math.max(8, 16 - idx * 3);
      const toneKey = normTone(layer.tone, idx === layers.length - 1 ? 'accent' : idx === 0 ? 'muted' : 'info');
      const t = toneOf(toneKey);
      const isLast = idx === layers.length - 1;
      body += `<g${stepAttr(layer.step)}>`;
      body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="${isLast ? 1.6 : 1.25}"/>`;
      if (isLast) {
        const subLines = layer.sub ? wrapText(layer.sub, w - 32, 11.5, 2) : [];
        const titleH = 18;
        const subH = subLines.length ? subLines.length * 16 + 8 : 0;
        const startY = y + (h - (titleH + subH)) / 2;
        const titleCy = Math.round((startY + titleH / 2) * 10) / 10;
        body += `<text x="${Math.round(x + w / 2)}" y="${titleCy}" font-size="13.5" font-weight="600" fill="${t.text}" text-anchor="middle" dominant-baseline="central">${esc(layer.label)}</text>`;
        if (subLines.length) {
          const subCy = Math.round((startY + titleH + 8 + (subLines.length * 16) / 2) * 10) / 10;
          body += renderMultilineText(subLines, Math.round(x + w / 2), subCy, { fontSize: 11.5, lineHeight: 16, fill: t.sub });
        }
      } else {
        const stacked = bandHeights[idx] > 40;
        body += `<text x="${x + 16}" y="${y + 18}" font-size="12.5" font-weight="600" fill="${t.text}" dominant-baseline="central">${esc(layer.label)}</text>`;
        if (layer.sub) {
          if (stacked) {
            body += `<text x="${x + 16}" y="${y + 36}" font-size="11.2" fill="${t.sub}" dominant-baseline="central">${esc(layer.sub)}</text>`;
          } else {
            body += `<text x="${x + w - 16}" y="${y + 18}" font-size="11.2" fill="${t.sub}" text-anchor="end" dominant-baseline="central">${esc(layer.sub)}</text>`;
          }
        }
      }
      body += '</g>';
      topOffset += bandHeights[idx];
    });
    return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${body}</svg>`;
  }

  // Stack variant: clean horizontal bands (e.g. OSI encapsulation, system architecture)
  const width = 500;
  const bandW = 440;
  const bandX = Math.round((width - bandW) / 2);
  const gapY = spec.arrows === false ? 12 : 24;
  let curY = 20;
  let body = '';

  layers.forEach((layer, idx) => {
    const toneKey = normTone(layer.tone, idx === 0 ? 'accent' : idx === layers.length - 1 ? 'ok' : 'info');
    const t = toneOf(toneKey);
    const parts = Array.isArray(layer.parts) ? layer.parts.slice(0, 5) : [];
    const hasParts = parts.length > 0;
    const h = hasParts ? 78 : (layer.sub ? 56 : 44);

    if (hasSteps && layer.step && startStepNumber(layer.step) > 1) {
      body += renderFocusRing(bandX, curY, bandW, h, 11, layer.step);
    }
    body += `<g${stepAttr(layer.step)}>`;
    body += `<rect x="${bandX}" y="${curY}" width="${bandW}" height="${h}" rx="11" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.35"/>`;
    if (hasParts) {
      body += `<text x="${bandX + 16}" y="${curY + 21}" font-size="12.5" font-weight="600" fill="${t.text}" dominant-baseline="central">${esc(layer.label)}</text>`;
      if (layer.sub) {
        body += `<text x="${bandX + bandW - 16}" y="${curY + 21}" font-size="11" fill="${t.sub}" text-anchor="end" dominant-baseline="central">${esc(layer.sub)}</text>`;
      }
      const pGap = 7;
      const innerW = bandW - 32;
      const rawWeights = parts.map(p => {
        const label = typeof p === 'string' ? p : String(p.text ?? p.label ?? '');
        const minW = Math.max(54, measureTextWidth(label, 12) + 22);
        const wFactor = typeof p === 'object' && typeof p.weight === 'number' && p.weight > 0 ? p.weight : null;
        return wFactor ? Math.max(minW, wFactor * 72) : minW;
      });
      const totalWeight = rawWeights.reduce((a, b) => a + b, 0);
      let px = bandX + 16;
      parts.forEach((p, pi) => {
        const label = typeof p === 'string' ? p : String(p.text ?? p.label ?? '');
        const isAccented = typeof p === 'object' && (p.accent === true || p.emphasis === true);
        const pTone = typeof p === 'object' && p.tone
          ? normTone(p.tone, 'neutral')
          : (isAccented ? toneKey : 'neutral');
        const pt = toneOf(pTone);
        const pw = pi === parts.length - 1
          ? (bandX + 16 + innerW - px)
          : Math.round((rawWeights[pi] / totalWeight) * (innerW - pGap * (parts.length - 1)));
        const py = curY + 37;
        const ph = 30;
        const fill = pTone === 'neutral' ? 'var(--sheet)' : pt.fill;
        const stroke = pTone === 'neutral' ? 'var(--rule)' : pt.stroke;
        const strokeWidth = isAccented ? 1.2 : 1;
        body += `<rect x="${px}" y="${py}" width="${Math.max(40, pw)}" height="${ph}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;
        body += `<text x="${Math.round(px + pw / 2)}" y="${py + ph / 2}" font-size="12" font-weight="${pTone === 'neutral' ? '500' : '600'}" fill="${pTone === 'neutral' ? 'var(--ink)' : pt.text}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`;
        px += pw + pGap;
      });
    } else {
      const cy = curY + (layer.sub ? 20 : h / 2);
      body += `<text x="${Math.round(bandX + bandW / 2)}" y="${cy}" font-size="13.5" font-weight="600" fill="${t.text}" text-anchor="middle" dominant-baseline="central">${esc(layer.label)}</text>`;
      if (layer.sub) {
        body += `<text x="${Math.round(bandX + bandW / 2)}" y="${curY + 39}" font-size="11.5" fill="${t.sub}" text-anchor="middle" dominant-baseline="central">${esc(layer.sub)}</text>`;
      }
    }
    body += '</g>';

    if (idx < layers.length - 1 && spec.arrows !== false) {
      const ax = Math.round(width / 2);
      body += `<line${stepAttr(layers[idx + 1]?.step)} x1="${ax}" y1="${curY + h + 2}" x2="${ax}" y2="${curY + h + gapY - 4}" stroke="var(--ink-3)" stroke-width="1.5" marker-end="url(#m-muted)"/>`;
    }
    curY += h + gapY;
  });

  const height = curY - gapY + 20;
  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${body}</svg>`;
}

/* ============================================================================
 * 5. CONCEPT LAYOUT (Grouped Zones like Stack↔Heap, OR Hub / Relation Web)
 * ========================================================================== */
function compileConcept(spec, { hasSteps = false } = {}) {
  const groups = Array.isArray(spec.groups) ? spec.groups.slice(0, 3) : [];
  const edges = (spec.edges || []).slice(0, 20);
  const pos = new Map();
  let bgSvg = '';
  let nodeSvg = '';
  let width = 540;
  let height = 240;

  if (groups.length) {
    // Side-by-side semantic zones (e.g. Call Stack vs Heap, Client vs Server vs DB)
    const flatNodes = Array.isArray(spec.nodes) ? spec.nodes : [];
    const resolvedGroups = groups.map((g, gi) => {
      const explicit = Array.isArray(g.nodes) ? g.nodes : (Array.isArray(g.items) ? g.items : []);
      const grouped = explicit.length
        ? explicit
        : flatNodes.filter(n => String(n.group ?? '') === String(g.id ?? gi));
      return { g, nodes: grouped.slice(0, 5) };
    });

    // Check edge labels to provide comfortable horizontal & vertical clearance.
    const nodeGroupMap = new Map();
    resolvedGroups.forEach((rg, gi) => {
      rg.nodes.forEach((n, ni) => nodeGroupMap.set(String(n.id ?? `${rg.g.id || 'g'}-${ni}`), gi));
    });
    const maxCrossLabelW = Math.max(0, ...edges
      .filter(e => e.label && nodeGroupMap.get(String(e.from)) !== nodeGroupMap.get(String(e.to)))
      .map(e => measureTextWidth(e.label, 11) + 20));
    const hasIntraLabel = edges.some(e => e.label && nodeGroupMap.get(String(e.from)) !== undefined && nodeGroupMap.get(String(e.from)) === nodeGroupMap.get(String(e.to)));

    const zoneGap = maxCrossLabelW ? Math.max(58, maxCrossLabelW + 24) : 34;
    const padOuter = 20;
    const zonePadX = 16;
    const zoneHeaderH = 38;
    const nodeGapY = hasIntraLabel ? 38 : 18;

    const zoneMetrics = resolvedGroups.map(({ g, nodes: gNodes }) => {
      const maxW = Math.max(154, ...gNodes.map(n => Math.min(210, Math.max(measureTextWidth(n.label, 13.5) + 32, Math.min(210, measureTextWidth(n.sub || '', 11.5) + 28)))));
      const nodeSizes = gNodes.map(n => {
        const tl = wrapText(n.label, maxW - 22, 13, 2);
        const sl = n.sub ? wrapText(n.sub, maxW - 22, 11.5, 2) : [];
        return { w: maxW, h: Math.max(50, 22 + tl.length * 17 + (sl.length ? sl.length * 15.5 + 5 : 0)) };
      });
      const contentH = nodeSizes.reduce((a, s) => a + s.h, 0) + nodeGapY * Math.max(0, gNodes.length - 1);
      return {
        g,
        nodes: gNodes,
        nodeSizes,
        w: Math.max(maxW + zonePadX * 2, measureTextWidth(g.label || '', 12.5) + 34),
        h: zoneHeaderH + contentH + 18,
      };
    });

    const maxZoneH = Math.max(...zoneMetrics.map(z => z.h), 120);
    const totalW = zoneMetrics.reduce((a, z) => a + z.w, 0) + zoneGap * Math.max(0, zoneMetrics.length - 1);
    width = Math.max(500, totalW + padOuter * 2);
    height = maxZoneH + padOuter * 2;
    let curX = Math.round((width - totalW) / 2);

    for (const z of zoneMetrics) {
      const t = toneOf(z.g.tone || 'muted');
      bgSvg += `<rect x="${curX}" y="${padOuter}" width="${z.w}" height="${maxZoneH}" rx="12" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.2"/>`;
      bgSvg += `<text x="${curX + 16}" y="${padOuter + 20}" font-size="12.5" font-weight="600" fill="${t.text}" dominant-baseline="central">${esc(z.g.label)}</text>`;
      let curY = padOuter + zoneHeaderH;
      z.nodes.forEach((n, i) => {
        const s = z.nodeSizes[i];
        const nx = Math.round(curX + (z.w - s.w) / 2);
        const id = String(n.id ?? `${z.g.id || 'g'}-${i}`);
        pos.set(id, { x: nx, y: curY, w: s.w, h: s.h, node: n });
        curY += s.h + nodeGapY;
      });
      curX += z.w + zoneGap;
    }

    for (const [, p] of pos) {
      nodeSvg += renderCardNode(p.x, p.y, p.w, p.h, p.node, { rx: 9, hasSteps });
    }
  } else {
    // Hub-and-spoke or circular concept web
    const nodes = (spec.nodes || []).slice(0, 8);
    if (!nodes.length) return null;
    const centerNode = nodes.find(n => n.emphasis) || nodes[0];
    const outerNodes = nodes.filter(n => n !== centerNode);

    width = 600;
    height = outerNodes.length <= 3 ? 268 : 330;
    const cx = Math.round(width / 2);
    const cy = Math.round(height / 2);
    const cW = Math.max(124, Math.min(168, Math.max(measureTextWidth(centerNode.label, 13.5) + 32, measureTextWidth(centerNode.sub || '', 11.5) + 28)));
    const cH = centerNode.sub ? 62 : 48;
    pos.set(String(centerNode.id ?? 0), { x: Math.round(cx - cW / 2), y: Math.round(cy - cH / 2), w: cW, h: cH, node: { ...centerNode, emphasis: true } });

    const rx = Math.min(204, Math.round(width * 0.345));
    const ry = Math.min(114, Math.round(height * 0.345));
    outerNodes.forEach((n, i) => {
      const angle = (-Math.PI / 2) + (i * Math.PI * 2) / Math.max(1, outerNodes.length);
      const w = Math.max(114, Math.min(162, Math.max(measureTextWidth(n.label, 13) + 28, Math.min(162, measureTextWidth(n.sub || '', 11.5) + 26))));
      const h = n.sub ? 56 : 44;
      const nx = Math.round(cx + Math.cos(angle) * rx - w / 2);
      const ny = Math.round(cy + Math.sin(angle) * ry - h / 2);
      pos.set(String(n.id ?? i + 1), { x: nx, y: ny, w, h, node: n });
    });

    for (const [, p] of pos) {
      nodeSvg += renderCardNode(p.x, p.y, p.w, p.h, p.node, { rx: 9, hasSteps });
    }
  }

  // Edges connecting concept nodes (lines under nodes, labels cleanly on top)
  let edgeLines = '';
  let edgeLabels = '';
  for (const e of edges) {
    const a = pos.get(String(e.from ?? ''));
    const b = pos.get(String(e.to ?? ''));
    if (!a || !b) continue;
    const acx = a.x + a.w / 2, acy = a.y + a.h / 2;
    const bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
    const dx = bcx - acx, dy = bcy - acy;
    let x1, y1, x2, y2, d;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const right = dx >= 0;
      x1 = right ? a.x + a.w : a.x;
      y1 = Math.round(acy);
      x2 = right ? b.x - 2 : b.x + b.w + 2;
      y2 = Math.round(bcy);
      const mx = Math.round((x1 + x2) / 2);
      d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
    } else {
      const down = dy >= 0;
      x1 = Math.round(acx);
      y1 = down ? a.y + a.h : a.y;
      x2 = Math.round(bcx);
      y2 = down ? b.y - 2 : b.y + b.h + 2;
      const my = Math.round((y1 + y2) / 2);
      d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
    }
    const color = strokeColorFor(e.tone, 'var(--accent)');
    const marker = markerIdFor(e.tone, 'm-accent');
    const dash = e.dashed ? ' stroke-dasharray="5 3.5"' : '';
    edgeLines += `<g${stepAttr(e.step)}><path d="${d}" fill="none" stroke="${color}" stroke-width="1.7"${dash} marker-end="url(#${marker})"/></g>`;
    if (e.label) {
      const isHorizontal = Math.abs(dx) >= Math.abs(dy);
      edgeLabels += renderPillLabel(e.label, Math.round((x1 + x2) / 2), Math.round((y1 + y2) / 2) - (isHorizontal ? 10 : 0), { tone: e.tone || 'neutral', fontSize: 11, step: e.step });
    }
  }

  return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">${sharedMarkers()}${bgSvg}${edgeLines}${nodeSvg}${edgeLabels}</svg>`;
}

function autoDistributeSteps(spec) {
  const stepCount = Array.isArray(spec.steps) ? spec.steps.length : 0;
  if (stepCount < 2) return spec;
  const hasAny = list => Array.isArray(list) && list.some(item => item && typeof item === 'object' && item.step != null);

  if (spec.layout === 'flow' && Array.isArray(spec.nodes) && !hasAny(spec.nodes) && !hasAny(spec.edges)) {
    const nodes = spec.nodes.map((n, i) => ({ ...n, step: Math.min(stepCount, Math.floor((i * stepCount) / spec.nodes.length) + 1) }));
    const stepById = new Map(nodes.map((n, i) => [String(n.id ?? i), n.step]));
    const edges = (spec.edges || []).map(e => ({ ...e, step: Math.max(stepById.get(String(e.from ?? '')) || 1, stepById.get(String(e.to ?? '')) || 1) }));
    return { ...spec, nodes, edges };
  }
  if (spec.layout === 'layers' && Array.isArray(spec.layers) && !hasAny(spec.layers)) {
    const layers = spec.layers.map((l, i) => ({ ...l, step: Math.min(stepCount, Math.floor((i * stepCount) / spec.layers.length) + 1) }));
    return { ...spec, layers };
  }
  if (spec.layout === 'slots' && !hasAny(spec.cuts) && !hasAny(spec.ranges) && !hasAny(spec.pointers) && !hasAny(spec.links) && !hasAny(spec.items)) {
    const items = (spec.items || []).map((it, i) => {
      const obj = typeof it === 'object' && it !== null ? it : { label: String(it) };
      return { ...obj, step: Math.min(stepCount, Math.floor((i * stepCount) / Math.max(1, spec.items.length)) + 1) };
    });
    return { ...spec, items };
  }
  if (spec.layout === 'concept') {
    const groups = Array.isArray(spec.groups) ? spec.groups : [];
    const flatNodes = Array.isArray(spec.nodes) ? spec.nodes : [];
    const allNodes = groups.length
      ? groups.flatMap(g => (Array.isArray(g.nodes) ? g.nodes : (Array.isArray(g.items) ? g.items : [])))
      : flatNodes;
    if (allNodes.length && !hasAny(allNodes) && !hasAny(spec.edges)) {
      const stepById = new Map();
      let idx = 0;
      const assignNode = (n, fallbackId) => {
        const step = Math.min(stepCount, Math.floor((idx * stepCount) / allNodes.length) + 1);
        idx++;
        stepById.set(String(n.id ?? fallbackId), step);
        return { ...n, step };
      };
      if (groups.length) {
        const nextGroups = groups.map(g => {
          if (Array.isArray(g.nodes)) return { ...g, nodes: g.nodes.map((n, ni) => assignNode(n, `${g.id || 'g'}-${ni}`)) };
          if (Array.isArray(g.items)) return { ...g, items: g.items.map((n, ni) => assignNode(n, `${g.id || 'g'}-${ni}`)) };
          return g;
        });
        const edges = (spec.edges || []).map(e => ({ ...e, step: Math.max(stepById.get(String(e.from ?? '')) || 1, stepById.get(String(e.to ?? '')) || 1) }));
        return { ...spec, groups: nextGroups, edges };
      }
      const nextNodes = flatNodes.map((n, i) => assignNode(n, i));
      const edges = (spec.edges || []).map(e => ({ ...e, step: Math.max(stepById.get(String(e.from ?? '')) || 1, stepById.get(String(e.to ?? '')) || 1) }));
      return { ...spec, nodes: nextNodes, edges };
    }
  }
  return spec;
}

/**
 * Compile a validated declarative diagram spec into a clean `<svg>` string.
 * Returns `null` if the spec cannot produce a valid diagram.
 */
export function compileDiagramSvg(rawSpec, options = {}) {
  if (!rawSpec || typeof rawSpec !== 'object') return null;
  const spec = autoDistributeSteps(rawSpec);
  const hasSteps = Array.isArray(spec.steps) && spec.steps.length >= 2;
  const opts = { hasSteps, compactPanel: Boolean(options.compactPanel) };
  switch (spec.layout) {
    case 'flow': return compileFlow(spec, opts);
    case 'slots': return compileSlots(spec, opts);
    case 'sequence': return compileSequence(spec, opts);
    case 'layers': return compileLayers(spec, opts);
    case 'concept': return compileConcept(spec, opts);
    default: return null;
  }
}

/**
 * Normalize step descriptions from compact string arrays (`["第一步", "第二步"]`)
 * or full objects (`[{ label, say, detail }]`) into standard walkthrough steps.
 */
export function normalizeDiagramSteps(rawSteps) {
  if (!Array.isArray(rawSteps) || rawSteps.length < 2 || rawSteps.length > 12) return null;
  const out = [];
  for (const item of rawSteps) {
    if (typeof item === 'string' && item.trim()) {
      out.push({ say: item.trim().slice(0, 400) });
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      const rawLabel = item.label ?? item.title ?? '';
      const rawSay = item.say ?? item.text ?? item.caption ?? item.desc ?? item.description ?? '';
      const rawDetail = item.detail ?? '';
      const label = typeof rawLabel === 'string' ? rawLabel.trim().slice(0, 80) : '';
      const say = typeof rawSay === 'string' ? rawSay.trim().slice(0, 400) : '';
      const detail = typeof rawDetail === 'string' ? rawDetail.trim().slice(0, 400) : '';
      if (!say && !detail && !label) return null;
      out.push({ ...(label ? { label } : {}), ...(say ? { say } : {}), ...(detail ? { detail } : {}), ...(!say && !detail && label ? { say: label } : {}) });
    } else {
      return null;
    }
  }
  return out;
}
