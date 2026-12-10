import { validateSafeSvg } from './svg-sanitize.js';
import { DIAGRAM_LAYOUTS, compileDiagramSvg, normalizeDiagramSteps } from './diagram-compiler.js';

const text = (value, max = 400) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const optionalText = (value, max = 400) => value === undefined || value === null || value === '' ? '' : (text(value, max) ? value.trim() : null);

function resolvePanelSvg(panel) {
  if (typeof panel.svg === 'string' && panel.svg.trim()) return panel.svg;
  const spec = panel.diagram && typeof panel.diagram === 'object' ? panel.diagram : panel;
  if (spec && DIAGRAM_LAYOUTS.includes(spec.layout)) return compileDiagramSvg(spec, { compactPanel: true });
  return null;
}

function validatePanel(panel, fallbackTitle) {
  if (!panel || typeof panel !== 'object' || Array.isArray(panel)) return null;
  const title = optionalText(panel.title, 100);
  const alt = optionalText(panel.alt, 300);
  if (title === null || alt === null) return null;
  const rawSvg = resolvePanelSvg(panel);
  if (!rawSvg) return null;
  const checked = validateSafeSvg(rawSvg);
  if (!checked.ok) return null;
  return {
    title: title || fallbackTitle,
    ...(alt ? { alt } : {}),
    svg: checked.svg,
    width: checked.width,
    height: checked.height,
  };
}

// Deliberately data-only: no scripts, external URLs, foreignObject HTML, or generated code.
export function validateTeachingVisual(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1 || !text(value.title, 100) || !text(value.summary, 600)) return null;

  if (value.type === 'diagram') {
    if (!DIAGRAM_LAYOUTS.includes(value.layout)) return null;
    const alt = optionalText(value.alt, 300);
    const takeaway = optionalText(value.takeaway, 320);
    if (alt === null || takeaway === null) return null;
    const steps = value.steps !== undefined ? normalizeDiagramSteps(value.steps) : null;
    if (value.steps !== undefined && !steps) return null;
    const compiled = compileDiagramSvg(value);
    if (!compiled) return null;
    const checked = validateSafeSvg(compiled, steps ? { maxSteps: steps.length } : {});
    if (!checked.ok) return null;
    if (steps && (checked.stepMarks.length || checked.hasSay)) {
      return {
        version: 1,
        type: 'walkthrough',
        layout: value.layout,
        title: value.title.trim(),
        summary: value.summary.trim(),
        ...(alt ? { alt } : {}),
        ...(takeaway ? { takeaway } : {}),
        steps,
        svg: checked.svg,
      };
    }
    return {
      version: 1,
      type: 'draw',
      layout: value.layout,
      title: value.title.trim(),
      summary: value.summary.trim(),
      ...(alt ? { alt } : {}),
      ...(takeaway ? { takeaway } : {}),
      svg: checked.svg,
    };
  }

  if (value.type === 'compare') {
    const takeaway = optionalText(value.takeaway, 320);
    if (takeaway === null) return null;
    if (!Array.isArray(value.columns) || value.columns.length < 2 || value.columns.length > 5) return null;
    const parsedCols = [];
    for (const col of value.columns) {
      if (typeof col === 'string' && text(col, 80)) parsedCols.push({ label: col.trim() });
      else if (col && typeof col === 'object' && text(col.label, 80)) {
        const sub = optionalText(col.sub, 120);
        if (sub === null) return null;
        parsedCols.push({ label: col.label.trim(), ...(sub ? { sub } : {}), ...(typeof col.tone === 'string' ? { tone: col.tone.trim() } : {}) });
      } else return null;
    }
    if (!Array.isArray(value.rows) || value.rows.length < 2 || value.rows.length > 8) return null;
    const isMatrixRows = value.rows.every(r => Array.isArray(r));
    let aspectHeader = optionalText(value.aspectHeader, 40) || '';
    let columns = parsedCols;
    const rows = [];
    if (isMatrixRows) {
      if (parsedCols.length < 3) return null;
      aspectHeader = aspectHeader || parsedCols[0].label;
      columns = parsedCols.slice(1);
      for (const row of value.rows) {
        if (row.length !== parsedCols.length || !row.every(v => text(String(v ?? ''), 240))) return null;
        rows.push({ aspect: String(row[0]).trim(), values: row.slice(1).map(v => String(v).trim()) });
      }
    } else {
      if (parsedCols.length > 4) return null;
      for (const row of value.rows) {
        const rawAspect = row?.aspect ?? row?.label ?? row?.dimension;
        const rawVals = row?.values ?? row?.cells;
        if (!row || typeof row !== 'object' || !text(rawAspect, 80) || !Array.isArray(rawVals) || rawVals.length !== columns.length) return null;
        if (!rawVals.every(v => text(String(v ?? ''), 240))) return null;
        rows.push({ aspect: rawAspect.trim(), values: rawVals.map(v => String(v).trim()) });
      }
    }
    return {
      version: 1,
      type: 'compare',
      title: value.title.trim(),
      summary: value.summary.trim(),
      ...(aspectHeader ? { aspectHeader } : {}),
      columns,
      rows,
      ...(takeaway ? { takeaway } : {}),
    };
  }

  if (value.type === 'steps' || value.type === 'bars') {
    if (!Array.isArray(value.items) || value.items.length < 2 || value.items.length > 12) return null;
    if (!value.items.every(item => item && text(item.label, 80) && text(item.detail) && (value.type !== 'bars' || (typeof item.value === 'number' && Number.isFinite(item.value) && item.value >= 0 && item.value <= 1e12)))) return null;
    if (value.type === 'bars' && (!text(value.unit, 40) || !text(value.source, 200))) return null;
    return {
      version: 1, type: value.type, title: value.title, summary: value.summary,
      ...(value.type === 'bars' ? { unit: value.unit, source: value.source } : {}),
      items: value.items.map(item => ({ label: item.label, detail: item.detail, ...(value.type === 'bars' ? { value: item.value } : {}) })),
    };
  }

  if (value.type === 'draw') {
    const alt = optionalText(value.alt, 300);
    const takeaway = optionalText(value.takeaway, 320);
    if (alt === null || takeaway === null) return null;
    const checked = validateSafeSvg(value.svg);
    if (!checked.ok) return null;
    return {
      version: 1, type: 'draw', title: value.title.trim(), summary: value.summary.trim(),
      ...(alt ? { alt } : {}),
      ...(takeaway ? { takeaway } : {}),
      svg: checked.svg,
    };
  }

  if (value.type === 'walkthrough') {
    const alt = optionalText(value.alt, 300);
    const takeaway = optionalText(value.takeaway, 320);
    if (alt === null || takeaway === null) return null;
    const steps = normalizeDiagramSteps(value.steps);
    if (!steps) return null;
    const checked = validateSafeSvg(value.svg, { maxSteps: steps.length });
    if (!checked.ok || (!checked.stepMarks.length && !checked.hasSay)) return null;
    return {
      version: 1, type: 'walkthrough', title: value.title.trim(), summary: value.summary.trim(),
      ...(alt ? { alt } : {}),
      ...(takeaway ? { takeaway } : {}),
      steps,
      svg: checked.svg,
    };
  }

  if (value.type === 'retell') {
    const takeaway = optionalText(value.takeaway, 320);
    if (takeaway === null) return null;
    const verdict = value.verdict === undefined ? 'right-with-gap' : value.verdict;
    if (!['exact', 'right-with-gap', 'misconception'].includes(verdict)) return null;
    const yours = validatePanel(value.yours, '你讲的模型');
    if (!yours) return null;
    const corrected = value.corrected ? validatePanel(value.corrected, '修正后的模型') : null;
    if (value.corrected && !corrected) return null;
    if (verdict !== 'exact' && !corrected) return null;
    let highlights = [];
    if (value.highlights !== undefined) {
      if (!Array.isArray(value.highlights) || value.highlights.length > 6 || !value.highlights.every(item => text(item, 180))) return null;
      highlights = value.highlights.map(item => item.trim());
    }
    return {
      version: 1, type: 'retell', title: value.title.trim(), summary: value.summary.trim(), verdict,
      ...(highlights.length ? { highlights } : {}),
      yours: { title: yours.title, ...(yours.alt ? { alt: yours.alt } : {}), svg: yours.svg },
      ...(corrected ? { corrected: { title: corrected.title, ...(corrected.alt ? { alt: corrected.alt } : {}), svg: corrected.svg } } : {}),
      ...(takeaway ? { takeaway } : {}),
    };
  }

  return null;
}

export function extractTeachingVisuals(text) {
  if (typeof text !== 'string' || text.length > 200000) return [];
  const results = [];
  // Require complete, standalone markers; unfinished streams never become UI.
  const pattern = /^<!--stg-visual[ \t]*\r?\n([\s\S]*?)\r?\n-->[ \t]*\r?$/gm;
  for (const match of text.matchAll(pattern)) {
    let fence = null;
    for (const line of text.slice(0, match.index).split(/\r?\n/)) {
      const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (!delimiter) continue;
      if (!fence) fence = delimiter[1];
      else if (delimiter[1][0] === fence[0] && delimiter[1].length >= fence.length && !delimiter[2].trim()) fence = null;
    }
    if (fence) continue;
    if (results.length === 3) break;
    if (match[1].length > 48000) continue;
    try { const data = validateTeachingVisual(JSON.parse(match[1])); if (data) results.push(data); } catch { /* The adjacent explanation remains readable. */ }
  }
  return results;
}

/**
 * Split a Markdown document into alternating plain Markdown segments and
 * validated `<!--stg-visual ... -->` cards in exact reading order while keeping
 * fenced code examples untouched.
 */
export function splitTeachingVisuals(text) {
  if (typeof text !== 'string' || !text.includes('<!--stg-visual') || text.length > 200000) {
    return [{ kind: 'markdown', text: typeof text === 'string' ? text : '' }];
  }
  const parts = [];
  let cursor = 0, visualCount = 0;
  const pattern = /^<!--stg-visual[ \t]*\r?\n([\s\S]*?)\r?\n-->[ \t]*\r?$/gm;
  for (const match of text.matchAll(pattern)) {
    let fence = null;
    for (const line of text.slice(0, match.index).split(/\r?\n/)) {
      const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (!delimiter) continue;
      if (!fence) fence = delimiter[1];
      else if (delimiter[1][0] === fence[0] && delimiter[1].length >= fence.length && !delimiter[2].trim()) fence = null;
    }
    if (fence || visualCount >= 6 || match[1].length > 48000) continue;
    let data = null;
    try { data = validateTeachingVisual(JSON.parse(match[1])); } catch { data = null; }
    if (!data) continue;
    if (match.index > cursor) parts.push({ kind: 'markdown', text: text.slice(cursor, match.index) });
    parts.push({ kind: 'visual', data });
    visualCount++;
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push({ kind: 'markdown', text: text.slice(cursor) });
  return parts.length ? parts : [{ kind: 'markdown', text }];
}

export const VISUAL_PENDING_TEXT = '图示生成中…';
/**
 * Display text for one rendered text node while an answer streams. An
 * unfinished marker becomes a short placeholder; a finished valid marker is
 * removed because the diagram renders below the answer. An invalid finished
 * marker stays readable. Returns the input unchanged when nothing applies.
 */
export function maskTeachingVisualText(text) {
  if (typeof text !== 'string' || !text.includes('<!--stg-visual')) return text;
  let output = '', rest = text;
  for (let start = rest.indexOf('<!--stg-visual'); start >= 0; start = rest.indexOf('<!--stg-visual')) {
    output += rest.slice(0, start);
    const end = rest.indexOf('-->', start);
    if (end < 0) return output + VISUAL_PENDING_TEXT;
    const marker = rest.slice(start, end + 3);
    const body = marker.slice('<!--stg-visual'.length, -3).trim();
    let valid = false;
    try { valid = Boolean(validateTeachingVisual(JSON.parse(body))); } catch { /* Keep it readable. */ }
    if (!valid) output += marker;
    rest = rest.slice(end + 3);
  }
  return output + rest;
}

export const TEACHING_VISUAL_PROTOCOL = `可附交互图解（独立HTML注释，禁围栏，正文不重复）：
<!--stg-visual
{"version":1,"type":"diagram","layout":"flow","title":"图名","summary":"规律","nodes":[{"id":"a","label":"甲","tone":"accent"},{"id":"b","label":"乙"}],"edges":[{"from":"a","to":"b","label":"关系"}],"takeaway":"推论"}
-->
优先type:"diagram"（快且防裁切）：flow(nodes/edges)、slots(items/cuts/ranges/pointers/links)、sequence(actors/messages含note)、layers(variant:stack|nested,layers含parts)、concept(groups|nodes+edges)，加steps边讲边画；对比compare(columns/rows)；复述retell(yours/corrected可写layout或svg)；自由几何才手写draw/walkthrough SVG（仅var语义色，禁脚本外链）。`;
