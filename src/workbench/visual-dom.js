import DOMPurify from 'dompurify';
import { sanitizeVisualSvg } from '../svg-sanitize.js';
import { ensureTeachingVisualsStyle, visualBookmarkPayload } from './TeachingVisuals.jsx';
import {
  ZOOM_LEVELS,
  applySvgSizing,
  applyWalkthroughStep,
  attachDialogLightDismiss,
  attachStagePan,
  enhanceSvgStage,
} from './visual-runtime.js';

let uid = 0;

const ICON_SVG = {
  zoom: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
  bookmark: '<svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z"/><path d="M12 7.5v5M9.5 10h5"/></svg>',
  bookmarked: '<svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z"/></svg>',
  replay: '<svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
};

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

function buildStage(doc, svgRaw, prefix, alt, {
  compact = false,
  expanded = false,
  onZoom = null,
  getStepIndex = null,
  getZoom = () => 1,
  onStepMetrics = null,
  cleanups = [],
} = {}) {
  const stage = doc.createElement('div');
  stage.className = `stgv-stage${compact ? ' stgv-stage-compact' : ''}${expanded ? ' stgv-stage-expanded' : ''}${onZoom ? ' stgv-stage-zoomable' : ''}`;
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', alt || '教学示意图');
  if (onZoom) {
    stage.title = '双击放大细看';
    stage.addEventListener('dblclick', onZoom);
  }
  const clean = sanitizeVisualSvg(svgRaw, `${prefix}-`, DOMPurify);
  if (!clean) {
    const p = doc.createElement('p');
    p.className = 'stgt-diagram-fallback';
    p.textContent = '图示未能通过安全校验，正文说明不受影响。';
    stage.append(p);
    return stage;
  }
  stage.innerHTML = clean;
  cleanups.push(enhanceSvgStage(stage, {
    getStepIndex,
    getSizingOptions: () => ({ compact, expanded, zoom: getZoom() }),
    onStepMetrics,
  }));
  if (expanded) cleanups.push(attachStagePan(stage));
  return stage;
}

function openVisualLightbox(doc, data, { initialStep = 0, onStepSync = null } = {}) {
  ensureTeachingVisualsStyle(doc);
  const dialog = doc.createElement('dialog');
  dialog.className = 'stgv-lightbox';
  dialog.setAttribute('closedby', 'any');
  const cleanups = [];
  let zoom = 1;
  const stages = [];

  const shell = doc.createElement('div');
  shell.className = 'stgv-lightbox-shell';

  const head = doc.createElement('header');
  head.className = 'stgv-lightbox-head';
  const heading = doc.createElement('h2');
  heading.textContent = data.title;

  const tools = doc.createElement('div');
  tools.className = 'stgv-lightbox-tools';

  const zoomGroup = doc.createElement('div');
  zoomGroup.className = 'stgv-zoom-controls';
  zoomGroup.setAttribute('role', 'group');
  zoomGroup.setAttribute('aria-label', '缩放图解');

  const zoomOut = doc.createElement('button');
  zoomOut.type = 'button';
  zoomOut.className = 'stgv-zoom-btn';
  zoomOut.setAttribute('aria-label', '缩小图解');
  zoomOut.title = '缩小 (-)';
  zoomOut.textContent = '−';

  const zoomReadout = doc.createElement('button');
  zoomReadout.type = 'button';
  zoomReadout.className = 'stgv-zoom-readout';
  zoomReadout.title = '点击恢复适应窗口 (0)';
  zoomReadout.textContent = '100%';

  const zoomIn = doc.createElement('button');
  zoomIn.type = 'button';
  zoomIn.className = 'stgv-zoom-btn';
  zoomIn.setAttribute('aria-label', '放大图解');
  zoomIn.title = '放大 (+)';
  zoomIn.textContent = '+';

  const paintZoom = nextZoom => {
    zoom = nextZoom;
    zoomReadout.textContent = `${Math.round(zoom * 100)}%`;
    zoomOut.disabled = zoom <= ZOOM_LEVELS[0];
    zoomIn.disabled = zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1];
    for (const st of stages) {
      const svg = st.querySelector('svg');
      if (svg) applySvgSizing(st, svg, { expanded: true, zoom });
    }
  };
  zoomOut.addEventListener('click', () => paintZoom(stepZoomLevel(zoom, -1)));
  zoomIn.addEventListener('click', () => paintZoom(stepZoomLevel(zoom, 1)));
  zoomReadout.addEventListener('click', () => paintZoom(1));
  zoomGroup.append(zoomOut, zoomReadout, zoomIn);

  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'stgv-lightbox-close';
  closeBtn.setAttribute('aria-label', '关闭大图');
  closeBtn.innerHTML = ICON_SVG.close;
  closeBtn.addEventListener('click', () => dialog.close());

  tools.append(zoomGroup, closeBtn);
  head.append(heading, tools);

  const body = doc.createElement('div');
  body.className = 'stgv-lightbox-body';
  if (data.summary) {
    const summary = doc.createElement('p');
    summary.className = 'stgv-lightbox-summary';
    summary.textContent = data.summary;
    body.append(summary);
  }

  let takeawayEl = null;
  const prefix = `stgdvz${++uid}`;
  if (data.type === 'draw') {
    const stage = buildStage(doc, data.svg, prefix, data.alt || data.summary || data.title, { expanded: true, getZoom: () => zoom, cleanups });
    stages.push(stage);
    body.append(stage);
  } else if (data.type === 'walkthrough') {
    let idx = initialStep;
    const total = data.steps.length;
    const sayLine = doc.createElement('p');
    sayLine.className = 'stgt-diagram-detail stgv-walk-caption';
    sayLine.setAttribute('aria-live', 'polite');
    const sayBadge = doc.createElement('span');
    sayBadge.className = 'stgv-walk-badge';
    const sayBody = doc.createElement('span');
    sayLine.append(sayBadge, sayBody);

    const stage = buildStage(doc, data.svg, prefix, data.alt || data.summary || data.title, {
      expanded: true,
      getStepIndex: () => idx,
      getZoom: () => zoom,
      cleanups,
    });
    stages.push(stage);
    body.append(stage, sayLine);

    const nav = doc.createElement('nav');
    nav.className = 'stgv-stepper';
    nav.setAttribute('aria-label', '步骤控制');
    const prev = doc.createElement('button');
    prev.type = 'button';
    prev.className = 'stgv-step-btn';
    prev.textContent = '上一步';
    const dots = doc.createElement('div');
    dots.className = 'stgv-dots';
    dots.setAttribute('role', 'tablist');
    const dotEls = data.steps.map((s, i) => {
      const d = doc.createElement('button');
      d.type = 'button';
      d.className = 'stgv-dot';
      d.setAttribute('role', 'tab');
      d.title = s.label || s.say || `第 ${i + 1} 步`;
      d.setAttribute('aria-label', `第 ${i + 1} 步${s.label ? `：${s.label}` : ''}`);
      d.addEventListener('click', () => { idx = i; sync(); });
      dots.append(d);
      return d;
    });
    const next = doc.createElement('button');
    next.type = 'button';

    const sync = () => {
      const metrics = applyWalkthroughStep(stage, idx);
      const step = data.steps[idx] || {};
      heading.textContent = `${data.title} · ${idx + 1} / ${total}${step.label ? ` · ${step.label}` : ''}`;
      const caption = step.detail || (!metrics.hasCurrentSay ? step.say : '');
      sayLine.hidden = !caption;
      if (caption) {
        sayBadge.textContent = `${idx + 1} / ${total}`;
        sayBody.textContent = '';
        if (step.label) {
          const b = doc.createElement('b');
          b.textContent = `${step.label}：`;
          sayBody.append(b);
        }
        sayBody.append(doc.createTextNode(caption));
      }
      prev.disabled = idx <= 0;
      const isLast = idx >= total - 1;
      next.className = isLast ? 'stgv-step-btn stgv-step-replay' : 'stgv-step-btn stgv-step-next';
      next.innerHTML = isLast ? `${ICON_SVG.replay}<span>重看</span>` : '下一步';
      dotEls.forEach((d, i) => d.setAttribute('aria-selected', String(i === idx)));
      takeawayEl?.classList.toggle('stgv-takeaway-lit', isLast);
      onStepSync?.(idx);
    };
    prev.addEventListener('click', () => { if (idx > 0) { idx--; sync(); } });
    next.addEventListener('click', () => { idx = idx >= total - 1 ? 0 : idx + 1; sync(); });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' && idx < total - 1) { e.preventDefault(); idx++; sync(); }
      else if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); idx--; sync(); }
      else if (e.key === 'Home') { e.preventDefault(); idx = 0; sync(); }
      else if (e.key === 'End') { e.preventDefault(); idx = total - 1; sync(); }
    });
    nav.append(prev, dots, next);
    body.append(nav);
    sync();
  } else if (data.type === 'retell') {
    if (Array.isArray(data.highlights) && data.highlights.length) {
      const ul = doc.createElement('ul');
      ul.className = 'stgv-highlights';
      for (const line of data.highlights) {
        const li = doc.createElement('li');
        li.textContent = line;
        ul.append(li);
      }
      body.append(ul);
    }
    const grid = doc.createElement('div');
    grid.className = `stgv-retell-grid${data.corrected ? ' stgv-retell-pair' : ''}`;
    for (const [key, cls, dotCls, fallback, sub] of [
      ['yours', 'stgv-retell-yours', 'stgv-dot-danger', '你讲的模型', '按原话还原'],
      ['corrected', 'stgv-retell-corrected', 'stgv-dot-ok', '修正后的模型', '同结构修正'],
    ]) {
      const panel = data[key];
      if (!panel?.svg) continue;
      const box = doc.createElement('section');
      box.className = `stgv-retell-panel ${cls}`;
      const bar = doc.createElement('header');
      bar.className = 'stgv-panel-bar';
      const lbl = doc.createElement('span');
      lbl.className = 'stgv-panel-label';
      const dot = doc.createElement('span');
      dot.className = `stgv-dot-mark ${dotCls}`;
      dot.setAttribute('aria-hidden', 'true');
      lbl.append(dot, doc.createTextNode(panel.title || fallback));
      const small = doc.createElement('small');
      small.textContent = sub;
      bar.append(lbl, small);
      const st = buildStage(doc, panel.svg, `${prefix}-${key}`, panel.alt || panel.title, { expanded: true, getZoom: () => zoom, cleanups });
      stages.push(st);
      box.append(bar, st);
      grid.append(box);
    }
    body.append(grid);
  }

  if (data.takeaway) {
    takeawayEl = doc.createElement('p');
    takeawayEl.className = `stgv-takeaway${data.type !== 'walkthrough' || initialStep >= (data.steps?.length || 1) - 1 ? ' stgv-takeaway-lit' : ''}`;
    const tag = doc.createElement('span');
    tag.className = 'stgv-takeaway-tag';
    tag.textContent = data.type === 'retell' ? '记住这句' : '推一步';
    const txt = doc.createElement('span');
    txt.textContent = data.takeaway;
    takeawayEl.append(tag, txt);
    body.append(takeawayEl);
  }

  dialog.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); paintZoom(stepZoomLevel(zoom, 1)); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); paintZoom(stepZoomLevel(zoom, -1)); }
    else if (e.key === '0') { e.preventDefault(); paintZoom(1); }
  });
  dialog.addEventListener('wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    paintZoom(stepZoomLevel(zoom, e.deltaY < 0 ? 1 : -1));
  }, { passive: false });

  shell.append(head, body);
  dialog.append(shell);
  cleanups.push(attachDialogLightDismiss(dialog, () => dialog.close()));
  dialog.addEventListener('close', () => {
    for (const fn of cleanups) { try { fn(); } catch { /* ignore */ } }
    dialog.remove();
  }, { once: true });
  doc.body.append(dialog);
  dialog.showModal();
}

/**
 * React-DOM-free interactive visual card renderer for Tiptap preserved blocks,
 * guaranteeing host React 18 / 19 compatibility and full parity with TeachingVisualCard.
 */
export function mountDocumentVisuals(host, visuals, { docPath = '', onBookmark = null, findSavedId = null } = {}) {
  const doc = host.ownerDocument;
  ensureTeachingVisualsStyle(doc);
  const wrap = doc.createElement('div');
  wrap.className = 'stgw-doc-visuals';
  const cleanups = [];

  for (const data of visuals) {
    const figure = doc.createElement('figure');
    figure.className = `stgt-diagram stgt-diagram-${data.type}`;
    figure.dataset.type = data.type;
    figure.setAttribute('aria-label', data.title);
    figure.tabIndex = 0;

    const head = doc.createElement('figcaption');
    head.className = 'stgt-diagram-head';
    const titleBlock = doc.createElement('div');
    titleBlock.className = 'stgt-diagram-title-block';
    const titleRow = doc.createElement('div');
    titleRow.className = 'stgt-diagram-title-row';

    const title = doc.createElement('strong');
    title.textContent = data.title;
    titleRow.append(title);

    let stepCounter = null;
    if (data.type === 'walkthrough') {
      stepCounter = doc.createElement('span');
      stepCounter.className = 'stgv-step-counter';
      stepCounter.textContent = `1 / ${data.steps.length}${data.steps[0]?.label ? ` · ${data.steps[0].label}` : ''}`;
      titleRow.append(stepCounter);
    } else if (data.type === 'retell') {
      const badge = RETELL_BADGE[data.verdict] || RETELL_BADGE['right-with-gap'];
      const pill = doc.createElement('span');
      pill.className = `stgv-pill stgv-pill-${badge.tone}`;
      const dot = doc.createElement('span');
      dot.className = `stgv-dot-mark stgv-dot-${badge.tone}`;
      dot.setAttribute('aria-hidden', 'true');
      pill.append(dot, doc.createTextNode(badge.label));
      titleRow.append(pill);
    } else if (data.type === 'bars' && data.unit) {
      const unitEl = doc.createElement('span');
      unitEl.className = 'stgv-meta-unit';
      unitEl.textContent = data.unit;
      titleRow.append(unitEl);
    } else if (data.type === 'steps') {
      stepCounter = doc.createElement('span');
      stepCounter.className = 'stgv-step-counter';
      stepCounter.textContent = `1 / ${data.items.length}`;
      titleRow.append(stepCounter);
    } else if (data.type === 'fallback') {
      const pill = doc.createElement('span');
      pill.className = 'stgv-pill stgv-pill-muted';
      pill.title = '这张图没能画出来，先按文字列出要点';
      pill.textContent = '文字版';
      titleRow.append(pill);
    }

    titleBlock.append(titleRow);
    if (data.summary) {
      const summary = doc.createElement('p');
      summary.textContent = data.summary;
      titleBlock.append(summary);
    }
    head.append(titleBlock);

    let currentStep = 0;
    let syncCardStep = null;
    const isSvg = ['draw', 'walkthrough', 'retell'].includes(data.type);
    const openZoom = isSvg
      ? () => openVisualLightbox(doc, data, { initialStep: currentStep, onStepSync: next => syncCardStep?.(next) })
      : null;

    const actions = doc.createElement('div');
    actions.className = 'stgv-card-actions';
    if (openZoom) {
      const zoomBtn = doc.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'stgv-action-btn';
      zoomBtn.title = '放大细看';
      zoomBtn.innerHTML = `${ICON_SVG.zoom}<span>放大</span>`;
      zoomBtn.addEventListener('click', openZoom);
      actions.append(zoomBtn);
    }

    const payload = visualBookmarkPayload(data, { sourcePath: docPath });
    if (onBookmark && payload) {
      let savedId = (typeof findSavedId === 'function' ? findSavedId(payload) : '') || '';
      let saved = Boolean(savedId);
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'stgv-bookmark';
      const paint = (errorText = '') => {
        btn.setAttribute('aria-pressed', String(saved));
        btn.title = errorText || (saved ? '已收进思维模型（点击取消）' : '收进思维模型');
        btn.innerHTML = `${saved ? ICON_SVG.bookmarked : ICON_SVG.bookmark}<span>${saved ? '已收藏' : '收藏'}</span>`;
      };
      paint();
      btn.addEventListener('click', async () => {
        if (btn.disabled) return;
        btn.disabled = true;
        try {
          const res = await onBookmark(payload, saved ? savedId : '');
          if (res && typeof res === 'object' && 'saved' in res) {
            saved = Boolean(res.saved);
            savedId = saved ? (res.id || 'saved') : '';
          } else {
            saved = !saved;
          }
          paint();
        } catch (err) {
          paint(err?.message || '收藏失败，请重试');
        } finally { btn.disabled = false; }
      });
      actions.append(btn);
    }
    if (actions.childNodes.length) head.append(actions);
    figure.append(head);

    let takeawayEl = null;
    const prefix = `stgdv${++uid}`;

    if (data.type === 'draw') {
      figure.append(buildStage(doc, data.svg, prefix, data.alt || data.summary || data.title, { onZoom: openZoom, cleanups }));
    } else if (data.type === 'walkthrough') {
      const total = data.steps.length;
      const sayLine = doc.createElement('p');
      sayLine.className = 'stgt-diagram-detail stgv-walk-caption';
      sayLine.setAttribute('aria-live', 'polite');
      const sayBadge = doc.createElement('span');
      sayBadge.className = 'stgv-walk-badge';
      const sayBody = doc.createElement('span');
      sayLine.append(sayBadge, sayBody);

      const stage = buildStage(doc, data.svg, prefix, data.alt || data.summary || data.title, {
        onZoom: openZoom,
        getStepIndex: () => currentStep,
        cleanups,
      });
      figure.append(stage, sayLine);

      const nav = doc.createElement('nav');
      nav.className = 'stgv-stepper';
      nav.setAttribute('aria-label', '步骤控制');
      const prev = doc.createElement('button');
      prev.type = 'button';
      prev.className = 'stgv-step-btn';
      prev.textContent = '上一步';
      const dots = doc.createElement('div');
      dots.className = 'stgv-dots';
      dots.setAttribute('role', 'tablist');
      const dotEls = data.steps.map((s, i) => {
        const d = doc.createElement('button');
        d.type = 'button';
        d.className = 'stgv-dot';
        d.setAttribute('role', 'tab');
        d.title = s.label || s.say || `第 ${i + 1} 步`;
        d.setAttribute('aria-label', `第 ${i + 1} 步${s.label ? `：${s.label}` : ''}`);
        d.addEventListener('click', () => { currentStep = i; sync(); });
        dots.append(d);
        return d;
      });
      const next = doc.createElement('button');
      next.type = 'button';
      const sync = () => {
        const metrics = applyWalkthroughStep(stage, currentStep);
        const step = data.steps[currentStep] || {};
        if (stepCounter) stepCounter.textContent = `${currentStep + 1} / ${total}${step.label ? ` · ${step.label}` : ''}`;
        const caption = step.detail || (!metrics.hasCurrentSay ? step.say : '');
        sayLine.hidden = !caption;
        if (caption) {
          sayBadge.textContent = `${currentStep + 1} / ${total}`;
          sayBody.textContent = '';
          if (step.label) {
            const b = doc.createElement('b');
            b.textContent = `${step.label}：`;
            sayBody.append(b);
          }
          sayBody.append(doc.createTextNode(caption));
        }
        prev.disabled = currentStep <= 0;
        const isLast = currentStep >= total - 1;
        next.className = isLast ? 'stgv-step-btn stgv-step-replay' : 'stgv-step-btn stgv-step-next';
        next.innerHTML = isLast ? `${ICON_SVG.replay}<span>重看</span>` : '下一步';
        dotEls.forEach((d, i) => d.setAttribute('aria-selected', String(i === currentStep)));
        takeawayEl?.classList.toggle('stgv-takeaway-lit', isLast);
      };
      syncCardStep = nextIdx => { currentStep = nextIdx; sync(); };
      prev.addEventListener('click', () => { if (currentStep > 0) { currentStep--; sync(); } });
      next.addEventListener('click', () => { currentStep = currentStep >= total - 1 ? 0 : currentStep + 1; sync(); });
      figure.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' && currentStep < total - 1) { e.preventDefault(); currentStep++; sync(); }
        else if (e.key === 'ArrowLeft' && currentStep > 0) { e.preventDefault(); currentStep--; sync(); }
        else if (e.key === 'Home') { e.preventDefault(); currentStep = 0; sync(); }
        else if (e.key === 'End') { e.preventDefault(); currentStep = total - 1; sync(); }
      });
      nav.append(prev, dots, next);
      figure.append(nav);
      sync();
    } else if (data.type === 'retell') {
      if (Array.isArray(data.highlights) && data.highlights.length) {
        const ul = doc.createElement('ul');
        ul.className = 'stgv-highlights';
        ul.setAttribute('aria-label', '复述对照要点');
        for (const line of data.highlights) {
          const li = doc.createElement('li');
          li.textContent = line;
          ul.append(li);
        }
        figure.append(ul);
      }
      const grid = doc.createElement('div');
      grid.className = `stgv-retell-grid${data.corrected ? ' stgv-retell-pair' : ''}`;
      for (const [key, cls, dotCls, fallback, sub] of [
        ['yours', 'stgv-retell-yours', 'stgv-dot-danger', '你讲的模型', '按原话还原'],
        ['corrected', 'stgv-retell-corrected', 'stgv-dot-ok', '修正后的模型', '同结构修正'],
      ]) {
        const panel = data[key];
        if (!panel?.svg) continue;
        const box = doc.createElement('section');
        box.className = `stgv-retell-panel ${cls}`;
        const bar = doc.createElement('header');
        bar.className = 'stgv-panel-bar';
        const lbl = doc.createElement('span');
        lbl.className = 'stgv-panel-label';
        const dot = doc.createElement('span');
        dot.className = `stgv-dot-mark ${dotCls}`;
        dot.setAttribute('aria-hidden', 'true');
        lbl.append(dot, doc.createTextNode(panel.title || fallback));
        const small = doc.createElement('small');
        small.textContent = sub;
        bar.append(lbl, small);
        box.append(bar, buildStage(doc, panel.svg, `${prefix}-${key}`, panel.alt || panel.title, { compact: true, onZoom: openZoom, cleanups }));
        grid.append(box);
      }
      figure.append(grid);
    } else if (data.type === 'compare') {
      const wrapTbl = doc.createElement('div');
      wrapTbl.className = 'stgv-compare-wrap';
      const table = doc.createElement('table');
      table.className = 'stgv-compare-table';
      const thead = doc.createElement('thead');
      const headTr = doc.createElement('tr');
      const aspectTh = doc.createElement('th');
      aspectTh.scope = 'col';
      aspectTh.className = 'stgv-cmp-aspect';
      aspectTh.textContent = data.aspectHeader || '维度';
      headTr.append(aspectTh);
      for (const col of data.columns) {
        const th = doc.createElement('th');
        th.scope = 'col';
        if (col.tone) th.dataset.tone = col.tone;
        const ct = doc.createElement('span');
        ct.className = 'stgv-cmp-col-title';
        ct.textContent = col.label;
        th.append(ct);
        if (col.sub) {
          const cs = doc.createElement('span');
          cs.className = 'stgv-cmp-col-sub';
          cs.textContent = col.sub;
          th.append(cs);
        }
        headTr.append(th);
      }
      thead.append(headTr);
      const tbody = doc.createElement('tbody');
      for (const row of data.rows) {
        const tr = doc.createElement('tr');
        const th = doc.createElement('th');
        th.scope = 'row';
        th.className = 'stgv-cmp-aspect';
        th.textContent = row.aspect;
        tr.append(th);
        for (const val of row.values) {
          const td = doc.createElement('td');
          td.textContent = val;
          tr.append(td);
        }
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrapTbl.append(table);
      figure.append(wrapTbl);
    } else if (data.type === 'fallback') {
      if (data.points?.length) {
        const list = doc.createElement('ul');
        list.className = 'stgv-fallback-points';
        for (const point of data.points) {
          const li = doc.createElement('li');
          li.textContent = point;
          list.append(li);
        }
        figure.append(list);
      }
    } else if (data.type === 'bars' || data.type === 'steps') {
      const max = Math.max(1, ...data.items.map(item => item.value || 0));
      let idx = 0;
      const list = doc.createElement('div');
      list.className = 'stgt-diagram-items';
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', '选择查看说明');

      const detail = doc.createElement('p');
      detail.className = 'stgt-diagram-detail';
      detail.setAttribute('aria-live', 'polite');

      const buttons = data.items.map((item, i) => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        const lbl = doc.createElement('span');
        lbl.className = 'stgt-diagram-label';
        if (data.type === 'steps') {
          const num = doc.createElement('span');
          num.className = 'stgt-diagram-number';
          num.textContent = String(i + 1);
          lbl.append(num);
        }
        const txt = doc.createElement('span');
        txt.textContent = item.label;
        lbl.append(txt);
        btn.append(lbl);
        if (data.type === 'bars') {
          const ratio = (item.value / max) * 100;
          const track = doc.createElement('span');
          track.className = 'stgt-diagram-track';
          track.setAttribute('aria-hidden', 'true');
          const fill = doc.createElement('span');
          fill.style.width = `${ratio > 0 ? Math.max(2.5, ratio) : 0}%`;
          track.append(fill);
          const val = doc.createElement('span');
          val.className = 'stgt-diagram-value';
          val.textContent = String(item.value);
          btn.append(track, val);
        }
        btn.addEventListener('click', () => { idx = i; paintItems(); });
        list.append(btn);
        return btn;
      });

      let prevBtn = null, nextBtn = null, dotEls = [];
      let nav = null;
      if (data.type === 'steps') {
        nav = doc.createElement('nav');
        nav.className = 'stgv-stepper';
        nav.setAttribute('aria-label', '图解步骤');
        prevBtn = doc.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'stgv-step-btn';
        prevBtn.textContent = '上一步';
        const dots = doc.createElement('div');
        dots.className = 'stgv-dots';
        dots.setAttribute('role', 'tablist');
        dotEls = data.items.map((item, i) => {
          const d = doc.createElement('button');
          d.type = 'button';
          d.className = 'stgv-dot';
          d.setAttribute('role', 'tab');
          d.title = item.label;
          d.setAttribute('aria-label', `第 ${i + 1} 步：${item.label}`);
          d.addEventListener('click', () => { idx = i; paintItems(); });
          dots.append(d);
          return d;
        });
        nextBtn = doc.createElement('button');
        nextBtn.type = 'button';
        prevBtn.addEventListener('click', () => { if (idx > 0) { idx--; paintItems(); } });
        nextBtn.addEventListener('click', () => { idx = idx >= data.items.length - 1 ? 0 : idx + 1; paintItems(); });
        nav.append(prevBtn, dots, nextBtn);
      }

      const paintItems = () => {
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
        detail.textContent = data.items[idx]?.detail || '';
        if (stepCounter) stepCounter.textContent = `${idx + 1} / ${data.items.length}`;
        if (prevBtn && nextBtn) {
          prevBtn.disabled = idx <= 0;
          const isLast = idx >= data.items.length - 1;
          nextBtn.className = isLast ? 'stgv-step-btn stgv-step-replay' : 'stgv-step-btn stgv-step-next';
          nextBtn.innerHTML = isLast ? `${ICON_SVG.replay}<span>重看</span>` : '下一步';
          dotEls.forEach((d, i) => d.setAttribute('aria-selected', String(i === idx)));
        }
      };
      paintItems();
      figure.append(list, detail);
      if (nav) figure.append(nav);
      if (data.source) {
        const src = doc.createElement('small');
        src.className = 'stgt-diagram-source';
        src.textContent = data.source;
        figure.append(src);
      }
    }

    if (data.takeaway) {
      takeawayEl = doc.createElement('p');
      takeawayEl.className = `stgv-takeaway${data.type === 'retell' ? ' stgv-takeaway-lit' : ''}`;
      const tag = doc.createElement('span');
      tag.className = 'stgv-takeaway-tag';
      tag.textContent = data.type === 'retell' ? '记住这句' : '推一步';
      const txt = doc.createElement('span');
      txt.textContent = data.takeaway;
      takeawayEl.append(tag, txt);
      figure.append(takeawayEl);
    }
    wrap.append(figure);
  }
  host.append(wrap);
  return () => {
    for (const fn of cleanups) { try { fn(); } catch { /* ignore */ } }
    wrap.remove();
  };
}
