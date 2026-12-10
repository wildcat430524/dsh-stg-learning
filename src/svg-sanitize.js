/**
 * Pure SVG validation, step-range parsing, and DOMPurify-backed sanitization
 * for STG teaching mental-model diagrams (draw / walkthrough / retell).
 *
 * Defense in depth:
 * 1. Pure-JS structural & security validation works in Node (host persistence,
 *    protocol validation, unit tests) with zero DOM dependency.
 * 2. Browser sanitization runs DOMPurify with strict SVG-only allow/forbid
 *    rules, strips external href / url(...) references, and scopes every SVG
 *    id with a unique per-diagram prefix so multiple diagrams never collide.
 */

export const MAX_SVG_BYTES = 20_000;
export const MAX_SVG_ASSET_BYTES = 2 * 1024 * 1024;

const FORBIDDEN_TAG = /<\s*\/?\s*(?:script|style|image|foreignobject|a|iframe|object|embed|link|meta|handler|animate|set|animatetransform|animatemotion|discard)\b/i;
const ASSET_FORBIDDEN_TAG = /<\s*\/?\s*(?:script|image|foreignobject|a|iframe|object|embed|link|meta|base|form|input|handler|animate|set|animatetransform|animatemotion|discard)\b/i;
const FORBIDDEN_XML_CONSTRUCT = /<!(?:doctype|entity|\[cdata\[)|<\?xml-stylesheet\b/i;
const UNSAFE_STYLE_RULE = /@import\b|expression\s*\(|behavior\s*:/i;
const EVENT_ATTR = /\bon[a-z]{2,}\s*=/i;
const DANGEROUS_PROTOCOL = /(?:javascript|vbscript|data)\s*:/i;
const EXTERNAL_HREF = /\b(?:xlink:)?href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const URL_REF = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;
const VIEWBOX_ATTR = /\bviewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const DATA_STEP_ATTR = /\bdata-step\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const DATA_SAY_ATTR = /\bdata-say\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

export const SVG_FORBID_TAGS = [
  'script', 'style', 'image', 'foreignObject', 'a', 'iframe', 'object',
  'embed', 'link', 'meta', 'animate', 'set', 'animateTransform', 'animateMotion',
];

export const SVG_ADD_ATTR = [
  'data-step', 'data-say', 'viewBox', 'marker-end', 'marker-start', 'marker-mid',
  'stroke-width', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin',
  'fill-rule', 'clip-rule', 'clip-path', 'mask', 'transform', 'dx', 'dy', 'letter-spacing', 'word-spacing',
  'text-decoration', 'shape-rendering', 'text-rendering', 'paint-order', 'vector-effect',
  'dominant-baseline', 'baseline-shift', 'text-anchor', 'font-weight', 'font-size', 'font-family', 'font-style',
  'textLength', 'lengthAdjust',
  'rx', 'ry', 'refX', 'refY', 'orient', 'markerWidth', 'markerHeight', 'markerUnits',
  'preserveAspectRatio', 'opacity', 'fill-opacity', 'stroke-opacity',
  'gradientUnits', 'gradientTransform', 'spreadMethod', 'offset', 'stop-color', 'stop-opacity',
  'patternUnits', 'patternContentUnits', 'patternTransform', 'clipPathUnits', 'maskUnits', 'maskContentUnits',
];

/** Parse data-step values: "2" (from step 2 onward) or "2-3" (only steps 2..3). */
export function parseStepRange(raw) {
  const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(String(raw ?? ''));
  if (!match) return null;
  const start = Number(match[1]);
  const end = match[2] != null ? Number(match[2]) : null;
  if (!Number.isSafeInteger(start) || start < 1) return null;
  if (end !== null && (!Number.isSafeInteger(end) || end < start)) return null;
  return { start, end };
}

/** Whether an element with data-step `raw` is visible at 0-based `stepIndex`. */
export function isStepVisible(raw, stepIndex) {
  const range = parseStepRange(raw);
  if (!range) return true;
  const page = stepIndex + 1;
  return page >= range.start && (range.end === null || page <= range.end);
}

function utf8Bytes(str) {
  if (typeof globalThis.Buffer?.byteLength === 'function') return globalThis.Buffer.byteLength(str, 'utf8');
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
  return str.length * 3;
}

/** Pure-JS safety & structural validation usable in Node and browser alike. */
export function validateSafeSvg(raw, { maxBytes = MAX_SVG_BYTES, maxSteps = null } = {}) {
  if (typeof raw !== 'string') return { ok: false, reason: 'SVG 必须是字符串' };
  const svg = raw.trim();
  if (!svg || utf8Bytes(svg) > maxBytes || svg.length > maxBytes) {
    return { ok: false, reason: 'SVG 为空或超过体积上限' };
  }
  if (!/^<svg[\s>]/i.test(svg) || !/<\/svg>\s*$/i.test(svg)) {
    return { ok: false, reason: 'SVG 必须以完整的 <svg>…</svg> 包裹' };
  }
  if (svg.includes('-->')) return { ok: false, reason: 'SVG 不允许包含注释结束符' };
  if (FORBIDDEN_TAG.test(svg)) return { ok: false, reason: 'SVG 包含被禁止的标签' };
  if (EVENT_ATTR.test(svg)) return { ok: false, reason: 'SVG 不允许事件属性' };
  if (DANGEROUS_PROTOCOL.test(svg)) return { ok: false, reason: 'SVG 不允许脚本或数据协议' };

  for (const match of svg.matchAll(EXTERNAL_HREF)) {
    const value = (match[1] ?? match[2] ?? '').trim();
    if (!value.startsWith('#')) return { ok: false, reason: 'SVG 引用仅允许图内 #id' };
  }
  for (const match of svg.matchAll(URL_REF)) {
    const value = (match[2] ?? '').trim();
    if (!value.startsWith('#')) return { ok: false, reason: 'SVG 样式 url() 仅允许图内 #id' };
  }

  const vbMatch = VIEWBOX_ATTR.exec(svg);
  if (!vbMatch) return { ok: false, reason: 'SVG 缺少 viewBox' };
  const nums = (vbMatch[1] ?? vbMatch[2] ?? '').trim().split(/[\s,]+/).map(Number);
  if (nums.length !== 4 || nums.some(n => !Number.isFinite(n)) || nums[2] <= 0 || nums[3] <= 0 || nums[2] > 2400 || nums[3] > 2400) {
    return { ok: false, reason: 'SVG viewBox 尺寸无效' };
  }

  const stepMarks = [];
  for (const match of svg.matchAll(DATA_STEP_ATTR)) {
    const rawMark = match[1] ?? match[2] ?? '';
    const parsed = parseStepRange(rawMark);
    if (!parsed) return { ok: false, reason: `无效的 data-step：${rawMark}` };
    if (maxSteps !== null && (parsed.start > maxSteps || (parsed.end !== null && parsed.end > maxSteps))) {
      return { ok: false, reason: `data-step 超出步骤总数：${rawMark}` };
    }
    stepMarks.push(parsed);
  }

  let hasSay = false;
  for (const match of svg.matchAll(DATA_SAY_ATTR)) {
    const rawSay = (match[1] ?? match[2] ?? '').trim();
    const num = Number(rawSay);
    if (!Number.isSafeInteger(num) || num < 1 || (maxSteps !== null && num > maxSteps)) {
      return { ok: false, reason: `无效的 data-say：${rawSay}` };
    }
    hasSay = true;
  }

  return { ok: true, svg, width: nums[2], height: nums[3], stepMarks, hasSay };
}

/**
 * Pure-JS validation for standalone workspace `.svg` image files served via
 * `/api/stg-learning/asset` (paired with `Content-Security-Policy: default-src 'none'; sandbox`
 * and `X-Content-Type-Options: nosniff`). Allows ordinary XML declarations,
 * comments, and local `<style>` rules while refusing scripts, event handlers,
 * active tags, XXE/CDATA constructs, and external references.
 */
export function validateSafeSvgAsset(raw, { maxBytes = MAX_SVG_ASSET_BYTES } = {}) {
  if (typeof raw !== 'string') return { ok: false, reason: 'SVG 必须是文本' };
  if (!raw.trim() || utf8Bytes(raw) > maxBytes) return { ok: false, reason: 'SVG 为空或超过体积上限' };
  const withoutBom = raw.replace(/^\uFEFF/, '');
  if (FORBIDDEN_XML_CONSTRUCT.test(withoutBom)) return { ok: false, reason: 'SVG 不允许 DOCTYPE、ENTITY、CDATA 或外部样式表指令' };
  // Strip well-formed XML comments after checking for unclosed comment openers.
  const strippedComments = withoutBom.replace(/<!--[\s\S]*?-->/g, '');
  if (strippedComments.includes('<!--') || strippedComments.includes('-->')) {
    return { ok: false, reason: 'SVG 包含未闭合的注释' };
  }
  const body = strippedComments.replace(/^\s*(?:<\?xml\b[^?]*\?>\s*)?/i, '').trim();
  if (!/^<svg[\s>]/i.test(body) || !/<\/svg>\s*$/i.test(body)) {
    return { ok: false, reason: 'SVG 必须以完整的 <svg>…</svg> 包裹' };
  }
  // Reject trailing markup after an earlier closing </svg> or unstripped processing instructions.
  if (/<\/svg>[\s\S]+<\/svg>/i.test(body) || /<\?/.test(body)) {
    return { ok: false, reason: 'SVG 结构无效' };
  }
  if (ASSET_FORBIDDEN_TAG.test(body)) return { ok: false, reason: 'SVG 包含被禁止的标签' };
  if (EVENT_ATTR.test(body)) return { ok: false, reason: 'SVG 不允许事件属性' };
  if (DANGEROUS_PROTOCOL.test(body)) return { ok: false, reason: 'SVG 不允许脚本或数据协议' };
  if (UNSAFE_STYLE_RULE.test(body)) return { ok: false, reason: 'SVG 样式包含不安全指令' };

  for (const match of body.matchAll(EXTERNAL_HREF)) {
    const value = (match[1] ?? match[2] ?? '').trim();
    if (!value.startsWith('#')) return { ok: false, reason: 'SVG 引用仅允许图内 #id' };
  }
  for (const match of body.matchAll(URL_REF)) {
    const value = (match[2] ?? '').trim();
    if (!value.startsWith('#')) return { ok: false, reason: 'SVG 样式 url() 仅允许图内 #id' };
  }
  return { ok: true };
}

let hookedPurifiers = new WeakSet();
const sanitizeCache = new Map();
function ensureSvgHooks(domPurify) {
  if (!domPurify || typeof domPurify.addHook !== 'function' || hookedPurifiers.has(domPurify)) return;
  hookedPurifiers.add(domPurify);
  domPurify.addHook('uponSanitizeAttribute', (node, data) => {
    if (node?.namespaceURI !== 'http://www.w3.org/2000/svg') return;
    const value = String(data.attrValue || '').trim();
    const attr = String(data.attrName || '').toLowerCase();
    if ((attr === 'href' || attr === 'xlink:href') && !value.startsWith('#')) data.keepAttr = false;
    else if (/url\(\s*['"]?(?!#)/i.test(value)) data.keepAttr = false;
  });
}

function scopeSvgIds(clean, prefix) {
  const ids = new Map();
  let scoped = clean.replace(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/g, (whole, d, s) => {
    const id = d ?? s;
    if (!id) return whole;
    const next = `${prefix}${id}`;
    ids.set(id, next);
    return `id="${next}"`;
  });
  if (ids.size) {
    scoped = scoped.replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g, (whole, quote, id) => (
      ids.has(id) ? `url(${quote}#${ids.get(id)}${quote})` : whole
    ));
    scoped = scoped.replace(/\b((?:xlink:)?href\s*=\s*)(["'])#([^"']+)\2/gi, (whole, lead, quote, id) => (
      ids.has(id) ? `${lead}${quote}#${ids.get(id)}${quote}` : whole
    ));
  }
  return scoped;
}

/**
 * Sanitize and namespace-scope an SVG string for safe browser rendering.
 * Caches the purified pre-scoped SVG so repeated renders (streaming, tab
 * switches, lightbox opens) avoid re-running DOMPurify on identical markup.
 */
export function sanitizeVisualSvg(raw, prefix = 'stgv-', domPurify = null) {
  if (typeof raw !== 'string') return '';
  const hasPurifier = Boolean(domPurify && typeof domPurify.sanitize === 'function');
  const cacheKey = `${hasPurifier ? 'p:' : 'r:'}${raw}`;
  let base = sanitizeCache.get(cacheKey);
  if (base === undefined) {
    const checked = validateSafeSvg(raw);
    if (!checked.ok) return '';
    let clean = checked.svg;
    if (hasPurifier) {
      ensureSvgHooks(domPurify);
      clean = domPurify.sanitize(clean, {
        USE_PROFILES: { svg: true, svgFilters: true },
        FORBID_TAGS: SVG_FORBID_TAGS,
        ADD_ATTR: SVG_ADD_ATTR,
      });
      if (!/^\s*<svg[\s>]/i.test(clean)) return '';
    }
    // Strip fixed width/height on the root <svg> so CSS max-width + viewBox drives responsive sizing.
    clean = clean.replace(/^<svg\b([^>]*)>/i, (_, attrs) => {
      const responsiveAttrs = attrs.replace(/\s+(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
      return `<svg${responsiveAttrs}>`;
    });
    base = clean;
    if (sanitizeCache.size > 120) sanitizeCache.delete(sanitizeCache.keys().next().value);
    sanitizeCache.set(cacheKey, base);
  }
  return scopeSvgIds(base, prefix);
}
