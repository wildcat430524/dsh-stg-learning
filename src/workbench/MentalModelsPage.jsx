import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { DiagramLightbox, TeachingVisualCard, ensureTeachingVisualsStyle } from './TeachingVisuals.jsx';

const KIND_TEXT = { draw: '概念模型', walkthrough: '边讲边画', retell: '复述修正' };

function toVisualData(item) {
  if (item.kind === 'walkthrough' && Array.isArray(item.steps) && item.steps.length >= 2) {
    return { version: 1, type: 'walkthrough', title: item.title, summary: item.summary, alt: item.alt, takeaway: item.takeaway, steps: item.steps, svg: item.svg };
  }
  return { version: 1, type: 'draw', title: item.title, summary: item.summary, alt: item.alt, takeaway: item.takeaway, svg: item.svg };
}

function readableDay(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function MentalModelsPage({ items = [], loading = false, error = '', course = null, onDelete, onOpenSource, onStartRetell }) {
  const [scope, setScope] = useState('all');
  const [query, setQuery] = useState('');
  const [armedDelete, setArmedDelete] = useState('');
  const [zoomed, setZoomed] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    ensureTeachingVisualsStyle();
  }, []);

  useEffect(() => {
    if (!armedDelete) return;
    const timer = setTimeout(() => setArmedDelete(''), 5000);
    return () => clearTimeout(timer);
  }, [armedDelete]);

  const openZoom = item => {
    setZoomLevel(1);
    setZoomed(item);
  };
  const closeZoom = () => {
    setZoomed(null);
    setZoomLevel(1);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (items || []).filter(item => {
      if (scope === 'course' && course?.id) {
        const matchesId = Boolean(item.courseId && item.courseId === course.id);
        const matchesPath = Boolean(!item.courseId && item.sourcePath && course.directory && item.sourcePath.startsWith(`${course.directory}/`));
        const matchesTitle = Boolean(!item.courseId && !item.sourcePath && item.courseTitle && course.title && item.courseTitle.includes(course.title));
        if (!matchesId && !matchesPath && !matchesTitle) return false;
      }
      if (!needle) return true;
      return `${item.title} ${item.summary} ${item.takeaway || ''} ${item.courseTitle || ''}`.toLowerCase().includes(needle);
    });
  }, [items, scope, course?.id, course?.directory, course?.title, query]);

  return <section className="stgw-progress-page stgmm-page" aria-label="思维模型库">
    <style>{mentalModelsCSS}</style>
    <header className="stgmm-head">
      <h1>思维模型</h1>
      {onStartRetell && <button type="button" className="stgmm-retell-btn" onClick={onStartRetell}>
        <Icon name="retell" size={14}/>发起闭卷复述
      </button>}
    </header>

    <div className="stgmm-bar">
      <div className="stgmm-filters" role="group" aria-label="筛选思维模型">
        <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>全部（{items.length}）</button>
        {course && <button type="button" aria-pressed={scope === 'course'} onClick={() => setScope('course')}>当前课程</button>}
      </div>
      <label className="stgmm-search">
        <Icon name="search" size={14}/>
        <input type="search" aria-label="搜索思维模型" placeholder="搜索模型标题或规律…" value={query} onChange={event => setQuery(event.target.value)}/>
      </label>
    </div>

    {error && <p className="stgmm-error" role="alert">{error}</p>}
    {loading ? <p className="stgw-muted">正在读取思维模型库…</p> : filtered.length ? <div className="stgmm-grid">
      {filtered.map(item => <article key={item.id} className="stgmm-card">
        <div className="stgmm-card-meta">
          <span className="stgmm-kind" data-kind={item.kind}>{KIND_TEXT[item.kind] || '概念模型'}</span>
          {item.courseTitle && <span className="stgmm-course">{item.courseTitle}</span>}
          <span className="stgmm-date">{readableDay(item.createdAt)}</span>
        </div>
        <TeachingVisualCard data={toVisualData(item)} identity={`gallery:${item.id}:`} compact allowZoom={false}/>
        <footer className="stgmm-card-foot">
          <button type="button" className="stgmm-link" onClick={() => openZoom(item)}>放大查看</button>
          {item.sourcePath && onOpenSource && <button type="button" className="stgmm-link" onClick={() => onOpenSource(item.sourcePath)}>回到原课</button>}
          <span className="stgmm-spacer"/>
          {onDelete && <button
            type="button"
            className={`stgmm-del${armedDelete === item.id ? ' stgmm-del-arm' : ''}`}
            onClick={() => {
              if (armedDelete === item.id) { setArmedDelete(''); onDelete(item.id); }
              else setArmedDelete(item.id);
            }}
          >{armedDelete === item.id ? '确定移出' : '移出'}</button>}
        </footer>
      </article>)}
    </div> : <div className="stgmm-empty">
      <div className="stgmm-empty-icon"><Icon name="bookmark" size={24}/></div>
      <h2>{items.length ? '没有匹配的思维模型' : '这里还没有收藏的模型'}</h2>
      <p>{items.length ? '换个关键词试试，或切换到「全部」。' : '在老师画出的概念图、边讲边画或复述修正图右上角点「收进思维模型」，真正想通的模型就会沉淀在这里。'}</p>
    </div>}

    <DiagramLightbox
      open={Boolean(zoomed)}
      onClose={closeZoom}
      title={zoomed?.title || ''}
      zoom={zoomLevel}
      onZoomChange={setZoomLevel}
    >
      {zoomed && <TeachingVisualCard
        data={toVisualData(zoomed)}
        identity={`zoom:${zoomed.id}:`}
        allowZoom={false}
        expanded
        hideHeader
        zoomOverride={zoomLevel}
      />}
    </DiagramLightbox>
  </section>;
}

export const mentalModelsCSS = `
.stgmm-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.stgmm-head h1{margin:0!important;font-size:24px;font-weight:600;letter-spacing:-.02em;color:var(--stg-ink-heading,var(--stgw-heading,#191816))}
.stgw-root button.stgmm-retell-btn,.stgmm-retell-btn{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:0;border-radius:var(--stg-r-ctl,7px);background:var(--stg-accent-soft,rgba(198,97,63,.10));color:var(--stg-accent-text,#a94a2b);font-family:inherit;font-weight:500;font-size:12.5px;line-height:1.3;cursor:pointer}
.stgw-root button.stgmm-retell-btn:hover,.stgmm-retell-btn:hover{background:color-mix(in srgb,var(--stg-accent,#c6613f) 17%,transparent)}
.stgmm-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:22px}
.stgmm-filters{display:inline-flex;gap:2px;padding:3px;border:0;border-radius:var(--stg-r-inner,8px);background:var(--stg-s2,#f6f5f0)}
.stgmm-filters button{min-height:26px!important;padding:4px 12px!important;border:0!important;border-radius:6px!important;background:transparent!important;color:var(--stg-ink-muted,#625f57);font-family:inherit;font-weight:500;font-size:12px;line-height:1.2;font-variant-numeric:tabular-nums;cursor:pointer}
.stgmm-filters button:hover{color:var(--stg-ink-heading,#191816)}
.stgmm-filters button[aria-pressed=true]{background:var(--stg-tab-active,#fff)!important;color:var(--stg-ink-heading,#191816)!important;font-weight:600;box-shadow:var(--stg-tab-shadow,0 1px 2px rgba(0,0,0,.06))}
.stgmm-search{display:flex;align-items:center;gap:7px;padding:0 11px;height:32px;border:0;border-radius:var(--stg-r-inner,8px);background:var(--stg-s2,#f6f5f0);color:var(--stg-ink-muted,#625f57);min-width:210px;transition:background-color .14s,box-shadow .14s}
.stgmm-search:focus-within{background:var(--stg-s-elev,#fff);box-shadow:var(--stg-composer-ring-focus,0 0 0 2px rgba(198,97,63,.16))}
.stgmm-search input{padding:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:var(--stg-ink,#32312d);font-family:inherit;font-size:12.5px;width:100%}
.stgmm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(360px,100%),1fr));gap:16px}
.stgmm-card{display:flex;flex-direction:column;border:0;border-radius:var(--stg-r-card,12px);background:var(--stg-s2,#f6f5f0);padding:16px 18px 12px;min-width:0}
.stgmm-card .stgt-diagram{margin:6px 0 10px;border:0;padding:0;box-shadow:none;background:transparent}
.stgmm-card .stgt-diagram-draw .stgt-diagram-eyebrow{display:none}
.stgmm-card-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px;color:var(--stg-ink-muted,#625f57)}
.stgmm-kind{padding:0;border-radius:0;background:transparent;color:var(--stg-accent-text,#a94a2b);font-weight:600}
.stgmm-kind[data-kind=retell]{background:transparent;color:var(--stg-warn,#a56422)}
.stgmm-course{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}
.stgmm-date{margin-left:auto;color:var(--stg-ink-faint,#868278);font-variant-numeric:tabular-nums}
.stgmm-card-foot{display:flex;align-items:center;gap:4px;padding-top:10px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06))}
.stgmm-link,.stgmm-del{border:0;background:transparent;min-height:26px!important;padding:3px 8px!important;border-radius:6px;font-family:inherit;font-size:12px;line-height:1.3;cursor:pointer;color:var(--stg-ink-muted,#625f57)}
.stgmm-link:hover{color:var(--stg-ink-heading,#191816);background:var(--stg-s3,#eceae2)}
.stgmm-del:hover{color:var(--stg-danger,#c14545);background:color-mix(in srgb,var(--stg-danger,#c14545) 8%,transparent)}
.stgmm-del-arm{color:var(--stg-danger,#c14545)!important;font-weight:600;background:color-mix(in srgb,var(--stg-danger,#c14545) 12%,transparent)!important}
.stgmm-spacer{flex:1}
.stgmm-empty{padding:48px 24px;text-align:center;border:0;border-radius:var(--stg-r-card,12px);background:var(--stg-s2,#f6f5f0)}
.stgmm-empty-icon{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:10px;background:var(--stg-s1,#fcfcfb);color:var(--stg-accent-text,#a94a2b);margin-bottom:12px}
.stgmm-empty h2{margin:0 0 8px;font-size:16px;color:var(--stg-ink-heading,#191816)}
.stgmm-empty p{margin:0 auto;max-width:440px;font-size:13px;line-height:1.7;color:var(--stg-ink-muted,#625f57);text-wrap:pretty}
.stgmm-error{color:var(--stg-danger,#c14545);font-size:12.5px}
.stgv-lightbox-body .stgt-diagram{margin:0;border:0;box-shadow:none;padding:0;background:transparent}
`;
