// Shared CSS for /guides/ archive hub and /guides/<slug>/ deep-dive articles.
// Strictly follows PR #9, #10, #13, #14 5-level typography scale (>= 12px everywhere)
// and SatsPulse semantic asset color standards.

export const GUIDES_SHARED_CSS = `
  :root, :root[data-theme="light"] { --kp-th: #475569; }
  :root[data-theme="dark"] { --kp-th: #9aa4b2; }

  /* 5-level typography scale (>= 12px everywhere) */
  h1 { font-size: 26px; font-weight: 800; line-height: 1.32; letter-spacing: -0.025em; color: var(--text); }
  .gd-section { margin-top: 22px; }
  .gd-section > h2, .gd-h2 { margin: 0 0 12px; font-size: 18px; font-weight: 700; line-height: 1.4; letter-spacing: -0.01em; color: var(--text); }
  .gd-section h3, .gd-card-title, .kp-card-title { margin: 0 0 6px; font-size: 15px; font-weight: 700; line-height: 1.45; color: var(--text); }
  .gd-section p, .gd-body-p, .kp-faq-a, .gd-table td, .gd-card-desc, .kp-card-desc, .subtitle {
    margin: 0 0 12px; font-size: 14px; font-weight: 400; line-height: 1.72; color: var(--text-muted);
  }
  .gd-section p, .gd-body-p, .kp-faq-a, .gd-card-desc, .kp-card-desc, .subtitle,
  .gd-summary li, .gd-bullets li, .gd-callout p, .gd-step-desc, .gd-zone-desc, .gd-cta-desc, .kp-disc-box p {
    text-wrap: pretty;
  }
  .gd-section p:last-child { margin-bottom: 0; }
  .gd-table td { margin: 0; }
  .gd-section .pill, .card .pill, .gd-hub-card .pill { font-size: 12px; }

  /* Article 2-column desktop layout + sticky TOC aside (Ticket 4E-1) */
  .gd-layout { display: block; min-width: 0; }
  .gd-main { min-width: 0; }
  .gd-aside { display: none; }
  .gd-toc-inline { display: block; }

  @media (min-width: 1080px) {
    main > .container:has(.gd-layout) { max-width: 1120px; }
    .gd-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 236px;
      gap: 28px;
      align-items: start;
    }
    .gd-aside {
      display: flex;
      flex-direction: column;
      gap: 14px;
      position: sticky;
      top: 84px;
      min-width: 0;
    }
    .gd-toc-inline { display: none; }
  }

  .gd-aside-box {
    padding: 16px;
    border-radius: var(--radius-lg);
    background: var(--bg-card);
    border: 1px solid var(--border);
    box-shadow: var(--shadow);
  }
  .gd-aside-title {
    margin: 0 0 10px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--text);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .gd-aside-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .gd-aside-link {
    display: block;
    padding: 6px 10px;
    border-radius: 8px;
    border-left: 2px solid transparent;
    font-size: 12.5px;
    font-weight: 600;
    line-height: 1.45;
    color: var(--text-muted);
    transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease;
  }
  .gd-aside-link:hover {
    color: var(--btc-deep);
    background: var(--bg-subtle);
  }
  .gd-aside-link.active {
    color: var(--btc-deep);
    background: var(--btc-tint);
    border-left-color: var(--btc);
    font-weight: 700;
  }
  .gd-aside-cta {
    padding: 15px 16px;
    border-radius: var(--radius-lg);
    background: var(--btc-tint);
    border: 1px solid var(--btc-border);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .gd-aside-cta-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 800;
    line-height: 1.4;
    color: var(--text);
  }
  .gd-aside-cta-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 7px 12px;
    border-radius: 9px;
    background: var(--btc);
    color: #FFFFFF;
    font-size: 12.5px;
    font-weight: 800;
    text-align: center;
    transition: opacity 0.15s ease;
  }
  .gd-aside-cta-btn:hover { opacity: 0.92; color: #FFFFFF; }

  /* Article hero header & metadata */
  .gd-eyebrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 10px; }
  .gd-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; margin-top: 12px; font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
  .gd-meta-item {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 10px; border-radius: 999px;
    background: var(--bg-subtle); border: 1px solid var(--border);
    font-size: 12px; font-weight: 600; color: var(--text-muted);
    line-height: 1.4; white-space: nowrap;
  }

  /* 16:9 Hero Illustration Frame (.gd-hero-fig) */
  .gd-hero-fig { margin: 18px 0 0; }
  .gd-hero-frame {
    position: relative; width: 100%; aspect-ratio: 16 / 9;
    border-radius: 14px; overflow: hidden;
    border: 1px solid var(--border); background: var(--bg-subtle);
  }
  .gd-hero-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .gd-hero-fig figcaption {
    margin-top: 8px; font-size: 12.5px; line-height: 1.55; color: var(--text-muted);
  }

  /* Summary callout & inline TOC */
  .gd-summary {
    margin-top: 18px; padding: 16px 18px; border-radius: var(--radius-md);
    background: var(--btc-tint); border: 1px solid var(--btc-border); border-left: 3px solid var(--btc);
  }
  .gd-summary-title { margin: 0 0 8px; font-size: 13px; font-weight: 800; color: var(--btc-deep); letter-spacing: 0.02em; }
  .gd-summary ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; }
  .gd-summary li { font-size: 14px; line-height: 1.65; color: var(--text); }

  .gd-toc {
    margin-top: 16px; padding: 14px 16px; border-radius: var(--radius-md);
    background: var(--bg-subtle); border: 1px solid var(--border);
  }
  .gd-toc-title { margin: 0 0 8px; font-size: 12.5px; font-weight: 800; color: var(--text); text-transform: uppercase; letter-spacing: 0.04em; }
  .gd-toc-list { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
  .gd-toc-link {
    display: inline-flex; align-items: center; min-height: 32px; padding: 5px 12px;
    border-radius: 999px; font-size: 12.5px; font-weight: 700;
    color: var(--text-muted); background: var(--bg-card); border: 1px solid var(--border);
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }
  .gd-toc-link:hover { border-color: var(--btc-border); color: var(--btc-deep); background: var(--btc-tint); }

  /* 2-line stacked formula box (.gd-formula) — zero horizontal overflow */
  .gd-formula {
    padding: 16px 18px; margin: 16px 0 0; border-radius: var(--radius-md);
    background: var(--btc-tint); border-left: 3px solid var(--btc);
  }
  .gd-formula-label {
    display: block; font-size: 12px; font-weight: 800; color: var(--btc-deep);
    text-transform: uppercase; letter-spacing: 0.04em;
  }
  .gd-formula-expr {
    display: block; margin-top: 6px; font-family: var(--font-mono); font-size: 14px; font-weight: 700;
    color: var(--text); overflow-wrap: anywhere; word-break: break-word; white-space: normal; line-height: 1.65;
  }
  .gd-formula-note {
    display: inline-flex; align-items: center; margin-top: 8px; padding: 4px 10px;
    border-radius: 8px; background: var(--bg-card); border: 1px solid var(--btc-border);
    font-size: 12.5px; font-weight: 600; color: var(--text-muted);
    overflow-wrap: anywhere; word-break: break-word; line-height: 1.5;
  }

  /* Article body lists & section callout */
  .gd-bullets { margin: 10px 0 12px; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; }
  .gd-bullets li { font-size: 14px; line-height: 1.7; color: var(--text-muted); }
  .gd-callout {
    margin-top: 14px; padding: 14px 16px; border-radius: var(--radius-md);
    background: var(--bg-subtle); border: 1px solid var(--border); border-left: 3px solid var(--blue);
  }
  .gd-callout.is-warn { border-left-color: var(--btc); background: var(--btc-tint); }
  .gd-callout.is-tip { border-left-color: var(--green); }
  .gd-callout-title { margin: 0 0 4px; font-size: 14px; font-weight: 700; color: var(--text); }
  .gd-callout p { margin: 0; font-size: 14px; line-height: 1.68; color: var(--text-muted); }

  /* Comparison table: safe internal horizontal scroll with column-count min-widths */
  .gd-table-wrap {
    margin-top: 6px;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
  }
  .gd-table {
    width: 100%;
    table-layout: auto;
    border-collapse: collapse;
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 13.5px;
  }
  .gd-table.is-cols-3 { min-width: 520px; }
  .gd-table.is-cols-4 { min-width: 680px; }
  .gd-table.is-cols-5, .gd-table.is-cols-6 { min-width: 820px; }
  .gd-table th, .gd-table td {
    padding: 11px 12px;
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 13.5px;
    line-height: 1.55;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid var(--border);
    word-break: keep-all;
    overflow-wrap: break-word;
    white-space: normal;
  }
  :lang(en) .gd-table th, :lang(en) .gd-table td,
  :lang(ja) .gd-table th, :lang(ja) .gd-table td,
  :lang(zh) .gd-table th, :lang(zh) .gd-table td {
    word-break: normal;
    overflow-wrap: break-word;
  }
  .gd-table th {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--kp-th);
    background: var(--bg-subtle);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .gd-table th.is-preline, .gd-table td.is-preline { white-space: pre-line; min-width: 120px; }
  .gd-table th.is-nowrap, .gd-table td.is-nowrap {
    white-space: nowrap;
    word-break: normal;
    overflow-wrap: normal;
  }
  .gd-table th.is-mid-col, .gd-table td.is-mid-col { min-width: 135px; }
  .gd-table th.is-desc-col, .gd-table td.is-desc-col { min-width: 210px; white-space: normal; }
  .gd-table tr:last-child td { border-bottom: 0; }
  .gd-table-note { margin: 8px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--text-muted); }

  /* Official Interactive Simulator Card (.gd-sim-card) */
  .gd-sim-card {
    border: 1px solid var(--btc-border);
    background: var(--bg-card);
  }
  .gd-sim-head { margin-bottom: 16px; }
  .gd-sim-title { margin: 8px 0 4px; font-size: 18px; font-weight: 800; line-height: 1.38; color: var(--text); }
  .gd-sim-sub { margin: 0; font-size: 13.5px; line-height: 1.6; color: var(--text-muted); }
  .gd-sim-controls { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
  .gd-sim-controls.is-2col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .gd-sim-field {
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border);
    min-width: 0;
  }
  .gd-sim-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text);
  }
  .gd-sim-val { font-family: inherit; font-variant-numeric: tabular-nums; font-size: 13.5px; font-weight: 800; color: var(--btc-deep); }
  .gd-sim-range {
    -webkit-appearance: none;
    appearance: none;
    display: block;
    width: 100%;
    height: 32px;
    margin: 2px 0;
    padding: 0;
    background: transparent;
    cursor: pointer;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
    position: relative;
    z-index: 1;
  }
  .gd-sim-range:focus-visible {
    outline: 2px solid var(--btc);
    outline-offset: 2px;
    border-radius: 999px;
  }
  .gd-sim-range::-webkit-slider-runnable-track {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: linear-gradient(
      to right,
      var(--btc) 0%,
      var(--btc) var(--val-pct, 50%),
      var(--border) var(--val-pct, 50%),
      var(--border) 100%
    );
    border: 0;
    cursor: pointer;
  }
  .gd-sim-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    margin-top: -6px;
    border-radius: 50%;
    background: var(--btc);
    border: 2.5px solid var(--bg-card);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px var(--btc-border);
    cursor: grab;
    transition: transform 0.12s ease, box-shadow 0.12s ease;
  }
  .gd-sim-range::-webkit-slider-thumb:hover {
    transform: scale(1.08);
    box-shadow: 0 2px 8px rgba(247, 147, 26, 0.35), 0 0 0 2px var(--btc-border);
  }
  .gd-sim-range:active::-webkit-slider-thumb {
    cursor: grabbing;
    transform: scale(1.12);
  }
  .gd-sim-range::-moz-range-track {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: var(--border);
    border: 0;
    cursor: pointer;
  }
  .gd-sim-range::-moz-range-progress {
    height: 8px;
    border-radius: 999px;
    background: var(--btc);
  }
  .gd-sim-range::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--btc);
    border: 2.5px solid var(--bg-card);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px var(--btc-border);
    cursor: grab;
    transition: transform 0.12s ease, box-shadow 0.12s ease;
  }
  .gd-sim-range:active::-moz-range-thumb {
    cursor: grabbing;
    transform: scale(1.12);
  }
  .gd-sim-input {
    width: 100%;
    min-height: 40px;
    padding: 8px 12px;
    border-radius: 9px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text);
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 14px;
    font-weight: 700;
  }
  .gd-sim-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .gd-sim-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 32px;
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text-muted);
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .gd-sim-chip:hover { border-color: var(--btc-border); color: var(--btc-deep); }
  .gd-sim-chip.active, .gd-sim-chip.is-active { background: var(--btc); border-color: var(--btc); color: #FFFFFF; }
  .gd-sim-checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
  .gd-sim-check {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 38px;
    padding: 7px 11px;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--bg-card);
    color: var(--text);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 700;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .gd-sim-check:hover { border-color: var(--btc-border); }
  .gd-sim-check.active, .gd-sim-check.is-active { border-color: #10B981; background: rgba(16, 185, 129, 0.12); color: var(--text); }
  .gd-sim-check-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 5px;
    border: 1.5px solid var(--border);
    font-size: 12px;
    font-weight: 800;
    flex-shrink: 0;
  }
  .gd-sim-check.active .gd-sim-check-box, .gd-sim-check.is-active .gd-sim-check-box { background: #10B981; border-color: #10B981; color: #FFFFFF; }
  .gd-sim-divider {
    margin: 18px 0 14px;
    padding-top: 16px;
    border-top: 1px dashed var(--border);
  }
  .gd-sim-part-title {
    margin: 0 0 10px;
    font-size: 14.5px;
    font-weight: 800;
    color: var(--text);
  }
  .gd-sim-timeline-wrap { position: relative; margin-top: 6px; }
  .gd-sim-timeline-ticks {
    display: flex;
    justify-content: space-between;
    margin-top: 6px;
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    color: var(--text-muted);
  }
  .gd-sim-timeline-pin {
    position: absolute;
    top: -3px;
    width: 4px;
    height: 28px;
    border-radius: 2px;
    background: var(--text);
    box-shadow: 0 0 0 2px var(--bg-card);
    transform: translateX(-50%);
    pointer-events: none;
  }
  .gd-sim-output { display: flex; flex-direction: column; gap: 14px; }
  .gd-sim-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .gd-sim-kpis.is-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .gd-sim-kpi {
    padding: 12px 13px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border);
    min-width: 0;
  }
  .gd-sim-kpi small {
    display: block;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--text-muted);
  }
  .gd-sim-kpi strong {
    display: block;
    margin-top: 4px;
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 14.5px;
    font-weight: 800;
    line-height: 1.35;
    color: var(--text);
    overflow-wrap: anywhere;
  }
  .gd-sim-kpi strong.is-accent { color: var(--btc-deep); }
  .gd-sim-kpi strong.is-danger { color: #EF4444; }
  .gd-sim-kpi strong.is-safe { color: #10B981; }
  .gd-sim-subbox {
    padding: 14px 16px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border);
  }
  .gd-sim-subbox-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 13px;
    color: var(--text);
  }
  .gd-sim-note {
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background: var(--btc-tint);
    border: 1px solid var(--btc-border);
    border-left: 3px solid var(--btc);
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--text);
  }
  .gd-sim-disc { margin: 0; font-size: 12px; color: var(--text-muted); }

  /* Inline diagram / chart container (.gd-diagram-box) */
  .gd-diagram-box {
    margin-top: 16px; padding: 16px 18px; border-radius: var(--radius-md);
    background: var(--bg-subtle); border: 1px solid var(--border);
  }
  .gd-diagram-head { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .gd-diagram-title { margin: 0; font-size: 15px; font-weight: 700; color: var(--text); }
  .gd-diagram-sub { margin: 0; font-size: 12.5px; color: var(--text-muted); }
  .gd-diagram-caption { margin: 12px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--text-muted); }

  /* SatsPulse semantic color palette (distinct high-contrast hues) */
  .sem-red { background: linear-gradient(90deg, #DC2626, #EF4444); }
  .sem-rose { background: linear-gradient(90deg, #E11D48, #F43F5E); }
  .sem-orange { background: linear-gradient(90deg, #EA580C, #F97316); }
  .sem-btc { background: linear-gradient(90deg, #EA580C, #F7931A); }
  .sem-amber { background: linear-gradient(90deg, #D97706, #F59E0B); }
  .sem-gold { background: linear-gradient(90deg, #CA8A04, #EAB308); }
  .sem-green { background: linear-gradient(90deg, #16A34A, #22C55E); }
  .sem-emerald, .sem-stock { background: linear-gradient(90deg, #059669, #10B981); }
  .sem-cyan { background: linear-gradient(90deg, #0891B2, #06B6D4); }
  .sem-blue, .sem-equities { background: linear-gradient(90deg, #2563EB, #3B82F6); }
  .sem-purple, .sem-bonds { background: linear-gradient(90deg, #7C3AED, #8B5CF6); }
  .sem-slate { background: linear-gradient(90deg, #475569, #64748B); }
  .sem-silver { background: linear-gradient(90deg, #94A3B8, #CBD5E1); box-shadow: inset 0 0 0 1px rgba(100, 116, 139, 0.45); }
  .sem-copper { background: linear-gradient(90deg, #9A3412, #C2410C); }

  /* Diagram 1: semantic-bars */
  .gd-bars { display: flex; flex-direction: column; gap: 11px; }
  .gd-bar-row { display: flex; flex-direction: column; gap: 5px; }
  .gd-bar-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 700; color: var(--text); }
  .gd-bar-meta { display: inline-flex; align-items: center; gap: 6px; font-family: inherit; font-variant-numeric: tabular-nums; font-size: 12.5px; color: var(--text-muted); }
  .gd-bar-badge { padding: 2px 8px; border-radius: 999px; font-family: inherit; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; background: var(--bg-card); border: 1px solid var(--border); color: var(--text-muted); }
  .gd-bar-track { height: 14px; border-radius: 999px; background: var(--bg-card); border: 1px solid var(--border); overflow: hidden; }
  .gd-bar-fill { height: 100%; border-radius: 999px; min-width: 4px; transition: width 0.25s ease; }

  /* Diagram 2: stacked-bar (outer radius 10px, inner 90-degree sharp boundaries) */
  .gd-stack-bar {
    display: flex; width: 100%; height: 22px;
    border-radius: 10px; overflow: hidden;
    border: 1px solid var(--border); background: var(--bg-card);
  }
  .gd-stack-seg { height: 100%; border-radius: 0; min-width: 2px; }
  .gd-stack-legend { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 14px; margin-top: 12px; }
  .gd-legend-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--text); }
  .gd-legend-left { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
  .gd-swatch { width: 12px; height: 12px; border-radius: 3px; flex-shrink: 0; }
  .gd-legend-val { font-family: inherit; font-variant-numeric: tabular-nums; font-size: 12.5px; font-weight: 700; color: var(--text-muted); white-space: nowrap; }

  /* Diagram 3: gauge-zones (title strictly outside SVG) */
  .gd-gauge-wrap { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 14px; }
  .gd-gauge-svg { width: 100%; max-width: 300px; height: auto; display: block; overflow: visible; }
  .gd-gauge-readout { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; }
  .gd-gauge-val { font-family: inherit; font-variant-numeric: tabular-nums; font-size: 26px; font-weight: 800; line-height: 1.15; color: var(--text); }
  .gd-gauge-label { display: inline-flex; align-items: center; justify-content: center; padding: 3px 10px; border-radius: 999px; background: var(--btc-tint); border: 1px solid var(--btc-border); font-size: 12.5px; font-weight: 700; line-height: 1.35; color: var(--btc-deep); }
  .gd-gauge-zones { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .gd-gauge-zones.is-count-5 .gd-zone-card:last-child { grid-column: 1 / -1; }
  .gd-zone-card {
    padding: 12px 14px; border-radius: 10px; background: var(--bg-card); border: 1px solid var(--border);
    border-left: 3px solid var(--btc);
  }
  .gd-zone-card.is-red { border-left-color: #EF4444; }
  .gd-zone-card.is-orange { border-left-color: #F97316; }
  .gd-zone-card.is-amber { border-left-color: #EAB308; }
  .gd-zone-card.is-blue { border-left-color: #3B82F6; }
  .gd-zone-card.is-green { border-left-color: #22C55E; }
  .gd-zone-card.is-emerald { border-left-color: #10B981; }
  .gd-zone-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 4px; font-size: 13px; font-weight: 700; color: var(--text); }
  .gd-zone-range { font-family: inherit; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 700; color: var(--text-muted); white-space: nowrap; }
  .gd-zone-desc { margin: 0; font-size: 13px; line-height: 1.55; color: var(--text-muted); }

  /* Diagram 4: step-cards (3-4 column comparison/flow grid) */
  .gd-steps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .gd-steps-grid.is-cols-4 { grid-template-columns: repeat(4, 1fr); }
  .gd-steps-grid.is-cols-2 { grid-template-columns: repeat(2, 1fr); }
  .gd-step-card {
    padding: 13px 14px; border-radius: 10px; background: var(--bg-card); border: 1px solid var(--border);
    display: flex; flex-direction: column; gap: 6px; min-width: 0;
  }
  .gd-step-badge {
    display: inline-flex; align-self: flex-start; padding: 2px 8px; border-radius: 999px;
    font-family: inherit; font-variant-numeric: tabular-nums;
    font-size: 12px; font-weight: 800; background: var(--btc-tint); color: var(--btc-deep); border: 1px solid var(--btc-border);
  }
  .gd-step-title { margin: 0; font-size: 14px; font-weight: 700; color: var(--text); }
  .gd-step-val { font-family: inherit; font-variant-numeric: tabular-nums; font-size: 15px; font-weight: 800; color: var(--btc-deep); white-space: normal; overflow-wrap: anywhere; }
  .gd-step-desc { margin: 0; font-size: 13px; line-height: 1.55; color: var(--text-muted); }

  /* Related tool CTA banner */
  .gd-cta {
    margin-top: 22px; padding: 18px 20px; border-radius: var(--radius-lg);
    background: var(--btc-tint); border: 1px solid var(--btc-border);
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  }
  .gd-cta-text { flex: 1; min-width: 220px; }
  .gd-cta-title { margin: 0 0 4px; font-size: 16px; font-weight: 800; color: var(--text); }
  .gd-cta-desc { margin: 0; font-size: 14px; line-height: 1.6; color: var(--text-muted); }
  .gd-cta-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 40px; padding: 9px 18px; border-radius: 10px;
    background: var(--btc); color: #FFFFFF; font-size: 13.5px; font-weight: 800;
    white-space: nowrap; transition: opacity 0.15s ease;
  }
  .gd-cta-btn:hover { opacity: 0.92; color: #FFFFFF; }

  /* FAQ (matching tools_shared_css .kp-faq-*) */
  .kp-faq-item { padding: 14px 0; border-bottom: 1px solid var(--border); }
  .kp-faq-item:last-child { border-bottom: 0; }
  .kp-faq-q { display: flex; align-items: baseline; gap: 8px; margin: 0 0 8px; font-size: 15px; font-weight: 700; line-height: 1.5; color: var(--text); }
  .kp-qb { flex-shrink: 0; font-weight: 800; color: #F7931A; }
  .kp-faq-a { margin: 0; padding-left: 26px; }

  /* Related 2x2 cards (.kp-links compatible) & standalone disclaimer (.kp-disc-box) */
  .kp-links { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 6px; }
  .kp-link {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    min-height: 44px; padding: 14px 16px; border: 1px solid var(--border);
    border-radius: var(--radius-md); background: var(--bg-subtle);
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .kp-link:hover { border-color: var(--btc-border); background: var(--btc-tint); }
  .kp-link-tag { display: inline-block; margin-bottom: 4px; font-size: 12px; font-weight: 700; color: var(--btc-deep); }
  .kp-link-t { display: block; font-size: 15px; font-weight: 700; color: var(--text); }
  .kp-link-d { display: block; margin-top: 2px; font-size: 12.5px; line-height: 1.5; color: var(--text-muted); }
  .kp-link-arrow { flex-shrink: 0; font-size: 16px; font-weight: 700; color: var(--btc-deep); }
  .kp-disc-box {
    margin-top: 16px; padding: 14px 16px; font-size: 13.5px; line-height: 1.65;
    color: var(--text-muted); background: var(--bg-subtle); border: 1px solid var(--border);
    border-radius: var(--radius-md);
  }
  .kp-disc-box p { margin: 0; font-size: 13.5px; line-height: 1.65; color: var(--text-muted); }

  /* Guides Hub (/guides/) search, simulator filter, category tabs & 16:9 thumbnail card grid */
  .gd-hub-controls { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
  .gd-search-row { display: flex; align-items: stretch; gap: 10px; }
  .gd-search-wrap { position: relative; flex: 1; min-width: 0; }
  .gd-search-ico {
    position: absolute; left: 13px; top: 50%; transform: translateY(-50%);
    color: var(--text-soft); pointer-events: none;
  }
  .gd-search-input {
    width: 100%; min-height: 40px; padding: 8px 40px 8px 38px;
    border-radius: 11px; border: 1px solid var(--border);
    background: var(--bg-subtle); color: var(--text);
    font-family: inherit; font-size: 14px; font-weight: 500; line-height: 1.4;
    text-overflow: ellipsis;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }
  .gd-search-input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }
  .gd-search-input::placeholder { color: var(--text-soft); }
  .gd-search-input:focus {
    outline: 2px solid var(--btc); outline-offset: 1px;
    border-color: var(--btc-border); background: var(--bg-card);
  }
  .gd-search-clear {
    position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
    width: 32px; height: 32px; min-width: 32px; min-height: 32px;
    border-radius: 8px; display: inline-flex; align-items: center; justify-content: center;
    font-size: 18px; font-weight: 600; line-height: 1;
    color: var(--text-muted); background: transparent;
    transition: color 0.15s ease, background-color 0.15s ease;
  }
  .gd-search-clear[hidden] { display: none !important; }
  .gd-search-clear:hover { color: var(--text); background: var(--border); }
  .gd-sim-toggle {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    min-height: 40px; padding: 8px 14px; border-radius: 11px;
    border: 1px solid var(--border); background: var(--bg-subtle);
    color: var(--text-muted); font-family: inherit; font-variant-numeric: tabular-nums;
    font-size: 13px; font-weight: 700; line-height: 1.2; white-space: nowrap; flex-shrink: 0;
    transition: all 0.15s ease;
  }
  .gd-sim-toggle:hover { border-color: var(--btc-border); color: var(--btc-deep); }
  .gd-sim-toggle.active, .gd-sim-toggle[aria-pressed="true"] {
    background: var(--btc-tint); border-color: var(--btc); color: var(--btc-deep);
  }
  .gd-sim-dot {
    width: 8px; height: 8px; border-radius: 50%; background: var(--text-soft);
    flex-shrink: 0; transition: background-color 0.15s ease, box-shadow 0.15s ease;
  }
  .gd-sim-toggle.active .gd-sim-dot, .gd-sim-toggle[aria-pressed="true"] .gd-sim-dot {
    background: var(--btc); box-shadow: 0 0 0 3px var(--btc-tint);
  }

  .gd-filters { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 0; }
  .gd-filter-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 38px; padding: 6px 14px; border-radius: 999px;
    font-size: 13px; font-weight: 700; line-height: 1.2; color: var(--text-muted);
    background: var(--bg-subtle); border: 1px solid var(--border);
    transition: all 0.15s ease;
  }
  .gd-filter-btn > span, .gd-filter-count {
    font-family: inherit; font-variant-numeric: tabular-nums;
    line-height: 1; vertical-align: middle;
  }
  .gd-filter-btn:hover { border-color: var(--btc-border); color: var(--btc-deep); }
  .gd-filter-btn.active { background: var(--btc); border-color: var(--btc); color: #FFFFFF; }
  .gd-filter-count { font-size: 12px; opacity: 0.85; }
  .gd-hub-status {
    font-size: 12.5px; font-weight: 600; color: var(--text-muted);
    font-variant-numeric: tabular-nums; line-height: 1.4;
  }

  .gd-hub-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-top: 18px; }
  .gd-hub-card {
    display: flex; flex-direction: column; overflow: hidden;
    background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg);
    transition: border-color 0.15s ease, transform 0.15s ease;
  }
  .gd-hub-card:hover { border-color: var(--btc-border); transform: translateY(-2px); }
  .gd-hub-thumb { position: relative; width: 100%; aspect-ratio: 16 / 9; background: var(--bg-subtle); overflow: hidden; border-bottom: 1px solid var(--border); }
  .gd-hub-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .gd-hub-body { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: 16px 18px; }
  .gd-hub-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
  .gd-hub-read { font-size: 12px; font-weight: 600; color: var(--text-muted); font-family: inherit; font-variant-numeric: tabular-nums; }
  .gd-hub-title { margin: 0 0 6px; font-size: 15px; font-weight: 700; line-height: 1.45; color: var(--text); }
  .gd-hub-desc {
    margin: 0; font-size: 13.5px; line-height: 1.6; color: var(--text-muted);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .gd-hub-foot {
    padding-top: 10px; border-top: 1px solid var(--border-soft);
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .gd-hub-date { font-size: 12px; color: var(--text-muted); font-family: inherit; font-variant-numeric: tabular-nums; }
  .gd-card-cta { display: inline-flex; align-items: center; min-height: 32px; font-size: 13px; font-weight: 700; color: var(--btc-deep); }
  .gd-empty {
    grid-column: 1 / -1; margin-top: 0; padding: 32px 20px; text-align: center;
    font-size: 14px; color: var(--text-muted); background: var(--bg-subtle);
    border: 1px solid var(--border); border-radius: var(--radius-lg);
    display: flex; flex-direction: column; align-items: center; gap: 8px;
  }
  .gd-empty-title { margin: 0; font-size: 15px; font-weight: 700; color: var(--text); }
  .gd-empty-sub { margin: 0; font-size: 13px; line-height: 1.6; color: var(--text-muted); text-wrap: pretty; }
  .gd-empty-reset {
    margin-top: 6px; display: inline-flex; align-items: center; justify-content: center;
    min-height: 38px; padding: 8px 16px; border-radius: 10px;
    background: var(--btc); color: #FFFFFF; font-size: 13px; font-weight: 700;
    transition: opacity 0.15s ease;
  }
  .gd-empty-reset:hover { opacity: 0.92; }

  /* Article Reading Progress Bar & Back-to-Top Floating Button (Ticket 6A) */
  .gd-read-progress {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 3px;
    pointer-events: none;
    z-index: 60;
    background: transparent;
  }
  .gd-read-progress-fill {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--btc), #FB923C);
    transform-origin: left center;
    transform: scaleX(0);
    transition: transform 0.08s linear;
    will-change: transform;
  }
  .gd-back-to-top {
    position: fixed;
    right: 18px;
    bottom: 22px;
    z-index: 50;
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    border-radius: 999px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-card);
    color: var(--text);
    border: 1px solid var(--border);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateY(8px);
    transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease, border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
  }
  :root[data-theme="dark"] .gd-back-to-top {
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
  }
  .gd-back-to-top.is-visible {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0);
  }
  .gd-back-to-top:hover {
    border-color: var(--btc-border);
    color: var(--btc-deep);
    background: var(--btc-tint);
  }
  @media (prefers-reduced-motion: reduce) {
    .gd-read-progress-fill,
    .gd-back-to-top {
      transition: none;
    }
  }

  @media (max-width: 720px) {
    h1 { font-size: 22px; }
    .gd-search-row { flex-direction: column; }
    .gd-sim-toggle { width: 100%; }
    .gd-back-to-top { right: 14px; bottom: 18px; }
    .gd-hub-grid, .kp-links, .gd-stack-legend, .gd-gauge-zones, .gd-steps-grid, .gd-steps-grid.is-cols-4, .gd-steps-grid.is-cols-2,
    .gd-sim-controls.is-2col, .gd-sim-kpis, .gd-sim-kpis.is-4, .gd-sim-checks {
      grid-template-columns: 1fr;
    }
    .gd-gauge-zones.is-count-5 .gd-zone-card:last-child { grid-column: auto; }
    .gd-cta { flex-direction: column; align-items: flex-start; }
  }
`;
