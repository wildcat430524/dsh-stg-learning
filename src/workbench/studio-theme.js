import React, { useEffect, useState } from 'react';

export const PALETTE_KEY = 'stg-learning.palette.v1';
const listeners = new Set();

function storage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function readPalette() {
  try {
    return storage()?.getItem(PALETTE_KEY) === 'classic' ? 'classic' : 'warm';
  } catch {
    return 'warm';
  }
}

function syncDocumentPalette(palette) {
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.stgPalette = palette;
    }
  } catch { /* Node test environment. */ }
}

export function applyPalette(next) {
  const palette = next === 'classic' ? 'classic' : 'warm';
  try { storage()?.setItem(PALETTE_KEY, palette); } catch { /* Optional UI preference. */ }
  syncDocumentPalette(palette);
  for (const fn of listeners) { try { fn(palette); } catch { /* Isolate listeners. */ } }
  return palette;
}

export function useStudioPalette() {
  const [palette, setPalette] = useState(() => readPalette());
  useEffect(() => {
    const initial = readPalette();
    syncDocumentPalette(initial);
    setPalette(prev => prev === initial ? prev : initial);
    const sync = value => setPalette(value);
    listeners.add(sync);
    return () => listeners.delete(sync);
  }, []);
  return [palette, next => applyPalette(next)];
}

/**
 * Quiet, single-button palette toggle: borderless at rest, single-tone dot +
 * current palette name, switching cleanly between Warm Paper and Classic.
 */
export function PaletteSwitch({ compact = false }) {
  const [palette, setPalette] = useStudioPalette();
  const h = React.createElement;
  const next = palette === 'warm' ? 'classic' : 'warm';
  return h('button', {
    type: 'button',
    className: `stgs-palette-toggle${compact ? ' stgs-palette-compact' : ''}`,
    'data-palette': palette,
    'aria-label': `切换界面配色，当前为${palette === 'warm' ? '暖纸' : '经典'}`,
    title: palette === 'warm' ? '当前：暖纸配色（点击切回经典石板）' : '当前：经典石板配色（点击切回暖纸）',
    onClick: () => setPalette(next),
  },
    h('span', { className: 'stgs-palette-dot', 'aria-hidden': true }),
    h('span', null, palette === 'warm' ? '暖纸' : '经典'),
  );
}

/**
 * STG Studio Optical System (aligned with STG Desk Proposal 2 & user design
 * knowledge base):
 * - 4-level micro-contrast surface ladder (s0..s3, 1-3% luminance steps)
 * - Sightlines cross at most 1 border; buttons stay borderless until hover
 * - Internal hairlines (inset box-shadow) to prevent layout shift
 * - Concentric radii derived from outer radius minus gap
 * - Optical irradiation weight compensation in dark mode
 * - Neutral disabled states (no washed-out tinted pink buttons)
 */
export const studioThemeCSS = `
/* 1. Optical Token Matrix — Warm Paper Light (Original clean paper surfaces + deeper terracotta accents) */
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram){
  --stg-s0:#f3f2ed;
  --stg-s1:#fcfcfb;
  --stg-s2:#f5f4ee;
  --stg-s3:#eae8e0;
  --stg-s-elev:#ffffff;
  --stg-track:#eceae2;
  --stg-tab-active:#ffffff;

  --stg-ink-heading:#191816;
  --stg-ink:#32312d;
  --stg-ink-muted:#656259;
  --stg-ink-faint:#8a867c;

  --stg-hair:#e6e3da;
  --stg-hair-strong:#d4d0c5;
  --stg-hair-subtle:rgba(25,24,22,.06);

  --stg-accent:#c46243;
  --stg-accent-hover:#ae5134;
  --stg-accent-soft:rgba(196,98,67,.09);
  --stg-accent-border:rgba(196,98,67,.24);
  --stg-accent-text:#a84c2f;
  --stg-accent-on:#fffcfa;

  --stg-ok:#357057;
  --stg-ok-soft:rgba(53,112,87,.11);
  --stg-warn:#a56422;
  --stg-warn-bg:#f8f2e6;
  --stg-danger:#c14545;

  --stg-r-panel:14px;
  --stg-r-card:12px;
  --stg-r-inner:8px;
  --stg-r-ctl:7px;

  --stg-card-shadow:0 0 0 1px rgba(25,24,22,.05),0 2px 8px rgba(25,24,22,.025);
  --stg-tab-shadow:0 1px 2px rgba(25,24,22,.06),0 0 0 .5px rgba(25,24,22,.05);
  --stg-composer-ring:0 0 0 1px rgba(25,24,22,.09),0 2px 6px rgba(25,24,22,.035);
  --stg-composer-ring-hover:0 0 0 1px rgba(25,24,22,.16),0 3px 10px rgba(25,24,22,.045);
  --stg-composer-ring-focus:0 0 0 1px var(--stg-accent),0 0 0 3.5px rgba(196,98,67,.13),0 4px 14px rgba(25,24,22,.04);
  --stg-popover-shadow:0 0 0 1px rgba(25,24,22,.07),0 12px 32px rgba(25,24,22,.11),0 2px 8px rgba(25,24,22,.04);

  --stg-quote-bg:#f6f4ee;
  --stg-quote-border:#d5ccbc;
  --stg-code-bg:#f4f2eb;
  --stg-code-bar:#edeae0;
  --stg-code-line:#e5e1d6;
  --stg-inline-code-bg:#f1efe7;
  --stg-inline-code-ink:#403830;

  --stgw-canvas:var(--stg-s0);
  --stgw-paper:var(--stg-s1);
  --stgw-bg:var(--stg-s1);
  --stgw-surface:var(--stg-s1);
  --stgw-soft:var(--stg-s2);
  --stgw-line:var(--stg-hair);
  --stgw-ink:var(--stg-ink);
  --stgw-heading:var(--stg-ink-heading);
  --stgw-muted:var(--stg-ink-muted);
  --stgw-faint:var(--stg-ink-faint);
  --stgw-accent:var(--stg-accent);
  --stgw-active:var(--stg-accent-soft);
  --stgw-warn:var(--stg-warn);
  --stgw-danger:var(--stg-danger);
  --stgw-selection-bg:rgba(196,98,67,.17);
  --stgw-selection-ink:#241c18;

  --stgw-reader-canvas:var(--stg-s0);
  --stgw-reader-paper:var(--stg-s1);
  --stgw-reader-ink:#2f2e2a;
  --stgw-reader-heading:var(--stg-ink-heading);
  --stgw-reader-accent:var(--stg-accent-text);
  --stgw-reader-line:var(--stg-hair);
  --stgw-sample-bg:var(--stg-code-bg);
  --stgw-sample-bar:var(--stg-code-bar);
  --stgw-sample-line:var(--stg-code-line);
  --stgw-sample-ink:#322e28;
  --stgw-sample-muted:#7d776c;
  --stgw-sample-focus:var(--stg-accent);
  --stgw-sample-keyword:#8b4a6e;
  --stgw-sample-string:#357057;
  --stgw-sample-number:#9d5c1e;
  --stgw-sample-title:#2e6087;
  --stgw-sample-name:#b44b3c;
  --stgw-sample-scroll:#c4bdb0;
  --stgw-code-bg:var(--stg-code-bg);
  --stgw-code-toolbar:var(--stg-code-bar);
  --stgw-code-line:var(--stg-code-line);

  --teacher-ink:var(--stg-ink);
  --teacher-muted:var(--stg-ink-muted);
  --teacher-paper:var(--stg-s1);
  --teacher-line:var(--stg-hair);
  --teacher-accent:var(--stg-accent);
  --teacher-wash:var(--stg-s2);
}

/* Warm Paper Dark (Original 1-3% micro-contrast surface steps + deeper steel-slate blue accents) */
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) :is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram),
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram):where(.stgw-dark,[data-theme=dark],[data-ds-dark-theme]){
  --stg-s0:#0f0f0e;
  --stg-s1:#151513;
  --stg-s2:#1c1b19;
  --stg-s3:#242320;
  --stg-s-elev:#201f1c;
  --stg-track:#131311;
  --stg-tab-active:#262521;

  --stg-ink-heading:#eeece6;
  --stg-ink:#d2cfc7;
  --stg-ink-muted:#9c988e;
  --stg-ink-faint:#777369;

  --stg-hair:#272622;
  --stg-hair-strong:#3a3832;
  --stg-hair-subtle:rgba(255,250,240,.06);

  --stg-accent:#5b84be;
  --stg-accent-hover:#6b93cc;
  --stg-accent-soft:rgba(91,132,190,.15);
  --stg-accent-border:rgba(91,132,190,.32);
  --stg-accent-text:#8bb0e3;
  --stg-accent-on:#f4f8fd;

  --stg-ok:#79b89b;
  --stg-ok-soft:rgba(121,184,155,.14);
  --stg-warn:#e2b172;
  --stg-warn-bg:#251f15;
  --stg-danger:#ef8a8a;

  --stg-card-shadow:inset 0 1px 0 rgba(255,250,240,.04),0 0 0 1px rgba(255,250,240,.05);
  --stg-tab-shadow:inset 0 1px 0 rgba(255,250,240,.07),0 1px 2px rgba(0,0,0,.22);
  --stg-composer-ring:inset 0 0 0 1px rgba(255,250,240,.08),inset 0 1px 0 rgba(255,250,240,.05),0 4px 14px rgba(0,0,0,.22);
  --stg-composer-ring-hover:inset 0 0 0 1px rgba(255,250,240,.14),0 4px 16px rgba(0,0,0,.26);
  --stg-composer-ring-focus:inset 0 0 0 1px var(--stg-accent),0 0 0 3px rgba(91,132,190,.18),0 6px 18px rgba(0,0,0,.28);
  --stg-popover-shadow:inset 0 0 0 1px rgba(255,250,240,.09),0 16px 44px rgba(0,0,0,.52);

  --stg-quote-bg:#1a1917;
  --stg-quote-border:#3c3830;
  --stg-code-bg:#1b1a18;
  --stg-code-bar:#21201d;
  --stg-code-line:#2b2a25;
  --stg-inline-code-bg:#21201d;
  --stg-inline-code-ink:#e2dcd2;

  --stgw-canvas:var(--stg-s0);
  --stgw-paper:var(--stg-s1);
  --stgw-bg:var(--stg-s1);
  --stgw-surface:var(--stg-s1);
  --stgw-soft:var(--stg-s2);
  --stgw-line:var(--stg-hair);
  --stgw-ink:var(--stg-ink);
  --stgw-heading:var(--stg-ink-heading);
  --stgw-muted:var(--stg-ink-muted);
  --stgw-faint:var(--stg-ink-faint);
  --stgw-accent:var(--stg-accent);
  --stgw-active:var(--stg-accent-soft);
  --stgw-warn:var(--stg-warn);
  --stgw-danger:var(--stg-danger);
  --stgw-selection-bg:rgba(91,132,190,.26);
  --stgw-selection-ink:#eaf1fb;
  --stgw-reader-canvas:var(--stg-s0);
  --stgw-reader-paper:var(--stg-s1);
  --stgw-reader-ink:#d2cfc7;
  --stgw-reader-heading:#eeece6;
  --stgw-reader-accent:#8bb0e3;
  --stgw-reader-line:var(--stg-hair);
  --stgw-code-bg:var(--stg-code-bg);
  --stgw-code-toolbar:var(--stg-code-bar);
  --stgw-code-line:var(--stg-code-line);
  --stgw-sample-bg:var(--stg-code-bg);
  --stgw-sample-bar:var(--stg-code-bar);
  --stgw-sample-line:var(--stg-code-line);
  --stgw-sample-ink:#ebe7de;
  --stgw-sample-muted:#9c988e;
  --stgw-sample-focus:var(--stg-accent-text);
  --stgw-sample-keyword:#dfb3ce;
  --stgw-sample-string:#9fd1b5;
  --stgw-sample-number:#ebbf8a;
  --stgw-sample-title:#9bc5e2;
  --stgw-sample-name:#f29e96;
  --stgw-sample-scroll:#524f47;
  --teacher-ink:var(--stg-ink);
  --teacher-muted:var(--stg-ink-muted);
  --teacher-paper:var(--stg-s1);
  --teacher-line:var(--stg-hair);
  --teacher-accent:var(--stg-accent);
  --teacher-wash:var(--stg-s2);

  -webkit-font-smoothing:antialiased;
  font-weight:380;
  font-variation-settings:"wght" 365;
}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) :is(.stgw-root,.stgj-root,.stgt-frame) :is(h1,h2,h3,strong){
  font-weight:540;
}

/* Classic Palette Light (True STG Desk Graphite/Slate — restrained, neutral) */
html[data-stg-palette=classic] :is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram){
  --stg-s0:#f1f2f4;--stg-s1:#ffffff;--stg-s2:#f6f7f9;--stg-s3:#ebedf1;--stg-s-elev:#ffffff;
  --stg-track:#e9ecf1;--stg-tab-active:#ffffff;
  --stg-ink-heading:#22272f;--stg-ink:#343a43;--stg-ink-muted:#626c78;--stg-ink-faint:#7d8794;
  --stg-hair:#e2e6ec;--stg-hair-strong:#c6ced9;--stg-hair-subtle:rgba(32,38,48,.06);
  --stg-accent:#3d434c;--stg-accent-hover:#2c3138;--stg-accent-soft:rgba(61,67,76,.09);
  --stg-accent-border:rgba(61,67,76,.22);--stg-accent-text:#2e343d;--stg-accent-on:#ffffff;
  --stg-ok:#387259;--stg-ok-soft:rgba(56,114,89,.12);
  --stg-quote-bg:#f5f7fa;--stg-quote-border:#cbd3de;
  --stg-code-bg:#f5f7f9;--stg-code-bar:#edf0f4;--stg-code-line:#e1e5ec;
  --stg-inline-code-bg:#eff2f6;--stg-inline-code-ink:#353f4d;
  --stgw-canvas:var(--stg-s0);--stgw-paper:var(--stg-s1);--stgw-bg:var(--stg-s1);--stgw-surface:var(--stg-s1);
  --stgw-soft:var(--stg-s2);--stgw-line:var(--stg-hair);--stgw-ink:var(--stg-ink);--stgw-heading:var(--stg-ink-heading);
  --stgw-muted:var(--stg-ink-muted);--stgw-faint:var(--stg-ink-faint);--stgw-accent:var(--stg-accent);--stgw-active:var(--stg-accent-soft);
  --stgw-selection-bg:rgba(74,118,176,.20);--stgw-selection-ink:#1c2430;
  --stgw-reader-canvas:var(--stg-s0);--stgw-reader-paper:var(--stg-s1);--stgw-reader-line:var(--stg-hair);
  --stgw-reader-ink:#303640;--stgw-reader-heading:#22272f;--stgw-reader-accent:#2c6cb0;
  --stgw-code-bg:var(--stg-code-bg);--stgw-code-toolbar:var(--stg-code-bar);--stgw-code-line:var(--stg-code-line);
  --stg-composer-ring-focus:0 0 0 1px #5c6f88,0 0 0 3.5px rgba(92,111,136,.14),0 4px 14px rgba(32,38,48,.04);
}

/* Classic Palette Dark */
html[data-stg-palette=classic]:is([data-theme=dark],[data-app-theme=dark],[data-ds-dark-theme]) :is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram),
html[data-stg-palette=classic] body[data-ds-dark-theme] :is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram){
  --stg-s0:#151a22;--stg-s1:#1c222c;--stg-s2:#232b37;--stg-s3:#2c3645;--stg-s-elev:#26303f;
  --stg-track:#181f29;--stg-tab-active:#2c3747;
  --stg-ink-heading:#eef2f8;--stg-ink:#c9d2df;--stg-ink-muted:#98a8be;--stg-ink-faint:#7a8aa0;
  --stg-hair:#2e3848;--stg-hair-strong:#46566c;--stg-hair-subtle:rgba(226,236,248,.07);
  --stg-accent:#7f95b2;--stg-accent-hover:#92a8c5;--stg-accent-soft:rgba(127,149,178,.16);
  --stg-accent-border:rgba(127,149,178,.34);--stg-accent-text:#b2c5de;--stg-accent-on:#11161e;
  --stg-ok:#79b89b;--stg-ok-soft:rgba(121,184,155,.15);
  --stg-quote-bg:#212935;--stg-quote-border:#3f4e63;
  --stg-code-bg:#212934;--stg-code-bar:#28323f;--stg-code-line:#344152;
  --stg-inline-code-bg:#27313f;--stg-inline-code-ink:#dce4f0;
  --stgw-canvas:var(--stg-s0);--stgw-paper:var(--stg-s1);--stgw-bg:var(--stg-s1);--stgw-surface:var(--stg-s1);
  --stgw-soft:var(--stg-s2);--stgw-line:var(--stg-hair);--stgw-ink:var(--stg-ink);--stgw-heading:var(--stg-ink-heading);
  --stgw-muted:var(--stg-ink-muted);--stgw-faint:var(--stg-ink-faint);--stgw-accent:var(--stg-accent);--stgw-active:var(--stg-accent-soft);
  --stgw-selection-bg:rgba(117,156,206,.30);--stgw-selection-ink:#eef4fb;
  --stgw-reader-canvas:var(--stg-s0);--stgw-reader-paper:var(--stg-s1);--stgw-reader-line:var(--stg-hair);
  --stgw-reader-ink:#c9d2df;--stgw-reader-heading:#eef2f8;--stgw-reader-accent:#9ec0e6;
  --stgw-code-bg:var(--stg-code-bg);--stgw-code-toolbar:var(--stg-code-bar);--stgw-code-line:var(--stg-code-line);
  --stg-composer-ring-focus:inset 0 0 0 1px #92a8c5,0 0 0 3px rgba(146,168,197,.18),0 6px 18px rgba(0,0,0,.28);
}

/* 2. Typography & Icon Micro-Craft */
:is(.stgw-root,.stgj-root,.stgt-frame) p{text-wrap:pretty}
:is(.stgw-root,.stgj-root,.stgt-frame) button svg{vertical-align:-.125em}

/* Quiet Single-Button Palette Toggle */
button.stgs-palette-toggle{display:inline-flex!important;align-items:center;gap:6px;min-height:28px!important;height:28px;padding:0 9px!important;border:0!important;border-radius:var(--stg-r-ctl)!important;background:transparent!important;color:var(--stg-ink-muted)!important;font-size:12px!important;font-weight:500;line-height:1;cursor:pointer;box-shadow:none!important}
button.stgs-palette-toggle:hover{background:var(--stg-s3)!important;color:var(--stg-ink-heading)!important}
.stgs-palette-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;background:#c46243}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgs-palette-dot{background:#6b93cc}
button.stgs-palette-toggle[data-palette=classic] .stgs-palette-dot{background:#3d434c}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) button.stgs-palette-toggle[data-palette=classic] .stgs-palette-dot{background:#8fa6c4}

/* 3. Quiet Outer Chrome + Clean Single-Layer Navigation */
.stgt-frame,.stgj-root,.stgw-root{background:var(--stg-s0)!important;color:var(--stg-ink)}
.stgj-root .stgj-header{height:44px;min-height:44px;padding:4px 18px 0;gap:10px;background:var(--stg-s0)!important;border-bottom:0!important}
.stgj-brand strong{font-size:14px;font-weight:600;letter-spacing:-.015em;color:var(--stg-ink-heading)}
.stgj-divider{background:var(--stg-hair-strong);opacity:.55;height:13px}
.stgj-header-actions{display:flex;align-items:center;gap:4px}
.stgj-root .stgj-header button:not(.stgs-palette-toggle){border:0;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);background:transparent}
.stgj-root .stgj-header button:not(.stgs-palette-toggle):hover{background:var(--stg-s3);color:var(--stg-ink-heading)}

/* Slim Learning Page Strip directly on --stg-s0 */
.stgw-root .stgw-document-access{min-height:38px;padding:2px 18px 8px!important;gap:10px;background:var(--stg-s0)!important;border-bottom:0!important}
.stgw-root .stgw-page-tabs{position:relative;align-items:center;gap:2px!important;padding:2px 0}
.stgw-root .stgw-page-tabs>button:not(.stgw-round-trigger){position:relative;z-index:1;min-height:29px;padding:4px 11px;border:0;border-radius:var(--stg-r-ctl);background:transparent!important;color:var(--stg-ink-muted);font-size:12.5px;font-weight:500}
.stgw-root .stgw-page-tabs>button:not(.stgw-round-trigger):hover{background:var(--stg-s3)!important;color:var(--stg-ink-heading)}
.stgw-root .stgw-page-tabs>button[aria-pressed=true]{color:var(--stg-ink-heading)!important;font-weight:600;background:transparent!important}
.stgw-root .stgw-page-tabs .stgw-indicator-line{top:2px;bottom:2px;height:auto;border-radius:var(--stg-r-ctl);background:var(--stg-tab-active);border:0;box-shadow:var(--stg-tab-shadow)}
/* Round & Course triggers: borderless at rest, hover tint only */
.stgw-root .stgw-page-tabs button:focus-visible{outline-offset:-2px!important}
.stgw-root .stgw-page-tabs .stgw-round-trigger{min-height:29px;padding:4px 9px;border:0;border-radius:var(--stg-r-ctl);background:transparent;color:var(--stg-ink-heading);font-size:12px;font-weight:500;box-shadow:none;margin-right:4px}
.stgw-root .stgw-page-tabs .stgw-round-trigger:hover,.stgw-root .stgw-page-tabs .stgw-round-trigger[aria-expanded=true]{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root button.stgw-course-picker{height:29px;min-height:29px;padding:4px 9px;border:0;border-radius:var(--stg-r-ctl);background:transparent;color:var(--stg-ink-muted);box-shadow:none}
.stgw-root button.stgw-course-picker:hover,.stgw-root button.stgw-course-picker[aria-expanded=true]{background:var(--stg-s3)!important;color:var(--stg-ink-heading)!important}
.stgw-tab-count{display:inline;min-width:0;height:auto;margin-left:4px;padding:0;border-radius:0;background:transparent!important;color:var(--stg-ink-faint)!important;font-size:11px;font-weight:500;font-variant-numeric:tabular-nums}

/* 4. Main Workspace Sheet (single micro-contrast lift, zero outer border clutter) */
.stgw-root .stgw-layout{padding:0 14px 12px;gap:0;background:var(--stg-s0)}
.stgw-root .stgw-main{border:0;border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-card-shadow);overflow:hidden}
.stgw-root .stgw-main-tools{min-height:40px;padding:4px 18px!important;background:var(--stg-s1)!important;border-bottom:0!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-main-tools[data-page]:not([data-page=doc]){min-height:34px;box-shadow:none;padding-bottom:0!important}
.stgw-tools-spacer{flex:1}
/* Quiet borderless Reading/Answer/Review switcher */
.stgw-root .stgw-tabs{background:transparent;border:0;border-radius:var(--stg-r-inner);padding:0;gap:2px}
.stgw-root .stgw-tabs button{min-height:26px;padding:4px 10px;font-size:12px;font-weight:500;color:var(--stg-ink-muted);border-radius:var(--stg-r-ctl)}
.stgw-root .stgw-tabs button:hover{color:var(--stg-ink-heading)}
.stgw-root .stgw-tabs button[aria-selected=true]{color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-indicator-pill{top:0;bottom:0;border-radius:var(--stg-r-ctl);background:var(--stg-s2);box-shadow:none}

/* Proximity Document Actions — all borderless until hover */
.stgw-root .stgw-save-state{font-size:11.5px;color:var(--stg-ink-faint);gap:5px;font-variant-numeric:tabular-nums}
.stgw-root .stgw-save-state[data-state=saved] svg{color:var(--stg-ok)}
.stgw-root .stgw-save-state[data-state=dirty]{color:var(--stg-warn)}
.stgw-root .stgw-doc-actions{gap:2px}
.stgw-root .stgw-doc-actions button{min-height:28px;height:28px;border:0;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);font-weight:500;background:transparent}
.stgw-root .stgw-doc-actions button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root .stgw-doc-actions .stgw-retell-action{padding:0 9px;color:var(--stg-ink-muted)}
.stgw-root .stgw-doc-actions .stgw-retell-action:hover{background:var(--stg-accent-soft);color:var(--stg-accent-text)}
.stgw-root .stgw-doc-actions .stgw-teacher-launch{padding:0 10px;background:var(--stg-s2);color:var(--stg-ink-heading);box-shadow:none}
.stgw-root .stgw-doc-actions .stgw-teacher-launch:hover{background:var(--stg-accent-soft);color:var(--stg-accent-text)}

/* 5. Editorial Reading Sheet & Progress Geometry Alignment */
.stgw-root .stgw-scroll{background:var(--stg-s1)!important}
.stgw-root .stgw-scroll[data-reading=true]{background:var(--stg-s1)!important}
.stgw-root .stgw-scroll[data-reading=true]>.stgw-content{--stgw-soft:var(--stg-s2)}
.stgw-root .stgw-content,.stgw-root .stgw-progress-page{background:var(--stg-s1)!important;border:0!important;box-shadow:none!important;border-radius:0!important;margin:0 auto!important;padding:clamp(20px,2.2vw,28px) clamp(24px,4.4vw,64px) 64px!important}
.stgw-root .stgw-scroll[data-reading=true] .stgw-reader-header{box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);border-bottom:0;margin-bottom:24px;padding-bottom:12px}
.stgw-root .stgw-scroll[data-reading=true] .stgw-round-tag{background:transparent;color:var(--stg-accent-text);font-weight:600;padding:0;border-radius:0}

/* Editorial Typography */
.stgw-root :is(.visual-document,.stgw-markdown) :is(h1,h2,h3){position:relative;color:var(--stg-ink-heading)}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h1{padding-bottom:.42em;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h2{padding-bottom:.34em;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
@media(min-width:760px){
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h1::before{content:"H1";position:absolute;left:-26px;top:.45em;font:500 9px/1 var(--stgw-mono);color:var(--stg-ink-faint);opacity:.55;pointer-events:none}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h2::before{content:"H2";position:absolute;left:-26px;top:.48em;font:500 9px/1 var(--stgw-mono);color:var(--stg-ink-faint);opacity:.5;pointer-events:none}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h3::before{content:"H3";position:absolute;left:-26px;top:.45em;font:500 8.5px/1 var(--stgw-mono);color:var(--stg-ink-faint);opacity:.45;pointer-events:none}
}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) blockquote{margin:1.25em 0;padding:12px 16px;border:0;border-inline-start:2.5px solid var(--stg-quote-border);border-radius:0 var(--stg-r-inner) var(--stg-r-inner) 0;background:var(--stg-quote-bg);color:var(--stg-ink)}
.stgw-root :is(.visual-document,.stgw-markdown) :not(pre)>code{background:var(--stg-inline-code-bg);color:var(--stg-inline-code-ink);border:0;border-radius:5px;padding:1.5px 6px;font-size:.88em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) pre{background:var(--stg-code-bg);border:1px solid var(--stg-hair);color:var(--stgw-sample-ink);border-radius:var(--stg-r-card)}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools{background:var(--stg-code-bar);border:1px solid var(--stg-hair);border-bottom-color:var(--stg-hair-subtle);border-radius:var(--stg-r-card) var(--stg-r-card) 0 0}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools+pre{border-top:0;border-radius:0 0 var(--stg-r-card) var(--stg-r-card)}
.stgw-root .stgw-markdown table{display:table;width:100%;border-collapse:separate;border-spacing:0;border-radius:var(--stg-r-inner);overflow:hidden;border:0;box-shadow:0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-markdown th,.stgw-root .stgw-markdown td{border:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);padding:10px 14px}
.stgw-root .stgw-markdown tbody tr:last-child td{box-shadow:none}
.stgw-root .stgw-markdown th{background:var(--stg-s2);color:var(--stg-ink-heading);font-weight:600}

/* 6. Structured Progress Card (1-layer micro-contrast surface) */
.stgw-progress-page>h1{font-size:24px!important;font-weight:600;letter-spacing:-.02em;color:var(--stg-ink-heading);margin:0 0 18px!important}
.stgw-progress-card{display:flex;flex-direction:column;gap:14px;padding:20px 22px;margin:0 0 26px;border:0;border-radius:var(--stg-r-card);background:var(--stg-s2);color:var(--stg-ink-heading);font-variant-numeric:tabular-nums}
.stgw-progress-card-head{display:flex;flex-direction:column;gap:4px}
.stgw-progress-card-label{font-size:12px;color:var(--stg-ink-muted)}
.stgw-progress-card .stgw-progress-summary{padding:0;border:0;border-radius:0;background:transparent;color:var(--stg-ink-heading)}
.stgw-progress-card-status{margin:0;font-size:16px;font-weight:600;line-height:1.55;color:var(--stg-ink-heading)}
.stgw-progress-card[data-progress-state=unrecorded] .stgw-progress-card-status{font-weight:500;color:var(--stg-ink)}
.stgw-progress-card-note{margin:0;font-size:12px;color:var(--stg-ink-muted);line-height:1.7}
.stgw-progress-track{display:block;height:8px;border-radius:999px;background:var(--stg-s3);overflow:hidden}
.stgw-progress-bar{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--stg-accent),var(--stg-ok))}
.stgw-progress-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px 12px}
.stgw-progress-figures{display:flex;align-items:baseline;gap:6px;margin:0}
.stgw-progress-value{font-size:26px;font-weight:600;line-height:1.1;color:var(--stg-accent-text)}
.stgw-progress-total{font-size:13px;color:var(--stg-ink-muted)}
.stgw-progress-chip{padding:2px 8px;border-radius:6px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-size:12px;font-weight:600}
.stgw-progress-pending{font-size:12px;color:var(--stg-ink-muted)}

/* 7. Calm Answer Focus Bay (single elevated focal well, zero double borders) */
.stgw-root .stgw-question{margin:0 0 28px;padding:0 0 26px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-question-heading{display:flex;align-items:baseline;gap:10px;margin-bottom:10px}
.stgw-root .stgw-question-number{padding:0;border:0;background:transparent;font:600 12px/1 var(--stgw-mono);font-variant-numeric:tabular-nums;color:var(--stg-accent-text)}
.stgw-root .stgw-question-heading h2{font-size:16px;font-weight:600;color:var(--stg-ink-heading);margin:0}
.stgw-question-prompt-box{margin:0 0 14px;padding:11px 15px;border:0;border-radius:0 var(--stg-r-inner) var(--stg-r-inner) 0;background:var(--stg-s2);box-shadow:inset 2px 0 0 var(--stg-hair-strong)}
.stgw-question-prompt-box .stgw-markdown{font-size:13.5px;line-height:1.78}
.stgw-answer-well{border-radius:var(--stg-r-card);background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring);overflow:hidden;transition:box-shadow 160ms ease}
.stgw-answer-well:hover{box-shadow:var(--stg-composer-ring-hover)}
.stgw-answer-well:focus-within{box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-answer-well textarea{border:0!important;border-radius:var(--stg-r-card) var(--stg-r-card) 0 0!important;box-shadow:none!important;background:transparent!important;padding:13px 15px!important;min-height:136px;font-size:14px;line-height:1.78;color:var(--stg-ink);caret-color:var(--stg-accent)}
.stgw-answer-well-chin{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 10px 6px 12px;border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);background:color-mix(in srgb,var(--stg-s2) 45%,var(--stg-s-elev));font-size:11.5px;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-answer-well-chin button{min-height:26px!important;padding:3px 8px!important;border:0!important;border-radius:6px!important;color:var(--stg-ink-muted)}
.stgw-answer-well-chin button:hover{background:var(--stg-s3)!important;color:var(--stg-ink-heading)}
.stgw-answer-well-chin>span{margin-left:auto}
.stgw-answer-label-row{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px 12px;margin:17px 0 7px}
.stgw-answer-label-row .stgw-answer-label{margin:0}
.stgw-answer-saved{font-size:11px;color:var(--stg-ink-faint)}
.stgw-answer-saved[data-changed=true]{color:var(--stg-accent-text)}
.stgw-root button.stgw-primary{background:var(--stg-accent)!important;border:0!important;color:var(--stg-accent-on)!important;font-weight:500;box-shadow:0 1px 2px rgba(0,0,0,.09)}
.stgw-root button.stgw-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-root button.stgw-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important;opacity:1!important;box-shadow:none!important}
.stgw-root button.stgw-outline-button{border:0!important;background:var(--stg-s2)!important;color:var(--stg-ink-heading)!important;box-shadow:none!important}
.stgw-root button.stgw-outline-button:hover:not(:disabled){background:var(--stg-s3)!important}

/* 8. Docked & Floating Teacher Panel — Quiet, Borderless Controls */
.stgt-frame[data-teacher-layout=split] .stgt-teacher{background:var(--stg-s1);border:0;box-shadow:inset 1px 0 0 var(--stg-hair-subtle)}
.stgt-frame[data-teacher-layout=float] .stgt-teacher{background:var(--stg-s1);border:0;border-radius:var(--stg-r-panel);box-shadow:var(--stg-popover-shadow)}
.stgt-header{height:46px;min-height:46px;background:var(--stg-s1);border-bottom:0!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgt-teacher-mark{width:24px;height:24px;border-radius:var(--stg-r-ctl);display:inline-grid;place-items:center;background:var(--stg-accent);color:var(--stg-accent-on);font-size:10.5px;font-weight:600;flex-shrink:0}
.stgt-composer{border:0!important;border-radius:var(--stg-r-card)!important;background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring)!important}
.stgt-composer:focus-within{box-shadow:var(--stg-composer-ring-focus)!important}
.stgt-send-preview{background:var(--stg-accent)!important;color:var(--stg-accent-on)!important}
.stgt-send-preview:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important;opacity:1!important}
.stgt-example-user{background:var(--stg-s2)!important;border:0;color:var(--stg-ink-heading)}
.stgt-selection{background:var(--stg-s-elev)!important;border:0!important;box-shadow:var(--stg-popover-shadow)!important;border-radius:10px!important}
.stgt-selection button:nth-child(2){color:var(--stg-accent-text)!important;background:var(--stg-accent-soft)!important}
.stgt-session-menu,.stgw-round-menu,.stgw-course-menu{background:var(--stg-s-elev)!important;border:0!important;box-shadow:var(--stg-popover-shadow)!important;border-radius:var(--stg-r-card)!important}
/* Single-line calm Branch Ribbon — no nested boxes */
.stgt-branch-bar{min-height:32px;padding:3px 12px;background:var(--stg-s2)!important;border-bottom:0!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);gap:6px}
.stgt-branch-back{border:0!important;background:transparent!important;color:var(--stg-ink-heading)!important;padding:3px 6px!important;border-radius:6px;box-shadow:none!important}
.stgt-branch-back:hover{background:var(--stg-s3)!important;color:var(--stg-accent-text)!important}
.stgt-branch-sep{color:var(--stg-ink-faint);opacity:.6;font-size:11px}
.stgt-branch-pill{padding:0!important;border-radius:0!important;background:transparent!important;color:var(--stg-accent-text)!important;font-size:11.5px!important;font-weight:600}
.stgt-branch-bar[data-kind=retell] .stgt-branch-pill{color:var(--stg-warn)!important}
.stgt-branch-color{border:0!important;background:transparent!important;width:22px;height:22px}
.stgt-branch-color:hover{background:var(--stg-s3)!important}
.stgt-branch-dot{width:8px;height:8px;border:0!important}

/* 9. Learning Library & Kickoff Welcome */
.stgw-library{background:var(--stg-s0)!important}
.stgw-library-inner{background:transparent}
.stgw-library-brand{color:var(--stg-accent-text);font-weight:600}
.stgw-library h1{color:var(--stg-ink-heading);font-weight:600;letter-spacing:-.025em}
.stgw-library-card{background:var(--stg-s1)!important;border:0!important;border-radius:var(--stg-r-panel)!important;box-shadow:var(--stg-card-shadow)!important}
.stgw-library-card:first-child{box-shadow:var(--stg-card-shadow),inset 0 2px 0 var(--stg-accent)!important;background:var(--stg-s1)!important}
.stgw-library-symbol{background:var(--stg-s2)!important;border:0!important;color:var(--stg-accent-text)!important;box-shadow:none}
.stgw-library-recent-list{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-learning-space{border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);border-radius:var(--stg-r-inner);padding:14px 12px}
.stgw-root .stgw-learning-space:hover{background:var(--stg-s1);box-shadow:none}
.stgj-kickoff textarea{border:0!important;background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring);border-radius:var(--stg-r-card)}
.stgj-kickoff textarea:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgj-kickoff .stgj-primary{background:var(--stg-accent)!important;border:0!important;color:var(--stg-accent-on)!important;border-radius:var(--stg-r-inner)}
.stgj-kickoff .stgj-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important}
.stgj-kickoff .stgj-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important;opacity:1!important}
/* Align NewLearningWizard & formula dialog with Studio Warm/Classic tokens */
.stgw-onboarding{--stgwo-bg:var(--stg-s0);--stgwo-surface:var(--stg-s1);--stgwo-ink:var(--stg-ink-heading);--stgwo-muted:var(--stg-ink-muted);--stgwo-faint:var(--stg-ink-faint);--stgwo-line:var(--stg-hair);--stgwo-soft:var(--stg-s2);--stgwo-accent:var(--stg-accent);--stgwo-active:var(--stg-accent-soft);--stgwo-danger:var(--stg-danger);background:var(--stg-s0)!important}
.stgw-onboarding .stgw-onboarding-card{background:var(--stg-s1)!important;border:0!important;box-shadow:var(--stg-card-shadow)!important;border-radius:var(--stg-r-panel)!important}
.stgw-onboarding .stgw-onboarding-primary{background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;border:0!important}
.stgw-onboarding .stgw-onboarding-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-root .stgw-math-dialog{border:0;border-radius:var(--stg-r-panel);background:var(--stg-s1);color:var(--stg-ink);box-shadow:var(--stg-popover-shadow)}
.stgw-root .stgw-math-dialog::backdrop{background:rgba(20,18,16,.44);backdrop-filter:blur(6px)}
.stgw-root .stgw-math-dialog h2{color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-math-dialog textarea{background:var(--stg-s-elev);border-color:var(--stg-hair);color:var(--stg-ink);border-radius:var(--stg-r-inner)}
.stgw-root .stgw-math-dialog textarea:focus{border-color:var(--stg-accent);box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-math-actions button:not(.stgw-primary){background:var(--stg-s2);color:var(--stg-ink-heading);border:0}
.stgw-root .stgw-math-actions button:not(.stgw-primary):hover{background:var(--stg-s3)}

/* 10. Mobile & Narrow 420px Safety */
@media(max-width:700px){
  .stgw-root .stgw-layout{padding:0!important}
  .stgw-root .stgw-main{border:0;border-radius:0;box-shadow:none}
  .stgw-root .stgw-document-access{padding:4px 12px 6px!important}
  .stgw-root .stgw-main-tools{padding:4px 12px!important}
  .stgw-root .stgw-content,.stgw-root .stgw-progress-page{padding:20px 18px 48px!important}
}
@media(prefers-reduced-motion:reduce){
  .stgw-answer-well,.stgw-progress-bar{transition:none!important}
}
`;
