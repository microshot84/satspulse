// Shared CSS for /tools/, /tools/sats/, /tools/marketcap/
// Strictly follows Ticket 2B-2 / PR #9 & #10 5-level typography scale (>= 12px everywhere).

export const TOOLS_SHARED_CSS = `
  :root, :root[data-theme="light"] { --kp-th: #475569; }
  :root[data-theme="dark"] { --kp-th: #9aa4b2; }
  h1 { font-size:26px; font-weight:800; color:var(--text); }
  .kp-hero { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:6px; }
  .kp-section { margin-top:22px; }
  .kp-section > h2, .kp-section .kp-h2 { margin:0 0 12px; font-size:18px; font-weight:700; color:var(--text); letter-spacing:-0.01em; }
  .kp-section p, .kp-desc, .kp-faq-a, .kp-table td, .kp-card-desc { margin:0 0 12px; font-size:14px; font-weight:400; line-height:1.72; color:var(--text-muted); }
  .kp-section p, .kp-section li, .kp-desc, .kp-faq-a, .kp-card-desc, .step-card p, .tl-hub-use, .kp-disc-box p { text-wrap:pretty; }
  .kp-table td { margin:0; }
  .kp-section .subtitle, .subtitle { font-size:14px; font-weight:400; line-height:1.72; color:var(--text-muted); text-wrap:pretty; }
  .kp-section h3, .kp-card-title { margin:0 0 6px; font-size:15px; font-weight:700; color:var(--text); }
  .kp-section .pill, .card .pill { font-size:12px; }
  .kp-kpi-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:12px; margin-top:16px; }
  .kp-kpi { grid-column:span 2; background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); padding:14px 16px; min-width:0; }
  .kp-kpi.is-half { grid-column:span 3; }
  .kp-kpi.is-main { border-left:3px solid var(--btc); grid-column:span 6; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
  .kp-kpi small { display:flex; justify-content:space-between; align-items:center; gap:6px; min-height:22px; font-size:12px; color:var(--text-muted); font-weight:600; }
  .kp-kpi strong { display:block; margin-top:4px; font-size:19px; font-weight:700; font-family:var(--font-mono); font-variant-numeric:tabular-nums; overflow-wrap:anywhere; color:var(--text); }
  .kp-kpi.is-main strong { font-size:30px; margin:0; }
  .kp-kpi-sub { display:block; margin-top:4px; font-size:12.5px; font-weight:600; color:var(--text-muted); font-family:var(--font-mono); font-variant-numeric:tabular-nums; overflow-wrap:anywhere; }
  .kp-live { font-size:12px; color:var(--text-muted); margin-top:12px; }
  .kp-formula { padding:16px 18px; margin:14px 0; border-radius:var(--radius-md); background:var(--btc-tint); border-left:3px solid var(--btc); }
  .kp-formula small { display:block; font-size:12px; font-weight:800; color:var(--btc-deep); text-transform:uppercase; letter-spacing:0.04em; }
  .kp-formula code { display:block; margin-top:6px; font-family:var(--font-mono); font-size:14px; font-weight:700; color:var(--text); overflow-wrap:anywhere; word-break:break-word; white-space:normal; line-height:1.65; }
  .kp-formula .kp-formula-sub { display:block; margin-top:4px; font-family:var(--font-mono); font-size:13px; font-weight:600; color:var(--text-muted); overflow-wrap:anywhere; word-break:break-word; }
  .kp-table-wrap { max-width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; border:1px solid var(--border); border-radius:var(--radius-md); }
  .kp-table { width:100%; border-collapse:collapse; font-size:14px; }
  .kp-table.is-cols-3 { min-width:520px; }
  .kp-table.is-cols-4 { min-width:680px; }
  .kp-table.is-cols-5 { min-width:820px; }
  .kp-table th, .kp-table td { padding:11px 12px; text-align:left; vertical-align:top; border-bottom:1px solid var(--border); word-break:keep-all; overflow-wrap:break-word; }
  :lang(en) .kp-table th, :lang(en) .kp-table td, :lang(ja) .kp-table th, :lang(ja) .kp-table td, :lang(zh) .kp-table th, :lang(zh) .kp-table td { word-break:normal; overflow-wrap:break-word; }
  .kp-table tr:last-child td { border-bottom:0; }
  .kp-table th { font-size:12.5px; font-weight:700; color:var(--kp-th); background:var(--bg-subtle); text-transform:uppercase; letter-spacing:0.03em; white-space:nowrap; }
  .kp-table th.is-desc-col, .kp-table td.is-desc-col, .kp-table th:last-child, .kp-table td:last-child { min-width:210px; }
  .kp-table th.is-nowrap, .kp-table td.is-nowrap { white-space:nowrap; }
  .kp-cards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .kp-faq-item { padding:14px 0; border-bottom:1px solid var(--border); }
  .kp-faq-item:last-child { border-bottom:0; }
  .kp-faq-q { display:flex; align-items:baseline; gap:8px; margin:0 0 8px; font-size:15px; font-weight:700; line-height:1.5; color:var(--text); }
  .kp-qb { flex-shrink:0; font-weight:800; color:#F7931A; }
  .kp-faq-a { margin:0; padding-left:26px; }
  .kp-links { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-top:6px; }
  .kp-link { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 16px; border:1px solid var(--border); border-radius:var(--radius-md); background:var(--bg-subtle); transition:border-color 0.15s ease, background 0.15s ease; }
  .kp-link:hover { border-color:var(--btc-border); background:var(--btc-tint); }
  .kp-link-t { display:block; font-size:15px; font-weight:700; color:var(--text); }
  .kp-link-d { display:block; margin-top:2px; font-size:12.5px; line-height:1.5; color:var(--text-muted); }
  .kp-link-arrow { flex-shrink:0; font-size:16px; font-weight:700; color:var(--btc-deep); }
  .kp-disc-box { margin-top:16px; padding:14px 16px; font-size:13.5px; line-height:1.65; color:var(--text-muted); background:var(--bg-subtle); border:1px solid var(--border); border-radius:var(--radius-md); }
  .kp-disc-box p { margin:0; font-size:13.5px; line-height:1.65; color:var(--text-muted); }
  .tl-ctrl-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-top:14px; }
  .tl-seg { display:inline-flex; gap:4px; padding:3px; background:var(--bg-subtle); border:1px solid var(--border); border-radius:10px; }
  .tl-seg-btn { display:inline-flex; align-items:center; justify-content:center; min-height:32px; padding:6px 14px; border-radius:8px; font-size:12.5px; font-weight:800; color:var(--text-muted); transition:all 0.15s ease; }
  .tl-seg-btn.active { background:var(--btc); color:#FFFFFF; }
  .tl-chips { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
  .tl-chip { display:inline-flex; align-items:center; justify-content:center; min-height:32px; gap:6px; padding:6px 12px; border-radius:999px; font-size:12.5px; font-weight:700; color:var(--text-muted); background:var(--bg-subtle); border:1px solid var(--border); transition:all 0.15s ease; }
  .tl-chip:hover { border-color:var(--btc-border); color:var(--btc-deep); }
  .tl-chip.active { background:var(--btc-tint); border-color:var(--btc-border); color:var(--btc-deep); }
  .tl-input-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:14px; }
  .tl-input-grid.is-cols-2 { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .tl-field label { display:flex; justify-content:space-between; align-items:center; margin-bottom:5px; font-size:12px; font-weight:700; color:var(--text-muted); }
  .tl-field input, .tl-field select { width:100%; padding:10px 12px; font-size:15px; font-family:var(--font-mono); color:var(--text); background:var(--bg-card); border:1px solid var(--border); border-radius:10px; }
  .tl-field select { font-family:var(--font-sans); font-size:14px; font-weight:600; }
  .tl-field input:focus, .tl-field select:focus { outline:2px solid var(--accent); outline-offset:1px; }
  .tl-ms-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-top:14px; }
  .tl-ms-card { padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); }
  .tl-ms-head { display:flex; justify-content:space-between; align-items:baseline; gap:8px; font-size:12.5px; font-weight:700; color:var(--text); }
  .tl-ms-pct { font-family:var(--font-mono); color:var(--btc-deep); font-weight:800; }
  .tl-bar-track { height:10px; margin-top:8px; border-radius:999px; background:var(--border); overflow:hidden; }
  .tl-bar-fill { height:100%; width:0%; border-radius:999px; background:var(--btc); transition:width 0.25s ease; }
  .tl-bar-fill.is-blue { background:var(--blue); }
  .tl-bar-fill.is-green { background:var(--green); }
  .tl-ms-meta { display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; margin-top:8px; font-size:12px; color:var(--text-muted); }
  .tl-everyday-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-top:12px; }
  .tl-item-card { display:flex; flex-direction:column; align-items:flex-start; gap:4px; text-align:left; padding:13px 14px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); transition:border-color 0.15s ease, background 0.15s ease; }
  .tl-item-card:hover, .tl-item-card.active { border-color:var(--btc-border); background:var(--btc-tint); }
  .tl-item-top { display:flex; justify-content:space-between; align-items:center; width:100%; gap:6px; }
  .tl-item-name { font-size:14px; font-weight:700; color:var(--text); }
  .tl-item-fiat { font-size:12px; font-family:var(--font-mono); color:var(--text-muted); }
  .tl-item-sats { font-size:15px; font-weight:800; font-family:var(--font-mono); color:var(--btc-deep); }
  .tl-slider-box { margin-top:14px; padding:14px 16px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); }
  .tl-slider-head { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; font-size:12.5px; font-weight:700; color:var(--text); }
  .tl-slider-val { font-size:16px; font-weight:800; font-family:var(--font-mono); color:var(--btc-deep); }
  .tl-range { width:100%; accent-color:var(--btc); cursor:pointer; }
  .tl-cmp-wrap { margin-top:14px; display:flex; flex-direction:column; gap:12px; }
  .tl-cmp-row { display:flex; flex-direction:column; gap:6px; }
  .tl-cmp-head { display:flex; justify-content:space-between; align-items:baseline; gap:8px; font-size:13px; font-weight:700; color:var(--text); }
  .tl-cmp-val { font-family:var(--font-mono); font-size:13px; color:var(--text-muted); }
  .tl-cmp-track { height:14px; border-radius:999px; background:var(--bg-subtle); border:1px solid var(--border); overflow:hidden; }
  .tl-cmp-fill { height:100%; border-radius:999px; transition:width 0.25s ease, background 0.25s ease; }
  .tl-cmp-fill.is-btc { background:linear-gradient(90deg, #F7931A, #FBBF24); }
  .tl-cmp-fill.is-target { background:linear-gradient(90deg, #0284C7, #38BDF8); }
  .tl-cmp-fill.is-bench { background:linear-gradient(90deg, #D97706, #FACC15); opacity:1; }
  .tl-cmp-fill.sem-btc { background:linear-gradient(90deg, #F7931A, #FBBF24); }
  .tl-cmp-fill.sem-gold { background:linear-gradient(90deg, #D97706, #FACC15); }
  .tl-cmp-fill.sem-silver { background:linear-gradient(90deg, #94A3B8, #E2E8F0); box-shadow:inset 0 0 0 1px rgba(100, 116, 139, 0.45); }
  .tl-cmp-fill.sem-copper { background:linear-gradient(90deg, #B45309, #EA580C); }
  .tl-cmp-fill.sem-stock { background:linear-gradient(90deg, #059669, #34D399); }
  .tl-cmp-fill.sem-equities { background:linear-gradient(90deg, #2563EB, #60A5FA); }
  .tl-cmp-fill.sem-bonds { background:linear-gradient(90deg, #7C3AED, #A78BFA); }
  .tl-cmp-fill.sem-ref { background:linear-gradient(90deg, #D97706, #F59E0B); }
  .tl-hub-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; margin-top:16px; }
  .tl-hub-card { display:flex; flex-direction:column; justify-content:space-between; gap:14px; padding:20px; border-radius:var(--radius-md); background:var(--bg-subtle); border:1px solid var(--border); transition:border-color 0.15s ease, background 0.15s ease; min-width:0; }
  .tl-hub-card:hover { border-color:var(--btc-border); }
  .tl-hub-card .pill { font-size:12px; }
  .tl-hub-card .pill-blue { border:1px solid rgba(2, 132, 199, 0.24); }
  .tl-hub-card .pill-green { border:1px solid rgba(5, 150, 105, 0.24); }
  :root[data-theme="dark"] .tl-hub-card .pill-blue { border-color:rgba(56, 189, 248, 0.3); }
  :root[data-theme="dark"] .tl-hub-card .pill-green { border-color:rgba(52, 211, 153, 0.3); }
  .tl-hub-use { margin:0; padding:10px 12px; border-radius:10px; background:var(--bg-card); border:1px solid var(--border); font-size:13px; line-height:1.6; color:var(--text-muted); }
  .tl-hub-use b { color:var(--text); font-weight:700; }
  .tl-hub-foot { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .tl-open-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; font-size:13px; font-weight:700; background:var(--bg-card); border:1px solid var(--border); color:var(--text); transition:all 0.15s ease; }
  .tl-hub-card:hover .tl-open-btn, .tl-open-btn:hover { border-color:var(--btc-border); background:var(--btc-tint); color:var(--btc-deep); }
  .tl-share-bar { display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; margin-top:14px; padding-top:12px; border-top:1px solid var(--border); }
  .tl-share-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:38px; padding:8px 14px; border-radius:10px; font-size:13px; font-weight:700; color:var(--text); background:var(--bg-subtle); border:1px solid var(--border); transition:border-color 0.15s ease, background 0.15s ease, color 0.15s ease; }
  .tl-share-btn:hover { border-color:var(--btc-border); background:var(--btc-tint); color:var(--btc-deep); }
  .tl-share-btn.is-primary { background:var(--btc-tint); border-color:var(--btc-border); color:var(--btc-deep); }
  .tl-share-btn.is-primary:hover { background:var(--btc); border-color:var(--btc); color:#FFFFFF; }
  .tl-share-toast { font-size:12.5px; font-weight:700; color:var(--green); min-height:20px; display:inline-flex; align-items:center; }
  .tl-share-toast.is-err { color:var(--red); }
  .tl-share-toast:empty { display:none; }
  @media (max-width:720px) {
    h1 { font-size:22px; }
    .kp-kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .kp-kpi, .kp-kpi.is-half { grid-column:span 1; }
    .kp-kpi.is-main { grid-column:span 2; }
    .kp-kpi.is-main strong { font-size:24px; }
    .tl-input-grid, .tl-input-grid.is-cols-2, .tl-ms-grid, .tl-everyday-grid, .kp-cards, .kp-links, .tl-hub-grid { grid-template-columns:minmax(0,1fr); }
  }
  @media (max-width:640px) {
    .tl-input-grid, .tl-input-grid.is-cols-2 { grid-template-columns:minmax(0,1fr); }
    .kp-kpi.is-main { flex-direction:column; align-items:flex-start; gap:6px; }
    .tl-share-btn { flex:1 1 140px; min-height:38px; padding:8px 12px; font-size:12.5px; }
    .tl-share-toast { flex:1 1 100%; }
  }
`;
