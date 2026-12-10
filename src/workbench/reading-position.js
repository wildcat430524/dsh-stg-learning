import { roundKey } from '../round.js';

/**
 * Reading positions per learning space.
 *
 * The workbench remounts whenever the learner leaves the learning panel (for
 * example to send a request in the full DSH conversation), so positions live
 * at module scope for the lifetime of the page instead of inside one mount.
 * Only scroll offsets are kept; nothing is written to the learning folder.
 */
const memories = new Map();
const LIMIT = 240;

export function readingMemory(workspaceId) {
  const id = String(workspaceId || '');
  let memory = memories.get(id);
  if (!memory) {
    const positions = new Map();
    memory = {
      has: key => positions.has(key),
      get: key => positions.get(key),
      set(key, value) {
        if (typeof key !== 'string' || !Number.isFinite(value)) return;
        positions.delete(key);
        positions.set(key, Math.max(0, value));
        if (positions.size > LIMIT) positions.delete(positions.keys().next().value);
      },
      delete: key => positions.delete(key),
    };
    memories.set(id, memory);
  }
  return memory;
}

/**
 * Where a teaching round starts, given the rendered headings in document order
 * (strings, or `{ text, section }` where `section: false` marks a preserved
 * non-heading block).
 *
 * A round begins at the first heading that names it. A later round inside a
 * shared multi-round file therefore starts at its own heading. The first round
 * named in a file is different when teaching sections sit above its heading:
 * the round template puts 「第 N 轮」 under 「本轮练习」 after 要解决的问题 /
 * 心智模型 / 方法与例子, and a single-file lesson keeps round one's explanation
 * above 「第一轮」, so jumping to that heading would skip the lesson itself.
 * Then the round starts at the `top`. Without such sections (only a title and
 * plain text before it) the round heading is still the start.
 *
 * Returns `{ kind: 'top' | 'heading' | 'missing', index }`.
 */
export function roundStart(headings, title) {
  const rows = (Array.isArray(headings) ? headings : []).map(item => {
    const object = typeof item === 'object' && item !== null;
    const text = String((object ? item.text : item) ?? '').replace(/\s+/g, ' ').trim();
    return { text, key: roundKey(text), section: object ? item.section !== false : true };
  });
  const wanted = String(title ?? '').replace(/\s+/g, ' ').trim();
  if (!wanted) return { kind: 'missing', index: -1 };
  const at = index => (index === 0 ? { kind: 'top', index: 0 } : { kind: 'heading', index });
  const key = roundKey(wanted);
  if (!key) {
    let index = rows.findIndex(row => row.text === wanted);
    if (index < 0) index = rows.findIndex(row => row.text.includes(wanted));
    return index < 0 ? { kind: 'missing', index: -1 } : at(index);
  }
  const anchor = rows.findIndex(row => row.key === key);
  if (anchor < 0) return { kind: 'missing', index: -1 };
  if (rows.slice(0, anchor).some(row => row.key)) return at(anchor);
  // First round in this file. A title that names the round may still be
  // followed by the round's own heading further down, unless the caller
  // explicitly selected the file title itself (e.g. `# 第二轮教学` above a preamble).
  if (anchor === 0 && rows[0].text === wanted && !rows.slice(1).some(row => row.text === wanted)) return { kind: 'top', index: 0 };
  const target = anchor === 0 ? rows.findIndex((row, index) => index > 0 && row.key === key) : anchor;
  if (target < 0 || rows.slice(1, target).some(row => row.section && !row.key)) return { kind: 'top', index: 0 };
  return at(target);
}
