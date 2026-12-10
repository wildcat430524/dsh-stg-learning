import React, { useEffect, useId, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { studioThemeCSS } from './studio-theme.js';

/**
 * Blind-retell focus modal: softly veils the source lesson/answer behind a
 * frosted backdrop so the learner recalls from memory before asking the tutor
 * for a two-diagram refutation contrast ("your model" vs "corrected model").
 * Never auto-sends a message and never alters mastery/progress files.
 */
export function BlindRetellModal({ open, defaultTopic = '', peekExcerpt = '', busy = false, onSubmit, onClose }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const titleId = useId();
  const [topic, setTopic] = useState(defaultTopic);
  const [retellText, setRetellText] = useState('');
  const [peeking, setPeeking] = useState(false);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setTopic(defaultTopic || '');
      setPeeking(false);
    }
    wasOpenRef.current = open;
  }, [open, defaultTopic]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => onClose?.();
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

  const trimmed = retellText.trim();
  async function handleSubmit(asBranch) {
    if (!trimmed || busy) return;
    const ok = await onSubmit?.({ topic: topic.trim() || defaultTopic || '刚学的内容', retellText: trimmed, asBranch });
    if (ok !== false) {
      setRetellText('');
      dialogRef.current?.close();
    }
  }

  return <dialog ref={dialogRef} className="stgr-dialog" closedby="any" aria-labelledby={titleId}>
    <style>{studioThemeCSS}{blindRetellCSS}</style>
    <div className="stgr-shell">
      <header className="stgr-head">
        <div className="stgr-title-row">
          <span className="stgr-icon"><Icon name="retell" size={18}/></span>
          <div>
            <span className="stgr-eyebrow">闭卷复述 · 原文已暂时遮罩</span>
            <h1 id={titleId}>合上原文，用自己的话讲一遍</h1>
          </div>
        </div>
        <button type="button" className="stgr-close" aria-label="关闭闭卷复述" onClick={() => dialogRef.current?.close()}>
          <Icon name="close" size={16}/>
        </button>
      </header>
      <div className="stgr-body">
        <label className="stgr-field">
          <span>这次要复述的概念或主题</span>
          <input
            type="text"
            value={topic}
            maxLength={160}
            placeholder="例如：Python 函数与调用、Java Stream 流水线……"
            onChange={event => setTopic(event.target.value)}
          />
        </label>
        <label className="stgr-field">
          <span>凭记忆写下你脑子里的模型</span>
          <textarea
            ref={inputRef}
            rows={6}
            value={retellText}
            maxLength={4000}
            placeholder="它是什么、由哪几样东西连起来、背后是哪条规律？不用背原句，讲卡壳的地方正是收获最大的地方。"
            onChange={event => setRetellText(event.target.value)}
          />
        </label>
        {peekExcerpt && <div className="stgr-peek">
          <button type="button" className="stgr-peek-toggle" aria-expanded={peeking} onClick={() => setPeeking(v => !v)}>
            <Icon name="eye" size={14}/>{peeking ? '收起原文参考' : '实在想不起来？临时看一眼原文'}
          </button>
          {peeking && <div className="stgr-peek-box">{peekExcerpt}</div>}
        </div>}
      </div>
      <footer className="stgr-foot">
        <span className="stgr-note">仅放入老师输入框由你发送；属于心智模型自测诊断，不改学习档案或掌握状态。</span>
        <div className="stgr-actions">
          <button type="button" className="stgr-secondary" disabled={!trimmed || busy} onClick={() => void handleSubmit(false)}>在当前对话复述</button>
          <button type="button" className="stgr-primary" disabled={!trimmed || busy} onClick={() => void handleSubmit(true)}>
            <Icon name="branch" size={14}/>{busy ? '正在准备…' : '开独立复述支线'}
          </button>
        </div>
      </footer>
    </div>
  </dialog>;
}

export const blindRetellCSS = `
.stgr-dialog{
  padding:0;border:0;border-radius:var(--stg-r-xl,18px);
  width:min(640px,calc(100vw - 32px));max-height:calc(100vh - 48px);
  background:var(--stg-s1,#fcfcfa);color:var(--stg-ink,#33322e);
  box-shadow:var(--stg-dialog-shadow,0 24px 64px #18283f2b);overflow:hidden;
  font-family:var(--stg-font-ui,"Segoe UI Variable Text","Microsoft YaHei UI",system-ui,sans-serif)
}
.stgr-dialog[open]{animation:stg-sheet var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards}
.stgr-dialog:modal{overscroll-behavior:contain}
.stgr-dialog::backdrop{
  background:color-mix(in srgb,var(--stg-s0,#f3f2ee) 82%,transparent);
  backdrop-filter:blur(12px) saturate(.9);overflow:hidden;overscroll-behavior:contain;
  animation:stg-scrim var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards
}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgr-dialog::backdrop{
  background:color-mix(in srgb,#0b0b0a 82%,transparent)
}
.stgr-shell{display:flex;flex-direction:column;max-height:calc(100vh - 48px)}
.stgr-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 18px 16px 24px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065))}
.stgr-title-row{display:flex;align-items:center;gap:12px}
.stgr-icon{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:var(--stg-accent-soft,rgba(19,111,99,.1));color:var(--stg-accent-text,#0f6356);flex-shrink:0}
.stgr-eyebrow{display:block;font-size:11.5px;color:var(--stg-ink-faint,#6e6b63);margin-bottom:2px}
.stgr-head h1{margin:0;font:600 17px/1.35 var(--stg-font-display,inherit);letter-spacing:-.01em;color:var(--stg-ink-heading,#1a1916)}
.stgr-close{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--stg-ink-muted,#5d5b53);cursor:pointer;transition:background-color 150ms,color 150ms}
.stgr-close:hover{background:var(--stg-s3,#edece7);color:var(--stg-ink-heading,#1a1916)}
.stgr-close:focus-visible,.stgr-peek-toggle:focus-visible,.stgr-primary:focus-visible,.stgr-secondary:focus-visible{outline:2px solid var(--stg-focus,#136f63);outline-offset:2px}
.stgr-body{padding:20px 24px;display:flex;flex-direction:column;gap:16px;overflow-y:auto}
.stgr-field{display:flex;flex-direction:column;gap:6px}
.stgr-field>span{font-size:12.5px;font-weight:600;color:var(--stg-ink-heading,#1a1916)}
.stgr-field input,.stgr-field textarea{
  width:100%;box-sizing:border-box;padding:11px 14px;border:0;
  border-radius:10px;background:var(--stg-s-elev,#fff);color:var(--stg-ink,#33322e);
  box-shadow:var(--stg-composer-ring,0 0 0 1px rgba(26,25,22,.1));caret-color:var(--stg-accent,#136f63);
  font-family:inherit;font-size:14.5px;line-height:1.75;resize:vertical;transition:box-shadow 150ms
}
.stgr-field input:focus,.stgr-field textarea:focus{outline:0;box-shadow:var(--stg-composer-ring-focus,0 0 0 3px rgba(19,111,99,.14))}
.stgr-peek{display:flex;flex-direction:column;gap:8px}
.stgr-peek-toggle{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:0;border-radius:7px;background:transparent;color:var(--stg-ink-muted,#656259);font-family:inherit;font-size:12px;cursor:pointer}
.stgr-peek-toggle:hover{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-heading,#191816)}
.stgr-peek-box{max-height:140px;overflow-y:auto;padding:10px 12px;border-radius:10px;background:var(--stg-s2,#f6f5f1);color:var(--stg-ink-muted,#5d5b53);font-size:12.5px;line-height:1.65;white-space:pre-wrap;animation:stg-rise-sm var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgr-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 24px 16px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06));background:var(--stg-s2,#f5f4ee)}
.stgr-note{font-size:11.5px;color:var(--stg-ink-muted,#656259);flex:1 1 220px;line-height:1.5;text-wrap:pretty}
.stgr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.stgr-secondary,.stgr-primary{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 15px;border:0;border-radius:8px;font-family:inherit;font-weight:500;font-size:12.5px;line-height:1.2;cursor:pointer;transition:background-color 150ms,box-shadow 150ms,scale 90ms}
.stgr-secondary{background:var(--stg-s-elev,#fff);color:var(--stg-ink-heading,#1a1916);box-shadow:inset 0 0 0 1px var(--stg-hair-strong,#d3d0c8)}
.stgr-secondary:hover:not(:disabled){background:var(--stg-s2,#f6f5f1)}
.stgr-primary{background:var(--stg-accent,#136f63);color:var(--stg-accent-on,#fff);font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgr-primary:hover:not(:disabled){background:var(--stg-accent-hover,#0f5f55)}
.stgr-secondary:disabled,.stgr-primary:disabled{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-faint,#8a867c);opacity:1;box-shadow:none;cursor:default}
@media(prefers-reduced-motion:reduce){.stgr-dialog[open],.stgr-dialog::backdrop,.stgr-peek-box{animation:none}.stgr-secondary,.stgr-primary,.stgr-close,.stgr-field :is(input,textarea){transition:none}}
@media(forced-colors:active){.stgr-dialog{border:1px solid CanvasText}}
`;
