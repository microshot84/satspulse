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
  .gd-section p:last-child { margin-bottom: 0; }
  .gd-table td { margin: 0; }
  .gd-section .pill, .card .pill, .gd-hub-card .pill { font-size: 12px; }

  /* Article hero header & metadata */
  .gd-eyebrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 10px; }
  .gd-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 12px; font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
  .gd-meta-dot { color: var(--text-soft); }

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

  /* Summary callout & TOC */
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

  /* Safe scrollable comparison table (.gd-table-wrap) */
  .gd-table-wrap { margin-top: 14px; overflow-x: auto; -webkit-overflow-scrolling: touch; border-radius: var(--radius-md); border: 1px solid var(--border); }
  .gd-table { width: 100%; border-collapse: collapse; font-size: 14px; }
  .gd-table th, .gd-table td { padding: 11px 12px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--border); }
  .gd-table td { white-space: pre-line; }
  .gd-table tr:last-child td { border-bottom: 0; }
  .gd-table th {
    font-size: 12.5px; font-weight: 700; color: var(--kp-th);
    background: var(--bg-subtle); text-transform: uppercase; letter-spacing: 0.03em; white-space: nowrap;
  }
  .gd-table-note { margin: 8px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--text-muted); }

  /* Inline diagram / chart container (.gd-diagram-box) */
  .gd-diagram-box {
    margin-top: 16px; padding: 16px 18px; border-radius: var(--radius-md);
    background: var(--bg-subtle); border: 1px solid var(--border);
  }
  .gd-diagram-head { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .gd-diagram-title { margin: 0; font-size: 15px; font-weight: 700; color: var(--text); }
  .gd-diagram-sub { margin: 0; font-size: 12.5px; color: var(--text-muted); }
  .gd-diagram-caption { margin: 12px 0 0; font-size: 12.5px; line-height: 1.55; color: var(--text-muted); }

  /* SatsPulse semantic asset colors */
  .sem-btc { background: linear-gradient(90deg, #F7931A, #FBBF24); }
  .sem-gold { background: linear-gradient(90deg, #D97706, #FACC15); }
  .sem-silver { background: linear-gradient(90deg, #94A3B8, #E2E8F0); box-shadow: inset 0 0 0 1px rgba(100, 116, 139, 0.45); }
  .sem-copper { background: linear-gradient(90deg, #B45309, #EA580C); }
  .sem-stock { background: linear-gradient(90deg, #059669, #34D399); }
  .sem-equities { background: linear-gradient(90deg, #2563EB, #60A5FA); }
  .sem-bonds { background: linear-gradient(90deg, #7C3AED, #A78BFA); }

  /* Diagram 1: semantic-bars */
  .gd-bars { display: flex; flex-direction: column; gap: 11px; }
  .gd-bar-row { display: flex; flex-direction: column; gap: 5px; }
  .gd-bar-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 700; color: var(--text); }
  .gd-bar-meta { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 12.5px; color: var(--text-muted); }
  .gd-bar-badge { padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; background: var(--bg-card); border: 1px solid var(--border); color: var(--text-muted); }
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
  .gd-legend-val { font-family: var(--font-mono); font-size: 12.5px; font-weight: 700; color: var(--text-muted); white-space: nowrap; }

  /* Diagram 3: gauge-zones (title strictly outside SVG) */
  .gd-gauge-wrap { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 14px; }
  .gd-gauge-svg { width: 100%; max-width: 300px; height: auto; display: block; overflow: visible; }
  .gd-gauge-readout { display: flex; align-items: baseline; gap: 8px; }
  .gd-gauge-val { font-family: var(--font-mono); font-size: 24px; font-weight: 800; color: var(--text); }
  .gd-gauge-label { font-size: 13px; font-weight: 700; color: var(--btc-deep); }
  .gd-gauge-zones { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .gd-zone-card {
    padding: 12px 14px; border-radius: 10px; background: var(--bg-card); border: 1px solid var(--border);
    border-left: 3px solid var(--btc);
  }
  .gd-zone-card.is-red { border-left-color: var(--red); }
  .gd-zone-card.is-orange { border-left-color: var(--btc); }
  .gd-zone-card.is-blue { border-left-color: var(--blue); }
  .gd-zone-card.is-green { border-left-color: var(--green); }
  .gd-zone-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 4px; font-size: 13px; font-weight: 700; color: var(--text); }
  .gd-zone-range { font-family: var(--font-mono); font-size: 12px; color: var(--text-muted); }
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
    font-size: 12px; font-weight: 800; background: var(--btc-tint); color: var(--btc-deep); border: 1px solid var(--btc-border);
  }
  .gd-step-title { margin: 0; font-size: 14px; font-weight: 700; color: var(--text); }
  .gd-step-val { font-family: var(--font-mono); font-size: 15px; font-weight: 800; color: var(--btc-deep); }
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

  /* Guides Hub (/guides/) filter tabs & 16:9 thumbnail card grid */
  .gd-filters { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .gd-filter-btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 36px; padding: 6px 14px; border-radius: 999px;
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
  .gd-hub-read { font-size: 12px; font-weight: 600; color: var(--text-muted); font-family: var(--font-mono); }
  .gd-hub-title { margin: 0 0 6px; font-size: 15px; font-weight: 700; line-height: 1.45; color: var(--text); }
  .gd-hub-desc {
    margin: 0; font-size: 13.5px; line-height: 1.6; color: var(--text-muted);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .gd-hub-foot {
    padding-top: 10px; border-top: 1px solid var(--border-soft);
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .gd-hub-date { font-size: 12px; color: var(--text-muted); font-family: var(--font-mono); }
  .gd-card-cta { display: inline-flex; align-items: center; min-height: 32px; font-size: 13px; font-weight: 700; color: var(--btc-deep); }
  .gd-empty { margin-top: 18px; padding: 28px 18px; text-align: center; font-size: 14px; color: var(--text-muted); background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--radius-md); }

  @media (max-width: 720px) {
    h1 { font-size: 22px; }
    .gd-hub-grid, .kp-links, .gd-stack-legend, .gd-gauge-zones, .gd-steps-grid, .gd-steps-grid.is-cols-4, .gd-steps-grid.is-cols-2 {
      grid-template-columns: 1fr;
    }
    .gd-cta { flex-direction: column; align-items: flex-start; }
  }
`;
