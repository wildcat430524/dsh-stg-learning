import React, { useMemo } from 'react';
import { VISUAL_PENDING_TEXT, fenceLooksLikeVisual, isVisualFenceLanguage, resolveFenceVisual } from '../teaching-visual.js';

const PENDING_STYLE = { margin: '6px 0', fontSize: 13, lineHeight: 1.6, color: 'var(--ink-3)' };

/**
 * Layer of the host's chat code-block slot. Tutors sometimes wrap a teaching
 * visual in a code fence (```html around the marker, ```json, ```mermaid).
 * The card for it renders with the other cards below the answer, so the code
 * block is hidden once it resolves; ordinary code always renders unchanged.
 */
export function VisualFence({ lang, code, streaming, children, isTutorSession = null }) {
  const tutor = Boolean(isTutorSession?.());
  const candidate = isVisualFenceLanguage(lang, { tutor });
  const resolves = useMemo(
    () => Boolean(candidate && !streaming && resolveFenceVisual(lang, code, { tutor })),
    [candidate, streaming, lang, code, tutor],
  );
  if (!candidate) return children;
  if (streaming) {
    return fenceLooksLikeVisual(lang, code, { tutor }) ? <p className="stgv-fence-pending" role="status" style={PENDING_STYLE}>{VISUAL_PENDING_TEXT}</p> : children;
  }
  return resolves ? null : children;
}
