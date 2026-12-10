import React, { useEffect, useState } from 'react';
import { motionCSS, tokensCSS } from './design-tokens.js';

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
 * STG Studio skin: "Ink & Paper".
 *
 * Layered after every component stylesheet, so it is the one place where the
 * learning surfaces get their final look. Principles:
 * - Chrome sits on the canvas (s0); content lives on paper (s1). Toolbars align
 *   to the paper column, so the eye travels one vertical axis.
 * - One accent (teal ink) marks the current place and the next action; status
 *   colours appear only where a state really changes.
 * - Hairlines are inset shadows, so states never shift layout.
 * - Motion explains change: entrances rise 4-8px, popovers drop in, the panel
 *   morph is geometry-only. Scripts that measure geometry are never fought:
 *   only opacity, translate and clip-path animate here, and everything stops
 *   under prefers-reduced-motion.
 */
const COL = '896px';
const GUTTER = '16px';
const ALIGN = `max(${GUTTER},calc((100% - ${COL}) / 2))`;

export const studioThemeCSS = `
${tokensCSS}
${motionCSS}

/* ── 1. Foundations ─────────────────────────────────────────────────────── */
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding){font-family:var(--stg-font-ui);accent-color:var(--stg-accent)}
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding) :is(p,li,blockquote,figcaption){text-wrap:pretty}
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding) :is(h1,h2,h3){text-wrap:balance}
:is(.stgw-root,.stgj-root,.stgt-frame) button svg{vertical-align:-.125em}
:is(.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox)::selection,
:is(.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox) ::selection{background-color:var(--stg-marker);color:var(--stg-marker-ink);text-shadow:none}
:is(.stgw-root,.stgj-root,.stgw-onboarding) :is(button,input,select,textarea,a,summary,[tabindex]):focus-visible:not(.stgw-mentor-native-content *,.visual-document,.stgw-dialog){outline:2px solid var(--stg-focus);outline-offset:2px}
:is(.stgw-root .stgw-scroll,.stgj-welcome-scroll,.stgw-library,.stgw-onboarding,.stgt-welcome,.stgt-example,.stgw-course-results,.stgt-session-list,.stgw-round-menu){scrollbar-width:thin;scrollbar-color:var(--stg-hair-strong) transparent}
.stgw-root .stgw-scroll:focus-visible{outline:0}

/* Buttons: one press feel everywhere; tabs never scale (their indicator measures them). */
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *){transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard),box-shadow var(--stg-dur-2) var(--stg-ease-standard),scale var(--stg-dur-1) var(--stg-ease-standard),opacity var(--stg-dur-2)}
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *):disabled{opacity:.5}
:is(.stgw-root button.stgw-primary,.stgw-root button.stgw-outline-button,.stgj-kickoff button,.stgw-onboarding-primary,.stgw-onboarding-secondary,.stgr-primary,.stgr-secondary):active:not(:disabled){scale:.98}

.stgw-root button.stgw-primary{min-height:32px;padding:0 14px;border:0!important;border-radius:var(--stg-r-ctl);background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;letter-spacing:.01em;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgw-root button.stgw-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-root button.stgw-primary:active:not(:disabled){background:var(--stg-accent-press)!important}
.stgw-root button.stgw-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important;box-shadow:none;opacity:1}
.stgw-root button.stgw-outline-button{min-height:32px;padding:0 13px;border:0!important;border-radius:var(--stg-r-ctl);background:var(--stg-s-elev)!important;color:var(--stg-ink-heading)!important;font-weight:500;box-shadow:inset 0 0 0 1px var(--stg-hair-strong),0 1px 1px rgba(0,0,0,.03)}
.stgw-root button.stgw-outline-button:hover:not(:disabled){background:var(--stg-s2)!important;box-shadow:inset 0 0 0 1px var(--stg-hair-strong),0 1px 2px rgba(0,0,0,.05)}
.stgw-root button.stgw-outline-button:active:not(:disabled){background:var(--stg-s3)!important}
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *):active:not(:disabled,.stgw-primary,.stgw-outline-button){background:var(--stg-s3)}

/* ── 2. Palette switch ──────────────────────────────────────────────────── */
button.stgs-palette-toggle{display:inline-flex!important;align-items:center;gap:7px;height:30px;min-height:30px!important;padding:0 10px 0 8px!important;border:0!important;border-radius:999px!important;background:transparent!important;color:var(--stg-ink-muted)!important;font:500 12px/1 var(--stg-font-ui)!important;cursor:pointer;box-shadow:none!important;transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard)}
button.stgs-palette-toggle:hover{background:var(--stg-s3)!important;color:var(--stg-ink-heading)!important}
.stgs-palette-dot{width:12px;height:12px;border-radius:50%;flex-shrink:0;background:conic-gradient(from 45deg,var(--stg-accent) 0 50%,var(--stg-s-elev) 0 100%);box-shadow:0 0 0 1px var(--stg-hair-strong);transition:rotate var(--stg-dur-4) var(--stg-ease-spring)}
button.stgs-palette-toggle[data-palette=classic] .stgs-palette-dot{rotate:180deg}

/* ── 3. App header (journey shell & standalone workbench) ───────────────── */
.stgt-frame,.stgj-root,.stgw-root{background:var(--stg-s0)!important;color:var(--stg-ink)}
.stgj-root .stgj-header,.stgw-root .stgw-header{height:48px;min-height:48px;padding:0 12px 0 10px;gap:8px;background:var(--stg-s0)!important;border-bottom:0!important}
.stgj-root .stgj-header button:not(.stgs-palette-toggle),.stgw-root .stgw-header button{min-height:30px;height:30px;padding:0 9px;border:0;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);background:transparent;font-size:12.5px;font-weight:500}
.stgj-root .stgj-header button:not(.stgs-palette-toggle):hover,.stgw-root .stgw-header button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgj-root .stgj-header-actions>button:not(.stgs-palette-toggle){width:30px;padding:0}
.stgj-divider,.stgw-root .stgw-header-divider{width:1px;height:14px;margin:0 2px;background:var(--stg-hair-strong);opacity:.8}
.stgj-brand strong,.stgw-root .stgw-space-title,.stgw-root .stgw-header-label{font:600 13.5px/1.3 var(--stg-font-ui);letter-spacing:-.005em;color:var(--stg-ink-heading)}
.stgj-header-actions{display:flex;align-items:center;gap:2px}
.stgj-root .stgj-tabs{position:relative;gap:2px;padding:2px;border-radius:10px;background:var(--stg-track);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle)}
.stgj-root .stgj-tabs button{height:28px!important;min-height:28px;padding:0 12px!important;border-radius:8px!important;color:var(--stg-ink-muted)!important;font-size:12.5px!important;font-weight:500;background:transparent}
.stgj-root .stgj-tabs button:hover{color:var(--stg-ink-heading)!important;background:transparent!important}
.stgj-root .stgj-tabs button[aria-selected=true]{background:var(--stg-tab-active)!important;color:var(--stg-ink-heading)!important;box-shadow:var(--stg-tab-shadow)}
.stgj-root .stgj-statusline{min-height:30px;padding:0 18px 6px;gap:8px;border-bottom:0;background:var(--stg-s0);font-size:12px;color:var(--stg-ink-muted)}
.stgj-root .stgj-status-dot{width:6px;height:6px;background:var(--stg-accent);box-shadow:0 0 0 3px var(--stg-accent-soft)}
.stgj-root .stgj-error{margin:0 ${GUTTER} 8px;padding:10px 14px;border:0;border-radius:var(--stg-r-inner);background:var(--stg-danger-soft);color:var(--stg-danger)}

/* ── 4. Lesson strip: round chip, page tabs, course picker ──────────────── */
.stgw-root .stgw-document-access{min-height:42px;padding-top:0;padding-bottom:0;padding-left:${ALIGN};padding-right:${ALIGN};gap:12px;background:var(--stg-s0)!important;border-bottom:0!important}
.stgw-root .stgw-page-tabs{position:relative;align-self:stretch;align-items:center;gap:2px!important;padding:0}
.stgw-root .stgw-page-tabs>button:not(.stgw-round-trigger){position:relative;z-index:1;align-self:stretch;min-height:40px;padding:0 10px;border:0;border-radius:0;background:transparent!important;color:var(--stg-ink-muted);font-size:13px;font-weight:500;letter-spacing:.005em}
.stgw-root .stgw-page-tabs>button:not(.stgw-round-trigger):hover{color:var(--stg-ink-heading)}
.stgw-root .stgw-page-tabs>button[aria-pressed=true]{color:var(--stg-ink-heading)!important;font-weight:500;background:transparent!important}
.stgw-root .stgw-page-tabs button:focus-visible{outline-offset:-4px!important;border-radius:var(--stg-r-ctl)}
.stgw-root .stgw-page-tabs .stgw-indicator-line{top:auto;bottom:0;height:2px;border-radius:0;background:transparent;box-shadow:none}
.stgw-root .stgw-page-tabs .stgw-indicator-line::before{content:"";position:absolute;inset:0 10px;border-radius:2px 2px 0 0;background:var(--stg-accent)}
.stgw-sliding-indicator{transition:left var(--stgw-motion-normal) var(--stg-ease-out),width var(--stgw-motion-normal) var(--stg-ease-out)}
.stgw-root .stgw-tab-count{display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:6px;padding:0 5px;border-radius:999px;background:var(--stg-s3)!important;color:var(--stg-ink-muted)!important;font:600 10.5px/1 var(--stg-font-ui);font-variant-numeric:tabular-nums;vertical-align:1px}
.stgw-root .stgw-page-tabs>button[aria-pressed=true] .stgw-tab-count{background:var(--stg-accent-soft)!important;color:var(--stg-accent-text)!important}
.stgw-root .stgw-page-tabs .stgw-round-trigger{align-self:center;height:28px;min-height:28px;margin-right:6px;padding:0 8px 0 10px;gap:6px;border:0;border-radius:999px;background:var(--stg-s1);box-shadow:inset 0 0 0 1px var(--stg-hair);color:var(--stg-ink-heading);font-size:12px;font-weight:500}
.stgw-root .stgw-page-tabs .stgw-round-trigger:hover,.stgw-root .stgw-page-tabs .stgw-round-trigger[aria-expanded=true]{background:var(--stg-s-elev);box-shadow:inset 0 0 0 1px var(--stg-hair-strong);color:var(--stg-ink-heading)}
.stgw-root .stgw-round-trigger svg{color:var(--stg-ink-faint);transition:transform var(--stg-dur-3) var(--stg-ease-out)}
.stgw-root button.stgw-course-picker{height:28px;min-height:28px;max-width:220px;padding:0 8px 0 10px;gap:6px;border:0;border-radius:999px;background:transparent;box-shadow:inset 0 0 0 1px var(--stg-hair);color:var(--stg-ink-muted);font-size:12px;font-weight:500}
.stgw-root button.stgw-course-picker:hover,.stgw-root button.stgw-course-picker[aria-expanded=true]{background:var(--stg-s1)!important;box-shadow:inset 0 0 0 1px var(--stg-hair-strong);color:var(--stg-ink-heading)!important}
.stgw-course-picker>svg:last-child{transition:rotate var(--stg-dur-3) var(--stg-ease-out)}
.stgw-root .stgw-empty-course-tag{font-size:12px;color:var(--stg-ink-faint)}

/* ── 5. Tools row: view switcher, save state, document actions ──────────── */
.stgw-root .stgw-layout{padding:0;gap:0;background:var(--stg-s0)}
.stgw-root .stgw-main{border:0;border-radius:0;background:var(--stg-s0);box-shadow:none}
.stgw-root .stgw-main-tools{min-height:44px;padding-top:4px;padding-bottom:6px;padding-left:${ALIGN};padding-right:${ALIGN};gap:10px;background:var(--stg-s0)!important;border-bottom:0!important;box-shadow:none}
.stgw-root .stgw-main-tools[data-page]:not([data-page=doc]){min-height:36px;padding-bottom:2px}
.stgw-tools-spacer{flex:1}
.stgw-root .stgw-tabs{gap:0;padding:2px;border:0;border-radius:10px;background:var(--stg-track);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle)}
.stgw-root .stgw-tabs button{min-height:28px;padding:0 13px;border-radius:8px;color:var(--stg-ink-muted);font-size:12.5px;font-weight:500}
.stgw-root .stgw-tabs button:hover{color:var(--stg-ink-heading)}
.stgw-root .stgw-tabs button[aria-selected=true]{color:var(--stg-ink-heading);font-weight:500}
.stgw-root .stgw-tabs .stgw-indicator-pill{top:2px;bottom:2px;border-radius:8px;background:var(--stg-tab-active);box-shadow:var(--stg-tab-shadow)}
.stgw-root .stgw-save-state{gap:6px;min-width:0;margin-right:6px;font-size:12px;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-root .stgw-save-state[data-state=saved] svg{color:var(--stg-ok)}
.stgw-root .stgw-save-state[data-state=dirty]{color:var(--stg-warn)}
.stgw-root .stgw-save-state .stgw-draft-dot{width:6px;height:6px;box-shadow:0 0 0 3px var(--stg-warn-soft)}
.stgw-root .stgw-save-state .stgw-spinner{width:11px;height:11px;border-color:var(--stg-hair-strong);border-top-color:var(--stg-accent)}
.stgw-root .stgw-doc-actions{gap:2px}
.stgw-root .stgw-doc-actions button{min-height:30px;height:30px;border:0;border-radius:var(--stg-r-ctl);background:transparent;color:var(--stg-ink-muted);font-size:12.5px;font-weight:500}
.stgw-root .stgw-doc-actions .stgw-icon{width:30px!important;height:30px!important;padding:0}
.stgw-root .stgw-doc-actions button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root .stgw-doc-actions .stgw-retell-action{padding:0 10px;margin-left:4px}
.stgw-root .stgw-doc-actions .stgw-retell-action:hover:not(:disabled){background:var(--stg-accent-soft);color:var(--stg-accent-text)}
.stgw-root .stgw-doc-actions .stgw-teacher-launch{padding:0 12px;margin-left:2px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-weight:600}
.stgw-root .stgw-doc-actions .stgw-teacher-launch:hover:not(:disabled){background:color-mix(in srgb,var(--stg-accent) 15%,transparent);color:var(--stg-accent-text)}
.stgw-spinner{border-color:var(--stg-hair-strong);border-top-color:currentColor}

/* Notices sit on the same axis as the paper and drop in. */
.stgw-root .stgw-note{align-items:center;margin:6px ${ALIGN} 2px;padding:9px 10px 9px 14px;border:0;border-radius:var(--stg-r-inner);background:var(--stg-s1);box-shadow:var(--stg-card-shadow);font-size:12.5px;line-height:1.6;color:var(--stg-ink);animation:stg-drop var(--stg-dur-3) var(--stg-ease-out) both}
.stgw-root .stgw-note[data-tone=warning]{background:var(--stg-warn-bg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-warn) 24%,transparent)}
.stgw-root .stgw-note[data-tone=error]{background:var(--stg-danger-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-danger) 24%,transparent);color:var(--stg-danger)}
.stgw-root .stgw-note .stgw-note-actions{gap:6px;margin-top:8px}

/* A floating teacher insets the scroll by --stgt-float-reserve and the paper
   re-centres in what is left; chrome follows the same axis (16px scroll gutter). */
.stgt-reading[data-float-reserve] .stgw-root :is(.stgw-document-access,.stgw-main-tools){padding-left:calc(${GUTTER} + max(0px,(100% - var(--stgt-float-reserve) - ${GUTTER} - ${COL}) / 2))}
.stgt-reading[data-float-reserve] .stgw-root .stgw-note{margin-left:calc(${GUTTER} + max(0px,(100% - var(--stgt-float-reserve) - ${GUTTER} - ${COL}) / 2))}
.stgw-root .stgw-note .stgw-note-actions button{min-height:28px;padding:0 10px;background:var(--stg-s-elev);box-shadow:inset 0 0 0 1px var(--stg-hair-strong)}
.stgw-root .stgw-note .stgw-icon{width:28px!important;height:28px!important;margin:-4px -4px -4px 0;color:var(--stg-ink-muted)}

/* ── 6. The paper: one sheet on the canvas ─────────────────────────────── */
.stgw-root .stgw-scroll{padding-inline:${GUTTER}}
.stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton){width:100%;max-width:${COL};margin:6px auto 48px;padding:clamp(26px,3vw,40px) clamp(22px,5vw,72px) 72px;border:0;border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-sheet-shadow)}
.stgw-root .stgw-scroll[data-reading=true]>.stgw-content{--stgw-soft:var(--stg-s2);--stgw-font:var(--stg-font-ui);--stgw-mono:var(--stg-font-mono);background:var(--stg-s1)}
.stgw-root .stgw-scroll>.stgw-ec-wrap{max-width:${COL};margin:6px auto 48px;min-block-size:calc(100% - 54px);border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-sheet-shadow)}
.stgw-root .stgw-scroll>.stgw-progress-page{animation:stg-rise var(--stg-dur-4) var(--stg-ease-out) backwards}

/* Reader header: a quiet meta line, the document title carries the page. */
.stgw-root .stgw-scroll[data-reading] .stgw-reader-header{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:16px;row-gap:2px;margin-bottom:30px;padding-bottom:14px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair);transition:box-shadow var(--stg-dur-3) var(--stg-ease-standard)}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-heading{grid-area:1/1;margin:0;min-width:0}
.stgw-root .stgw-scroll[data-reading] :is(.stgw-file-label,.stgw-lesson-context){grid-column:1/-1;margin:0}
.stgw-scroll[data-reading=true] .stgw-content:has(.visual-document:focus) .stgw-reader-header{box-shadow:inset 0 -1px 0 var(--stg-accent-border)}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-heading .stgw-lesson-title{font:600 13px/1.5 var(--stg-font-ui);letter-spacing:0;color:var(--stg-ink-heading)}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:1/2;margin:0;gap:6px;font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-round-tag{padding:1px 8px;border-radius:999px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-size:11px;font-weight:600}
.stgw-root .stgw-scroll[data-reading] .stgw-file-label{gap:6px;font:11px/1.6 var(--stg-font-mono);color:var(--stg-ink-faint)}
.stgw-root .stgw-scroll[data-reading] .stgw-file-label>button{min-height:24px;padding:0 7px;border-radius:6px;font:500 11.5px/1 var(--stg-font-ui);color:var(--stg-accent-text)}
.stgw-root .stgw-scroll[data-reading] .stgw-file-label>button:hover:not(:disabled){background:var(--stg-accent-soft)}
.stgw-root .stgw-lesson-eyebrow{color:var(--stg-ink-faint)}
.stgw-root .stgw-lesson-context{color:var(--stg-ink-muted)}

/* ── 7. Editorial typography ───────────────────────────────────────────── */
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-content>.stgw-markdown){font-size:16px;line-height:1.8;color:var(--stg-ink)}
.stgw-root :is(.visual-document,.stgw-markdown) :is(h1,h2,h3,h4){position:relative;color:var(--stg-ink-heading);font-family:var(--stg-font-display);font-weight:600}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h1{font-size:clamp(26px,2.4vw,31px);line-height:1.3;letter-spacing:-.015em;margin:0 0 .75em;padding:0;box-shadow:none}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h2{font-size:22px;line-height:1.4;letter-spacing:-.01em;margin:1.9em 0 .6em;padding:0;box-shadow:none}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h3{font-size:18px;line-height:1.45;letter-spacing:-.005em;margin:1.6em 0 .5em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h4{font-size:16px;line-height:1.5;margin:1.4em 0 .4em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown)>:first-child{margin-top:0}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) p{margin:0 0 .95em}
.stgw-root :is(.visual-document,.stgw-markdown) strong{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root :is(.visual-document,.stgw-markdown) :is(ul,ol){padding-left:1.45em}
.stgw-root :is(.visual-document,.stgw-markdown) li{margin:.32em 0;padding-left:.2em}
.stgw-root :is(.visual-document,.stgw-markdown) li::marker{color:var(--stg-ink-faint)}
.stgw-root :is(.visual-document,.stgw-markdown) ol>li::marker{font-variant-numeric:tabular-nums;font-weight:500;color:var(--stg-ink-muted)}
.stgw-root :is(.visual-document,.stgw-markdown) a{color:var(--stg-accent-text);text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:var(--stg-accent-border);text-underline-offset:3px;border-bottom:0;transition:text-decoration-color var(--stg-dur-2)}
.stgw-root :is(.visual-document,.stgw-markdown) a:hover{text-decoration-color:currentColor}
.stgw-root :is(.visual-document,.stgw-markdown) hr{height:1px;margin:2.4em 0;border:0;background:var(--stg-hair)}
.stgw-root :is(.visual-document,.stgw-markdown) img{border-radius:var(--stg-r-inner);box-shadow:0 0 0 1px var(--stg-hair-subtle)}
.stgw-root :is(.visual-document,.stgw-markdown) mark{padding:.05em .2em;border-radius:3px;background:var(--stg-marker);color:var(--stg-marker-ink)}
@media(min-width:760px){
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) :is(h1,h2,h3)::before{position:absolute;left:-30px;font:500 9px/1 var(--stg-font-mono);letter-spacing:.04em;color:var(--stg-ink-faint);opacity:.42;pointer-events:none;transition:opacity var(--stg-dur-2) var(--stg-ease-standard)}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h1::before{content:"H1";top:.62em}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h2::before{content:"H2";top:.66em}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h3::before{content:"H3";top:.62em}
  .stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) :is(h1,h2,h3):hover::before{opacity:.9}
}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) blockquote{margin:1.4em 0;padding:.7em 1.1em;border:0;border-inline-start:3px solid var(--stg-quote-border);border-radius:0 var(--stg-r-inner) var(--stg-r-inner) 0;background:var(--stg-quote-bg);color:var(--stg-ink)}
.stgw-root :is(.visual-document,.stgw-markdown) :not(pre)>code{padding:.12em .42em;border:0;border-radius:5px;background:var(--stg-inline-code-bg);color:var(--stg-inline-code-ink);font-family:var(--stg-font-mono);font-size:.86em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) pre{padding:14px 18px 16px;border:1px solid var(--stg-code-line);border-radius:var(--stg-r-card);background:var(--stg-code-bg);color:var(--stg-code-ink);font-family:var(--stg-font-mono);font-size:14px;line-height:1.7;scrollbar-color:var(--stg-hair-strong) transparent}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools{min-height:32px;padding:3px 6px 3px 12px;border:1px solid var(--stg-code-line);border-bottom:1px solid var(--stg-code-line);border-radius:var(--stg-r-card) var(--stg-r-card) 0 0;background:var(--stg-code-bar)}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools+pre{border-top:0;border-radius:0 0 var(--stg-r-card) var(--stg-r-card)}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools :is(.edh-code-language,.edh-code-copy){color:var(--stg-ink-muted);font:500 11.5px/1 var(--stg-font-ui);border-radius:6px}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools :is(.edh-code-language,.edh-code-copy):hover{color:var(--stg-ink-heading);background:var(--stg-s3)}
.stgw-root .stgw-markdown pre{border-color:var(--stg-code-line);background:var(--stg-code-bg);color:var(--stg-code-ink);border-radius:var(--stg-r-card)}
.stgw-root .stgw-markdown :is(.hljs-keyword,.hljs-selector-tag,.hljs-literal){color:var(--stg-syn-keyword)}
.stgw-root .stgw-markdown :is(.hljs-string,.hljs-attr){color:var(--stg-syn-string)}
.stgw-root .stgw-markdown .hljs-number{color:var(--stg-syn-number)}
.stgw-root .stgw-markdown .hljs-title{color:var(--stg-syn-title)}
.stgw-root .stgw-markdown .hljs-comment{color:var(--stg-syn-comment)}
.stgw-root .stgw-markdown table{display:table;width:100%;border-collapse:separate;border-spacing:0;overflow:hidden;border:0;border-radius:var(--stg-r-inner);box-shadow:0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-markdown :is(th,td){border:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);padding:10px 14px}
.stgw-root .stgw-markdown tbody tr:last-child td{box-shadow:none}
.stgw-root .stgw-markdown th{background:var(--stg-s2);color:var(--stg-ink-heading);font-size:13px;font-weight:600}
.stgw-root .stgw-rich .visual-document .tableWrapper{border-color:var(--stg-hair);border-radius:var(--stg-r-inner)}
.stgw-root .stgw-rich .visual-document :is(td,th){border-color:var(--stg-hair-subtle)}
.stgw-root .stgw-rich .visual-document th{background:var(--stg-s2);color:var(--stg-ink-heading)}
.stgw-root .stgw-bottom-hint{margin-top:40px;padding-top:16px;border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair);font-size:12px;color:var(--stg-ink-faint)}
.stgw-root .stgw-bottom-hint svg{color:var(--stg-ok)}
.stgw-root .stgw-bottom-hint button{min-height:30px;padding:0 10px;color:var(--stg-accent-text);font-weight:500}
.stgw-root .stgw-bottom-hint button:hover:not(:disabled){background:var(--stg-accent-soft)}
.stgw-root .stgw-source{border:0!important;border-radius:var(--stg-r-card)!important;background:var(--stg-code-bg)!important;box-shadow:inset 0 0 0 1px var(--stg-code-line);font-family:var(--stg-font-mono)!important;color:var(--stg-code-ink)}

/* ── 8. Answering ───────────────────────────────────────────────────────── */
.stgw-root .stgw-question{margin:0 0 36px;padding:0 0 32px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-question-heading{align-items:baseline;gap:12px;margin-bottom:12px}
.stgw-root .stgw-question-number{flex-shrink:0;padding:3px 6px;border-radius:6px;background:var(--stg-accent-soft);font:600 11.5px/1 var(--stg-font-mono);letter-spacing:.02em;font-variant-numeric:tabular-nums;color:var(--stg-accent-text);translate:0 -2px}
.stgw-root .stgw-question-heading h2{margin:0;font:600 16.5px/1.55 var(--stg-font-ui);color:var(--stg-ink-heading)}
.stgw-root .stgw-question-prompt-box{margin:0 0 18px;padding:12px 16px;border:0;border-radius:var(--stg-r-inner);background:var(--stg-s2);box-shadow:none}
.stgw-root .stgw-question-prompt-box .stgw-markdown{font-size:14px;line-height:1.8;color:var(--stg-ink)}
.stgw-root .stgw-answer-label-row{align-items:baseline;gap:4px 12px;margin:18px 0 8px}
.stgw-root .stgw-answer-label{margin:0;font-size:12.5px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-saved{font-size:11.5px;color:var(--stg-ink-faint)}
.stgw-root .stgw-answer-saved[data-changed=true]{color:var(--stg-accent-text)}
.stgw-root .stgw-answer-well{border-radius:var(--stg-r-card);background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring);overflow:hidden;transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgw-root .stgw-answer-well:hover{box-shadow:var(--stg-composer-ring-hover)}
.stgw-root .stgw-answer-well:focus-within{box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-answer-well textarea{display:block;width:100%;min-height:140px;padding:14px 16px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;font-size:14.5px;line-height:1.8;color:var(--stg-ink);caret-color:var(--stg-accent)}
.stgw-answer-well textarea:focus-visible{outline:0!important}
.stgw-root .stgw-answer-well-chin{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px 4px 14px;border-top:0;background:transparent;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);font-size:11.5px;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-root .stgw-answer-well-chin button{min-height:26px!important;padding:0 8px!important;border:0!important;border-radius:6px!important;color:var(--stg-ink-muted);font-size:12px}
.stgw-root .stgw-answer-well-chin button:hover:not(:disabled){background:var(--stg-s3)!important;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-well-chin>span{margin-left:auto}
.stgw-root .stgw-answer-footer{gap:10px;padding-top:6px}
.stgw-root .stgw-answer-footer>p{font-size:12px;line-height:1.6;color:var(--stg-ink-faint)}
.stgw-root .stgw-previous{margin:14px 0 0;font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-previous summary{width:max-content;max-width:100%;padding:2px 0;cursor:pointer;color:var(--stg-ink-muted)}
.stgw-root .stgw-previous summary:hover{color:var(--stg-ink-heading)}
.stgw-root .stgw-previous pre{margin-top:8px;padding:12px 14px;border-radius:var(--stg-r-inner);background:var(--stg-s2);color:var(--stg-ink)}
.stgw-root .stgw-review-intro{display:inline-flex;align-items:center;gap:6px;margin-bottom:24px;padding:4px 10px;border-radius:999px;background:var(--stg-s2);font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-record{margin:0 0 14px;border:0;border-radius:var(--stg-r-card);background:var(--stg-s1);box-shadow:inset 0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-record summary{gap:10px;padding:13px 16px;background:transparent;font-size:13px;font-weight:600;color:var(--stg-ink-heading);transition:background-color var(--stg-dur-2)}
.stgw-root .stgw-record summary:hover{background:var(--stg-s2)}
.stgw-root .stgw-record summary::before{content:"";display:inline-block;flex-shrink:0;width:6px;height:6px;margin:0 2px;border-right:1.5px solid var(--stg-ink-faint);border-bottom:1.5px solid var(--stg-ink-faint);transform:none;rotate:-45deg;transition:rotate var(--stg-dur-3) var(--stg-ease-out)}
.stgw-root .stgw-record[open]>summary::before{transform:none;rotate:45deg}
.stgw-root .stgw-record[open]>summary{box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-record summary small{font-size:11.5px;font-weight:400;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-root .stgw-record-body{padding:18px 20px}

/* ── 9. Progress ───────────────────────────────────────────────────────── */
.stgw-progress-page>h1{margin:0 0 20px!important;font:600 24px/1.3 var(--stg-font-display)!important;letter-spacing:-.015em;color:var(--stg-ink-heading)}
.stgw-progress-card{display:flex;flex-direction:column;gap:16px;margin:0 0 28px;padding:22px 24px;border:0;border-radius:var(--stg-r-panel);background:var(--stg-s2);color:var(--stg-ink-heading);font-variant-numeric:tabular-nums}
.stgw-progress-card-head{display:flex;flex-direction:column;gap:4px}
.stgw-progress-card-label{font-size:12px;letter-spacing:.01em;color:var(--stg-ink-muted)}
.stgw-progress-card .stgw-progress-summary{padding:0;border:0;border-radius:0;background:transparent;color:var(--stg-ink-heading)}
.stgw-progress-card-status{margin:0;font-size:16px;font-weight:600;line-height:1.55;color:var(--stg-ink-heading)}
.stgw-progress-card[data-progress-state=unrecorded] .stgw-progress-card-status{font-weight:500;color:var(--stg-ink)}
.stgw-progress-card-note{margin:0;font-size:12.5px;line-height:1.7;color:var(--stg-ink-muted)}
.stgw-progress-track{display:block;height:6px;overflow:hidden;border-radius:999px;background:var(--stg-s3)}
.stgw-progress-bar{display:block;height:100%;border-radius:inherit;background:var(--stg-accent);animation:stg-fill 900ms var(--stg-ease-out) 120ms backwards}
.stgw-progress-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px 12px}
.stgw-progress-figures{display:flex;align-items:baseline;gap:6px;margin:0}
.stgw-progress-value{font:600 30px/1 var(--stg-font-display);letter-spacing:-.02em;color:var(--stg-accent-text)}
.stgw-progress-total{font-size:13px;color:var(--stg-ink-muted)}
.stgw-progress-chip{padding:2px 9px;border-radius:999px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-size:12px;font-weight:600}
.stgw-progress-pending{font-size:12px;color:var(--stg-ink-muted)}
.stgw-progress-page>.stgw-muted{color:var(--stg-ink-muted)}

/* ── 10. Teacher panel ─────────────────────────────────────────────────── */
.stgt-frame{font-family:var(--stg-font-ui)}
.stgt-frame[data-teacher-layout=split] .stgt-teacher{border:0;border-radius:0;background:var(--stg-s1);box-shadow:inset 1px 0 0 var(--stg-hair)}
.stgt-frame[data-teacher-layout=float] .stgt-teacher{border:0;border-radius:16px;background:var(--stg-s1);box-shadow:var(--stg-popover-shadow)}
.stgt-frame[data-teacher-narrow=true] .stgt-teacher{border:0;border-radius:16px 16px 0 0;box-shadow:inset 0 1px 0 var(--stg-hair),0 -12px 32px -18px rgba(0,0,0,.18)}
@media(max-width:900px){.stgt-frame[data-teacher-open] .stgt-teacher{border-radius:16px 16px 0 0;box-shadow:inset 0 1px 0 var(--stg-hair),0 -12px 32px -18px rgba(0,0,0,.18)}}
.stgt-teacher{animation:stg-fade var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgt-frame .stgt-header{height:48px;min-height:48px;padding:0 8px 0 10px;background:var(--stg-s1);border-bottom:0!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgt-frame[data-teacher-layout=float] .stgt-header{height:46px;min-height:46px;padding:0 8px 0 10px}
.stgt-header button{width:30px;height:30px;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard)}
.stgt-header button:hover{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgt-header button:active{background:var(--stg-accent-soft)}
.stgt-header button:focus-visible,.stgt-header:focus-visible{outline:2px solid var(--stg-focus);outline-offset:-2px}
.stgt-window-actions{gap:2px}
.stgt-caption{font-size:11px;color:var(--stg-ink-faint)}
.stgt-teacher-mark{display:inline-grid;place-items:center;flex-shrink:0;width:24px;height:24px;border-radius:7px;background:var(--stg-accent);color:var(--stg-accent-on);font:700 10px/1 var(--stg-font-ui);letter-spacing:.03em;box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.stgt-header button.stgt-session-trigger{gap:8px;min-height:32px;padding:4px 8px 4px 4px;border-radius:var(--stg-r-ctl);color:var(--stg-ink-heading)}
.stgt-header button.stgt-session-trigger:hover,.stgt-header button.stgt-session-trigger[aria-expanded=true]{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgt-session-trigger strong{font-size:13.5px;font-weight:600;letter-spacing:-.005em}
.stgt-session-caret{color:var(--stg-ink-faint);transition:rotate var(--stg-dur-3) var(--stg-ease-out)}
.stgt-chat{--dsw-specific-input-major:var(--stg-s-elev);--dsw-radius-panel:14px}
.stgt-notice{padding:8px 16px;background:var(--stg-s2);color:var(--stg-ink-muted);font-size:12px}
.stgt-error{color:var(--stg-danger)}
.stgt-footnote{font-size:11px;color:var(--stg-ink-faint)}
.stgt-branch-bar{min-height:34px;padding:4px 10px;gap:6px;border-bottom:0!important;background:var(--stg-accent-softer)!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);font-size:12px;color:var(--stg-ink-muted);animation:stg-drop var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgt-branch-bar[data-kind=retell]{background:var(--stg-warn-soft)!important}
.stgt-branch-back{padding:3px 8px!important;border:0!important;border-radius:6px;background:transparent!important;color:var(--stg-ink-heading)!important;font:500 12px/1.2 var(--stg-font-ui)!important;box-shadow:none!important}
.stgt-branch-back:hover{background:var(--stg-s3)!important;color:var(--stg-accent-text)!important}
.stgt-branch-sep{color:var(--stg-ink-faint);opacity:.7;font-size:11px}
.stgt-branch-pill{padding:0!important;border-radius:0!important;background:transparent!important;color:var(--stg-accent-text)!important;font-size:12px!important;font-weight:600}
.stgt-branch-bar[data-kind=retell] .stgt-branch-pill{color:var(--stg-warn)!important}
.stgt-branch-anchor{color:var(--stg-ink-muted)}
.stgt-branch-color{width:24px;height:24px;border:0!important;background:transparent!important}
.stgt-branch-color:hover{background:var(--stg-s3)!important}
.stgt-branch-dot{width:9px;height:9px;border:0!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.stgt-welcome{padding:40px 28px 20px;color:var(--stg-ink-muted);font-size:13.5px;line-height:1.8}
.stgt-welcome>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgt-welcome>:nth-child(2){animation-delay:50ms}.stgt-welcome>:nth-child(3){animation-delay:100ms}.stgt-welcome>:nth-child(n+4){animation-delay:150ms}
.stgt-welcome-mark{color:var(--stg-accent)}
.stgt-welcome h2{margin:0 0 10px;font:600 20px/1.45 var(--stg-font-display);letter-spacing:-.01em;color:var(--stg-ink-heading)}
.stgt-composer{border:0!important;border-radius:14px!important;background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring)!important;transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgt-composer:focus-within{box-shadow:var(--stg-composer-ring-focus)!important}
.stgt-composer-tools{color:var(--stg-ink-faint);font-size:11px}
.stgt-send-preview{background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;opacity:1!important}
.stgt-send-preview:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important}
.stgt-sample-toggle{color:var(--stg-accent-text);font-weight:500}
.stgt-example-label{color:var(--stg-ink-faint)}
.stgt-example-user{border:0;background:var(--stg-s2)!important;color:var(--stg-ink-heading)}
.stgt-example blockquote{border-left-color:var(--stg-accent-border);color:var(--stg-ink-muted)}
.stgt-resize-se::after{border-color:var(--stg-ink-faint)}
.stgt-resize-se:hover::after,.stgt-resize-se:focus-visible::after{border-color:var(--stg-accent)}
@media(max-width:900px){.stgt-frame .stgt-header{height:44px;min-height:44px}.stgt-welcome{padding:18px 20px}.stgt-welcome h2{font-size:18px}}
@container teacher (max-height:520px){.stgt-welcome{padding:16px 20px 12px}.stgt-welcome h2{font-size:17px;line-height:1.5;margin-bottom:6px}}

/* ── 11. Popovers: round, course and conversation menus ────────────────── */
:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu){border:0!important;border-radius:var(--stg-r-card)!important;background:var(--stg-s-elev)!important;color:var(--stg-ink);box-shadow:var(--stg-popover-shadow)!important;font-family:var(--stg-font-ui);opacity:0;translate:0 -4px;transition:opacity var(--stg-dur-2) var(--stg-ease-out),translate var(--stg-dur-3) var(--stg-ease-out),display var(--stg-dur-2) allow-discrete,overlay var(--stg-dur-2) allow-discrete}
:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu):popover-open{opacity:1;translate:0 0;animation:none!important}
@starting-style{:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu):popover-open{opacity:0;translate:0 -4px}}
.stgw-root .stgw-round-menu{padding:6px}
.stgw-root .stgw-round-menu-heading{padding:8px 10px 10px;font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--stg-ink-heading)}
.stgw-root .stgw-round-menu-heading small{font-size:11.5px;color:var(--stg-ink-faint)}
.stgw-root .stgw-round-menu button{min-height:36px;padding:7px 10px;border-radius:var(--stg-r-ctl);color:var(--stg-ink);font:13px/1.45 var(--stg-font-ui)}
.stgw-root .stgw-round-menu button:is(:hover,:focus-visible){background:var(--stg-s2);color:var(--stg-ink-heading);box-shadow:none}
.stgw-root .stgw-round-menu button[aria-checked=true]{background:var(--stg-accent-soft);color:var(--stg-accent-text);font-weight:500}
.stgw-root .stgw-round-mark{color:var(--stg-ink-faint);opacity:1}
.stgw-root .stgw-round-menu button[aria-checked=true] .stgw-round-mark{color:inherit}
.stgw-root .stgw-round-divider{background:var(--stg-hair-subtle);margin:4px 8px}
.stgw-root .stgw-course-menu-heading{padding:14px 16px 10px}
.stgw-root .stgw-course-menu-heading strong{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-course-menu-heading>span{font-size:11px;color:var(--stg-ink-faint)}
.stgw-root .stgw-course-search{min-height:34px;margin:0 8px 6px;border:0;border-radius:var(--stg-r-ctl);background:var(--stg-s2);color:var(--stg-ink-faint);transition:background-color var(--stg-dur-2),box-shadow var(--stg-dur-2)}
.stgw-root .stgw-course-search:focus-within{background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-course-results button[role=option]{min-height:40px;padding:9px 10px;border-radius:var(--stg-r-ctl);color:var(--stg-ink);font-size:13px}
.stgw-root .stgw-course-results button[role=option]:is(:hover,:focus-visible){background:var(--stg-s2);color:var(--stg-ink-heading);box-shadow:none}
.stgw-root .stgw-course-results button[aria-selected=true]{background:var(--stg-accent-soft);color:var(--stg-accent-text)}
.stgw-root .stgw-course-results small{border-radius:999px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-size:10px;font-weight:600}
.stgw-root .stgw-course-group-label{padding:10px 10px 4px;font-size:11px;font-weight:500;color:var(--stg-ink-faint)}
.stgw-root .stgw-course-menu-footnote{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);font-size:11px;color:var(--stg-ink-faint)}
.stgt-session-heading span{font-size:12.5px;color:var(--stg-ink-heading)}
.stgt-session-heading small{font-size:11px;color:var(--stg-ink-faint)}
.stgt-session-menu button:hover:not(:disabled),.stgt-session-menu button:focus-visible{background:var(--stg-s2)!important;box-shadow:none!important}
.stgt-session-menu button:focus-visible{outline:2px solid var(--stg-focus)!important;outline-offset:-2px}
.stgt-session-menu button[aria-checked=true]{background:var(--stg-accent-soft)!important;color:var(--stg-ink-heading)}
.stgt-session-check{color:var(--stg-accent-text)}
.stgt-session-kind{background:var(--stg-accent-soft);color:var(--stg-accent-text)}
.stgt-session-kind[data-kind=retell]{background:var(--stg-warn-soft);color:var(--stg-warn)}
.stgt-session-labels small,.stgt-session-mark,.stgt-tree-elbow{color:var(--stg-ink-faint)}
.stgt-session-menu button.stgt-session-map-btn{border:0!important;box-shadow:inset 0 0 0 1px var(--stg-hair)!important;color:var(--stg-ink-muted)}
.stgt-session-menu button.stgt-session-map-btn:hover{box-shadow:inset 0 0 0 1px var(--stg-accent-border)!important;background:var(--stg-accent-soft)!important;color:var(--stg-accent-text)}
.stgt-session-menu button.stgt-session-remove:hover:not(:disabled),.stgt-session-menu button.stgt-session-remove:focus-visible{background:var(--stg-danger-soft)!important;color:var(--stg-danger)}
.stgt-session-menu button.stgt-session-restore{border:0;box-shadow:inset 0 0 0 1px var(--stg-hair-strong)!important}
.stgt-session-divider{background:var(--stg-hair-subtle)}
.stgt-session-foot{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);color:var(--stg-ink-faint)}

/* ── 12. Selection toolbar: an ink capsule over the paper ──────────────── */
.stgw-selection.stgt-selection{gap:2px;padding:4px;border:0!important;border-radius:11px!important;background:var(--stg-invert-bg)!important;color:var(--stg-invert-ink);box-shadow:0 10px 28px -8px rgba(0,0,0,.4),0 2px 6px rgba(0,0,0,.16)!important}
.stgt-selection[data-placed=true]:not([data-hidden=true]){animation:stg-rise-sm var(--stg-dur-2) var(--stg-ease-out) backwards}
.stgt-selection button{min-height:30px!important;padding:0 10px!important;border:0!important;border-radius:8px!important;background:transparent!important;color:var(--stg-invert-ink)!important;font-size:12.5px!important;font-weight:500}
.stgt-selection button:hover:not(:disabled),.stgt-selection button:active:not(:disabled){background:var(--stg-invert-hover)!important}
.stgt-selection button:nth-child(2){color:var(--stg-invert-accent)!important}
.stgt-selection button.stgt-selection-branch{background:transparent!important;color:var(--stg-invert-ink)!important}
.stgt-selection button.stgt-selection-branch:hover:not(:disabled){background:var(--stg-invert-hover)!important}
.stgt-selection button.stgw-icon{width:30px!important;height:30px!important;padding:0!important;color:var(--stg-invert-muted)!important}
.stgt-selection button.stgw-icon:hover{color:var(--stg-invert-ink)!important}
.stgt-selection :is(.stgt-selection-status,.stgw-selection-status){font-size:11.5px;color:var(--stg-invert-muted)}

/* ── 13. Dialogs ───────────────────────────────────────────────────────── */
.stgw-root .stgw-modal-backdrop{background:var(--stg-scrim);backdrop-filter:blur(6px) saturate(.9);animation:stg-scrim var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgw-root .stgw-dialog{border:0;border-radius:var(--stg-r-xl);background:var(--stg-s1);box-shadow:var(--stg-dialog-shadow);animation:stg-sheet var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-dialog-header{padding:16px 20px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-dialog-header h2{font-size:15px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-dialog-header p{font-size:11.5px;color:var(--stg-ink-faint)}
.stgw-root .stgw-dialog-footer{padding:12px 20px;border-top:0;background:var(--stg-s2);box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-compare pre{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s2);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle);font-size:12px}
.stgw-root .stgw-compare h3{font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-history-list{border-right:0;box-shadow:inset -1px 0 0 var(--stg-hair-subtle)}
.stgw-root .stgw-history-list button{border-radius:var(--stg-r-ctl);font-size:12px}
.stgw-root .stgw-history-list button[data-active=true]{background:var(--stg-accent-soft);color:var(--stg-accent-text)}
.stgw-root .stgw-history-list button small{font-variant-numeric:tabular-nums;color:var(--stg-ink-faint)}
.stgw-root .stgw-math-dialog{border:0;border-radius:var(--stg-r-xl);background:var(--stg-s1);color:var(--stg-ink);box-shadow:var(--stg-dialog-shadow)}
.stgw-root .stgw-math-dialog[open]{animation:stg-sheet var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-math-dialog::backdrop{background:var(--stg-scrim);backdrop-filter:blur(6px);animation:stg-scrim var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgw-root .stgw-math-dialog h2{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-math-dialog textarea{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring);color:var(--stg-ink);font-family:var(--stg-font-mono)}
.stgw-root .stgw-math-dialog textarea:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-math-actions button:not(.stgw-primary){border:0;background:var(--stg-s2);color:var(--stg-ink-heading)}
.stgw-root .stgw-math-actions button:not(.stgw-primary):hover{background:var(--stg-s3)}

/* ── 14. Empty, loading and error states ───────────────────────────────── */
.stgw-root .stgw-empty{color:var(--stg-ink-muted);animation:stg-rise var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-empty-icon{width:44px;height:44px;border:0;border-radius:12px;background:var(--stg-s1);box-shadow:var(--stg-card-shadow);color:var(--stg-accent-text)}
.stgw-root .stgw-empty h2{font-size:17px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-empty p{font-size:13px;line-height:1.8;color:var(--stg-ink-muted)}
.stgw-root .stgw-inline-error{border:0;border-radius:var(--stg-r-inner);background:var(--stg-danger-soft);color:var(--stg-danger)}
.stgw-root .stgw-render-fallback{border-radius:var(--stg-r-inner);background:var(--stg-s2)}
.stgw-reading-skeleton>div,.stgw-root .stgw-skeleton span{border-radius:6px;background:linear-gradient(90deg,var(--stg-s2) 30%,var(--stg-s3) 50%,var(--stg-s2) 70%) 0 0/300% 100%;animation:stg-shimmer 1.6s linear infinite}
.stgw-root .stgw-reading-skeleton{border:0}
.stgw-root .stgw-loading-label,.stgj-root .stgj-loading{color:var(--stg-ink-faint)}

/* Empty lesson canvas */
.stgw-ec>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgw-ec>:nth-child(2){animation-delay:50ms}.stgw-ec>:nth-child(3){animation-delay:100ms}.stgw-ec>:nth-child(4){animation-delay:150ms}.stgw-ec>:nth-child(n+5){animation-delay:200ms}
.stgw-ec-hero h1{font-family:var(--stg-font-display);letter-spacing:-.018em}
.stgw-ec-step,.stgw-ec-pair,.stgw-ec-blueprint{border-radius:var(--stg-r-card);background:var(--stg-s2)}
.stgw-ec-num{display:inline-grid;place-items:center;width:max-content;min-width:24px;height:20px;padding:0 6px;border-radius:6px;background:var(--stg-accent-soft)}
.stgw-root button.stgw-ec-doc-row{transition:background-color var(--stg-dur-2) var(--stg-ease-standard),box-shadow var(--stg-dur-2)}
.stgw-root button.stgw-ec-doc-row:hover{background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring)}
.stgw-root .stgw-ec-doc-open svg{transition:translate var(--stg-dur-2) var(--stg-ease-out)}
.stgw-root button.stgw-ec-doc-row:hover .stgw-ec-doc-open svg{translate:2px 0}
.stgw-ec-doc-icon{background:var(--stg-s1);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle)}

/* ── 15. Library ───────────────────────────────────────────────────────── */
.stgw-library{background:var(--stg-s0)!important}
.stgw-root .stgw-library-inner{width:min(880px,100%);padding:56px 36px 40px}
.stgw-library-inner>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgw-library-inner>:nth-child(2){animation-delay:40ms}.stgw-library-inner>:nth-child(3){animation-delay:80ms}.stgw-library-inner>:nth-child(4){animation-delay:120ms}.stgw-library-inner>:nth-child(5){animation-delay:160ms}.stgw-library-inner>:nth-child(n+6){animation-delay:200ms}
.stgw-library-brand{gap:8px;color:var(--stg-accent-text);font-size:12px;font-weight:600;letter-spacing:.08em}
.stgw-library h1{margin:30px 0 12px;font:600 clamp(28px,3.4vw,36px)/1.22 var(--stg-font-display);letter-spacing:-.025em;color:var(--stg-ink-heading)}
.stgw-library-intro{max-width:34em;margin:0 0 32px;font-size:14px;line-height:1.85;color:var(--stg-ink-muted)}
.stgw-library-options{gap:16px}
.stgw-root .stgw-library-card{gap:14px;padding:24px;border:0!important;border-radius:16px!important;background:var(--stg-s1)!important;box-shadow:var(--stg-card-shadow)!important;transition:box-shadow var(--stg-dur-3) var(--stg-ease-out),translate var(--stg-dur-3) var(--stg-ease-out)}
.stgw-root .stgw-library-card:hover{box-shadow:var(--stg-raise-shadow)!important;translate:0 -2px}
.stgw-root .stgw-library-symbol{width:40px;height:40px;border:0!important;border-radius:12px;background:var(--stg-s2)!important;color:var(--stg-accent-text)!important;box-shadow:none}
.stgw-root .stgw-library-card:first-child .stgw-library-symbol{background:var(--stg-accent)!important;color:var(--stg-accent-on)!important}
.stgw-library-card h2{font-size:17px;font-weight:600;letter-spacing:-.01em;color:var(--stg-ink-heading)}
.stgw-library-card p{font-size:13px;line-height:1.8;color:var(--stg-ink-muted)}
.stgw-library-create{border:0;border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}
.stgw-library-create input{border:0!important;border-radius:var(--stg-r-inner)!important;background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring);color:var(--stg-ink)}
.stgw-library-create input:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgw-library-notice{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}
.stgw-library-notice[data-error=true]{background:var(--stg-danger-soft);box-shadow:none}
.stgw-library-recent{margin-top:40px}
.stgw-library-section-title h2{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-library-recent-list{margin-top:8px;border-top:0;box-shadow:none}
.stgw-root .stgw-learning-space{gap:14px;padding:13px 12px;border:0;border-radius:var(--stg-r-inner);box-shadow:none;transition:background-color var(--stg-dur-2) var(--stg-ease-standard)}
.stgw-root .stgw-learning-space+.stgw-learning-space{box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-learning-space:hover{background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}
.stgw-root .stgw-learning-space:hover+.stgw-learning-space{box-shadow:none}
.stgw-learning-space strong{font-size:13.5px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-learning-space small{font-family:var(--stg-font-mono);font-size:11px;color:var(--stg-ink-faint)}
.stgw-library-footnote{font-size:12px;color:var(--stg-ink-faint)}
.stgw-root .stgw-start-guide{border:0;border-radius:var(--stg-r-card);background:var(--stg-accent-softer);box-shadow:inset 0 0 0 1px var(--stg-accent-border)}

/* ── 16. Kickoff (journey welcome) ─────────────────────────────────────── */
.stgj-welcome>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgj-welcome>:nth-child(2){animation-delay:50ms}.stgj-welcome>:nth-child(3){animation-delay:100ms}.stgj-welcome>:nth-child(n+4){animation-delay:150ms}
.stgj-welcome h1{font:600 clamp(26px,3vw,34px)/1.3 var(--stg-font-display);letter-spacing:-.022em;color:var(--stg-ink-heading)}
.stgj-welcome-intro{font-size:14px;color:var(--stg-ink-muted)}
.stgj-kickoff label{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgj-kickoff label small{color:var(--stg-ink-faint)}
.stgj-kickoff textarea{border:0!important;border-radius:var(--stg-r-card);background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring);font-size:14.5px;caret-color:var(--stg-accent);transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgj-kickoff textarea:hover{box-shadow:var(--stg-composer-ring-hover)}
.stgj-kickoff textarea:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgj-kickoff textarea:focus-visible{outline:0}
.stgj-kickoff textarea::placeholder{color:var(--stg-ink-faint)}
.stgj-kickoff button{border:0;border-radius:var(--stg-r-ctl);background:var(--stg-s-elev);color:var(--stg-ink-heading);box-shadow:inset 0 0 0 1px var(--stg-hair-strong);transition:background-color var(--stg-dur-2),box-shadow var(--stg-dur-2),color var(--stg-dur-2),scale var(--stg-dur-1)}
.stgj-kickoff button:hover:not(:disabled){background:var(--stg-s2)}
.stgj-mode-options button{border-radius:999px;font-size:12.5px}
.stgj-mode-options button[aria-pressed=true]{background:var(--stg-accent-soft)!important;color:var(--stg-accent-text)!important;box-shadow:inset 0 0 0 1px var(--stg-accent-border);font-weight:600}
.stgj-kickoff .stgj-primary{min-height:40px;padding:0 18px;border:0!important;border-radius:var(--stg-r-inner);background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgj-kickoff .stgj-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important}
.stgj-kickoff .stgj-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important;box-shadow:none;opacity:1}
.stgj-kickoff-note,.stgj-kickoff-actions span,.stgj-restart-note{color:var(--stg-ink-faint)}
.stgj-restart{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgj-restart>summary{color:var(--stg-ink-muted)}
.stgj-restart>summary::before{transition:rotate var(--stg-dur-3) var(--stg-ease-out)}

/* ── 17. New learning wizard ───────────────────────────────────────────── */
.stgw-onboarding{--stgwo-bg:var(--stg-s0);--stgwo-surface:var(--stg-s1);--stgwo-ink:var(--stg-ink-heading);--stgwo-muted:var(--stg-ink-muted);--stgwo-faint:var(--stg-ink-faint);--stgwo-line:var(--stg-hair);--stgwo-soft:var(--stg-s2);--stgwo-accent:var(--stg-accent);--stgwo-active:var(--stg-accent-soft);--stgwo-danger:var(--stg-danger);background:radial-gradient(900px 420px at 4% -12%,var(--stg-accent-softer),transparent 62%),var(--stg-s0)!important}
.stgw-onboarding-main>*,.stgw-onboarding-aside{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgw-onboarding-main>:nth-child(2){animation-delay:40ms}.stgw-onboarding-main>:nth-child(3){animation-delay:80ms}.stgw-onboarding-main>:nth-child(n+4){animation-delay:120ms}.stgw-onboarding-aside{animation-delay:160ms}
.stgw-onboarding h1{font-family:var(--stg-font-display);font-weight:600;letter-spacing:-.025em;color:var(--stg-ink-heading)}
.stgw-onboarding-brand-mark{border:0;background:var(--stg-accent);color:var(--stg-accent-on)}
.stgw-onboarding .stgw-onboarding-card{border:0!important;border-radius:var(--stg-r-xl)!important;background:var(--stg-s1)!important;box-shadow:var(--stg-sheet-shadow)!important}
.stgw-onboarding-field input{border:0;background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring)}
.stgw-onboarding-field input:hover:not(:disabled){box-shadow:var(--stg-composer-ring-hover)}
.stgw-onboarding-field input:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgw-onboarding-field[data-invalid=true] input{box-shadow:0 0 0 1px var(--stg-danger),0 0 0 4px var(--stg-danger-soft)}
.stgw-onboarding-required{border:0;background:var(--stg-s2);color:var(--stg-ink-muted)}
.stgw-onboarding .stgw-onboarding-primary{border:0!important;background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgw-onboarding .stgw-onboarding-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-onboarding-status,.stgw-onboarding-aside-note{border:0;background:var(--stg-s2)}
.stgw-onboarding-alert{border:0;background:var(--stg-danger-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-danger) 24%,transparent)}
.stgw-onboarding-step-number{font-family:var(--stg-font-mono);color:var(--stg-accent-text)}
.stgw-onboarding-steps,.stgw-onboarding-steps li,.stgw-onboarding-footer{border-color:var(--stg-hair)}

/* ── 18. Mental models ─────────────────────────────────────────────────── */
.stgmm-head h1{font-family:var(--stg-font-display)}
.stgmm-filters{background:var(--stg-track);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle)}
.stgmm-grid>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgmm-grid>:nth-child(2){animation-delay:40ms}.stgmm-grid>:nth-child(3){animation-delay:80ms}.stgmm-grid>:nth-child(4){animation-delay:120ms}.stgmm-grid>:nth-child(n+5){animation-delay:160ms}
.stgmm-card{border-radius:var(--stg-r-panel);transition:box-shadow var(--stg-dur-3) var(--stg-ease-out),background-color var(--stg-dur-3)}
.stgmm-card:hover{background:var(--stg-s1);box-shadow:var(--stg-raise-shadow)}

/* ── 19. Teaching visuals follow the palette in every theme ────────────── */
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) :is(.stgt-diagram,.stgv-lightbox){--accent-text:var(--stg-accent-text)}

/* ── 20. Narrow windows ────────────────────────────────────────────────── */
@media(max-width:700px){
  .stgw-root .stgw-scroll{padding-inline:0}
  .stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton,.stgw-ec-wrap){max-width:none;margin:0;border-radius:0;box-shadow:none;padding:22px 18px 48px}
  .stgw-root .stgw-document-access{padding-left:12px;padding-right:12px}
  .stgw-root .stgw-main-tools{padding-left:12px;padding-right:12px}
  .stgw-root .stgw-note{margin-left:12px;margin-right:12px}
  .stgj-root .stgj-header{padding:0 8px}
  .stgw-root .stgw-library-inner{padding:30px 20px}
}
.stgw-root[data-mobile=true] .stgw-scroll{padding-inline:0}
.stgw-root[data-mobile=true] .stgw-scroll[data-reading] .stgw-reader-header{grid-template-columns:minmax(0,1fr);margin-bottom:20px}
.stgw-root[data-mobile=true] .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:2/1}
@media(max-width:570px){.stgw-root .stgw-scroll[data-reading] .stgw-reader-header{grid-template-columns:minmax(0,1fr);margin-bottom:20px}.stgw-root .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:2/1}}
.stgw-root[data-mobile=true] .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton,.stgw-ec-wrap){max-width:none;margin:0;border-radius:0;box-shadow:none;padding:22px 20px 48px}
.stgw-root[data-mobile=true] :is(.stgw-document-access,.stgw-main-tools){padding-left:12px;padding-right:12px}
.stgw-root[data-mobile=true] .stgw-note{margin-left:12px;margin-right:12px}
@media(forced-colors:active){
  .stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page),.stgw-answer-well,.stgt-selection,.stgw-library-card,.stgw-progress-track{border:1px solid CanvasText}
  .stgw-root .stgw-page-tabs .stgw-indicator-line::before{background:Highlight}
}
`;
