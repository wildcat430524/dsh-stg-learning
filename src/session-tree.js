/**
 * Pure inquiry-tree model for STG native teacher sessions.
 *
 * Keeps tree topology lightweight and non-invasive: sessions remain standard
 * DSH native conversations, while `.stg-desk/workbench.json` records only the
 * parent link, selected anchor text, node kind (`branch` | `retell`), and
 * optional soft color tag.
 */

export const TREE_COLORS = [
  { id: 'sage', label: '苔绿', dot: '#4d6655', soft: '#e6eee8', darkDot: '#8ab89b', darkSoft: '#22332a' },
  { id: 'blue', label: '群青', dot: '#3b6cb7', soft: '#e6eef9', darkDot: '#7ba0ef', darkSoft: '#203049' },
  { id: 'amber', label: '琥珀', dot: '#a86b1d', soft: '#f7eedd', darkDot: '#d8a45c', darkSoft: '#3a2f1e' },
  { id: 'rose', label: '珊瑚', dot: '#b64952', soft: '#f7e7e8', darkDot: '#e3878e', darkSoft: '#3d2428' },
  { id: 'violet', label: '紫苑', dot: '#6d54a8', soft: '#eeeaf7', darkDot: '#a793df', darkSoft: '#2c2540' },
  { id: 'teal', label: '青瓷', dot: '#27777d', soft: '#e3f1f2', darkDot: '#6cc0c7', darkSoft: '#1d3436' },
  { id: 'slate', label: '石板', dot: '#596370', soft: '#eaedf1', darkDot: '#9ba6b5', darkSoft: '#272d35' },
];

export const VALID_TREE_COLORS = new Set(TREE_COLORS.map(item => item.id));
export const VALID_NODE_KINDS = new Set(['branch', 'retell']);
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const plainRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const cleanText = (value, max) => typeof value === 'string' && value.trim() !== '' && value.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
const cleanId = value => typeof value === 'string' && value.trim() !== '' && value.length <= 512 && !/[\u0000-\u001f]/.test(value) && !BAD_KEYS.has(value);

/** Validate a partial `sessionTree` patch; returns normalized object or null if invalid. */
export function validateSessionTreePatch(raw) {
  if (!plainRecord(raw)) return null;
  const keys = Object.keys(raw);
  if (keys.length > 2000) return null;
  const output = {};
  for (const sessionId of keys) {
    if (!cleanId(sessionId)) return null;
    const entry = raw[sessionId];
    if (entry === null) { output[sessionId] = null; continue; }
    if (!plainRecord(entry)) return null;
    const allowedKeys = new Set(['parentId', 'anchorText', 'kind', 'color', 'courseId', 'sourcePath', 'createdAt']);
    for (const field of Object.keys(entry)) if (!allowedKeys.has(field)) return null;

    const normalized = {};
    if (entry.parentId !== undefined && entry.parentId !== null && entry.parentId !== '') {
      if (!cleanId(entry.parentId) || entry.parentId === sessionId) return null;
      normalized.parentId = entry.parentId;
    }
    if (entry.anchorText !== undefined && entry.anchorText !== null && entry.anchorText !== '') {
      if (!cleanText(entry.anchorText, 300)) return null;
      normalized.anchorText = entry.anchorText.trim();
    }
    if (entry.kind !== undefined && entry.kind !== null && entry.kind !== '') {
      if (!VALID_NODE_KINDS.has(entry.kind)) return null;
      normalized.kind = entry.kind;
    } else {
      normalized.kind = 'branch';
    }
    if (entry.color !== undefined && entry.color !== null && entry.color !== '') {
      if (!VALID_TREE_COLORS.has(entry.color)) return null;
      normalized.color = entry.color;
    }
    if (entry.courseId !== undefined && entry.courseId !== null && entry.courseId !== '') {
      if (!cleanId(entry.courseId)) return null;
      normalized.courseId = entry.courseId;
    }
    if (entry.sourcePath !== undefined && entry.sourcePath !== null && entry.sourcePath !== '') {
      if (!cleanText(entry.sourcePath, 512) || entry.sourcePath.includes('..')) return null;
      normalized.sourcePath = entry.sourcePath;
    }
    if (entry.createdAt !== undefined && entry.createdAt !== null && entry.createdAt !== '') {
      if (!cleanText(entry.createdAt, 64)) return null;
      normalized.createdAt = entry.createdAt;
    }
    output[sessionId] = normalized;
  }
  return output;
}

export function mergeSessionTree(existing = {}, patch = {}) {
  const next = { ...(existing || {}) };
  for (const [sessionId, entry] of Object.entries(patch || {})) {
    if (entry === null) delete next[sessionId];
    else next[sessionId] = entry;
  }
  return next;
}

/**
 * Resolve ancestor chain from top root down to immediate parent (excluding `sessionId`).
 * Guards against malformed cycles.
 */
export function ancestorsOf(sessionId, sessionTree = {}, sessionsById = {}) {
  const chain = [];
  const seen = new Set([sessionId]);
  let cursor = sessionTree?.[sessionId]?.parentId;
  while (cursor && !seen.has(cursor) && chain.length < 32) {
    seen.add(cursor);
    const meta = sessionTree?.[cursor] || null;
    const row = sessionsById?.[cursor] || null;
    if (row) chain.unshift({ id: cursor, row, meta });
    cursor = meta?.parentId;
  }
  return chain;
}

/** Build a forest of visible teacher sessions with children nested under their parentId. */
export function buildSessionForest(sessions = [], sessionTree = {}) {
  const rows = Array.isArray(sessions) ? sessions : [];
  const byId = new Map(rows.map(row => [row.id, { row, meta: sessionTree?.[row.id] || null, children: [] }]));
  const roots = [];

  for (const node of byId.values()) {
    const parentId = node.meta?.parentId;
    if (parentId && parentId !== node.row.id && byId.has(parentId)) {
      // Prevent cycles by verifying `node` is not an ancestor of `parentId`.
      let walk = parentId;
      let cyclic = false;
      const seen = new Set();
      while (walk && !seen.has(walk)) {
        if (walk === node.row.id) { cyclic = true; break; }
        seen.add(walk);
        walk = byId.get(walk)?.meta?.parentId;
      }
      if (!cyclic) { byId.get(parentId).children.push(node); continue; }
    }
    roots.push(node);
  }
  return roots;
}

/** Flatten forest into indented rows for dropdown/menu presentation. */
export function flattenSessionTree(sessions = [], sessionTree = {}) {
  const forest = buildSessionForest(sessions, sessionTree);
  const out = [];
  const visit = (node, depth, parentRow) => {
    out.push({
      ...node.row,
      depth,
      node: node.meta,
      parentRow,
      childCount: node.children.length,
    });
    for (const child of node.children) visit(child, depth + 1, node.row);
  };
  for (const root of forest) visit(root, 0, null);
  return out;
}

/**
 * Compute horizontal left-to-right tree layout for InquiryMap.
 * Returns `{ width, height, cards, paths }`.
 */
export function layoutInquiryMap(sessions = [], sessionTree = {}) {
  const forest = buildSessionForest(sessions, sessionTree);
  const CARD_W = 246;
  const CARD_H = 82;
  const GAP_X = 56;
  const GAP_Y = 18;
  const PAD = 24;
  const R = 10;

  const cards = [];
  const paths = [];
  let maxRight = CARD_W + PAD * 2;

  function place(node, depth, top) {
    const x = PAD + depth * (CARD_W + GAP_X);
    maxRight = Math.max(maxRight, x + CARD_W + PAD);
    const card = {
      id: node.row.id,
      x,
      y: top,
      width: CARD_W,
      height: CARD_H,
      depth,
      row: node.row,
      meta: node.meta,
      kind: node.meta?.kind || (depth === 0 ? 'root' : 'branch'),
      color: node.meta?.color || '',
    };
    cards.push(card);

    if (!node.children.length) return top + CARD_H;

    let cursor = top;
    const childMids = [];
    for (const child of node.children) {
      const childTop = cursor;
      const childBottom = place(child, depth + 1, childTop);
      childMids.push({ id: child.row.id, y: childTop + CARD_H / 2, kind: child.meta?.kind || 'branch' });
      cursor = childBottom + GAP_Y;
    }

    const parentMid = top + CARD_H / 2;
    const trunkX = x + CARD_W + GAP_X / 2;
    const childX = x + CARD_W + GAP_X;
    const lastMid = childMids[childMids.length - 1].y;

    paths.push({
      id: `trunk:${node.row.id}`,
      d: `M${x + CARD_W} ${parentMid} H${trunkX}${lastMid > parentMid ? ` V${lastMid - R}` : ''}`,
      kind: 'trunk',
    });
    for (const child of childMids) {
      const d = child.y > parentMid
        ? `M${trunkX} ${child.y - R} Q${trunkX} ${child.y} ${trunkX + R} ${child.y} H${childX}`
        : `M${trunkX} ${child.y} H${childX}`;
      paths.push({ id: `edge:${node.row.id}:${child.id}`, d, kind: child.kind });
    }
    return Math.max(top + CARD_H, cursor - GAP_Y);
  }

  let cursorY = PAD;
  for (const root of forest) {
    cursorY = place(root, 0, cursorY) + GAP_Y + 8;
  }
  const height = Math.max(180, cursorY - GAP_Y + PAD);
  return { width: maxRight, height, cards, paths };
}
