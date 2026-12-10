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
  padding:0;border:1px solid var(--stgw-line,#dedcd4);border-radius:16px;
  width:min(640px,calc(100vw - 32px));max-height:calc(100vh - 48px);
  background:var(--stgw-reader-paper,#fcfbf7);color:var(--stgw-ink,#35342f);
  box-shadow:0 24px 64px #18283f2b,0 4px 16px #18283f12;overflow:hidden;
  font-family:"Segoe UI Variable Text","Noto Sans SC","Microsoft YaHei UI",system-ui,sans-serif
}
.stgr-dialog:modal{overscroll-behavior:contain}
.stgr-dialog::backdrop{
  background:color-mix(in srgb,var(--stgw-canvas,#f0efeb) 84%,transparent);
  backdrop-filter:blur(10px);overflow:hidden;overscroll-behavior:contain
}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgr-dialog::backdrop{
  background:color-mix(in srgb,#0f1318 86%,transparent)
}
.stgr-shell{display:flex;flex-direction:column;max-height:calc(100vh - 48px)}
.stgr-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 22px 14px;border-bottom:1px solid var(--stgw-line,#dedcd4)}
.stgr-title-row{display:flex;align-items:center;gap:12px}
.stgr-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:color-mix(in srgb,var(--stgw-accent,#526457) 12%,transparent);color:var(--stgw-accent,#526457);flex-shrink:0}
.stgr-eyebrow{display:block;font-size:11px;color:var(--stgw-muted,#706e65);margin-bottom:2px}
.stgr-head h1{margin:0;font-size:17px;font-weight:600;color:var(--stgw-heading,#24231f)}
.stgr-close{display:grid;place-items:center;width:32px;height:32px;border:1px solid var(--stgw-line,#dedcd4);border-radius:8px;background:transparent;color:var(--stgw-muted,#706e65);cursor:pointer}
.stgr-close:hover{background:var(--stgw-soft,#eeede7);color:var(--stgw-ink,#35342f)}
.stgr-body{padding:18px 22px;display:flex;flex-direction:column;gap:14px;overflow-y:auto}
.stgr-field{display:flex;flex-direction:column;gap:6px}
.stgr-field>span{font-size:12px;font-weight:500;color:var(--stgw-muted,#706e65)}
.stgr-field input,.stgr-field textarea{
  width:100%;box-sizing:border-box;padding:10px 13px;border:1px solid var(--stgw-line,#dedcd4);
  border-radius:10px;background:var(--stgw-paper,#f7f6f2);color:var(--stgw-ink,#35342f);
  font:14px/1.7 inherit;resize:vertical
}
.stgr-field input:focus,.stgr-field textarea:focus{outline:0;border-color:var(--stg-accent,#c6613f);box-shadow:var(--stg-composer-ring-focus,0 0 0 3px rgba(198,97,63,.14))}
.stgr-peek{display:flex;flex-direction:column;gap:8px}
.stgr-peek-toggle{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:0;border-radius:7px;background:transparent;color:var(--stg-ink-muted,#656259);font:12px inherit;cursor:pointer}
.stgr-peek-toggle:hover{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-heading,#191816)}
.stgr-peek-box{max-height:140px;overflow-y:auto;padding:10px 12px;border-radius:8px;background:var(--stg-s2,#f5f4ee);color:var(--stg-ink-muted,#656259);font-size:12.5px;line-height:1.65;white-space:pre-wrap}
.stgr-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 22px 16px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06));background:var(--stg-s2,#f5f4ee)}
.stgr-note{font-size:11.5px;color:var(--stg-ink-muted,#656259);flex:1 1 220px;line-height:1.5;text-wrap:pretty}
.stgr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.stgr-secondary,.stgr-primary{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:6px 14px;border:0;border-radius:8px;font:500 12.5px/1.2 inherit;cursor:pointer}
.stgr-secondary{background:var(--stg-s-elev,#fff);color:var(--stg-ink-heading,#191816);box-shadow:var(--stg-tab-shadow,0 1px 2px rgba(0,0,0,.06))}
.stgr-secondary:hover:not(:disabled){background:var(--stg-s3,#eae8e0)}
.stgr-primary{background:var(--stg-accent,#c6613f);color:var(--stg-accent-on,#fffcf9)}
.stgr-primary:hover:not(:disabled){background:var(--stg-accent-hover,#b35232)}
.stgr-secondary:disabled,.stgr-primary:disabled{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-faint,#8a867c);opacity:1;box-shadow:none;cursor:default}
@media(forced-colors:active){.stgr-dialog{border-color:CanvasText}}
`;
