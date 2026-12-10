import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { extractTeachingVisuals } from '../teaching-visual.js';
import { finalizeTextNode } from './visual-text-mask.js';
import { motionCSS, tokensCSS } from './design-tokens.js';
import { sanitizeVisualSvg } from '../svg-sanitize.js';
import {
  ZOOM_LEVELS,
  applySvgSizing,
  applyWalkthroughStep,
  attachDialogLightDismiss,
  attachStagePan,
  enhanceSvgStage,
} from './visual-runtime.js';

const STYLE_ID = 'stg-visuals-singleton-style';
const choices = new Map();
function rememberChoice(signature, value) {
  choices.delete(signature);
  choices.set(signature, value);
  if (choices.size > 160) choices.delete(choices.keys().next().value);
}

/** Inject teachingVisualsCSS once per document instead of duplicating per card/turn. */
export function ensureTeachingVisualsStyle(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc?.head) return;
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement('style');
    style.id = STYLE_ID;
    // Tokens travel with the visuals: diagrams also render inside the plain DSH
    // conversation, where no learning-workbench stylesheet is mounted.
    style.textContent = tokensCSS + motionCSS + teachingVisualsCSS;
    doc.head.append(style);
  }
}

/** Normalize any SVG-bearing teaching visual into a bookmarkable mental-model record. */
export function visualBookmarkPayload(data, meta = {}) {
  if (!data || !['draw', 'walkthrough', 'retell'].includes(data.type)) return null;
  if (data.type === 'retell') {
    const panel = data.corrected || data.yours;
    if (!panel?.svg) return null;
    return {
      kind: 'retell',
      title: panel.title && panel.title !== '修正后的模型' ? panel.title : data.title,
      summary: data.summary || data.takeaway || panel.alt || data.title,
      alt: panel.alt || data.summary || data.title,
      takeaway: data.takeaway || '',
      svg: panel.svg,
      ...meta,
    };
  }
  if (!data.svg) return null;
  return {
    kind: data.type,
    title: data.title,
    summary: data.summary || data.takeaway || data.alt || data.title,
    alt: data.alt || data.summary || data.title,
    takeaway: data.takeaway || '',
    svg: data.svg,
    ...(data.type === 'walkthrough' ? { steps: data.steps } : {}),
    ...meta,
  };
}

function BookmarkIcon({ saved }) {
  return <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z"/>
    {!saved && <path d="M12 7.5v5M9.5 10h5"/>}
  </svg>;
}

function ZoomIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
  </svg>;
}

function ReplayIcon() {
  return <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>
  </svg>;
}

function CloseIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12"/>
  </svg>;
}

/**
 * Renders a sanitized, ID-scoped inline SVG with anti-clipping viewBox guard,
 * overlap-aware `data-say` narration, aspect-ratio-safe sizing, and smooth
 * step transitions (never re-parsing the SVG DOM between steps).
 */
export function SafeSvgStage({
  svg,
  stepIndex = null,
  prefix,
  label,
  compact = false,
  expanded = false,
  zoom = 1,
  onZoom = null,
  onStepMetrics = null,
}) {
  const host = useRef(null);
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scopePrefix = `${prefix || `stgv-${autoId}`}-`;
  const cleanSvg = useMemo(() => sanitizeVisualSvg(svg, scopePrefix, DOMPurify), [svg, scopePrefix]);
  const [hasEmbeddedSay, setHasEmbeddedSay] = useState(false);

  const stepRef = useRef(stepIndex);
  stepRef.current = stepIndex;
  const sizingRef = useRef({ compact, expanded, zoom });
  sizingRef.current = { compact, expanded, zoom };
  const metricsRef = useRef(onStepMetrics);
  metricsRef.current = onStepMetrics;

  useLayoutEffect(() => {
    const container = host.current;
    if (!container) return;
    if (!cleanSvg) {
      container.textContent = '';
      setHasEmbeddedSay(false);
      return;
    }
    container.innerHTML = cleanSvg;
    const stopEnhance = enhanceSvgStage(container, {
      getStepIndex: () => stepRef.current,
      getSizingOptions: () => sizingRef.current,
      onStepMetrics: metrics => {
        setHasEmbeddedSay(metrics.hasAnySay);
        metricsRef.current?.(metrics);
      },
    });
    const stopPan = expanded ? attachStagePan(container) : () => {};
    return () => {
      stopPan();
      stopEnhance();
    };
  }, [cleanSvg, expanded]);

  useLayoutEffect(() => {
    const container = host.current;
    if (!container || !cleanSvg || stepIndex === null) return;
    const metrics = applyWalkthroughStep(container, stepIndex);
    setHasEmbeddedSay(metrics.hasAnySay);
    metricsRef.current?.(metrics);
  }, [cleanSvg, stepIndex]);

  useLayoutEffect(() => {
    const container = host.current;
    const root = container?.querySelector('svg');
    if (!container || !root) return;
    applySvgSizing(container, root, { compact, expanded, zoom });
  }, [cleanSvg, compact, expanded, zoom]);

  if (!cleanSvg) return <p className="stgt-diagram-fallback">图示未能通过安全校验，正文说明不受影响。</p>;
  return <div
    className={`stgv-stage${compact ? ' stgv-stage-compact' : ''}${expanded ? ' stgv-stage-expanded' : ''}${onZoom ? ' stgv-stage-zoomable' : ''}`}
    data-has-say={hasEmbeddedSay ? 'true' : 'false'}
    role="img"
    aria-label={label || '教学示意图'}
    title={onZoom ? '双击放大细看' : undefined}
    onDoubleClick={onZoom || undefined}
    ref={host}
  />;
}

const RETELL_BADGE = {
  exact: { label: '全部讲对', tone: 'ok' },
  'right-with-gap': { label: '思路对 · 补齐缺口', tone: 'warn' },
  misconception: { label: '已标出误区与修正', tone: 'danger' },
};

function stepZoomLevel(current, delta) {
  const idx = ZOOM_LEVELS.reduce((best, val, i) => (
    Math.abs(val - current) < Math.abs(ZOOM_LEVELS[best] - current) ? i : best
  ), 1);
  return ZOOM_LEVELS[Math.max(0, Math.min(ZOOM_LEVELS.length - 1, idx + delta))];
}

export function DiagramLightbox({ open, onClose, title, zoom = 1, onZoomChange = null, onKeyDown = null, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onClose?.();
    dialog.addEventListener('close', handleClose);
    const stopDismiss = attachDialogLightDismiss(dialog, () => dialog.close());
    return () => {
      stopDismiss();
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  const handleKey = event => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !onZoomChange) return;
    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      onZoomChange(stepZoomLevel(zoom, 1));
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      onZoomChange(stepZoomLevel(zoom, -1));
    } else if (event.key === '0') {
      event.preventDefault();
      onZoomChange(1);
    }
  };

  const handleWheel = event => {
    if (!onZoomChange || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    onZoomChange(stepZoomLevel(zoom, event.deltaY < 0 ? 1 : -1));
  };

  return <dialog
    ref={ref}
    className="stgv-lightbox"
    closedby="any"
    aria-labelledby={titleId}
    onKeyDown={handleKey}
    onWheel={handleWheel}
  >
    {open && <div className="stgv-lightbox-shell">
      <header className="stgv-lightbox-head">
        <h2 id={titleId}>{title}</h2>
        <div className="stgv-lightbox-tools">
          {onZoomChange && <div className="stgv-zoom-controls" role="group" aria-label="缩放图解">
            <button
              type="button"
              className="stgv-zoom-btn"
              aria-label="缩小图解"
              title="缩小 (-)"
              disabled={zoom <= ZOOM_LEVELS[0]}
              onClick={() => onZoomChange(stepZoomLevel(zoom, -1))}
            >−</button>
            <button
              type="button"
              className="stgv-zoom-readout"
              title="点击恢复适应窗口 (0)"
              onClick={() => onZoomChange(1)}
            >{Math.round(zoom * 100)}%</button>
            <button
              type="button"
              className="stgv-zoom-btn"
              aria-label="放大图解"
              title="放大 (+)"
              disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
              onClick={() => onZoomChange(stepZoomLevel(zoom, 1))}
            >+</button>
          </div>}
          <button type="button" className="stgv-lightbox-close" aria-label="关闭大图" onClick={onClose}>
            <CloseIcon/>
          </button>
        </div>
      </header>
      <div className="stgv-lightbox-body">{children}</div>
    </div>}
  </dialog>;
}

export function TeachingVisualCard({
  data,
  identity = '',
  saved = false,
  saving = false,
  onBookmark = null,
  compact = false,
  allowZoom = true,
  expanded = false,
  hideHeader = false,
  zoomOverride = null,
}) {
  useLayoutEffect(() => { ensureTeachingVisualsStyle(); }, []);

  const signature = identity + JSON.stringify(data);
  const totalSteps = data.type === 'walkthrough' ? data.steps.length : (data.items?.length || 0);
  const [selected, setSelected] = useState(() => {
    const cached = choices.get(signature);
    return Number.isInteger(cached) && cached >= 0 && cached < Math.max(1, totalSteps) ? cached : 0;
  });
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [stepMetrics, setStepMetrics] = useState({ hasAnySay: false, hasCurrentSay: false });

  const select = index => {
    const next = Math.max(0, Math.min(Math.max(0, totalSteps - 1), index));
    setSelected(next);
    rememberChoice(signature, next);
  };

  const isSvgVisual = ['draw', 'walkthrough', 'retell'].includes(data.type);
  const canZoom = Boolean(allowZoom && !expanded && isSvgVisual);
  const openZoom = canZoom ? () => { setZoomLevel(1); setZoomOpen(true); } : null;
  const closeZoom = () => { setZoomOpen(false); setZoomLevel(1); };
  const canBookmark = Boolean(onBookmark && isSvgVisual);

  const actions = (canZoom || canBookmark) && <div className="stgv-card-actions">
    {canZoom && <button type="button" className="stgv-action-btn" title="放大细看" onClick={openZoom}>
      <ZoomIcon/><span>放大</span>
    </button>}
    {canBookmark && <button type="button" className="stgv-bookmark" aria-pressed={saved} disabled={saving} title={saved ? '已收进思维模型（点击取消）' : '收进思维模型'} onClick={() => onBookmark(data)}>
      <BookmarkIcon saved={saved}/><span>{saving ? '保存中…' : saved ? '已收藏' : '收藏'}</span>
    </button>}
  </div>;

  const renderInner = (isExpanded = expanded) => {
    const stageZoom = isExpanded ? null : openZoom;
    const activeZoom = isExpanded ? (typeof zoomOverride === 'number' ? zoomOverride : zoomLevel) : 1;
    if (data.type === 'draw') {
      return <>
        <SafeSvgStage svg={data.svg} label={data.alt || data.title} compact={compact && !isExpanded} expanded={isExpanded} zoom={activeZoom} onZoom={stageZoom}/>
        {data.takeaway && <p className="stgv-takeaway"><span className="stgv-takeaway-tag">推一步</span><span>{data.takeaway}</span></p>}
      </>;
    }

    if (data.type === 'walkthrough') {
      const current = data.steps[selected] || data.steps[0];
      const isLast = selected === data.steps.length - 1;
      const hasStaticSay = new RegExp(`\\bdata-say\\s*=\\s*(?:"${selected + 1}"|'${selected + 1}')`).test(data.svg);
      const hasCurrentEmbeddedSay = stepMetrics.hasCurrentSay || hasStaticSay;
      const captionText = current?.detail || (!hasCurrentEmbeddedSay ? current?.say : '');
      return <>
        <SafeSvgStage
          svg={data.svg}
          stepIndex={selected}
          label={data.alt || data.title}
          compact={compact && !isExpanded}
          expanded={isExpanded}
          zoom={activeZoom}
          onZoom={stageZoom}
          onStepMetrics={isExpanded ? null : setStepMetrics}
        />
        {captionText && <p className="stgt-diagram-detail stgv-walk-caption" aria-live="polite">
          <span className="stgv-walk-badge">{selected + 1} / {data.steps.length}</span>
          <span>{current?.label ? <b>{current.label}：</b> : null}{captionText}</span>
        </p>}
        <nav className="stgv-stepper" aria-label="步骤控制">
          <button type="button" className="stgv-step-btn" disabled={selected === 0} onClick={() => select(selected - 1)}>上一步</button>
          <div className="stgv-dots" role="tablist" aria-label="选择步骤">
            {data.steps.map((step, i) => <button key={i} type="button" role="tab" aria-selected={selected === i} className="stgv-dot" title={step.label || step.say || `第 ${i + 1} 步`} aria-label={`第 ${i + 1} 步${step.label ? `：${step.label}` : ''}`} onClick={() => select(i)}/>)}
          </div>
          {isLast ? <button type="button" className="stgv-step-btn stgv-step-replay" title="从第 1 步重新播放" onClick={() => select(0)}>
            <ReplayIcon/><span>重看</span>
          </button> : <button type="button" className="stgv-step-btn stgv-step-next" onClick={() => select(selected + 1)}>下一步</button>}
        </nav>
        {data.takeaway && <p className={`stgv-takeaway${isLast ? ' stgv-takeaway-lit' : ''}`}><span className="stgv-takeaway-tag">推一步</span><span>{data.takeaway}</span></p>}
      </>;
    }

    if (data.type === 'retell') {
      return <>
        {!!data.highlights?.length && <ul className="stgv-highlights" aria-label="复述对照要点">
          {data.highlights.map((line, i) => <li key={i}>{line}</li>)}
        </ul>}
        <div className={`stgv-retell-grid${data.corrected ? ' stgv-retell-pair' : ''}`}>
          <section className="stgv-retell-panel stgv-retell-yours" aria-label={data.yours.title || '你讲的模型'}>
            <header className="stgv-panel-bar">
              <span className="stgv-panel-label"><span className="stgv-dot-mark stgv-dot-danger" aria-hidden="true"/>{data.yours.title || '你讲的模型'}</span>
              <small>按原话还原</small>
            </header>
            <SafeSvgStage svg={data.yours.svg} label={data.yours.alt || data.yours.title} compact={compact && !isExpanded} expanded={isExpanded} zoom={activeZoom} onZoom={stageZoom}/>
          </section>
          {data.corrected && <section className="stgv-retell-panel stgv-retell-corrected" aria-label={data.corrected.title || '修正后的模型'}>
            <header className="stgv-panel-bar">
              <span className="stgv-panel-label"><span className="stgv-dot-mark stgv-dot-ok" aria-hidden="true"/>{data.corrected.title || '修正后的模型'}</span>
              <small>同结构修正</small>
            </header>
            <SafeSvgStage svg={data.corrected.svg} label={data.corrected.alt || data.corrected.title} compact={compact && !isExpanded} expanded={isExpanded} zoom={activeZoom} onZoom={stageZoom}/>
          </section>}
        </div>
        {data.takeaway && <p className="stgv-takeaway stgv-takeaway-lit"><span className="stgv-takeaway-tag">记住这句</span><span>{data.takeaway}</span></p>}
      </>;
    }
    return null;
  };

  const handleWalkthroughKey = event => {
    if (data.type !== 'walkthrough') return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); select(selected - 1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); select(selected + 1); }
    else if (event.key === 'Home') { event.preventDefault(); select(0); }
    else if (event.key === 'End') { event.preventDefault(); select(data.steps.length - 1); }
  };

  if (data.type === 'fallback') {
    return <figure className={`stgt-diagram stgt-diagram-fallback${compact ? ' stgt-diagram-compact' : ''}`} aria-label={data.title}>
      <figcaption className="stgt-diagram-head">
        <div className="stgt-diagram-title-block">
          <div className="stgt-diagram-title-row">
            <strong>{data.title}</strong>
            <span className="stgv-pill stgv-pill-muted" title="这张图没能画出来，先按文字列出要点">文字版</span>
          </div>
          {data.summary && <p>{data.summary}</p>}
        </div>
      </figcaption>
      {!!data.points?.length && <ul className="stgv-fallback-points">
        {data.points.map((point, i) => <li key={i}>{point}</li>)}
      </ul>}
      {data.takeaway && <p className="stgv-takeaway"><span className="stgv-takeaway-tag">推一步</span><span>{data.takeaway}</span></p>}
    </figure>;
  }

  if (data.type === 'draw') {
    return <>
      <figure className={`stgt-diagram stgt-diagram-draw${compact ? ' stgt-diagram-compact' : ''}`} aria-label={data.title}>
        {hideHeader ? (data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>) : <figcaption className="stgt-diagram-head">
          <div className="stgt-diagram-title-block">
            <strong>{data.title}</strong>
            {data.summary && <p>{data.summary}</p>}
          </div>
          {actions}
        </figcaption>}
        {renderInner(expanded)}
      </figure>
      {canZoom && <DiagramLightbox open={zoomOpen} onClose={closeZoom} title={data.title} zoom={zoomLevel} onZoomChange={setZoomLevel}>
        {data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>}
        {renderInner(true)}
      </DiagramLightbox>}
    </>;
  }

  if (data.type === 'walkthrough') {
    const current = data.steps[selected] || data.steps[0];
    return <>
      <figure className={`stgt-diagram stgt-diagram-walkthrough${compact ? ' stgt-diagram-compact' : ''}`} aria-label={data.title} tabIndex={0} onKeyDown={handleWalkthroughKey}>
        {hideHeader ? (data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>) : <figcaption className="stgt-diagram-head">
          <div className="stgt-diagram-title-block">
            <div className="stgt-diagram-title-row">
              <strong>{data.title}</strong>
              <span className="stgv-step-counter">{selected + 1} / {data.steps.length}{current?.label ? ` · ${current.label}` : ''}</span>
            </div>
            {data.summary && <p>{data.summary}</p>}
          </div>
          {actions}
        </figcaption>}
        {renderInner(expanded)}
      </figure>
      {canZoom && <DiagramLightbox
        open={zoomOpen}
        onClose={closeZoom}
        title={`${data.title} · ${selected + 1} / ${data.steps.length}${current?.label ? ` · ${current.label}` : ''}`}
        zoom={zoomLevel}
        onZoomChange={setZoomLevel}
        onKeyDown={handleWalkthroughKey}
      >
        {data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>}
        {renderInner(true)}
      </DiagramLightbox>}
    </>;
  }

  if (data.type === 'retell') {
    const badge = RETELL_BADGE[data.verdict] || RETELL_BADGE['right-with-gap'];
    return <>
      <figure className={`stgt-diagram stgt-diagram-retell${compact ? ' stgt-diagram-compact' : ''}`} aria-label={data.title}>
        {hideHeader ? (data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>) : <figcaption className="stgt-diagram-head">
          <div className="stgt-diagram-title-block">
            <div className="stgt-diagram-title-row">
              <strong>{data.title}</strong>
              <span className={`stgv-pill stgv-pill-${badge.tone}`}><span className={`stgv-dot-mark stgv-dot-${badge.tone}`} aria-hidden="true"/>{badge.label}</span>
            </div>
            {data.summary && <p>{data.summary}</p>}
          </div>
          {actions}
        </figcaption>}
        {renderInner(expanded)}
      </figure>
      {canZoom && <DiagramLightbox open={zoomOpen} onClose={closeZoom} title={data.title} zoom={zoomLevel} onZoomChange={setZoomLevel}>
        {data.summary && <p className="stgv-lightbox-summary">{data.summary}</p>}
        {renderInner(true)}
      </DiagramLightbox>}
    </>;
  }

  if (data.type === 'compare') {
    return <figure className={`stgt-diagram stgt-diagram-compare${compact ? ' stgt-diagram-compact' : ''}`} aria-label={data.title}>
      <figcaption className="stgt-diagram-head">
        <div className="stgt-diagram-title-block">
          <strong>{data.title}</strong>
          {data.summary && <p>{data.summary}</p>}
        </div>
      </figcaption>
      <div className="stgv-compare-wrap">
        <table className="stgv-compare-table">
          <thead>
            <tr>
              <th scope="col" className="stgv-cmp-aspect">{data.aspectHeader || '维度'}</th>
              {data.columns.map((col, i) => <th key={i} scope="col" data-tone={col.tone || ''}>
                <span className="stgv-cmp-col-title">{col.label}</span>
                {col.sub && <span className="stgv-cmp-col-sub">{col.sub}</span>}
              </th>)}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, ri) => <tr key={ri}>
              <th scope="row" className="stgv-cmp-aspect">{row.aspect}</th>
              {row.values.map((val, vi) => <td key={vi}>{val}</td>)}
            </tr>)}
          </tbody>
        </table>
      </div>
      {data.takeaway && <p className="stgv-takeaway"><span className="stgv-takeaway-tag">推一步</span><span>{data.takeaway}</span></p>}
    </figure>;
  }

  const max = Math.max(1, ...data.items.map(item => item.value || 0));
  return <figure className={`stgt-diagram stgt-diagram-${data.type}`} aria-label={data.title}>
    <figcaption className="stgt-diagram-head">
      <div className="stgt-diagram-title-block">
        <div className="stgt-diagram-title-row">
          <strong>{data.title}</strong>
          {data.type === 'bars' && data.unit && <span className="stgv-meta-unit">{data.unit}</span>}
          {data.type === 'steps' && <span className="stgv-step-counter">{selected + 1} / {data.items.length}</span>}
        </div>
        {data.summary && <p>{data.summary}</p>}
      </div>
    </figcaption>
    <div className="stgt-diagram-items" role="group" aria-label="选择查看说明">
      {data.items.map((item, i) => {
        const ratio = data.type === 'bars' ? (item.value / max) * 100 : 0;
        return <button key={i} type="button" aria-pressed={selected === i} onClick={() => select(i)}>
          <span className="stgt-diagram-label">
            {data.type === 'steps' && <span className="stgt-diagram-number">{i + 1}</span>}
            <span>{item.label}</span>
          </span>
          {data.type === 'bars' && <>
            <span className="stgt-diagram-track" aria-hidden="true">
              <span style={{ width: `${ratio > 0 ? Math.max(2.5, ratio) : 0}%` }}/>
            </span>
            <span className="stgt-diagram-value">{item.value}</span>
          </>}
        </button>;
      })}
    </div>
    <p className="stgt-diagram-detail" aria-live="polite">{data.items[selected].detail}</p>
    {data.type === 'steps' && <nav className="stgv-stepper" aria-label="图解步骤">
      <button type="button" className="stgv-step-btn" disabled={selected === 0} onClick={() => select(selected - 1)}>上一步</button>
      <div className="stgv-dots" role="tablist" aria-label="选择步骤">
        {data.items.map((item, i) => <button key={i} type="button" role="tab" aria-selected={selected === i} className="stgv-dot" title={item.label} aria-label={`第 ${i + 1} 步：${item.label}`} onClick={() => select(i)}/>)}
      </div>
      {selected === data.items.length - 1
        ? <button type="button" className="stgv-step-btn stgv-step-replay" onClick={() => select(0)}><ReplayIcon/><span>重看</span></button>
        : <button type="button" className="stgv-step-btn stgv-step-next" onClick={() => select(selected + 1)}>下一步</button>}
    </nav>}
    {data.source && <small className="stgt-diagram-source">{data.source}</small>}
  </figure>;
}

export function TeachingVisuals({ turn, seq, sessionId, api = null, resolveWorkspaceId = null, onModelChange = null }) {
  const surface = useRef(null);
  const closing = turn?.data?.get('turn-tail')?.closing;
  const text = closing?.blocks?.filter(block => block.kind === 'text').map(block => block.text).join('\n') || '';
  // json / mermaid fences only count as visuals in learning (tutor) sessions.
  const tutor = Boolean(resolveWorkspaceId?.(sessionId));
  const diagrams = useMemo(() => extractTeachingVisuals(text, { chat: true, final: true, tutor }), [text, tutor]);
  const hasMarker = useMemo(() => /<!--[ \t]*stg[-_ ]?visual\b/i.test(text), [text]);
  const [savedMap, setSavedMap] = useState({});
  const [savingKey, setSavingKey] = useState('');
  const [bookmarkError, setBookmarkError] = useState('');

  useLayoutEffect(() => {
    if ((!diagrams.length && !hasMarker) || !surface.current) return;
    ensureTeachingVisualsStyle(surface.current.ownerDocument);
    const row = surface.current.closest('[data-chat-flow-kind="turn-tail"]');
    const previous = row?.previousElementSibling;
    if (previous?.dataset.chatFlowKind !== 'assistant-step' || previous.dataset.chatTurn !== row.dataset.chatTurn) return;
    // Markers whose card renders below disappear from the answer; one that
    // cannot render is shown as written instead of a lingering placeholder.
    const walker = previous.ownerDocument.createTreeWalker(previous, NodeFilter.SHOW_TEXT);
    const undo = [];
    while (walker.nextNode()) {
      const revert = finalizeTextNode(walker.currentNode);
      if (revert) undo.push(revert);
    }
    return () => undo.forEach(revert => revert());
  }, [text, diagrams.length, hasMarker]);

  useEffect(() => { setBookmarkError(''); }, [sessionId, seq]);

  async function toggleBookmark(data, key) {
    if (!api?.saveModel || !resolveWorkspaceId) return;
    const workspaceId = resolveWorkspaceId(sessionId);
    if (!workspaceId) { setBookmarkError('当前会话未绑定学习空间，暂无法收藏模型。'); return; }
    const payload = visualBookmarkPayload(data);
    if (!payload) return;
    setSavingKey(key); setBookmarkError('');
    try {
      const existingId = savedMap[key];
      if (existingId && api.deleteModel) {
        await api.deleteModel({ workspaceId, id: existingId });
        setSavedMap(prev => { const next = { ...prev }; delete next[key]; return next; });
      } else {
        const result = await api.saveModel({ workspaceId, model: payload });
        setSavedMap(prev => ({ ...prev, [key]: result?.item?.id || 'saved' }));
      }
      onModelChange?.(workspaceId);
    } catch (error) {
      setBookmarkError(error?.message || '收藏思维模型失败，请重试。');
    } finally {
      setSavingKey('');
    }
  }

  if (!diagrams.length) return hasMarker ? <div ref={surface} hidden/> : null;
  const canPersist = Boolean(api?.saveModel && resolveWorkspaceId?.(sessionId));
  return <div className="stgt-diagrams" ref={surface}>
    {bookmarkError && <p className="stgv-error" role="alert">{bookmarkError}</p>}
    {diagrams.map((data, i) => {
      const key = `${sessionId}:${seq}:${i}:`;
      return <TeachingVisualCard
        key={JSON.stringify(data)}
        data={data}
        identity={key}
        saved={Boolean(savedMap[key])}
        saving={savingKey === key}
        onBookmark={canPersist ? item => void toggleBookmark(item, key) : null}
      />;
    })}
  </div>;
}

export const teachingVisualsCSS = `
/* Warm Editorial Visual Token Matrix — WCAG >= 4.5:1 text contrast on all surfaces */
.stgt-diagram,.stgv-lightbox{
  --ink-heading:var(--stg-ink-heading,var(--stgw-heading,#191816));
  --ink:var(--stg-ink,var(--stgw-reader-ink,var(--stgw-ink,var(--dsw-alias-label-primary,#32312d))));
  --ink-2:var(--stg-ink-muted,var(--stgw-muted,var(--dsw-alias-label-secondary,#625f57)));
  --ink-3:var(--stg-ink-faint,var(--stgw-faint,#837f75));
  --rule:var(--stg-hair,var(--stgw-line,var(--dsw-alias-border-l3,#e5e1d7)));
  --rule-strong:var(--stg-hair-strong,#d3cec2);
  --sheet:var(--stg-s1,var(--stgw-reader-paper,var(--stgw-paper,var(--dsw-alias-bg-base,#fcfbf8))));
  --paper:var(--stg-s2,var(--stgw-soft,var(--stgw-canvas,#f4f2ec)));
  --code-bg:var(--stg-code-bg,var(--stgw-sample-bg,#f2efe7));

  --accent:var(--stg-accent,var(--stgw-accent,#c45d3b));
  --accent-text:var(--stg-accent-text,#9e4122);
  --accent-soft:color-mix(in srgb,var(--accent) 10%,var(--sheet));
  --accent-ink:var(--stg-accent-on,#fffcf9);

  --marker:#d9a432;
  --marker-soft:color-mix(in srgb,var(--marker) 16%,var(--sheet));
  --marker-ink:#362900;

  --ok:var(--stg-ok,#2e6b52);
  --ok-text:#235742;
  --ok-soft:color-mix(in srgb,var(--ok) 11%,var(--sheet));

  --warn:var(--stg-warn,#a3601d);
  --warn-text:#854c13;
  --warn-soft:color-mix(in srgb,var(--warn) 11%,var(--sheet));

  --danger:var(--stg-danger,#bc4242);
  --danger-text:#9c3030;
  --danger-soft:color-mix(in srgb,var(--danger) 10%,var(--sheet));

  --r-contains:#2c5d82;
  --r-contains-text:#214b6b;
  --r-contains-soft:color-mix(in srgb,var(--r-contains) 10%,var(--sheet));

  --r-isa:#4e5c86;
  --r-isa-text:#3b486e;
  --r-isa-soft:color-mix(in srgb,var(--r-isa) 10%,var(--sheet));

  --r-needs:#1b737c;
  --r-needs-text:#145b63;
  --r-needs-soft:color-mix(in srgb,var(--r-needs) 10%,var(--sheet));

  --r-causes:var(--warn);
  --r-causes-soft:var(--warn-soft);
  --r-contrast:var(--danger);
  --r-contrast-soft:var(--danger-soft);
  --r-extends:var(--ok);
  --r-extends-soft:var(--ok-soft);
  --r-example:#726e64;
  --r-example-soft:color-mix(in srgb,var(--r-example) 11%,var(--sheet));
  --stgv-dot-tint:rgba(25,24,22,.075);
}
html[data-stg-palette=classic] .stgt-diagram,
html[data-stg-palette=classic] .stgv-lightbox{
  --ink-heading:var(--stg-ink-heading,#22272f);
  --ink:var(--stg-ink,#343a43);--ink-2:var(--stg-ink-muted,#606a76);--ink-3:var(--stg-ink-faint,#7a8491);
  --rule:var(--stg-hair,#e2e6ec);--rule-strong:var(--stg-hair-strong,#c7cfd9);
  --sheet:var(--stg-s1,#ffffff);--paper:var(--stg-s2,#f5f6f8);--code-bg:var(--stg-code-bg,#f4f6f9);
  --accent:var(--stg-accent,#3b4554);--accent-text:var(--stg-accent-text,#2b3340);
  --accent-soft:color-mix(in srgb,var(--accent) 9%,var(--sheet));--accent-ink:var(--stg-accent-on,#ffffff);
  --ok:var(--stg-ok,#2f6e54);--ok-text:#235742;
  --r-contains:#2a5a96;--r-contains-text:#1e487a;--r-isa:#4d5a7e;--r-isa-text:#3b4666;--r-needs:#18737e;--r-needs-text:#115b64;
  --stgv-dot-tint:rgba(32,38,48,.075);
}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgt-diagram,
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgv-lightbox,
.stgw-dark .stgt-diagram,
.stgw-dark .stgv-lightbox{
  --ink-heading:var(--stg-ink-heading,#eeeae2);
  --ink:var(--stg-ink,#d4d0c7);--ink-2:var(--stg-ink-muted,#a29e94);--ink-3:var(--stg-ink-faint,#807c72);
  --rule:var(--stg-hair,#2a2925);--rule-strong:var(--stg-hair-strong,#3d3b34);
  --sheet:var(--stg-s1,#151513);--paper:var(--stg-s2,#1c1b18);--code-bg:var(--stg-code-bg,#1e1d1a);

  --accent:var(--stg-accent,#cf6c4a);--accent-text:#f0a287;
  --accent-soft:color-mix(in srgb,var(--accent) 16%,var(--sheet));--accent-ink:var(--stg-accent-on,#fffaf7);

  --marker:#d6a452;--marker-soft:color-mix(in srgb,var(--marker) 18%,var(--sheet));--marker-ink:#1c1606;

  --ok:var(--stg-ok,#74b596);--ok-text:#93cfb2;--ok-soft:color-mix(in srgb,var(--ok) 15%,var(--sheet));
  --warn:var(--stg-warn,#deb070);--warn-text:#ecc58d;--warn-soft:color-mix(in srgb,var(--warn) 15%,var(--sheet));
  --danger:var(--stg-danger,#eb8686);--danger-text:#f4a2a2;--danger-soft:color-mix(in srgb,var(--danger) 15%,var(--sheet));

  --r-contains:#7db2de;--r-contains-text:#9ac7ec;--r-contains-soft:color-mix(in srgb,var(--r-contains) 15%,var(--sheet));
  --r-isa:#95a4cf;--r-isa-text:#b2bfe4;--r-isa-soft:color-mix(in srgb,var(--r-isa) 15%,var(--sheet));
  --r-needs:#69c0c9;--r-needs-text:#8bd5dc;--r-needs-soft:color-mix(in srgb,var(--r-needs) 15%,var(--sheet));
  --r-causes:var(--warn);--r-causes-soft:var(--warn-soft);
  --r-contrast:var(--danger);--r-contrast-soft:var(--danger-soft);
  --r-extends:var(--ok);--r-extends-soft:var(--ok-soft);
  --r-example:#9a968c;--r-example-soft:color-mix(in srgb,var(--r-example) 15%,var(--sheet));
  --stgv-dot-tint:rgba(255,250,240,.065);
}
html[data-stg-palette=classic]:is([data-theme=dark],[data-app-theme=dark],[data-ds-dark-theme]) .stgt-diagram,
html[data-stg-palette=classic]:is([data-theme=dark],[data-app-theme=dark],[data-ds-dark-theme]) .stgv-lightbox,
html[data-stg-palette=classic] body[data-ds-dark-theme] .stgt-diagram,
html[data-stg-palette=classic] body[data-ds-dark-theme] .stgv-lightbox{
  --ink-heading:var(--stg-ink-heading,#eef2f8);
  --ink:var(--stg-ink,#c9d2df);--ink-2:var(--stg-ink-muted,#9aa9bf);--ink-3:var(--stg-ink-faint,#7d8da3);
  --rule:var(--stg-hair,#2e3848);--rule-strong:var(--stg-hair-strong,#46566c);
  --sheet:var(--stg-s1,#1a202a);--paper:var(--stg-s2,#222a36);--code-bg:var(--stg-code-bg,#202833);
  --accent:var(--stg-accent,#829ab8);--accent-text:#b6cae3;
  --accent-soft:color-mix(in srgb,var(--accent) 16%,var(--sheet));--accent-ink:var(--stg-accent-on,#11161e);
  --r-contains:#82b8ec;--r-contains-text:#a2cef5;--r-isa:#9baad4;--r-isa-text:#b7c3e6;--r-needs:#6dc8d2;--r-needs-text:#8edae2;
  --stgv-dot-tint:rgba(226,236,248,.065);
}

/* Card shell: 1-level micro-contrast lift, concentric radii (14px outer -> 9px inner stage) */
.stgt-diagram{
  container-type:inline-size;
  contain:style layout;
  width:100%;box-sizing:border-box;
  margin:16px 0;min-width:0;padding:14px 16px 14px;border:0;border-radius:14px;
  color:var(--ink);background:var(--paper);font:inherit;overflow-wrap:anywhere;
  box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(25,24,22,.055))
}
.stgt-diagram:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.stgt-diagram-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px 14px;margin-bottom:10px}
.stgt-diagram-title-block{min-width:0;flex:1}
.stgt-diagram-title-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.stgt-diagram strong{display:block;font-size:14.5px;font-weight:600;letter-spacing:-.015em;line-height:1.4;color:var(--ink-heading)}
.stgt-diagram p{line-height:1.6;font-size:13px;margin:3px 0 0;color:var(--ink-2);text-wrap:pretty}
.stgv-step-counter,.stgv-meta-unit{font-size:11.5px;font-weight:500;color:var(--ink-3);font-variant-numeric:tabular-nums;white-space:nowrap}
.stgv-card-actions{display:inline-flex;align-items:center;gap:2px;flex-shrink:0;margin-top:-2px}
@container (max-width:440px){
  .stgt-diagram{padding:12px 12px 12px}
  .stgt-diagram-head{flex-direction:column;gap:6px}
  .stgv-card-actions{width:100%;justify-content:flex-end;margin-top:0}
}
.stgv-bookmark,.stgv-action-btn{
  display:inline-flex;align-items:center;gap:5px;flex-shrink:0;height:26px;padding:0 8px;
  border:0;border-radius:7px;background:transparent;color:var(--ink-2);
  font-family:inherit;font-weight:500;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;
  transition:background-color .14s ease,color .14s ease,transform .1s ease-out
}
.stgv-bookmark svg,.stgv-action-btn svg,.stgv-step-replay svg{vertical-align:-.125em}
.stgv-bookmark:hover:not(:disabled),.stgv-action-btn:hover:not(:disabled){background:var(--stg-s3,rgba(25,24,22,.06));color:var(--ink-heading)}
.stgv-bookmark:active:not(:disabled),.stgv-action-btn:active:not(:disabled),.stgv-step-btn:active:not(:disabled){transform:scale(.97)}
.stgv-bookmark[aria-pressed=true]{background:var(--accent-soft);color:var(--accent-text)}
.stgv-bookmark:disabled{opacity:.45;cursor:default}

/* Editorial drafting stage with radial-masked micro-dot ground */
.stgv-stage{
  position:relative;margin:8px 0 0;padding:14px 12px;border-radius:9px;
  background-color:var(--sheet);
  box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(25,24,22,.05));
  overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:var(--rule-strong) transparent
}
.stgv-stage::before{
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background-image:radial-gradient(circle,var(--stgv-dot-tint) 0.9px,transparent 1.15px);
  background-size:16px 16px;background-position:center;
  -webkit-mask-image:radial-gradient(ellipse 74% 72% at 50% 50%,#000 35%,transparent 100%);
  mask-image:radial-gradient(ellipse 74% 72% at 50% 50%,#000 35%,transparent 100%)
}
.stgv-stage-compact{padding:10px 8px}
.stgv-stage-expanded{padding:20px 18px;overflow:auto;max-height:min(66vh,640px)}
.stgv-stage-zoomable{cursor:zoom-in}
.stgv-stage[data-zoomed=true]{cursor:grab;user-select:none}
.stgv-stage[data-panning=true]{cursor:grabbing}
.stgv-stage[data-scrollable=true]:not(.stgv-stage-expanded){padding-bottom:28px}
.stgv-stage[data-scrollable=true]:not(.stgv-stage-expanded)::after{
  content:"↔ 滑动查看全景，或点「放大」";position:sticky;left:0;display:block;width:max-content;margin:8px auto -20px;
  padding:2px 9px;border-radius:999px;background:var(--paper);color:var(--ink-3);font-size:11px;line-height:1.45;pointer-events:none
}
/* Default ink lives on <svg> (never on svg text) so SVG presentation attributes
   such as fill="var(--accent)" or <g fill="var(--ok)"> always render in color. */
.stgv-stage svg{
  position:relative;z-index:1;display:block;width:100%;height:auto;margin:0 auto;overflow:visible;
  fill:var(--ink);color:var(--ink);
  shape-rendering:geometricPrecision;text-rendering:geometricPrecision;
  font-family:"Segoe UI Variable Text","Noto Sans SC","Microsoft YaHei UI","PingFang SC",system-ui,sans-serif
}
.stgv-stage svg path,.stgv-stage svg line,.stgv-stage svg polyline{stroke-linecap:round;stroke-linejoin:round}
.stgv-stage svg[data-stgv-measure="1"] :is(.stgv-off,.stgv-said-hide,.stgv-said-dim){opacity:1!important;visibility:visible!important;transition:none!important}
.stgv-stage [data-step],.stgv-stage [data-say]{transition:opacity 240ms cubic-bezier(.22,1,.36,1)}
.stgv-stage .stgv-off,.stgv-stage .stgv-said-hide{opacity:0;visibility:hidden;pointer-events:none;transition:none}
.stgv-stage .stgv-said-dim{opacity:.44;visibility:visible}
.stgv-stage .stgv-now{opacity:1;visibility:visible}

.stgv-walk-caption{
  display:flex;align-items:baseline;gap:8px;padding:9px 12px!important;border:0!important;
  border-radius:8px;background:var(--sheet);margin:8px 0 0!important;
  color:var(--ink)!important;font-size:13px!important;line-height:1.6!important
}
.stgv-walk-badge{flex-shrink:0;font-size:11.5px;font-weight:600;color:var(--accent-text);font-variant-numeric:tabular-nums}
.stgv-stepper{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding-top:10px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06))}
.stgv-step-btn{
  display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 11px;border:0;border-radius:7px;
  background:transparent;color:var(--ink-2);font-family:inherit;font-weight:500;font-size:12px;line-height:1;cursor:pointer;
  transition:background-color .14s ease,color .14s ease,transform .1s ease-out
}
.stgv-step-btn:hover:not(:disabled){background:var(--stg-s3,rgba(25,24,22,.06));color:var(--ink-heading)}
.stgv-step-next:not(:disabled){background:var(--accent);color:var(--accent-ink)}
.stgv-step-next:hover:not(:disabled){background:var(--stg-accent-hover,var(--accent));color:var(--accent-ink)}
.stgv-step-replay{background:var(--accent-soft);color:var(--accent-text)}
.stgv-step-replay:hover{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent-text)}
.stgv-step-btn:disabled{background:transparent;color:var(--ink-3);opacity:.45;cursor:default}
.stgv-dots{display:flex;align-items:center;justify-content:center;gap:6px;flex:1;flex-wrap:wrap}
.stgv-dot{width:6px;height:6px;padding:0;border:0;border-radius:999px;background:var(--rule-strong);cursor:pointer;transition:width .2s cubic-bezier(.22,1,.36,1),background-color .14s}
.stgv-dot[aria-selected=true]{width:20px;background:var(--accent)}

/* Quiet editorial takeaway footer — zero thick colored left stripe */
.stgv-takeaway{
  display:flex;align-items:baseline;gap:8px;margin:10px 0 0!important;padding:10px 2px 0;
  border:0;border-radius:0;background:transparent;
  box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06));
  color:var(--ink)!important;font-size:12.5px!important;line-height:1.65!important;text-wrap:pretty;
  transition:background-color .22s ease,padding .22s ease
}
.stgv-takeaway-lit{
  padding:9px 11px;border-radius:8px;box-shadow:none;
  background:color-mix(in srgb,var(--accent) 7%,var(--sheet))
}
.stgv-takeaway-tag{flex-shrink:0;color:var(--accent-text);font-size:11.5px;font-weight:600;white-space:nowrap}

.stgv-dot-mark{display:inline-block;width:6px;height:6px;border-radius:50%;flex-shrink:0;background:var(--accent)}
.stgv-dot-ok{background:var(--ok)}
.stgv-dot-warn{background:var(--warn)}
.stgv-dot-danger{background:var(--danger)}
.stgv-pill{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;white-space:nowrap}
.stgv-pill-ok{color:var(--ok-text)}
.stgv-pill-warn{color:var(--warn-text)}
.stgv-pill-danger{color:var(--danger-text)}
.stgv-pill-muted{color:var(--ink-3);font-weight:500}
.stgt-diagram ul.stgv-fallback-points{margin:4px 0 8px!important;padding:0 0 0 18px!important;display:flex;flex-direction:column;gap:3px}
.stgt-diagram ul.stgv-fallback-points li{margin:0!important;font-size:13px;line-height:1.6;color:var(--ink)}

.stgt-diagram ul.stgv-highlights,.stgv-lightbox ul.stgv-highlights{margin:8px 0 10px!important;padding:0!important;list-style:none!important;display:flex;flex-direction:column;gap:4px}
.stgt-diagram ul.stgv-highlights li,.stgv-lightbox ul.stgv-highlights li{margin:0!important;font-size:12.5px;line-height:1.55;padding:5px 10px!important;border-radius:7px;background:var(--sheet);color:var(--ink)}
.stgv-retell-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:8px}
@container (min-width:560px){
  .stgv-retell-pair{grid-template-columns:repeat(2,minmax(0,1fr))}
}
.stgv-retell-panel{
  border:0;border-radius:9px;padding:10px 12px 8px;background:var(--sheet);
  box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(25,24,22,.05));
  min-width:0;display:flex;flex-direction:column
}
.stgv-panel-bar{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;font-size:12.5px;font-weight:600;color:var(--ink-heading)}
.stgv-panel-label{display:inline-flex;align-items:center;gap:6px}
.stgv-panel-bar small{font-size:11px;font-weight:400;color:var(--ink-3)}
.stgv-retell-panel .stgv-stage{margin:4px 0 0;background:transparent;box-shadow:none;padding:4px 2px;flex:1;display:flex;align-items:center}
.stgv-retell-panel .stgv-stage::before{display:none}

/* Compare matrix visual */
.stgv-compare-wrap{margin-top:8px;border-radius:9px;background:var(--sheet);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(25,24,22,.05));overflow-x:auto}
.stgv-compare-table{width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.6}
.stgv-compare-table th,.stgv-compare-table td{padding:9px 12px;text-align:left;vertical-align:top;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06))}
.stgv-compare-table tbody tr:last-child :is(th,td){box-shadow:none}
.stgv-compare-table thead th{background:color-mix(in srgb,var(--paper) 65%,var(--sheet));color:var(--ink-heading);font-weight:600}
.stgv-compare-table thead th[data-tone=accent] .stgv-cmp-col-title{color:var(--accent-text)}
.stgv-compare-table thead th[data-tone=info] .stgv-cmp-col-title{color:var(--r-contains-text)}
.stgv-compare-table thead th[data-tone=ok] .stgv-cmp-col-title{color:var(--ok-text)}
.stgv-compare-table thead th[data-tone=warn] .stgv-cmp-col-title{color:var(--warn-text)}
.stgv-compare-table thead th[data-tone=danger] .stgv-cmp-col-title{color:var(--danger-text)}
.stgv-compare-table thead th[data-tone=teal] .stgv-cmp-col-title{color:var(--r-needs-text)}
.stgv-cmp-col-title{display:block;font-weight:600}
.stgv-cmp-col-sub{display:block;font-size:11px;font-weight:400;color:var(--ink-3);margin-top:1px}
.stgv-cmp-aspect{width:24%;min-width:86px;color:var(--ink-2)!important;font-weight:500!important;white-space:nowrap}

/* Lightbox modal — translucent scrim, scroll containment, interactive zoom */
.stgv-lightbox{
  padding:0;border:0;border-radius:18px;
  width:min(1040px,calc(100vw - 32px));max-height:calc(100vh - 40px);
  background:var(--paper);color:var(--ink);
  box-shadow:var(--stg-dialog-shadow,0 0 0 1px rgba(25,24,22,.08),0 24px 64px rgba(15,23,42,.24));
  overflow:hidden;font:inherit
}
.stgv-lightbox[open]{animation:stg-sheet var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards}
.stgv-lightbox:modal{overscroll-behavior:contain}
.stgv-lightbox::backdrop{background:var(--stg-scrim,rgba(20,18,16,.48));backdrop-filter:blur(10px);overflow:hidden;overscroll-behavior:contain;animation:stg-scrim var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgv-lightbox-shell{display:flex;flex-direction:column;max-height:calc(100vh - 40px)}
.stgv-lightbox-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;background:var(--sheet);box-shadow:inset 0 -1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06))}
.stgv-lightbox-head h2{margin:0;min-width:0;font-size:15px;font-weight:600;letter-spacing:-.015em;color:var(--ink-heading);font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgv-lightbox-tools{display:inline-flex;align-items:center;gap:8px;flex-shrink:0}
.stgv-zoom-controls{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;background:var(--paper)}
.stgv-zoom-btn,.stgv-zoom-readout{border:0;border-radius:6px;background:transparent;color:var(--ink-2);font-family:inherit;font-weight:500;font-size:12px;line-height:1;cursor:pointer;height:24px;display:inline-grid;place-items:center;transition:background-color .14s,color .14s}
.stgv-zoom-btn{width:24px;padding:0;font-size:14px}
.stgv-zoom-readout{padding:0 7px;min-width:44px;font-variant-numeric:tabular-nums}
.stgv-zoom-btn:hover:not(:disabled),.stgv-zoom-readout:hover{background:var(--stg-s3,rgba(25,24,22,.07));color:var(--ink-heading)}
.stgv-zoom-btn:disabled{opacity:.38;cursor:default}
.stgv-lightbox-close{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:7px;background:transparent;color:var(--ink-2);cursor:pointer}
.stgv-lightbox-close:hover{background:var(--stg-s3,rgba(25,24,22,.07));color:var(--ink-heading)}
.stgv-lightbox-body{container-type:inline-size;padding:14px 18px 20px;overflow-y:auto;overscroll-behavior:contain}
.stgv-lightbox-summary{margin:0 0 10px;font-size:13px;line-height:1.6;color:var(--ink-2);text-wrap:pretty}

/* Structured bars & steps cards */
.stgv-error{font-size:12px;color:var(--danger-text);margin:6px 0}
.stgt-diagram-fallback{font-size:12px;color:var(--ink-2);padding:10px 12px;border:1px dashed var(--rule-strong);border-radius:8px;background:var(--sheet)}
.stgt-diagram-items{display:grid;gap:5px;margin-top:10px}
.stgt-diagram .stgt-diagram-items button{
  font:inherit;font-size:13px;color:var(--ink);cursor:pointer;border:0;
  background:var(--sheet);border-radius:8px;padding:9px 12px;text-align:left;min-width:0;
  overflow-wrap:anywhere;transition:background-color .14s,box-shadow .14s
}
.stgt-diagram .stgt-diagram-items button:hover{background:color-mix(in srgb,var(--accent) 5%,var(--sheet))}
.stgt-diagram-items>button{display:grid;grid-template-columns:minmax(96px,1.15fr) minmax(80px,1.6fr) auto;align-items:center;gap:10px}
.stgt-diagram-steps .stgt-diagram-items>button{display:flex;align-items:baseline;gap:8px}
@container (max-width:440px){
  .stgt-diagram-bars .stgt-diagram-items>button{grid-template-columns:minmax(0,1fr) auto;row-gap:6px}
  .stgt-diagram-bars .stgt-diagram-track{grid-column:1 / -1;order:3}
}
.stgt-diagram-items>button[aria-pressed=true]{background:var(--accent-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 32%,transparent)}
.stgt-diagram button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.stgt-diagram-label{display:flex;gap:8px;align-items:baseline;min-width:0;font-weight:500;color:var(--ink-heading)}
.stgt-diagram-number{display:inline-grid;place-items:center;width:18px;height:18px;flex-shrink:0;border-radius:50%;background:var(--paper);font-size:11px;font-weight:600;color:var(--ink-2);font-variant-numeric:tabular-nums}
.stgt-diagram-items>button[aria-pressed=true] .stgt-diagram-number{background:var(--accent);color:var(--accent-ink)}
.stgt-diagram-track{height:6px;background:color-mix(in srgb,var(--rule-strong) 55%,transparent);border-radius:999px;overflow:hidden}
.stgt-diagram-track>span{display:block;height:100%;border-radius:999px;background:var(--accent);transition:width .24s cubic-bezier(.22,1,.36,1)}
.stgt-diagram-value{font-size:12.5px;font-weight:600;color:var(--ink-2);font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
.stgt-diagram-items>button[aria-pressed=true] .stgt-diagram-value{color:var(--accent-text)}
.stgt-diagram .stgt-diagram-detail{padding:9px 12px;border:0;border-radius:8px;background:var(--sheet);margin:8px 0 0;color:var(--ink);font-size:12.5px;line-height:1.65}
.stgt-diagram-source{display:block;margin-top:8px;font-size:11px;color:var(--ink-3)}
.stgt-diagram small{font-size:11px;color:var(--ink-3)}

/* Dark-mode optical irradiation compensation on diagram text */
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgt-diagram strong,
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgv-lightbox-head h2{font-weight:550}
@media(prefers-reduced-motion:reduce){.stgv-stage [data-step],.stgv-stage [data-say],.stgv-dot,.stgt-diagram-track>span,.stgv-takeaway{transition:none!important}}
@media(prefers-reduced-transparency:reduce){.stgv-lightbox::backdrop{backdrop-filter:none;background:rgba(20,18,16,.72)}}
@media(forced-colors:active){.stgt-diagram,.stgv-retell-panel,.stgv-step-btn{border:1px solid CanvasText}.stgv-stage::before{display:none}.stgv-dot[aria-selected=true]{background:Highlight}}
`;
