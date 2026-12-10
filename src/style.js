/**
 * Learning-session page. It lives in its own DSH panel, outside the workbench,
 * so client.jsx injects the shared design tokens (workbench/design-tokens.js)
 * next to this sheet: the page uses the same paper, ink and teal accent as
 * the learning workbench in every palette and theme.
 */
export const css = `
.stgl-page{--stgl-panel:var(--stg-s1,#fcfcfa);--stgl-ink:var(--stg-ink,#33322e);--stgl-muted:var(--stg-ink-muted,#5d5b53);--stgl-line:var(--stg-hair,#e5e3dd);--stgl-soft:var(--stg-s2,#f6f5f1);--stgl-accent:var(--stg-accent,#136f63);height:100%;overflow:auto;padding:36px 32px 48px;box-sizing:border-box;background:var(--stg-s0,#f3f2ee);color:var(--stgl-ink);font-family:var(--stg-font-ui,inherit);font-size:13px;line-height:1.6;scrollbar-width:thin;scrollbar-color:var(--stg-hair-strong,#d3d0c8) transparent}
.stgl-page *{box-sizing:border-box}
.stgl-page ::selection{background:var(--stg-marker,#f5e4a8);color:var(--stg-marker-ink,#2a2410)}
.stgl-inner{max-width:1080px;margin:0 auto}
.stgl-inner>*{animation:stg-rise var(--stg-dur-5,480ms) var(--stg-ease-out,ease-out) backwards}
.stgl-inner>:nth-child(2){animation-delay:40ms}.stgl-inner>:nth-child(3){animation-delay:80ms}.stgl-inner>:nth-child(n+4){animation-delay:120ms}

/* Heading */
.stgl-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:28px}
.stgl-eyebrow{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:11.5px;font-weight:600;letter-spacing:.12em;color:var(--stg-accent-text,#0f6356)}
.stgl-heading h1{margin:0 0 6px;font:600 30px/1.25 var(--stg-font-display,inherit);letter-spacing:-.025em;color:var(--stg-ink-heading,#1a1916)}
.stgl-subtitle{margin:0;font-size:13.5px;line-height:1.7;color:var(--stgl-muted)}
.stgl-heading-actions{display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0}

/* Controls */
.stgl-page button,.stgl-page input,.stgl-page select{font:inherit}
.stgl-page button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:32px;padding:0 13px;border:0;border-radius:var(--stg-r-ctl,8px);background:var(--stg-s-elev,#fff);color:var(--stg-ink-heading,#1a1916);font-size:12.5px;font-weight:500;line-height:1.3;cursor:pointer;box-shadow:inset 0 0 0 1px var(--stg-hair-strong,#d3d0c8),0 1px 1px rgba(0,0,0,.03);transition:background-color var(--stg-dur-2,150ms) var(--stg-ease-standard,ease),box-shadow var(--stg-dur-2,150ms),color var(--stg-dur-2,150ms),scale var(--stg-dur-1,90ms)}
.stgl-page button:hover:not(:disabled){background:var(--stgl-soft)}
.stgl-page button:active:not(:disabled){scale:.98;background:var(--stg-s3,#edece7)}
.stgl-page button:disabled{opacity:.5;cursor:default}
.stgl-page button.stgl-primary{padding:0 15px;background:var(--stgl-accent);color:var(--stg-accent-on,#fff);font-weight:600;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgl-page button.stgl-primary:hover:not(:disabled){background:var(--stg-accent-hover,#0f5f55)}
.stgl-page button.stgl-primary:disabled{background:var(--stg-s3,#edece7);color:var(--stg-ink-faint,#6e6b63);box-shadow:none;opacity:1}
.stgl-page button.stgl-pin{display:grid;place-items:center;width:28px;min-height:28px;height:28px;padding:0;background:transparent;color:var(--stg-ink-faint,#6e6b63);box-shadow:none}
.stgl-page button.stgl-pin:hover:not(:disabled){background:var(--stg-s3,#edece7);color:var(--stg-ink-heading,#1a1916)}
.stgl-page button.stgl-pinned{color:var(--stg-accent-text,#0f6356);background:var(--stg-accent-soft,rgba(19,111,99,.085))}
.stgl-page input,.stgl-page select{min-width:0;padding:0 12px;height:34px;border:0;border-radius:var(--stg-r-ctl,8px);background:var(--stg-s-elev,#fff);color:inherit;font-size:13px;line-height:1.5;outline:none;box-shadow:var(--stg-composer-ring,0 0 0 1px rgba(26,25,22,.1));transition:box-shadow var(--stg-dur-2,150ms)}
.stgl-page input::placeholder{color:var(--stg-ink-faint,#6e6b63)}
.stgl-page :is(input,select):focus{box-shadow:var(--stg-composer-ring-focus,0 0 0 2px #136f63)}
.stgl-page :is(button,a):focus-visible{outline:2px solid var(--stg-focus,#136f63);outline-offset:2px}
.stgl-page :is(input,select):focus-visible{outline:0}

/* Resources */
.stgl-resources{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:22px}
.stgl-resource{min-width:0;padding:18px 20px;border:0;border-radius:var(--stg-r-panel,14px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055))}
.stgl-resource-heading{display:flex;align-items:center;gap:9px;flex-wrap:wrap;color:var(--stg-accent-text,#0f6356)}
.stgl-resource h2{margin:0;font-size:14px;font-weight:600;color:var(--stg-ink-heading,#1a1916)}
.stgl-resource-heading>span{margin-left:auto;font-size:11.5px;color:var(--stg-ink-faint,#6e6b63)}
.stgl-resource p{margin:8px 0 12px;font-size:12.5px;line-height:1.75;color:var(--stgl-muted)}
.stgl-resource-links{display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px}
.stgl-resource-links a{font-size:12.5px;font-weight:500;line-height:1.8;color:var(--stg-accent-text,#0f6356);text-decoration:underline;text-decoration-color:var(--stg-accent-border,rgba(19,111,99,.28));text-underline-offset:3px}
.stgl-resource-links a:hover{text-decoration-color:currentColor}
.stgl-download{display:inline-flex;align-items:center;min-height:32px;padding:0 13px;border-radius:var(--stg-r-ctl,8px);background:var(--stg-s-elev,#fff);box-shadow:inset 0 0 0 1px var(--stg-hair-strong,#d3d0c8);color:var(--stg-ink-heading,#1a1916);font-size:12.5px;font-weight:500;white-space:nowrap;text-decoration:none;transition:background-color var(--stg-dur-2,150ms)}
.stgl-download:hover{background:var(--stgl-soft)}

/* Workspace controls */
.stgl-controls{margin-bottom:18px;padding:14px 16px;border:0;border-radius:var(--stg-r-panel,14px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055))}
.stgl-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.stgl-workspace-label{display:flex;align-items:center;gap:9px;max-width:38%;font-size:13px;font-weight:600;color:var(--stg-ink-heading,#1a1916);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgl-workspace{max-width:260px;font-weight:500!important}
.stgl-page input.stgl-search{flex:1;min-width:140px;background:var(--stgl-soft);box-shadow:none}
.stgl-page input.stgl-search:focus{background:var(--stg-s-elev,#fff);box-shadow:var(--stg-composer-ring-focus,0 0 0 2px #136f63)}
.stgl-workspace-meta{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:12px;padding-top:10px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065));font-size:11.5px;color:var(--stg-ink-faint,#6e6b63)}
.stgl-workspace-meta .stgl-time{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--stg-font-mono,monospace)}
.stgl-workspace-meta button{min-height:26px;padding:0 8px;background:transparent;box-shadow:none;font-size:11.5px;color:var(--stgl-muted)}

/* Filters */
.stgl-filterbar{display:flex;align-items:center;justify-content:space-between;gap:10px}
.stgl-tabs{display:flex;flex-wrap:wrap;gap:0;padding:2px;border-radius:10px;background:var(--stg-track,#ebeae5);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle,rgba(26,25,22,.065))}
.stgl-page .stgl-tabs button{min-height:28px;padding:0 12px;border-radius:8px;background:transparent;box-shadow:none;color:var(--stgl-muted)}
.stgl-page .stgl-tabs button:hover:not(:disabled){background:transparent;color:var(--stg-ink-heading,#1a1916)}
.stgl-page .stgl-tabs button.active{background:var(--stg-tab-active,#fff);color:var(--stg-ink-heading,#1a1916);box-shadow:var(--stg-tab-shadow,0 1px 2px rgba(0,0,0,.08))}
.stgl-tabs button span{min-width:18px;padding:0 5px;border-radius:999px;background:var(--stg-s3,#edece7);font-size:10.5px;font-weight:600;line-height:18px;font-variant-numeric:tabular-nums;color:var(--stgl-muted)}
.stgl-tabs button.active span{background:var(--stg-accent-soft,rgba(19,111,99,.085));color:var(--stg-accent-text,#0f6356)}
.stgl-page button.stgl-only-pin{min-height:30px;padding:0 11px;border-radius:999px;background:transparent;box-shadow:inset 0 0 0 1px var(--stgl-line);color:var(--stgl-muted);font-size:12px;white-space:nowrap}
.stgl-page button.stgl-only-pin.active{background:var(--stg-accent-soft,rgba(19,111,99,.085));box-shadow:inset 0 0 0 1px var(--stg-accent-border,rgba(19,111,99,.28));color:var(--stg-accent-text,#0f6356)}
.stgl-count{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 12px;font-size:12px;font-weight:500;color:var(--stgl-muted);font-variant-numeric:tabular-nums}
.stgl-count>span{font-weight:400;color:var(--stg-ink-faint,#6e6b63)}

/* Session cards */
.stgl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,268px),1fr));gap:14px}
.stgl-grid>*{animation:stg-rise var(--stg-dur-5,480ms) var(--stg-ease-out,ease-out) backwards}
.stgl-grid>:nth-child(2){animation-delay:30ms}.stgl-grid>:nth-child(3){animation-delay:60ms}.stgl-grid>:nth-child(4){animation-delay:90ms}.stgl-grid>:nth-child(n+5){animation-delay:120ms}
.stgl-card{display:flex;flex-direction:column;gap:12px;padding:16px 18px 14px;border:0;border-radius:var(--stg-r-panel,14px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055));transition:box-shadow var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out),translate var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out)}
.stgl-card:hover{box-shadow:var(--stg-raise-shadow,0 8px 24px rgba(0,0,0,.08));translate:0 -2px}
.stgl-card.stgl-current{box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055)),inset 0 0 0 1px var(--stg-accent-border,rgba(19,111,99,.28))}
.stgl-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:28px}
.stgl-card-meta{font-size:11.5px;color:var(--stg-ink-faint,#6e6b63);font-variant-numeric:tabular-nums}
.stgl-badge{padding:2px 8px;border-radius:999px;background:var(--stg-accent-soft,rgba(19,111,99,.085));color:var(--stg-accent-text,#0f6356);font-size:11px;font-weight:600}
.stgl-card h2{display:-webkit-box;min-height:44px;margin:0;overflow:hidden;font-size:15px;font-weight:600;line-height:1.5;letter-spacing:-.005em;color:var(--stg-ink-heading,#1a1916);overflow-wrap:anywhere;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.stgl-path{overflow:hidden;font:11px/1.5 var(--stg-font-mono,monospace);color:var(--stg-ink-faint,#6e6b63);text-overflow:ellipsis;white-space:nowrap}
.stgl-fields{display:flex;gap:8px}
.stgl-fields label{display:flex;flex:1;flex-direction:column;gap:5px;min-width:0}
.stgl-fields label:last-child{flex:0 0 88px}
.stgl-fields label>span{font-size:11px;font-weight:500;color:var(--stgl-muted)}
.stgl-page .stgl-fields :is(input,select){width:100%;height:30px;padding:0 9px;font-size:12px;background:var(--stgl-soft);box-shadow:none}
.stgl-page .stgl-fields :is(input,select):focus{background:var(--stg-s-elev,#fff);box-shadow:var(--stg-composer-ring-focus,0 0 0 2px #136f63)}
.stgl-card-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;padding-top:10px;border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065))}
.stgl-page .stgl-card-bottom button{min-height:28px;padding:0 9px;background:transparent;box-shadow:none;color:var(--stg-accent-text,#0f6356);font-size:12px;font-weight:600}
.stgl-page .stgl-card-bottom button:hover:not(:disabled){background:var(--stg-accent-soft,rgba(19,111,99,.085))}
.stgl-card-bottom button span{padding-left:4px;transition:translate var(--stg-dur-2,150ms) var(--stg-ease-out,ease-out)}
.stgl-card-bottom button:hover span{translate:2px -1px}
.stgl-stage{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:500;color:var(--stgl-muted)}
.stgl-stage i{width:6px;height:6px;border-radius:50%;background:var(--stgl-accent)}
.stgl-time{font-size:11.5px;color:var(--stgl-muted)}

/* Empty, notices, config, loading */
.stgl-empty{padding:48px 24px;border:0;border-radius:var(--stg-r-xl,18px);background:var(--stgl-panel);box-shadow:inset 0 0 0 1px var(--stgl-line);text-align:center;color:var(--stgl-muted)}
.stgl-empty>svg{margin-bottom:14px;color:var(--stg-accent-text,#0f6356)}
.stgl-empty h2{margin:0 0 8px;font-size:16px;font-weight:600;color:var(--stg-ink-heading,#1a1916)}
.stgl-empty p{max-width:440px;margin:0 auto 20px;font-size:13px;line-height:1.8}
.stgl-note{margin:20px 0;font-size:12px;line-height:1.8;color:var(--stg-ink-faint,#6e6b63)}
.stgl-notice{margin-bottom:14px;padding:10px 14px;border:0;border-radius:var(--stg-r-inner,10px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055));font-size:12.5px;animation:stg-drop var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgl-config{margin:0 0 18px;padding:18px 20px;border:0;border-radius:var(--stg-r-panel,14px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055));animation:stg-drop var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgl-config h2{margin:0 0 6px;font-size:14px;font-weight:600;color:var(--stg-ink-heading,#1a1916)}
.stgl-config p{margin:0 0 12px;font-size:12.5px;line-height:1.8;color:var(--stgl-muted)}
.stgl-config .stgl-toolbar{margin-top:8px}
.stgl-config input{flex:1;min-width:180px}
.stgl-loading{padding:56px;text-align:center;color:var(--stg-ink-faint,#6e6b63)}

/* The "已移出" shelf: the recoverable archive must be visible on this page, so
   moving a conversation out never looks like an irreversible deletion. */
.stgl-notice-error{color:var(--stg-danger,#b53a33);background:var(--stg-danger-soft,rgba(181,58,51,.08));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-danger,#b53a33) 24%,transparent)}
.stgl-card-actions{display:flex;align-items:center;gap:2px;flex-shrink:0}
.stgl-page button.stgl-archive{display:grid;place-items:center;width:28px;min-height:28px;height:28px;padding:0;background:transparent;box-shadow:none;color:var(--stg-ink-faint,#6e6b63)}
.stgl-page button.stgl-archive:hover:not(:disabled),.stgl-page button.stgl-archive:focus-visible{color:var(--stg-danger,#b53a33);background:var(--stg-danger-soft,rgba(181,58,51,.08))}
.stgl-archived{margin:28px 0 6px;padding-top:14px;box-shadow:inset 0 1px 0 var(--stgl-line)}
.stgl-archived-toggle{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;width:auto;min-height:30px;padding:4px 10px;border:0;border-radius:var(--stg-r-ctl,8px);background:transparent;color:var(--stg-ink-heading,#1a1916);font:inherit;font-size:12.5px;font-weight:600;text-align:left;cursor:pointer}
.stgl-page button.stgl-archived-toggle{background:transparent;box-shadow:none}
.stgl-page button.stgl-archived-toggle:hover:not(:disabled){background:var(--stg-s3,#edece7)}
.stgl-archived-toggle>span{font-size:12px;font-weight:400;color:var(--stg-ink-faint,#6e6b63)}
.stgl-archived-empty{margin:10px 0 0;font-size:12px;color:var(--stg-ink-faint,#6e6b63)}
.stgl-archived-list{display:flex;flex-direction:column;gap:6px;margin:10px 0 0;padding:0;list-style:none}
.stgl-archived-list li{display:flex;align-items:center;gap:12px;padding:8px 10px 8px 14px;border:0;border-radius:var(--stg-r-inner,10px);background:var(--stgl-panel);box-shadow:var(--stg-card-shadow,0 0 0 1px rgba(26,25,22,.055));font-size:12.5px;animation:stg-rise-sm var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgl-archived-list li>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--stgl-muted)}
.stgl-archived-list li>button{flex:none;width:auto;min-height:28px;padding:0 11px;border:0;border-radius:var(--stg-r-ctl,8px);background:var(--stg-s-elev,#fff);color:var(--stg-ink-heading,#1a1916);font:inherit;font-size:12px;font-weight:500;cursor:pointer;box-shadow:inset 0 0 0 1px var(--stg-hair-strong,#d3d0c8)}
.stgl-archived-list li>button:hover:not(:disabled){background:var(--stgl-soft)}

@media(max-width:780px){.stgl-page{padding:24px 20px 40px}.stgl-heading{align-items:flex-start}.stgl-workspace-label{max-width:100%;flex:1}.stgl-workspace{width:100%;max-width:none}.stgl-page input.stgl-search{flex-basis:100%;order:3}.stgl-heading-actions{gap:5px}.stgl-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}}
@media(max-width:680px){.stgl-resources{grid-template-columns:1fr}.stgl-resource-heading>span{margin-left:0}}
@media(max-width:480px){.stgl-page{padding:18px 14px 32px}.stgl-heading{flex-direction:column;gap:14px}.stgl-heading h1{font-size:25px}.stgl-heading-actions{align-self:stretch}.stgl-filterbar{flex-wrap:wrap;align-items:flex-start}.stgl-count>span{display:none}.stgl-controls{padding:12px}.stgl-grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.stgl-page *,.stgl-page *::before,.stgl-page *::after{animation:none!important;transition:none!important}}
@media(forced-colors:active){.stgl-card,.stgl-resource,.stgl-controls,.stgl-archived-list li{border:1px solid CanvasText}.stgl-tabs button.active{outline:1px solid Highlight}}
`;
