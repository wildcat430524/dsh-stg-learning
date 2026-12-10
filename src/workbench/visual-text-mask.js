import { maskTeachingVisualText } from '../teaching-visual.js';

/*
 * Rendered answers show `stg-visual` markers as raw text until they are
 * hidden here. Only the DOM projection changes; the stored message text is
 * untouched. Each masked node remembers what it really said, so the
 * finished-turn pass can redo the mask with the complete answer (for example
 * replace a "图示生成中…" placeholder once the marker turns out complete).
 */
const originals = new WeakMap();

function sourceOf(node) {
  const known = originals.get(node);
  return known && known.display === node.data ? known.original : node.data;
}

function remember(node, original, display) {
  if (display === original) originals.delete(node);
  else originals.set(node, { original, display });
}

/** Text the learner types, and code shown as code, is never rewritten. */
export function isProtectedTextNode(node) {
  return Boolean(node?.parentElement?.closest('[contenteditable=true],textarea,input,pre,code'));
}

/** While an answer streams: hide unfinished markers and drop finished ones that render. */
export function maskStreamingTextNode(node) {
  if (!node || node.nodeType !== 3 || isProtectedTextNode(node)) return;
  const source = sourceOf(node);
  const display = source.includes('<!--') ? maskTeachingVisualText(source) : source;
  remember(node, source, display);
  if (node.data !== display) node.data = display;
}

/**
 * Once the answer is complete: markers that render as cards are removed for
 * good, anything else is shown as written. Returns an undo function, or null
 * when the node did not change.
 */
export function finalizeTextNode(node) {
  if (!node || node.nodeType !== 3 || isProtectedTextNode(node)) return null;
  const before = node.data;
  const source = sourceOf(node);
  if (!source.includes('<!--') && source === before) return null;
  const display = maskTeachingVisualText(source, { final: true });
  if (display === before) return null;
  node.data = display;
  remember(node, source, display);
  return () => {
    if (node.data !== display) return;
    node.data = before;
    remember(node, source, before);
  };
}
