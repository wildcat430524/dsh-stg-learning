import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { layoutInquiryMap, TREE_COLORS } from '../session-tree.js';
import { studioThemeCSS } from './studio-theme.js';

const KIND_LABEL = { root: '主线', branch: '支线', retell: '复述' };

/**
 * Horizontal tree map of all native teacher sessions in the current workspace.
 * Uses native `<dialog>` with `showModal()` and `closedby="any"` (with pointer
 * coordinate fallback for engines without `closedBy`).
 */
export function InquiryMap({ open, sessions = [], sessionTree = {}, currentId = '', onSelect, onColor, onClose }) {
  const dialogRef = useRef(null);
  const scrollerRef = useRef(null);
  const titleId = useId();
  const [colorFor, setColorFor] = useState('');
  const layout = useMemo(() => layoutInquiryMap(sessions, sessionTree), [sessions, sessionTree]);
  const pan = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => {
        const canvas = scrollerRef.current;
        const active = dialog.querySelector('.stgm-card[data-current=true]');
        if (canvas && active) {
          if (canvas.scrollWidth <= canvas.clientWidth + 4) {
            canvas.scrollLeft = 0;
            canvas.scrollTop = 0;
          } else {
            active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        }
      });
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => { setColorFor(''); onClose?.(); };
    dialog.addEventListener('close', onDialogClose);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = event => {
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      };
      const down = event => { pressedOutside = outside(event); };
      const up = event => { if (pressedOutside && outside(event)) dialog.close(); pressedOutside = false; };
      dialog.addEventListener('pointerdown', down);
      dialog.addEventListener('pointerup', up);
      return () => {
        dialog.removeEventListener('close', onDialogClose);
        dialog.removeEventListener('pointerdown', down);
        dialog.removeEventListener('pointerup', up);
      };
    }
    return () => { dialog.removeEventListener('close', onDialogClose); };
  }, [onClose]);

  function startPan(event) {
    if (event.button !== 2 && !(event.button === 0 && event.target === scrollerRef.current)) return;
    event.preventDefault();
    pan.current = { x: event.clientX, y: event.clientY, left: scrollerRef.current.scrollLeft, top: scrollerRef.current.scrollTop };
    scrollerRef.current.setPointerCapture?.(event.pointerId);
  }
  function movePan(event) {
    if (!pan.current) return;
    scrollerRef.current.scrollLeft = pan.current.left - (event.clientX - pan.current.x);
    scrollerRef.current.scrollTop = pan.current.top - (event.clientY - pan.current.y);
  }
  function endPan() { pan.current = null; }

  const branchCount = layout.cards.filter(card => card.kind === 'branch').length;
  const retellCount = layout.cards.filter(card => card.kind === 'retell').length;

  return <dialog ref={dialogRef} className="stgm-dialog" closedby="any" aria-labelledby={titleId}>
    <style>{studioThemeCSS}{inquiryMapCSS}</style>
    <div className="stgm-shell">
      <header className="stgm-head">
        <div>
          <span className="stgm-eyebrow">树状理解 · 随时回到主干</span>
          <h1 id={titleId}>理解地图</h1>
        </div>
        <div className="stgm-meta">
          <span>{layout.cards.length} 段对话{branchCount ? ` · ${branchCount} 条支线` : ''}{retellCount ? ` · ${retellCount} 次复述` : ''}</span>
          <button type="button" className="stgm-close" aria-label="关闭理解地图" onClick={() => dialogRef.current?.close()}>
            <Icon name="close" size={16}/>
          </button>
        </div>
      </header>
      <div
        ref={scrollerRef}
        className="stgm-canvas"
        onContextMenu={event => event.preventDefault()}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onPointerUp={endPan}
        onPointerCancel={endPan}
      >
        {layout.cards.length ? <div className="stgm-stage" style={{ width: layout.width, height: layout.height }}>
          <svg className="stgm-edges" width={layout.width} height={layout.height} aria-hidden="true">
            {layout.paths.map(edge => <path key={edge.id} d={edge.d} data-kind={edge.kind}/>)}
          </svg>
          {layout.cards.map(card => {
            const active = card.id === currentId;
            const title = card.meta?.anchorText ? `「${card.meta.anchorText}」` : (card.row.label || card.row.title || '老师对话');
            const sub = card.meta?.anchorText ? (card.row.label || card.row.hint || '') : (card.row.hint || '');
            return <article
              key={card.id}
              className="stgm-card"
              data-current={active || undefined}
              data-kind={card.kind}
              data-color={card.color || undefined}
              style={{ left: card.x, top: card.y, width: card.width, minHeight: card.height }}
            >
              <button type="button" className="stgm-card-main" onClick={() => { dialogRef.current?.close(); onSelect?.(card.id); }}>
                <span className="stgm-card-top">
                  <span className="stgm-badge" data-kind={card.kind}>{KIND_LABEL[card.kind] || '对话'}</span>
                  {active && <span className="stgm-now-dot">当前</span>}
                </span>
                <strong title={title}>{title}</strong>
                {sub && <small title={sub}>{sub}</small>}
              </button>
              {onColor && <div className="stgm-card-color">
                <button
                  type="button"
                  className="stgm-dot-btn"
                  data-color={card.color || undefined}
                  aria-label="标记重点颜色"
                  aria-expanded={colorFor === card.id}
                  title="标记重点颜色"
                  onClick={() => setColorFor(prev => prev === card.id ? '' : card.id)}
                />
                {colorFor === card.id && <div className="stgm-swatches" role="group" aria-label="选择标记颜色">
                  {TREE_COLORS.map(swatch => <button
                    key={swatch.id}
                    type="button"
                    className="stgm-swatch"
                    data-color={swatch.id}
                    aria-pressed={card.color === swatch.id}
                    title={swatch.label}
                    aria-label={swatch.label}
                    onClick={() => { onColor(card.id, card.color === swatch.id ? '' : swatch.id); setColorFor(''); }}
                  />)}
                </div>}
              </div>}
            </article>;
          })}
        </div> : <p className="stgm-empty">当前学习空间还没有对话节点。</p>}
      </div>
      <footer className="stgm-foot">
        <span>选中老师回答或正文中的任意概念，点击「分支深挖」，支线就会从当前节点长出来。</span>
        <span>点击任意节点直接切换对应原生会话</span>
      </footer>
    </div>
  </dialog>;
}

export const inquiryMapCSS = `
.stgm-dialog{
  padding:0;border:1px solid var(--stgw-line,#dedcd4);border-radius:16px;
  width:min(1040px,calc(100vw - 32px));height:min(680px,calc(100vh - 48px));
  max-width:none;max-height:none;background:var(--stgw-paper,#f7f6f2);color:var(--stgw-ink,#35342f);
  box-shadow:0 24px 64px #18283f26,0 4px 16px #18283f0f;overflow:hidden;
  font-family:"Segoe UI Variable Text","Noto Sans SC","Microsoft YaHei UI",system-ui,sans-serif
}
.stgm-dialog:modal{overscroll-behavior:contain}
.stgm-dialog::backdrop{background:color-mix(in srgb,#15181d 42%,transparent);backdrop-filter:blur(4px);overflow:hidden;overscroll-behavior:contain}
.stgm-shell{display:flex;flex-direction:column;height:100%;min-height:0}
.stgm-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 20px;border-bottom:1px solid var(--stgw-line,#dedcd4);background:var(--stgw-paper,#f7f6f2)}
.stgm-eyebrow{display:block;font-size:11px;color:var(--stgw-muted,#706e65);margin-bottom:2px}
.stgm-head h1{margin:0;font-size:18px;font-weight:600;color:var(--stgw-heading,#24231f)}
.stgm-meta{display:flex;align-items:center;gap:12px;font-size:12px;color:var(--stgw-muted,#706e65)}
.stgm-close{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--stgw-muted,#706e65);cursor:pointer}
.stgm-close:hover{background:var(--stgw-soft,#eeede7);color:var(--stgw-ink,#35342f)}
.stgm-close:focus-visible{outline:2px solid var(--stgw-accent,#c6613f);outline-offset:-2px}
.stgm-canvas{
  flex:1;min-height:0;overflow:auto;position:relative;
  background:radial-gradient(circle,color-mix(in srgb,var(--stgw-line,#dedcd4) 75%,transparent) 1px,transparent 1px);
  background-size:20px 20px;background-color:var(--stgw-canvas,#f0efeb)
}
.stgm-stage{position:relative;min-width:100%;min-height:100%}
.stgm-edges{position:absolute;inset:0;pointer-events:none}
.stgm-edges path{fill:none;stroke:color-mix(in srgb,var(--stgw-muted,#706e65) 45%,transparent);stroke-width:1.75;stroke-linecap:round}
.stgm-edges path[data-kind=retell]{stroke-dasharray:5 4;stroke:color-mix(in srgb,var(--stgw-warn,#a06921) 65%,transparent)}
.stgm-card{
  position:absolute;display:flex;align-items:stretch;border:1px solid var(--stgw-line,#dedcd4);
  border-radius:12px;background:var(--stgw-reader-paper,#fcfbf7);box-shadow:0 2px 8px #18283f0a;
  box-sizing:border-box;transition:border-color 140ms,box-shadow 140ms
}
.stgm-card:hover{border-color:color-mix(in srgb,var(--stgw-accent,#526457) 55%,var(--stgw-line,#dedcd4));box-shadow:0 6px 18px #18283f12}
.stgm-card[data-current=true]{border-color:var(--stgw-accent,#526457);box-shadow:0 0 0 2px color-mix(in srgb,var(--stgw-accent,#526457) 22%,transparent)}
.stgm-card[data-color=sage]{background:color-mix(in srgb,#4d6655 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#4d6655 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=blue]{background:color-mix(in srgb,#3b6cb7 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#3b6cb7 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=amber]{background:color-mix(in srgb,#a86b1d 9%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#a86b1d 40%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=rose]{background:color-mix(in srgb,#b64952 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#b64952 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=violet]{background:color-mix(in srgb,#6d54a8 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#6d54a8 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=teal]{background:color-mix(in srgb,#27777d 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#27777d 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=slate]{background:color-mix(in srgb,#596370 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#596370 38%,var(--stgw-line,#dedcd4))}
.stgm-card-main{flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:4px;color:inherit;font:inherit}
.stgm-card-main:focus-visible{outline:2px solid var(--stgw-accent,#526457);outline-offset:-2px;border-radius:11px}
.stgm-card-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.stgm-badge{font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;background:var(--stgw-soft,#eeede7);color:var(--stgw-muted,#706e65)}
.stgm-badge[data-kind=root]{background:color-mix(in srgb,var(--stgw-accent,#526457) 14%,transparent);color:var(--stgw-accent,#526457)}
.stgm-badge[data-kind=retell]{background:color-mix(in srgb,var(--stgw-warn,#a06921) 15%,transparent);color:var(--stgw-warn,#a06921)}
.stgm-now-dot{font-size:10px;font-weight:600;color:var(--stgw-accent,#526457)}
.stgm-card-main strong{font-size:13px;font-weight:600;line-height:1.4;color:var(--stgw-heading,#24231f);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgm-card-main small{font-size:11px;color:var(--stgw-muted,#706e65);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgm-card-color{position:relative;display:flex;align-items:flex-start;padding:9px 8px 0 0}
.stgm-dot-btn{width:14px;height:14px;padding:0;border-radius:50%;border:1.5px solid var(--stgw-line,#dedcd4);background:var(--stgw-soft,#eeede7);cursor:pointer}
.stgm-dot-btn[data-color=sage],.stgm-swatch[data-color=sage]{background:#4d6655;border-color:#4d6655}
.stgm-dot-btn[data-color=blue],.stgm-swatch[data-color=blue]{background:#3b6cb7;border-color:#3b6cb7}
.stgm-dot-btn[data-color=amber],.stgm-swatch[data-color=amber]{background:#a86b1d;border-color:#a86b1d}
.stgm-dot-btn[data-color=rose],.stgm-swatch[data-color=rose]{background:#b64952;border-color:#b64952}
.stgm-dot-btn[data-color=violet],.stgm-swatch[data-color=violet]{background:#6d54a8;border-color:#6d54a8}
.stgm-dot-btn[data-color=teal],.stgm-swatch[data-color=teal]{background:#27777d;border-color:#27777d}
.stgm-dot-btn[data-color=slate],.stgm-swatch[data-color=slate]{background:#596370;border-color:#596370}
.stgm-swatches{position:absolute;right:6px;top:28px;z-index:5;display:flex;gap:5px;padding:6px 8px;border:1px solid var(--stgw-line,#dedcd4);border-radius:999px;background:var(--stgw-paper,#f7f6f2);box-shadow:0 6px 20px #18283f1c}
.stgm-swatch{width:14px;height:14px;padding:0;border-radius:50%;border:1.5px solid transparent;cursor:pointer}
.stgm-swatch[aria-pressed=true]{outline:2px solid var(--stgw-ink,#35342f);outline-offset:1px}
.stgm-empty{padding:48px 24px;text-align:center;color:var(--stgw-muted,#706e65);font-size:13px}
.stgm-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 20px;border-top:1px solid var(--stgw-line,#dedcd4);background:var(--stgw-paper,#f7f6f2);font-size:11.5px;color:var(--stgw-muted,#706e65)}
@media(prefers-reduced-motion:reduce){.stgm-card{transition:none}}
@media(forced-colors:active){.stgm-dialog,.stgm-card{border-color:CanvasText}}
`;
