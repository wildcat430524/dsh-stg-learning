import React from 'react';
import { Icon } from './Navigation.jsx';
import { learningDocumentLabel } from './model.js';

function EmptyMotif({ view }) {
  if (view === 'answer') {
    return <svg className="stgw-ec-motif" width="52" height="44" viewBox="0 0 52 44" fill="none" aria-hidden="true">
      <rect x="6" y="4" width="34" height="36" rx="6" fill="var(--stg-s2,var(--stgw-soft))" stroke="var(--stg-hair-strong,var(--stgw-line))" strokeWidth="1.25"/>
      <path d="M13 13h14M13 19h20" stroke="var(--stg-ink-faint,var(--stgw-faint))" strokeWidth="1.4" strokeLinecap="round"/>
      <rect x="13" y="24" width="20" height="10" rx="3" fill="var(--stg-s1,var(--stgw-paper))" stroke="var(--stg-hair,var(--stgw-line))" strokeWidth="1.1"/>
      <path d="M35.5 28.5 43.8 20.2a2.1 2.1 0 0 1 3 3l-8.3 8.3-3.9 1 .9-4Z" fill="var(--stg-s1,var(--stgw-paper))" stroke="var(--stg-accent,var(--stgw-accent))" strokeWidth="1.4" strokeLinejoin="round"/>
    </svg>;
  }
  if (view === 'review') {
    return <svg className="stgw-ec-motif" width="52" height="44" viewBox="0 0 52 44" fill="none" aria-hidden="true">
      <rect x="11" y="5" width="33" height="29" rx="6" fill="var(--stg-s2,var(--stgw-soft))" stroke="var(--stg-hair,var(--stgw-line))" strokeWidth="1.2"/>
      <rect x="6" y="10" width="33" height="29" rx="6" fill="var(--stg-s1,var(--stgw-paper))" stroke="var(--stg-hair-strong,var(--stgw-line))" strokeWidth="1.25"/>
      <path d="M13 19h14M13 25h19M13 31h10" stroke="var(--stg-ink-faint,var(--stgw-faint))" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="38" cy="32" r="7" fill="var(--stg-accent-soft,var(--stgw-active))" stroke="var(--stg-accent,var(--stgw-accent))" strokeWidth="1.35"/>
      <path d="m35.2 32 1.9 1.9 3.8-3.8" stroke="var(--stg-accent,var(--stgw-accent))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>;
  }
  return <svg className="stgw-ec-motif" width="52" height="44" viewBox="0 0 52 44" fill="none" aria-hidden="true">
    <path d="M26 10.5C21.5 7.2 14.5 6.8 7 8.5v27.5c7.5-1.7 14.5-1.3 19 2 4.5-3.3 11.5-3.7 19-2V8.5c-7.5-1.7-14.5-1.3-19 2Z" fill="var(--stg-s2,var(--stgw-soft))" stroke="var(--stg-hair-strong,var(--stgw-line))" strokeWidth="1.25" strokeLinejoin="round"/>
    <path d="M26 10.5V38" stroke="var(--stg-hair-strong,var(--stgw-line))" strokeWidth="1.2"/>
    <path d="M12.5 16.5h8.5M12.5 22h8.5M12.5 27.5h6" stroke="var(--stg-ink-faint,var(--stgw-faint))" strokeWidth="1.35" strokeLinecap="round"/>
    <path d="M31 16.5h8.5M31 22h8.5M31 27.5h6" stroke="var(--stg-ink-faint,var(--stgw-faint))" strokeWidth="1.35" strokeLinecap="round"/>
    <path d="M34 8.2v8.8l2.5-1.8 2.5 1.8V8.2" fill="var(--stg-accent,var(--stgw-accent))"/>
  </svg>;
}

const READ_STEPS = [
  { num: '01', title: '对齐目标与起点', body: '在右侧继续和老师聊清基础、方向，或先做几道摸底。' },
  { num: '02', title: '自动同步讲义', body: '老师建好第一课教学引导后，左侧会自动切入阅读与编辑。' },
  { num: '03', title: '逐轮作答评估', body: '切到「作答」写思路并保存，原答与导师反馈按轮次留存。' },
];

const REVIEW_PAIRS = [
  { title: '原答完整保留', body: '每次追加作答都不会覆盖最初的想法，便于看清理解是如何修正的。' },
  { title: '按轮次对照回看', body: '导师的三维点评、错因拆解和费曼追问会按轮次归档在同一处。' },
];

export function EmptyWorkbench({
  view = 'read',
  phase = 'clarify',
  extraDocs = [],
  profilePath = '',
  mentorVisible = false,
  busy = false,
  refreshing = false,
  onOpenDocument,
  onStagePrompt,
  onOpenTeacher,
  onRefresh,
  onSwitchView,
}) {
  const mode = view === 'answer' || view === 'review' ? view : 'read';
  const eyebrow = mode === 'answer'
    ? '尚未发布本轮练习'
    : mode === 'review'
      ? '暂无作答与评估记录'
      : phase === 'plan'
        ? '已有路线记录 · 待生成第一课'
        : phase === 'placement'
          ? '已有摸底记录 · 待生成第一课'
          : '学习工作台已就绪';
  const heading = mode === 'answer'
    ? '本轮题目与作答区会出现在这里'
    : mode === 'review'
      ? '原答与导师反馈会沉淀在这里'
      : '课程讲义会出现在这里';
  const lead = mode === 'answer'
    ? '等老师发布当前轮练习（每轮 1–3 题）后，每道题会在这里展开独立作答框，支持代码与公式，草稿自动保留。'
    : mode === 'review'
      ? '提交作答并由老师评估后，你的初始作答、修订轨迹与导师反馈会按轮次完整保留，方便随时回看。'
      : '继续在右侧和老师定好方向；老师按课次生成教学引导后，这里会自动同步为可阅读、可编辑、可划词追问的讲义。';
  const canStage = Boolean(onStagePrompt && (mode === 'read' || mode === 'answer'));

  return <div className="stgw-ec-wrap" data-empty-view={mode}>
    <section className="stgw-ec" aria-label={heading}>
      <div className="stgw-ec-hero">
        <EmptyMotif view={mode}/>
        <p className="stgw-ec-eyebrow"><span className="stgw-ec-dot" aria-hidden="true"/>{eyebrow}</p>
        <h1>{heading}</h1>
        <p className="stgw-ec-lead">{lead}</p>
      </div>

      {mode === 'read' && <ol className="stgw-ec-steps" aria-label="接下来的学习流程">
        {READ_STEPS.map(step => <li key={step.num} className="stgw-ec-step">
          <span className="stgw-ec-num" aria-hidden="true">{step.num}</span>
          <h2>{step.title}</h2>
          <p>{step.body}</p>
        </li>)}
      </ol>}

      {mode === 'answer' && <div className="stgw-ec-blueprint" aria-label="作答区结构示例">
        <div className="stgw-ec-blueprint-head">
          <span className="stgw-ec-blueprint-tag">示例结构 · 尚未出题</span>
          <span className="stgw-ec-blueprint-meta">每轮 1–3 题</span>
        </div>
        <div className="stgw-ec-blueprint-q">
          <span className="stgw-ec-num" aria-hidden="true">01</span>
          <div className="stgw-ec-blueprint-lines" aria-hidden="true">
            <span className="stgw-ec-bar stgw-ec-bar-title"/>
            <span className="stgw-ec-bar stgw-ec-bar-body"/>
          </div>
        </div>
        <div className="stgw-ec-blueprint-well">
          <span>老师发布学生回答文档后，这里会展示真实题面与你的作答输入框，保存前草稿不会丢失。</span>
        </div>
      </div>}

      {mode === 'review' && <ul className="stgw-ec-pairs" aria-label="复习记录说明">
        {REVIEW_PAIRS.map(item => <li key={item.title} className="stgw-ec-pair">
          <h2>{item.title}</h2>
          <p>{item.body}</p>
        </li>)}
      </ul>}

      {mode === 'read' && extraDocs.length > 0 && <section className="stgw-ec-docs" aria-label="工作区已有文档">
        <div className="stgw-ec-docs-head">
          <h2>工作区已有文档</h2>
          <span>尚未编入标准课次，可直接点开阅读</span>
        </div>
        <div className="stgw-ec-doc-list">
          {extraDocs.slice(0, 6).map(doc => <button key={doc.path} type="button" className="stgw-ec-doc-row" onClick={() => onOpenDocument?.(doc.path)}>
            <span className="stgw-ec-doc-icon" aria-hidden="true"><Icon name="file" size={15}/></span>
            <span className="stgw-ec-doc-info">
              <strong>{learningDocumentLabel(doc.path)}</strong>
              <small>{doc.path}</small>
            </span>
            <span className="stgw-ec-doc-open">阅读 <Icon name="arrow" size={13}/></span>
          </button>)}
        </div>
      </section>}

      <div className="stgw-ec-actions">
        {!mentorVisible && onOpenTeacher ? (
          <button type="button" className="stgw-primary" disabled={busy} onClick={onOpenTeacher}>
            <Icon name="chat" size={14}/>打开右侧老师
          </button>
        ) : mode === 'read' && canStage ? (
          <button type="button" className="stgw-primary" disabled={busy} onClick={() => onStagePrompt('start_lesson')}>
            <Icon name="chat" size={14}/>{busy ? '正在准备…' : '请老师发布第一课'}
          </button>
        ) : mode === 'answer' && canStage ? (
          <button type="button" className="stgw-primary" disabled={busy} onClick={() => onStagePrompt('start_practice')}>
            <Icon name="chat" size={14}/>{busy ? '正在准备…' : '请老师发布本轮练习'}
          </button>
        ) : mode === 'review' && onSwitchView ? (
          <button type="button" className="stgw-outline-button" onClick={() => onSwitchView('read')}>
            <Icon name="book" size={14}/>回到教学引导
          </button>
        ) : null}

        {onRefresh && <button type="button" className="stgw-outline-button" aria-busy={refreshing} disabled={refreshing} onClick={onRefresh}>
          <Icon name="refresh" className={refreshing ? 'stgw-spinning' : undefined} size={13}/>{refreshing ? '正在检查…' : '检查新文档'}
        </button>}

        {profilePath && onOpenDocument && <button type="button" className="stgw-ec-ghost" onClick={() => onOpenDocument(profilePath)}>
          查看学习档案
        </button>}
      </div>

      {mentorVisible && canStage && <p className="stgw-ec-footnote">仅把请求放入右侧输入框，确认后再发送；老师生成标准课次文档后，左侧会自动同步。</p>}
    </section>
  </div>;
}

export const emptyWorkbenchCSS = `
.stgw-ec-wrap{container:empty-canvas / inline-size;min-block-size:100%;display:grid;align-content:center;align-content:safe center;justify-content:center;padding:clamp(28px,5vh,52px) clamp(20px,4vw,52px) 48px;background:var(--stg-s1,var(--stgw-paper))}
.stgw-ec{inline-size:min(600px,100%);margin-inline:auto;display:flex;flex-direction:column;gap:22px;min-inline-size:0}
.stgw-ec-hero{display:flex;flex-direction:column;align-items:flex-start;gap:0}
.stgw-ec-motif{display:block;margin-block-end:16px}
.stgw-ec-eyebrow{display:inline-flex;align-items:center;gap:7px;margin:0 0 8px;font-size:11.5px;font-weight:500;letter-spacing:.02em;color:var(--stg-accent-text,var(--stgw-accent))}
.stgw-ec-dot{inline-size:6px;block-size:6px;border-radius:50%;background:var(--stg-accent,var(--stgw-accent));flex-shrink:0}
.stgw-ec-hero h1{margin:0 0 9px;font-size:clamp(21px,2.4vw,25px);line-height:1.35;font-weight:600;letter-spacing:-.02em;color:var(--stg-ink-heading,var(--stgw-heading))}
.stgw-ec-lead{margin:0;max-inline-size:52ch;font-size:13.5px;line-height:1.78;color:var(--stg-ink-muted,var(--stgw-muted));text-wrap:pretty}

.stgw-ec-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr;gap:10px}
@container empty-canvas (inline-size >= 490px){
  .stgw-ec-steps{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
}
.stgw-ec-step{min-inline-size:0;padding:15px 16px 16px;border-radius:var(--stg-r-card,12px);background:var(--stg-s2,var(--stgw-soft));display:flex;flex-direction:column;gap:5px}
.stgw-ec-num{font:600 11px/1 var(--stgw-mono,ui-monospace,monospace);font-variant-numeric:tabular-nums;color:var(--stg-accent-text,var(--stgw-accent));letter-spacing:.04em}
.stgw-ec-step h2,.stgw-ec-pair h2{margin:3px 0 0;font-size:13px;font-weight:600;line-height:1.45;color:var(--stg-ink-heading,var(--stgw-heading))}
.stgw-ec-step p,.stgw-ec-pair p{margin:0;font-size:12px;line-height:1.68;color:var(--stg-ink-muted,var(--stgw-muted));text-wrap:pretty}

.stgw-ec-pairs{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr;gap:10px}
@container empty-canvas (inline-size >= 440px){
  .stgw-ec-pairs{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
}
.stgw-ec-pair{min-inline-size:0;padding:15px 16px 16px;border-radius:var(--stg-r-card,12px);background:var(--stg-s2,var(--stgw-soft));display:flex;flex-direction:column;gap:5px}

.stgw-ec-blueprint{padding:16px 18px 18px;border-radius:var(--stg-r-card,12px);background:var(--stg-s2,var(--stgw-soft));display:flex;flex-direction:column;gap:14px}
.stgw-ec-blueprint-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--stg-ink-faint,var(--stgw-faint))}
.stgw-ec-blueprint-tag{font-weight:500;color:var(--stg-ink-muted,var(--stgw-muted))}
.stgw-ec-blueprint-meta{font-variant-numeric:tabular-nums}
.stgw-ec-blueprint-q{display:flex;align-items:flex-start;gap:10px}
.stgw-ec-blueprint-lines{flex:1;min-inline-size:0;display:flex;flex-direction:column;gap:7px;padding-block-start:2px}
.stgw-ec-bar{display:block;border-radius:999px;background:var(--stg-s3,var(--stgw-line))}
.stgw-ec-bar-title{inline-size:48%;block-size:9px}
.stgw-ec-bar-body{inline-size:78%;block-size:7px;opacity:.75}
.stgw-ec-blueprint-well{padding:14px 16px;border-radius:var(--stg-r-inner,8px);background:var(--stg-s1,var(--stgw-paper));box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(25,24,22,.06));font-size:12.5px;line-height:1.72;color:var(--stg-ink-muted,var(--stgw-muted));text-wrap:pretty}

.stgw-ec-docs{display:flex;flex-direction:column;gap:8px;padding-block-start:2px}
.stgw-ec-docs-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
.stgw-ec-docs-head h2{margin:0;font-size:12.5px;font-weight:600;color:var(--stg-ink-heading,var(--stgw-heading))}
.stgw-ec-docs-head span{font-size:11.5px;color:var(--stg-ink-faint,var(--stgw-faint))}
.stgw-ec-doc-list{display:flex;flex-direction:column;gap:6px}
.stgw-root button.stgw-ec-doc-row{display:flex;align-items:center;gap:12px;inline-size:100%;min-block-size:48px;padding:10px 14px;border:0;border-radius:var(--stg-r-inner,8px);background:var(--stg-s2,var(--stgw-soft));text-align:left;white-space:normal;color:var(--stg-ink,var(--stgw-ink));transition:background-color 140ms ease}
.stgw-root button.stgw-ec-doc-row:hover{background:var(--stg-s3,var(--stgw-line))}
.stgw-ec-doc-icon{inline-size:30px;block-size:30px;border-radius:var(--stg-r-ctl,7px);background:var(--stg-s1,var(--stgw-paper));color:var(--stg-accent-text,var(--stgw-accent));display:inline-grid;place-items:center;flex-shrink:0}
.stgw-ec-doc-info{flex:1;min-inline-size:0;display:flex;flex-direction:column;gap:2px}
.stgw-ec-doc-info strong{font-size:13px;font-weight:550;color:var(--stg-ink-heading,var(--stgw-heading));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgw-ec-doc-info small{font-size:11px;color:var(--stg-ink-faint,var(--stgw-faint));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgw-ec-doc-open{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:500;color:var(--stg-accent-text,var(--stgw-accent));flex-shrink:0}

.stgw-ec-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;padding-block-start:2px}
.stgw-ec-actions button{min-block-size:34px;padding-inline:14px}
.stgw-root button.stgw-ec-ghost{margin-inline-start:auto;border:0;background:transparent;color:var(--stg-ink-faint,var(--stgw-faint));font-size:12px;padding-inline:10px}
.stgw-root button.stgw-ec-ghost:hover{background:var(--stg-s2,var(--stgw-soft));color:var(--stg-ink-heading,var(--stgw-heading))}
.stgw-ec-footnote{margin:-10px 0 0;font-size:11.5px;line-height:1.65;color:var(--stg-ink-faint,var(--stgw-faint));text-wrap:pretty}

.stgw-empty-course-tag{margin-inline-start:auto;font-size:11.5px;color:var(--stg-ink-faint,var(--stgw-faint));padding-inline:6px;white-space:nowrap}
.stgw-root button.stgw-return-empty{min-block-size:26px;padding:2px 8px;border:0;border-radius:var(--stg-r-ctl,7px);background:transparent;color:var(--stg-accent-text,var(--stgw-accent));font-size:11.5px;font-weight:500}
.stgw-root button.stgw-return-empty:hover{background:var(--stg-accent-soft,var(--stgw-active))}

@media(max-width:700px){
  .stgw-ec-wrap{padding:24px 18px 40px;place-content:start center}
  .stgw-root button.stgw-ec-ghost{margin-inline-start:0}
  .stgw-empty-course-tag{display:none}
}
@media(forced-colors:active){
  .stgw-ec-step,.stgw-ec-pair,.stgw-ec-blueprint,.stgw-ec-blueprint-well,.stgw-root button.stgw-ec-doc-row{border:1px solid CanvasText}
}
`;
