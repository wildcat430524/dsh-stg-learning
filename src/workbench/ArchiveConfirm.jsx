import React, { useEffect, useRef } from 'react';
import { ARCHIVE_ACTIVE_NOTE, ARCHIVE_KEEP_NOTE } from '../session-archive.js';

/**
 * Title-based confirmation in front of the Host's recoverable archive.
 *
 * The dialog names the exact conversation, says plainly that nothing is
 * permanently deleted, and only the confirm button can call the Host. Cancel,
 * Escape and a failed request all leave the conversation exactly where it was.
 * It is shared by the teacher switcher and the learning-session manager so
 * both "delete" entries behave identically.
 */
export function ArchiveConfirm({ request, busy = false, error = '', onCancel, onConfirm }) {
  const dialog = useRef(null), cancelButton = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const frame = requestAnimationFrame(() => cancelButton.current?.focus({ preventScroll: true }));
    return () => { cancelAnimationFrame(frame); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <div className="stga-backdrop" onPointerDown={event => { if (event.target === event.currentTarget && !busy) onCancel?.(); }}>
    <section ref={dialog} className="stga-dialog" role="dialog" aria-modal="true" aria-label="移出这段老师对话？" tabIndex={-1} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); if (!busy) onCancel?.(); return; }
      if (event.key !== 'Tab') return;
      const controls = [...dialog.current.querySelectorAll('button:not(:disabled)')];
      if (!controls.length) { event.preventDefault(); return; }
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }}>
      <h2>移出这段老师对话？</h2>
      <p className="stga-target">“{request?.label || '这段老师对话'}”</p>
      <p className="stga-note">{ARCHIVE_KEEP_NOTE}</p>
      <p className="stga-note">{ARCHIVE_ACTIVE_NOTE}</p>
      {error && <p className="stga-error" role="alert">{error}</p>}
      <div className="stga-actions">
        <button ref={cancelButton} type="button" disabled={busy} onClick={onCancel}>取消</button>
        <button type="button" className="stga-confirm" disabled={busy} onClick={onConfirm}>{busy ? '正在移出…' : '移出对话'}</button>
      </div>
    </section>
  </div>;
}

export const archiveConfirmCSS = `
/* The confirmation covers whichever surface opened it (the teacher panel or
   the learning-session page); both carry the shared --stg-* tokens, and the
   older --teacher-* / --stgl-* names remain as fallbacks. */
.stga-backdrop{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;background:var(--stg-scrim,#0b162333);backdrop-filter:blur(4px);animation:stg-scrim var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stga-dialog{--stga-ink:var(--stg-ink,var(--teacher-ink,var(--stgl-ink,#27303d)));--stga-line:var(--stg-hair,var(--teacher-line,var(--stgl-line,#e6e9ef)));--stga-paper:var(--stg-s1,var(--teacher-paper,var(--stgl-panel,#fff)));--stga-wash:var(--stg-s2,var(--teacher-wash,#f3f6fb));--stga-muted:var(--stg-ink-muted,var(--teacher-muted,#5f6a79));--stga-danger:var(--stg-danger,var(--dsw-alias-state-error-primary,#b44));--stga-on-danger:#fff;display:flex;flex-direction:column;gap:10px;width:min(360px,100%);max-height:100%;overflow:auto;padding:20px 20px 16px;box-sizing:border-box;border:0;border-radius:var(--stg-r-xl,16px);background:var(--stga-paper);color:var(--stga-ink);box-shadow:var(--stg-dialog-shadow,0 18px 50px #10213a2e);outline:0;font:12.5px/1.65 var(--stg-font-ui,"Segoe UI Variable Text","Microsoft YaHei",system-ui,sans-serif);animation:stg-sheet var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards}
.stga-dialog *{box-sizing:border-box}
.stga-dialog h2{margin:0;font-size:15px;font-weight:600;line-height:1.45;color:var(--stg-ink-heading,var(--stga-ink))}
.stga-target{margin:0;padding:9px 12px;border-radius:var(--stg-r-inner,8px);background:var(--stga-wash);font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}
.stga-note{margin:0;font-size:12px;line-height:1.7;color:var(--stga-muted)}
.stga-error{margin:0;font-size:12px;line-height:1.65;color:var(--stga-danger)}
.stga-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}
.stga-actions button{width:auto;min-height:32px;padding:0 14px;border:0;border-radius:var(--stg-r-ctl,7px);background:var(--stg-s-elev,transparent);color:var(--stg-ink-heading,var(--stga-ink));font-family:inherit;font-weight:500;font-size:12.5px;line-height:1.3;cursor:pointer;box-shadow:inset 0 0 0 1px var(--stg-hair-strong,var(--stga-line));transition:background-color var(--stg-dur-2,150ms),box-shadow var(--stg-dur-2,150ms),scale var(--stg-dur-1,90ms)}
.stga-actions button:hover:not(:disabled){background:var(--stg-s2,var(--stga-wash))}
.stga-actions button:active:not(:disabled){scale:.98}
.stga-actions button:focus-visible{outline:2px solid var(--stg-focus,var(--teacher-accent,var(--stgl-accent,#4779dc)));outline-offset:2px}
.stga-actions button:disabled{opacity:.55;cursor:default}
.stga-actions button.stga-confirm{background:var(--stga-danger);color:var(--stga-on-danger);font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stga-actions button.stga-confirm:hover:not(:disabled){background:color-mix(in srgb,var(--stga-danger) 88%,#000);color:var(--stga-on-danger)}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stga-dialog{--stga-on-danger:#1b0c0a}
@media(prefers-reduced-motion:reduce){.stga-backdrop,.stga-dialog{animation:none}.stga-actions button{transition:none}}
@media(forced-colors:active){.stga-dialog{border:1px solid CanvasText}}
`;
