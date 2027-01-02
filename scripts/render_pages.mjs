import fs from 'node:fs';
import path from 'node:path';
import { renderKimchiPremiumPage } from './kimchi_premium_page.mjs';
import { renderToolsHubPage } from './tools_hub_page.mjs';
import { renderToolSatsPage } from './tool_sats_page.mjs';
import { renderToolMarketCapPage } from './tool_marketcap_page.mjs';
import { renderToolDcaPage } from './tool_dca_page.mjs';
import { GUIDES } from './guides_data/index.mjs';
import { renderGuidesHubPage, renderGuideArticlePage } from './guides_renderer.mjs';

const SITE_URL = 'https://satspulse.net';
const ROOT_DIR = process.cwd();
const ADSENSE_CLIENT = 'ca-pub-8996860436632695';
const NAVER_VERIFICATION = 'e79098995f21bea1d3910b74cd85fd2cdf889e6c';
const CURRENT_YEAR = Math.max(2027, new Date().getFullYear());
const COPYRIGHT_YEAR = CURRENT_YEAR > 2026 ? `2026–${CURRENT_YEAR}` : '2026';

// Render limit policy (strictly separated from indexed pages):
// - Indexed pages (/weekly/, /weekly/<slug>/, /guides/*, /tools/*, /kimchi-premium/) are NEVER capped.
// - Individual 6-hour briefings (/briefings/<slug>/) are `noindex, follow` and excluded from sitemap.xml;
//   only the /briefings/ hub list is bounded below to keep the hub page lightweight.
const MAX_BRIEFING_HUB_ITEMS = 60;

const KO_SENT = { bullish: '강세', neutral: '중립', bearish: '약세' };

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function fmtUsd(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '--';
  return '$' + Math.round(n).toLocaleString('en-US');
}

function safeExternalUrl(u) {
  const raw = String(u == null ? '' : u).trim();
  return /^https?:\/\//i.test(raw) ? esc(raw) : '#';
}

const SHARED_CSS = `
  :root { color-scheme: light only; }
  :root, :root[data-theme="light"] {
    --bg: #FAFAFA; --bg-card: #FFFFFF; --bg-subtle: #F3F4F6; --text: #111827;
    --text-muted: #6B7280; --text-soft: #9CA3AF; --border: #E5E7EB; --border-soft: #F3F4F6;
    --btc: #F7931A; --accent: #F7931A; --btc-deep: #D97706; --btc-tint: rgba(247, 147, 26, 0.08);
    --btc-border: rgba(247, 147, 26, 0.25); --green: #059669; --green-bg: rgba(5, 150, 105, 0.1);
    --red: #E11D48; --red-bg: rgba(225, 29, 72, 0.1); --blue: #0284C7; --blue-bg: rgba(2, 132, 199, 0.1);
    --purple: #7C3AED; --purple-bg: rgba(124, 58, 237, 0.1); --purple-border: rgba(124, 58, 237, 0.24);
    --header-bg: rgba(255, 255, 255, 0.88); --header-bg-solid: #FFFFFF; --shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    --radius-lg: 16px; --radius-md: 12px;
    --font-sans: 'Inter', 'Pretendard Variable', 'Pretendard', 'Noto Sans JP', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'JetBrains Mono', 'Inter', monospace;
  }
  :root[data-theme="dark"] { color-scheme: dark; }
  :root[data-theme="dark"], [data-theme="dark"] {
    --bg: #0B0E14; --bg-card: #131822; --bg-subtle: #1B2230; --text: #F3F4F6;
    --text-muted: #9CA3AF; --text-soft: #6B7280; --border: #1F2937; --border-soft: #18202F;
    --btc: #F7931A; --accent: #F7931A; --btc-deep: #FB923C; --btc-tint: rgba(247, 147, 26, 0.12);
    --btc-border: rgba(247, 147, 26, 0.32); --green: #34D399; --green-bg: rgba(52, 211, 153, 0.14);
    --red: #FB7185; --red-bg: rgba(251, 113, 133, 0.14); --blue: #38BDF8; --blue-bg: rgba(56, 189, 248, 0.14);
    --purple: #A78BFA; --purple-bg: rgba(167, 139, 250, 0.16); --purple-border: rgba(167, 139, 250, 0.32);
    --header-bg: rgba(11, 14, 20, 0.88); --header-bg-solid: #0B0E14; --shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; background-color: #FAFAFA; overflow-x: clip; }
  html[data-theme="dark"] { background-color: #0B0E14; }
  body { margin: 0; font-family: var(--font-sans); background-color: #FAFAFA; background: var(--bg); color: var(--text); line-height: 1.7; min-height: 100vh; display: flex; flex-direction: column; overflow-x: clip; }
  html[data-theme="dark"] body, [data-theme="dark"] body { background-color: #0B0E14; }
  a { color: inherit; text-decoration: none; }
  button { cursor: pointer; border: none; background: none; color: inherit; font-family: inherit; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
  .tabular { font-variant-numeric: tabular-nums; }
  :lang(ko) { word-break: keep-all; overflow-wrap: break-word; }
  .hidden { display: none !important; }
  .container { width: 100%; max-width: 880px; margin: 0 auto; padding: 0 20px; }
  .header-container { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 20px; }
  header { position: sticky; top: 0; z-index: 40; padding-top: env(safe-area-inset-top, 0px); background: var(--header-bg); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
  .header-inner { height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .brand-link { display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 800; letter-spacing: -0.02em; white-space: nowrap; flex-shrink: 0; }
  .brand-accent { color: var(--btc-deep); }
  .nav-links { display: flex; align-items: center; gap: 16px; }
  .nav-links a { font-size: 13px; font-weight: 600; color: var(--text-muted); white-space: nowrap; transition: color 0.15s ease; }
  .nav-links a:hover, .nav-links a.is-current { color: var(--btc-deep); }
  .nav-links a.is-current { font-weight: 800; }
  .brand-icon { display: block; flex-shrink: 0; border-radius: 22.65%; object-fit: cover; }
  .brand-mini-icon { display: block; width: 17px; height: 17px; flex-shrink: 0; border-radius: 5px; object-fit: cover; align-self: center; }
  .nav-about-pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px; font-size: 12.5px !important; font-weight: 800 !important; color: var(--btc-deep) !important; background: var(--btc-tint); border: 1px solid var(--btc-border); transition: all 0.18s ease; }
  .nav-about-pill:hover { background: var(--btc); border-color: var(--btc); color: #FFFFFF !important; }
  footer { border-top: 1px solid var(--border); background: var(--bg-card); padding: 26px 0; margin-top: auto; }
  .footer-top { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
  .brand { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .footer-brand { display: inline-flex; align-items: center; gap: 9px; flex-shrink: 0; line-height: 1; white-space: nowrap; }
  .footer-brand-meta { display: inline-flex; align-items: baseline; gap: 8px; line-height: 1; white-space: nowrap; }
  .footer-brand-name { font-size: 14px; font-weight: 800; line-height: 1; letter-spacing: -0.02em; color: var(--text); }
  .footer-brand-copy { font-size: 12px; font-weight: 500; line-height: 1; color: var(--text-soft); white-space: nowrap; }
  .footer-links { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 18px; font-size: 13px; font-weight: 600; color: var(--text-muted); }
  .footer-links a:hover { color: var(--btc-deep); }
  .footer-disclaimer { margin: 14px 0 0; font-size: 12px; color: var(--text-soft); line-height: 1.6; text-wrap: pretty; }
  :not(pre) > code { overflow-wrap: anywhere; word-break: break-word; white-space: normal; }
  @media (max-width: 1040px) { .nav-links { gap: 12px; } .nav-links a { font-size: 12.5px; } }
  .controls { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .lang-group { display: inline-flex; padding: 3px; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border); }
  .lang-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; padding: 4px 8px; border-radius: 7px; font-size: 12px; font-weight: 600; color: var(--text-muted); }
  .lang-btn.active { background: var(--bg-card); color: var(--btc-deep); box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
  .theme-btn { width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-card); color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center; }
  .mobile-quick-nav { display: none; position: sticky; top: calc(62px + env(safe-area-inset-top, 0px)); z-index: 39; border-top: 1px solid var(--border); background: var(--header-bg); }
  .mobile-quick-nav::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 28px; pointer-events: none; background: linear-gradient(to right, transparent, var(--header-bg-solid)); }
  .mobile-quick-track { display: flex; align-items: center; gap: 6px; padding: 8px 28px 8px 14px; overflow-x: auto; overscroll-behavior-x: contain; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
  .mobile-quick-track::-webkit-scrollbar { display: none; }
  .mobile-quick-chip { flex-shrink: 0; display: inline-flex; align-items: center; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--text-muted); background: var(--bg-subtle); border: 1px solid var(--border); white-space: nowrap; transition: all 0.15s ease; }
  .mobile-quick-chip:hover { border-color: var(--btc-border); color: var(--btc-deep); }
  .mobile-quick-chip.active { background: var(--btc-tint); border-color: var(--btc-border); color: var(--btc-deep); }
  main { flex: 1; padding: 28px 0 56px; }
  .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--text-muted); margin-bottom: 18px; flex-wrap: wrap; }
  .breadcrumb a:hover { color: var(--btc-deep); }
  .card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); box-shadow: var(--shadow); padding: 28px 30px; min-width: 0; max-width: 100%; }
  .pill { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; }
  .pill-orange { background: var(--btc-tint); color: var(--btc-deep); border: 1px solid var(--btc-border); }
  .pill-green { background: var(--green-bg); color: var(--green); }
  .pill-red { background: var(--red-bg); color: var(--red); }
  .pill-gray { background: var(--bg-subtle); color: var(--text-muted); }
  .pill-blue { background: var(--blue-bg); color: var(--blue); }
  .pill-purple { background: var(--purple-bg); color: var(--purple); border: 1px solid var(--purple-border); }
  .sp-table-hint { display: none; align-items: center; gap: 4px; margin: 10px 0 6px; font-size: 12px; font-weight: 600; color: var(--text-muted); }
  @media (max-width: 768px) { .sp-table-hint { display: inline-flex; } }
  .meta-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; min-width: 0; }
  h1 { margin: 0 0 10px; font-size: 27px; font-weight: 800; line-height: 1.32; letter-spacing: -0.025em; }
  .subtitle { margin: 0 0 22px; font-size: 15px; color: var(--text-muted); line-height: 1.65; text-wrap: pretty; }
  .stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 0 0 24px; min-width: 0; max-width: 100%; }
  .stat-box { background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 12px 14px; min-width: 0; }
  .stat-box small { display: block; font-size: 12px; color: var(--text-soft); font-weight: 600; }
  .stat-box strong { display: block; margin-top: 3px; font-size: 15px; font-family: var(--font-mono); overflow-wrap: anywhere; }
  .exec-box { padding: 18px 20px; border-radius: var(--radius-md); background: var(--btc-tint); border-left: 3px solid var(--btc); margin-bottom: 24px; font-size: 14.5px; min-width: 0; max-width: 100%; overflow-wrap: break-word; text-wrap: pretty; }
  .prose-section { margin: 0 0 24px; min-width: 0; max-width: 100%; }
  .prose-section h2 { margin: 0 0 10px; font-size: 18px; font-weight: 800; letter-spacing: -0.02em; }
  .prose-section p { margin: 0 0 10px; font-size: 15px; color: var(--text); white-space: pre-line; overflow-wrap: break-word; text-wrap: pretty; }
  .step-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; margin: 20px 0 24px; min-width: 0; max-width: 100%; }
  .step-card { padding: 16px 18px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border); min-width: 0; max-width: 100%; }
  .step-card.is-events { border-left: 3px solid var(--btc); }
  .step-card.is-macro { border-left: 3px solid var(--blue); }
  .step-card.is-watch { border-left: 3px solid var(--green); }
  .step-card h3 { margin: 0 0 6px; font-size: 13.5px; font-weight: 800; }
  .step-card p { margin: 0; font-size: 14.5px; color: var(--text-muted); overflow-wrap: break-word; text-wrap: pretty; }
  .takeaways { padding: 18px 20px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border); margin: 24px 0; min-width: 0; max-width: 100%; }
  .takeaways h3 { margin: 0 0 10px; font-size: 13px; font-weight: 800; color: var(--btc-deep); text-transform: uppercase; letter-spacing: 0.04em; }
  .takeaways ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 7px; font-size: 14.5px; }
  .takeaways li { text-wrap: pretty; }
  .faq-list { display: flex; flex-direction: column; gap: 10px; margin: 24px 0; min-width: 0; max-width: 100%; }
  .faq-item { padding: 15px 18px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border); min-width: 0; max-width: 100%; }
  .faq-item strong { display: block; font-size: 14.5px; margin-bottom: 5px; }
  .faq-item p { margin: 0; font-size: 13.8px; color: var(--text-muted); overflow-wrap: break-word; text-wrap: pretty; }
  .sources { margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--border); min-width: 0; max-width: 100%; }
  .sources h4 { margin: 0 0 10px; font-size: 12px; text-transform: uppercase; color: var(--text-soft); }
  .source-chips { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; max-width: 100%; }
  .source-chip { display: inline-flex; align-items: flex-start; flex-wrap: wrap; gap: 4px 6px; padding: 6px 10px; min-height: 32px; border-radius: 8px; font-size: 12px; background: var(--bg-subtle); border: 1px solid var(--border); min-width: 0; max-width: 100%; }
  .source-chip b { color: var(--btc-deep); white-space: nowrap; flex-shrink: 0; }
  .source-chip span { min-width: 0; overflow-wrap: anywhere; }
  .nav-pager { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 22px; }
  .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 34px; gap: 6px; padding: 9px 15px; border-radius: 10px; font-size: 13px; font-weight: 700; border: 1px solid var(--border); background: var(--bg-card); }
  .btn:hover { border-color: var(--btc-border); color: var(--btc-deep); }
  .btn-primary { background: var(--btc); border-color: var(--btc); color: #FFFFFF; }
  .btn-primary:hover { opacity: 0.92; color: #FFFFFF; }
  .hub-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 18px; min-width: 0; max-width: 100%; }
  .hub-card { display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: 20px; background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-lg); transition: border-color 0.15s ease, transform 0.15s ease; min-width: 0; max-width: 100%; }
  .hub-card:hover { border-color: var(--btc-border); transform: translateY(-2px); }
  .hub-card h2 { margin: 8px 0 6px; font-size: 16px; line-height: 1.4; }
  .hub-card p { margin: 0; font-size: 13px; color: var(--text-muted); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .hub-foot { padding-top: 10px; border-top: 1px solid var(--border-soft); display: flex; justify-content: space-between; font-size: 12px; }
  footer { border-top: 1px solid var(--border); background: var(--bg-card); padding: 22px 0; font-size: 12px; color: var(--text-soft); }
  .sp-ptr { position: fixed; top: calc(env(safe-area-inset-top, 0px) + 8px); left: 50%; z-index: 120; display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 999px; background-color: var(--bg-card); border: 1px solid var(--border); box-shadow: 0 6px 20px rgba(0,0,0,0.16); font-size: 12.5px; font-weight: 700; color: var(--text); white-space: nowrap; pointer-events: none; opacity: 0; transform: translate3d(-50%, -60px, 0); transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.15s ease; }
  .sp-ptr.is-dragging { transition: border-color 0.15s ease; }
  .sp-ptr.is-armed { border-color: var(--btc-border); color: var(--btc-deep); }
  .sp-ptr-ico { width: 15px; height: 15px; flex-shrink: 0; color: var(--btc); transition: transform 0.18s ease; }
  .sp-ptr.is-armed .sp-ptr-ico { transform: rotate(180deg); }
  .sp-ptr.is-loading .sp-ptr-ico { animation: sp-ptr-spin 0.75s linear infinite; }
  @keyframes sp-ptr-spin { to { transform: rotate(360deg); } }
  .brand-icon { display: block; flex-shrink: 0; border-radius: 22.65%; object-fit: cover; }
  .brand-icon-light { display: block; }
  .brand-icon-dark { display: none !important; }
  :root[data-theme="dark"] .brand-icon-light { display: none !important; }
  :root[data-theme="dark"] .brand-icon-dark { display: block !important; }
  @media (max-width: 920px) {
    .nav-links { gap: 11px; }
    .nav-links a { font-size: 12px; }
  }
  @media (max-width: 780px), (display-mode: standalone) {
    header, .mobile-quick-nav {
      background-color: var(--header-bg-solid);
      background: var(--header-bg-solid);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
    :root[data-theme="light"] header, :root[data-theme="light"] .mobile-quick-nav { background-color: #FFFFFF; background: #FFFFFF; }
    :root[data-theme="dark"] header, :root[data-theme="dark"] .mobile-quick-nav { background-color: #0B0E14; background: #0B0E14; }
  }
  @media (max-width: 780px) {
    header { overflow: visible; }
    header::before {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: 100%;
      height: 120px;
      background: inherit;
      pointer-events: none;
    }
    .nav-links { display: none; }
    .mobile-quick-nav { display: block; }
  }
  @media (display-mode: standalone) {
    header::before { display: none; }
  }
  @media (max-width: 720px) {
    .container, .header-container { padding: 0 14px; }
    .card { padding: 20px 18px; }
    h1 { font-size: 22px; }
    .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .hub-grid { grid-template-columns: minmax(0, 1fr); }
    .source-chips { flex-direction: column; align-items: stretch; }
    .source-chip { display: flex; width: 100%; }
  }
`;

function renderBrandIcon(size) {
  return `<img class="brand-icon brand-icon-light" src="/brand-icon-light.png" width="${size}" height="${size}" alt="" decoding="async" /><img class="brand-icon brand-icon-dark" src="/brand-icon-dark.png" width="${size}" height="${size}" alt="" decoding="async" />`;
}

function renderShell({ title, description, canonicalPath, robots = 'index, follow', ogImage, ogImageWidth = 1200, ogImageHeight = 630, jsonLdList, bodyHtml, clientScript, extraCss = '', hasGuides }) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const resolvedOgImage = ogImage || `${SITE_URL}/og-image.png?v=2`;
  const isBriefings = String(canonicalPath || '').startsWith('/briefings/');
  const isWeekly = String(canonicalPath || '').startsWith('/weekly/');
  const isTools = String(canonicalPath || '').startsWith('/tools/') || String(canonicalPath || '').startsWith('/kimchi-premium/');
  const isGuides = String(canonicalPath || '').startsWith('/guides/');
  const guidesActive = typeof hasGuides === 'boolean' ? hasGuides : GUIDES.length > 0;
  const guidesHref = guidesActive ? '/guides/' : '/#guide';
  const isDash = false;
  const isAbout = false;
  const jsonLdTags = (jsonLdList || [])
    .map((obj) => `<script type="application/ld+json">${safeJsonForScript(obj)}</script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="ko" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="color-scheme" id="meta-color-scheme" content="light only" />
  <meta name="theme-color" id="meta-theme-color" content="#FFFFFF" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="SatsPulse" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <script>(function(){try{var t=localStorage.getItem('sp_theme')==='dark'?'dark':'light',d=document.documentElement;d.setAttribute('data-theme',t);d.style.colorScheme=t==='dark'?'dark':'light only';var mc=document.getElementById('meta-color-scheme'),mt=document.getElementById('meta-theme-color');if(mc)mc.setAttribute('content',t==='dark'?'dark':'light only');if(mt)mt.setAttribute('content',t==='dark'?'#0B0E14':'#FFFFFF');}catch(e){}})();</script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>
  <title>${esc(title)}</title>
  <meta name="naver-site-verification" content="${NAVER_VERIFICATION}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="${esc(robots)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="SatsPulse" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(resolvedOgImage)}" />
  <meta property="og:image:width" content="${esc(String(ogImageWidth))}" />
  <meta property="og:image:height" content="${esc(String(ogImageHeight))}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(resolvedOgImage)}" />
  ${jsonLdTags}
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-light-32x32.png" media="(prefers-color-scheme: light)" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" media="(prefers-color-scheme: dark)" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+JP:wght@400;700&family=Noto+Sans+SC:wght@400;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
  <style>${SHARED_CSS}${extraCss}</style>
</head>
<body>
  <header>
    <div class="header-container header-inner">
      <a href="/" class="brand-link">
        ${renderBrandIcon(28)}
        <span>Sats<span class="brand-accent">Pulse</span></span>
      </a>
      <nav class="nav-links" aria-label="Main Navigation">
        <a href="/"${isDash ? ' class="is-current"' : ''}${isDash ? ' aria-current="page"' : ''} data-shell-i18n="dashNav">대시보드</a>
        <a href="/#marketcap" data-shell-i18n="mcap">시총 순위</a>
        <a href="/tools/"${isTools ? ' class="is-current"' : ''}${isTools ? ' aria-current="page"' : ''} data-shell-i18n="tools">계산기</a>
        <a href="/briefings/"${isBriefings ? ' class="is-current"' : ''}${isBriefings ? ' aria-current="page"' : ''} data-shell-i18n="briefings">브리핑</a>
        <a href="/weekly/"${isWeekly ? ' class="is-current"' : ''}${isWeekly ? ' aria-current="page"' : ''} data-shell-i18n="weekly">주간 리포트</a>${guidesActive || isGuides ? `\n        <a href="${guidesHref}"${isGuides ? ' class="is-current" aria-current="page"' : ''} data-shell-i18n="guidesNav">가이드</a>` : ''}
        <a href="/about/" class="nav-about-pill"${isAbout ? ' aria-current="page"' : ''}><img class="brand-mini-icon brand-icon-light" src="/brand-icon-light.png" width="17" height="17" alt="" decoding="async" /><img class="brand-mini-icon brand-icon-dark" src="/brand-icon-dark.png" width="17" height="17" alt="" decoding="async" /><span data-shell-i18n="about">SatsPulse란?</span></a>
      </nav>
      <div class="controls">
        <div class="lang-group" role="group" aria-label="Language">
          <button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button>
          <button type="button" class="lang-btn active" data-lang="ko" aria-pressed="true">한</button>
          <button type="button" class="lang-btn" data-lang="ja" aria-pressed="false">日</button>
          <button type="button" class="lang-btn" data-lang="zh" aria-pressed="false">中</button>
        </div>
        <button type="button" class="theme-btn" id="theme-toggle" aria-label="Toggle Theme" aria-pressed="false">
          <svg id="icon-moon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
          <svg id="icon-sun" class="hidden" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        </button>
      </div>
    </div>
    <nav class="mobile-quick-nav" aria-label="Mobile Quick Navigation">
      <div class="mobile-quick-track">
        <a href="/" class="mobile-quick-chip${isDash ? ' active' : ''}"${isDash ? ' aria-current="page"' : ''} data-shell-i18n="dashNav">대시보드</a>
        <a href="/#marketcap" class="mobile-quick-chip" data-shell-i18n="mcap">시총 순위</a>
        <a href="/tools/" class="mobile-quick-chip${isTools ? ' active' : ''}"${isTools ? ' aria-current="page"' : ''} data-shell-i18n="tools">계산기</a>
        <a href="/briefings/" class="mobile-quick-chip${isBriefings ? ' active' : ''}"${isBriefings ? ' aria-current="page"' : ''} data-shell-i18n="briefings">브리핑</a>
        <a href="/weekly/" class="mobile-quick-chip${isWeekly ? ' active' : ''}"${isWeekly ? ' aria-current="page"' : ''} data-shell-i18n="weekly">주간 리포트</a>${guidesActive || isGuides ? `\n        <a href="${guidesHref}" class="mobile-quick-chip${isGuides ? ' active' : ''}"${isGuides ? ' aria-current="page"' : ''} data-shell-i18n="guidesNav">가이드</a>` : ''}
        <a href="/about/" class="mobile-quick-chip${isAbout ? ' active' : ''}"${isAbout ? ' aria-current="page"' : ''} data-shell-i18n="about">SatsPulse란?</a>
      </div>
    </nav>
  </header>
  <main>
    <div class="container">
      ${bodyHtml}
    </div>
  </main>
  <footer>
    <div class="container">
      <div class="footer-top">
        <div class="brand footer-brand">
          ${renderBrandIcon(24)}
          <span class="footer-brand-meta">
            <strong class="footer-brand-name">Sats<span class="brand-accent">Pulse</span></strong>
            <span class="footer-brand-copy">© ${COPYRIGHT_YEAR}</span>
          </span>
        </div>
        <div class="footer-links">
          <a href="/kimchi-premium/" data-shell-i18n="kimchi">김치프리미엄</a>
          <a href="/tools/" data-shell-i18n="tools">계산기</a>
          <a href="/briefings/" data-shell-i18n="fBp">브리핑 아카이브</a>
          <a href="/weekly/" data-shell-i18n="weekly">주간 리포트</a>
          <a href="${guidesHref}" data-shell-i18n="guide">지표 가이드</a>
          <a href="/about/" data-shell-i18n="fAbout">서비스 소개 · 데이터 기준</a>
          <a href="/privacy/" data-shell-i18n="privacy">개인정보처리방침</a>
        </div>
      </div>
      <p class="footer-disclaimer" data-shell-i18n="disclaimer">SatsPulse는 Binance · CoinGecko · Upbit · Alternative.me 등 공개 시장 데이터와 글로벌 경제 매체 보도를 종합·정리하여 정보 제공 목적으로 시장 브리핑과 분석 도구를 제공합니다. 본 사이트의 모든 콘텐츠는 투자 권유나 재무적 조언이 아니며, 투자 판단의 책임은 이용자 본인에게 있습니다.</p>
    </div>
  </footer>
  <script>
  (function () {
    'use strict';
    function safeGet(k, fb) { try { return localStorage.getItem(k) || fb; } catch { return fb; } }
    function safeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
    let curTheme = safeGet('sp_theme', 'light') === 'dark' ? 'dark' : 'light';
    let curLang = ['en', 'ko', 'ja', 'zh'].includes(safeGet('sp_lang', 'ko')) ? safeGet('sp_lang', 'ko') : 'ko';

    const SHELL_NAV_I18N = {
      ko: { dashNav: '대시보드', fBp: '브리핑 아카이브', fAbout: '서비스 소개 · 데이터 기준', guide: '지표 가이드', guidesNav: '가이드', tableSwipeHint: '↔ 좌우로 스크롤', disclaimer: 'SatsPulse는 Binance · CoinGecko · Upbit · Alternative.me 등 공개 시장 데이터와 글로벌 경제 매체 보도를 종합·정리하여 정보 제공 목적으로 시장 브리핑과 분석 도구를 제공합니다. 본 사이트의 모든 콘텐츠는 투자 권유나 재무적 조언이 아니며, 투자 판단의 책임은 이용자 본인에게 있습니다.', kimchi: '김치프리미엄', dash: '← 실시간 대시보드', mcap: '시총 순위', tools: '계산기', briefings: '브리핑', weekly: '주간 리포트', events: '일정 · 가이드', about: 'SatsPulse란?', dashPlain: '실시간 대시보드', privacy: '개인정보처리방침', read: '자세히 보기 →', prev: '← 이전', next: '다음 →', wkArchive: '주간 아카이브', allBp: '전체 브리핑', dashFwd: '실시간 대시보드 →', crumbWk: '주간 리포트 아카이브', crumbBp: '브리핑 아카이브', hubWkH1: '주간 비트코인·거시경제 심층 결산', hubWkSub: '매주 7일간의 6시간 시장 브리핑을 종합한 주간 심층 결산 리포트 아카이브', hubBpH1: '6시간 시장 브리핑 아카이브', hubBpSub: '공개 시장 데이터·지표와 글로벌 경제 매체 보도를 핵심 이벤트 → 거시경제 연결고리 → 관전 포인트 3단계 구조로 종합·정리한 시장 브리핑 아카이브', wkRelH: '주간 리포트와 함께 읽는 심층 가이드', wkRelSub: '주간 거시경제·변동성 결산을 데이터 공식과 실전 프레임워크로 확장해 보세요.', wkRelG1T: '거시 유동성(M2)·금리·DXY와 BTC', wkRelG1D: '연준 실질 금리와 글로벌 M2 8~12주 시차 전이 경로 해석', wkRelG2T: '글로벌 크립토 세션과 CME 갭', wkRelG2D: '아시아·유럽·미국 24시간 변동성과 주말 CME 선물 갭 분석', wkRelG3T: '비트코인 역대 MDD와 리밸런싱 전략', wkRelG3D: '손실 비대칭성 공식과 포트폴리오 비중별 리스크 방어법', wkRelG4T: '심층 가이드 아카이브 (15편 전체)', wkRelG4D: '지표·심리, 밸류에이션·거시, 단위·전략, 보안·실전 전체 보기' },
      en: { dashNav: 'Dashboard', fBp: 'Briefings Archive', fAbout: 'About & Data Standards', guide: 'Indicator Guides', guidesNav: 'Guides', tableSwipeHint: '↔ Scroll horizontally', disclaimer: 'SatsPulse compiles public market data (Binance · CoinGecko · Upbit · Alternative.me) and verified financial news into dashboards, calculators, and market briefings for informational purposes only. Nothing on this site constitutes financial or investment advice.', kimchi: 'Kimchi Premium', dash: '← Live Dashboard', mcap: 'Market Cap', tools: 'Tools', briefings: 'Briefings', weekly: 'Weekly Reports', events: 'Events & Guide', about: 'Why SatsPulse', dashPlain: 'Live Dashboard', privacy: 'Privacy', read: 'Read →', prev: '← Previous', next: 'Next →', wkArchive: 'Weekly Archive', allBp: 'All Briefings', dashFwd: 'Live Dashboard →', crumbWk: 'Weekly Digest Archive', crumbBp: 'Briefings Archive', hubWkH1: 'Weekly Bitcoin & Macro Deep-Dive', hubWkSub: 'Weekly deep-dive archive synthesizing seven days of 6-hour market briefings', hubBpH1: '6-Hour Market Briefings Archive', hubBpSub: 'Market briefings synthesizing public market metrics and global financial media into Key Events → Macro Linkage → Watch Points', wkRelH: 'Deep-Dive Guides for Weekly Macro Analysis', wkRelSub: 'Pair weekly market wraps with structured formulas and portfolio risk frameworks.', wkRelG1T: 'Global Liquidity (M2), Rates & BTC', wkRelG1D: 'Fed real yields, DXY, and the 8–12 week Global M2 transmission lag', wkRelG2T: 'Global Sessions & CME Gaps', wkRelG2D: '24/7 Asia-Europe-US liquidity relay and CME weekend gap reality', wkRelG3T: 'Bitcoin MDD & Rebalancing Strategy', wkRelG3D: 'Loss asymmetry math and calendar vs. band portfolio rebalancing', wkRelG4T: 'All 15 Deep-Dive Guides', wkRelG4D: 'Browse Indicators, Valuation & Macro, Strategy, and Security guides' },
      ja: { dashNav: 'ダッシュボード', fBp: 'ブリーフィング一覧', fAbout: 'サービス紹介・データ基準', guide: '指標ガイド', guidesNav: 'ガイド', tableSwipeHint: '↔ 横スクロール', disclaimer: 'SatsPulseはBinance・CoinGecko・Upbit・Alternative.me等の公開市場データと主要経済ニュースを整理し、情報提供のみを目的としてダッシュボードと市場ブリーフィングを提供しています。投資助言ではありません。', kimchi: 'キムプレ', dash: '← ダッシュボード', mcap: '時価総額', tools: '計算ツール', briefings: 'ブリーフィング', weekly: '週間レポート', events: '予定・ガイド', about: 'SatsPulseとは', dashPlain: 'ダッシュボード', privacy: 'プライバシー', read: '続きを読む →', prev: '← 前へ', next: '次へ →', wkArchive: '週間アーカイブ', allBp: 'すべてのブリーフィング', dashFwd: 'ダッシュボード →', crumbWk: '週間レポートアーカイブ', crumbBp: 'ブリーフィングアーカイブ', hubWkH1: '週間ビットコイン・マクロ総括', hubWkSub: '7日間の6時間市場ブリーフィングをまとめた週間レポートのアーカイブ', hubBpH1: '6時間市場ブリーフィング アーカイブ', hubBpSub: '公開市場データ・指標と世界の経済メディア報道を「主要イベント → マクロ連動 → 注目ポイント」の3段階構造で総合・整理した市場ブリーフィング', wkRelH: '週間レポートと併せて読む深掘りガイド', wkRelSub: '週間マクロ総括を指標計算式とポートフォリオ戦略へ繋げて学べます。', wkRelG1T: 'マクロ流動性(M2)・金利・DXYとBTC', wkRelG1D: '米実質金利とグローバルM2の約8〜12週ラグ波及構造', wkRelG2T: 'グローバルセッションとCMEギャップ', wkRelG2D: 'アジア・欧米24時間流動性リレーと週末CME先物ギャップ解説', wkRelG3T: 'ビットコインMDDとリバランス戦略', wkRelG3D: '損失非対称性公式と比率別リバランス防御戦略', wkRelG4T: '深掘りガイド全15本一覧', wkRelG4D: '指標・バリュエーション・戦略・セキュリティ全ガイドを見る' },
      zh: { dashNav: '总览', fBp: '简报归档', fAbout: '服务介绍 · 数据标准', guide: '指标指南', guidesNav: '指南', tableSwipeHint: '↔ 左右滑动', disclaimer: 'SatsPulse 综合 Binance · CoinGecko · Upbit · Alternative.me 等公开市场数据与财经媒体报道，仅为信息参考提供看板与市场简报，不构成任何投资建议。', kimchi: '泡菜溢价', dash: '← 实时看板', mcap: '市值排行', tools: '工具', briefings: '市场简报', weekly: '每周深评', events: '日程·指南', about: '了解 SatsPulse', dashPlain: '实时看板', privacy: '隐私政策', read: '阅读 →', prev: '← 上一篇', next: '下一篇 →', wkArchive: '每周归档', allBp: '全部简报', dashFwd: '实时看板 →', crumbWk: '每周深评归档', crumbBp: '市场简报归档', hubWkH1: '每周比特币与宏观深度复盘', hubWkSub: '汇总七天6小时市场简报的每周深度报告归档', hubBpH1: '6小时市场简报归档', hubBpSub: '将公开市场数据指标与全球财经媒体报道按“核心事件 → 宏观联动 → 关注要点”三阶段结构综合整理的市场简报归档', wkRelH: '配合周报延伸阅读的深度指南', wkRelSub: '将每周宏观与波动复盘与核心公式、组合风控框架结合深化理解。', wkRelG1T: '宏观流动性(M2)、利率与 BTC', wkRelG1D: '解析美联储实际利率与全球 M2 约 8~12 周传导路径', wkRelG2T: '全球交易时段与 CME 缺口', wkRelG2D: '亚欧美 24 小时波动接力与 CME 期货周末缺口实战解读', wkRelG3T: '比特币 MDD 与再平衡策略', wkRelG3D: '亏损不对称回本公式与组合仓位定期/带宽再平衡风控', wkRelG4T: '全部 15 篇深度指南归档', wkRelG4D: '浏览指标情绪、估值宏观、单位策略与安全实务全套指南' }
    };

    const SHELL_SENT = { ko: { bullish: '강세', neutral: '중립', bearish: '약세' }, en: { bullish: 'BULLISH', neutral: 'NEUTRAL', bearish: 'BEARISH' }, ja: { bullish: '強気', neutral: '中立', bearish: '弱気' }, zh: { bullish: '看涨', neutral: '中性', bearish: '看跌' } };
    function shellT(k) { return (SHELL_NAV_I18N[curLang] || SHELL_NAV_I18N.ko)[k] || ''; }
    function shellSent(k) { return ((SHELL_SENT[curLang] || SHELL_SENT.ko)[k]) || String(k || '').toUpperCase(); }

    function syncShellNav(lang) {
      const navDict = SHELL_NAV_I18N[lang] || SHELL_NAV_I18N.ko;
      document.querySelectorAll('[data-shell-i18n]').forEach((el) => {
        const key = el.getAttribute('data-shell-i18n');
        if (navDict[key]) el.textContent = navDict[key];
      });
      document.querySelectorAll('.lang-btn').forEach((b) => {
        const isAct = b.getAttribute('data-lang') === lang;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    }

    function applyTheme(t) {
      curTheme = t;
      document.documentElement.setAttribute('data-theme', t);
      document.documentElement.style.colorScheme = t === 'dark' ? 'dark' : 'light only';
      const mc = document.getElementById('meta-color-scheme');
      const mt = document.getElementById('meta-theme-color');
      if (mc) mc.setAttribute('content', t === 'dark' ? 'dark' : 'light only');
      if (mt) mt.setAttribute('content', t === 'dark' ? '#0B0E14' : '#FFFFFF');
      const tb = document.getElementById('theme-toggle');
      if (tb) tb.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      const im = document.getElementById('icon-moon'), isn = document.getElementById('icon-sun');
      if (im) im.classList.toggle('hidden', t === 'dark');
      if (isn) isn.classList.toggle('hidden', t !== 'dark');
      safeSet('sp_theme', t);
    }
    document.getElementById('theme-toggle').addEventListener('click', () => applyTheme(curTheme === 'light' ? 'dark' : 'light'));
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => syncShellNav(b.getAttribute('data-lang'))));
    applyTheme(curTheme);
    syncShellNav(curLang);

    (function initStandalonePtr() {
      const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
      if (!isStandalone) return;
      const PTR_I18N = {
        ko: { pull: '당겨서 새로고침', release: '놓으면 새로고침', loading: '새로고침 중…' },
        en: { pull: 'Pull to refresh', release: 'Release to refresh', loading: 'Refreshing…' },
        ja: { pull: '引っ張って更新', release: '離して更新', loading: '更新中…' },
        zh: { pull: '下拉刷新', release: '松开刷新', loading: '刷新中…' }
      };
      const THRESHOLD = 70;
      const IGNORE_SEL = 'input, textarea, select, button, [contenteditable="true"], canvas, .mobile-quick-nav, .mobile-quick-track, .chart-wrap, .dca-chart-wrap, .table-wrap, .modal-overlay, [role="dialog"]';
      const el = document.createElement('div');
      el.className = 'sp-ptr';
      el.setAttribute('aria-hidden', 'true');
      const ARROW_PATH = '<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v14m0 0l-5-5m5 5l5-5"/>';
      const SPIN_PATH = '<path stroke-linecap="round" d="M20 12a8 8 0 11-2.34-5.66"/>';
      el.innerHTML = '<svg class="sp-ptr-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">' + ARROW_PATH + '</svg><span class="sp-ptr-txt"></span>';
      document.body.appendChild(el);
      const ico = el.querySelector('.sp-ptr-ico'), txt = el.querySelector('.sp-ptr-txt');
      function getDict() { const l = document.documentElement.lang || curLang || 'ko'; return PTR_I18N[l] || PTR_I18N.ko; }
      function hasScrollableParent(node) {
        let cur = node && node.nodeType === 1 ? node : (node && node.parentElement);
        while (cur && cur !== document.body && cur !== document.documentElement) {
          const cs = window.getComputedStyle(cur);
          if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && cur.scrollWidth > cur.clientWidth + 2) return true;
          if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollTop > 0) return true;
          cur = cur.parentElement;
        }
        return false;
      }
      let tracking = false, lockedOut = false, refreshing = false, startX = 0, startY = 0, pullDist = 0;
      function resetPtr() {
        tracking = false; pullDist = 0;
        el.classList.remove('is-dragging', 'is-armed');
        el.style.opacity = '0'; el.style.transform = 'translate3d(-50%, -60px, 0)';
      }
      window.addEventListener('touchstart', (e) => {
        if (refreshing || e.touches.length !== 1 || (window.scrollY || document.documentElement.scrollTop || 0) > 0) { tracking = false; return; }
        const target = e.target;
        if ((target && target.closest && target.closest(IGNORE_SEL)) || hasScrollableParent(target)) { tracking = false; return; }
        tracking = true; lockedOut = false; pullDist = 0; startX = e.touches[0].clientX; startY = e.touches[0].clientY;
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (!tracking || lockedOut || refreshing || e.touches.length !== 1) return;
        if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) { lockedOut = true; resetPtr(); return; }
        const dx = e.touches[0].clientX - startX, dy = e.touches[0].clientY - startY;
        if (dy <= 0) { if (dy < -6) lockedOut = true; if (pullDist > 0) resetPtr(); return; }
        if (Math.abs(dx) > dy * 0.75 && pullDist < 16) { lockedOut = true; resetPtr(); return; }
        if (dy < 10) return;
        pullDist = dy;
        const armed = pullDist >= THRESHOLD, d = getDict();
        txt.textContent = armed ? d.release : d.pull;
        el.classList.add('is-dragging'); el.classList.toggle('is-armed', armed);
        const visY = Math.min(52, (pullDist - 10) * 0.52);
        el.style.opacity = String(Math.min(1, (pullDist - 10) / 38));
        el.style.transform = 'translate3d(-50%, ' + visY.toFixed(1) + 'px, 0)';
      }, { passive: true });
      function onEnd() {
        if (!tracking || refreshing) return;
        if (!lockedOut && pullDist >= THRESHOLD && (window.scrollY || document.documentElement.scrollTop || 0) <= 0) {
          refreshing = true; tracking = false;
          el.classList.remove('is-dragging'); el.classList.add('is-armed', 'is-loading');
          ico.innerHTML = SPIN_PATH; txt.textContent = getDict().loading;
          el.style.opacity = '1'; el.style.transform = 'translate3d(-50%, 16px, 0)';
          setTimeout(() => { window.location.reload(); }, 180);
        } else { resetPtr(); }
      }
      window.addEventListener('touchend', onEnd, { passive: true });
      window.addEventListener('touchcancel', resetPtr, { passive: true });
    })();

    ${clientScript || ''}
  })();
  </script>
</body>
</html>
`;
}

export function renderWeeklyPage(report, prevReport, nextReport) {
  const slug = report.slug || report.weekId;
  const canonicalPath = `/weekly/${slug}/`;
  const ko = report.content?.ko || report.content?.en || {};
  const title = `${ko.title || slug} | SatsPulse Weekly Digest`;
  const description = ko.metaDescription || ko.executiveSummary || ko.subtitle || 'SatsPulse Weekly Bitcoin & Macro Deep-Dive Report';
  const sk = report.sentiment || 'neutral';
  const sc = sk === 'bullish' ? 'pill-green' : (sk === 'bearish' ? 'pill-red' : 'pill-gray');

  const stats = report.stats || {};
  const chg = typeof stats.weeklyChangePct === 'number'
    ? `${stats.weeklyChangePct >= 0 ? '+' : ''}${stats.weeklyChangePct.toFixed(2)}%`
    : '--';

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: ko.title || slug,
    description,
    datePublished: report.publishedAt || new Date().toISOString(),
    dateModified: report.publishedAt || new Date().toISOString(),
    author: { '@type': 'Organization', name: 'SatsPulse' },
    publisher: { '@type': 'Organization', name: 'SatsPulse', url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}${canonicalPath}`,
    inLanguage: ['ko', 'en', 'ja', 'zh'],
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'SatsPulse', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Weekly Digest', item: `${SITE_URL}/weekly/` },
      { '@type': 'ListItem', position: 3, name: (report.weekId || slug).toUpperCase(), item: `${SITE_URL}${canonicalPath}` },
    ],
  };
  const jsonLdList = [articleLd, breadcrumbLd];
  if (Array.isArray(ko.faq) && ko.faq.length) {
    jsonLdList.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: ko.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  const sectionsHtml = (ko.sections || [])
    .map((sec) => `<section class="prose-section"><h2>${esc(sec.heading)}</h2><p>${esc(sec.body)}</p></section>`)
    .join('');

  const takeawaysHtml = Array.isArray(ko.keyTakeaways) && ko.keyTakeaways.length
    ? `<div class="takeaways"><h3 id="lbl-takeaways">핵심 5줄 요약</h3><ul id="rp-takeaways">${ko.keyTakeaways.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`
    : '<div class="takeaways hidden"><h3 id="lbl-takeaways"></h3><ul id="rp-takeaways"></ul></div>';

  const faqHtml = Array.isArray(ko.faq) && ko.faq.length
    ? `<section><h2 id="lbl-faq" style="font-size:18px;margin:24px 0 12px;">주간 핵심 Q&amp;A</h2><div class="faq-list" id="rp-faq">${ko.faq.map((f) => `<div class="faq-item"><strong>Q. ${esc(f.q)}</strong><p>${esc(f.a)}</p></div>`).join('')}</div></section>`
    : '<section class="hidden"><h2 id="lbl-faq"></h2><div class="faq-list" id="rp-faq"></div></section>';

  const sourcesHtml = Array.isArray(report.topSources) && report.topSources.length
    ? `<div class="sources"><h4 id="lbl-sources">주요 참고 출처</h4><div class="source-chips">${report.topSources.map((s) => `<a class="source-chip" href="${safeExternalUrl(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.source || 'News')}</b><span>${esc(s.title || '')}</span></a>`).join('')}</div></div>`
    : '';

  const pagerHtml = `
    <div class="nav-pager">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${prevReport ? `<a class="btn" href="/weekly/${esc(prevReport.slug || prevReport.weekId)}/">← ${esc((prevReport.weekId || '').toUpperCase())}</a>` : ''}
        ${nextReport ? `<a class="btn" href="/weekly/${esc(nextReport.slug || nextReport.weekId)}/">${esc((nextReport.weekId || '').toUpperCase())} →</a>` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn" href="/weekly/" data-shell-i18n="wkArchive">주간 아카이브</a>
        <a class="btn btn-primary" href="/tools/">Live Dashboard &amp; Sats Tools →</a>
      </div>
    </div>`;

  const bodyHtml = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">SatsPulse</a><span>/</span>
      <a href="/weekly/" data-shell-i18n="weekly">주간 리포트</a><span>/</span>
      <span class="mono">${esc((report.weekId || slug).toUpperCase())}</span>
    </nav>
    <article class="card">
      <div class="meta-row">
        <span class="pill pill-orange mono">${esc((report.weekId || slug).toUpperCase())}</span>
        <span class="pill ${sc}" id="rp-sent">${esc(KO_SENT[sk] || sk.toUpperCase())}</span>
        <span class="pill pill-gray tabular">${esc(report.dateRange || '')}</span>
        ${report.sourceCount ? `<span class="pill pill-blue tabular">${report.sourceCount} briefings</span>` : ''}
      </div>
      <h1 id="rp-title">${esc(ko.title || '')}</h1>
      <p class="subtitle" id="rp-subtitle">${esc(ko.subtitle || '')}</p>
      <div class="stats-grid tabular">
        <div class="stat-box"><small>7D Return</small><strong>${esc(chg)}</strong></div>
        <div class="stat-box"><small>Weekly High</small><strong>${esc(fmtUsd(stats.highPriceUsd))}</strong></div>
        <div class="stat-box"><small>Weekly Low</small><strong>${esc(fmtUsd(stats.lowPriceUsd))}</strong></div>
        <div class="stat-box"><small>Avg Fear &amp; Greed</small><strong>${stats.avgFng != null ? stats.avgFng + ' / 100' : '--'}</strong></div>
      </div>
      <div class="exec-box" id="rp-exec">${esc(ko.executiveSummary || '')}</div>
      <div id="rp-sections">${sectionsHtml}</div>
      ${takeawaysHtml}
      ${faqHtml}
      ${sourcesHtml}
    </article>
    <section class="card" style="margin-top:20px;" aria-label="Related Deep-Dive Guides">
      <h2 style="margin:0 0 6px;font-size:18px;" data-shell-i18n="wkRelH">주간 리포트와 함께 읽는 심층 가이드</h2>
      <p class="subtitle" style="margin:0 0 14px;font-size:14px;" data-shell-i18n="wkRelSub">주간 거시경제·변동성 결산을 데이터 공식과 실전 프레임워크로 확장해 보세요.</p>
      <div class="hub-grid" style="margin-top:0;">
        <a class="hub-card" href="/guides/macro-liquidity-m2-dxy-bitcoin/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG1T">거시 유동성(M2)·금리·DXY와 BTC</h2><p data-shell-i18n="wkRelG1D">연준 실질 금리와 글로벌 M2 8~12주 시차 전이 경로 해석</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/crypto-trading-sessions-cme-gap/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG2T">글로벌 크립토 세션과 CME 갭</h2><p data-shell-i18n="wkRelG2D">아시아·유럽·미국 24시간 변동성과 주말 CME 선물 갭 분석</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/bitcoin-mdd-risk-rebalancing/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG3T">비트코인 역대 MDD와 리밸런싱 전략</h2><p data-shell-i18n="wkRelG3D">손실 비대칭성 공식과 포트폴리오 비중별 리스크 방어법</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG4T">심층 가이드 아카이브 (15편 전체)</h2><p data-shell-i18n="wkRelG4D">지표·심리, 밸류에이션·거시, 단위·전략, 보안·실전 전체 보기</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
      </div>
    </section>
    ${pagerHtml}
  `;

  const clientScript = `
    const REPORT_CONTENT = ${safeJsonForScript(report.content || {})};
    const SENT_KEY = ${safeJsonForScript(sk)};
    const LABELS = {
      ko: { takeaways: '핵심 5줄 요약', faq: '주간 핵심 Q&A', sources: '주요 참고 출처', sent: { bullish: '강세', neutral: '중립', bearish: '약세' } },
      en: { takeaways: 'Key Takeaways', faq: 'Weekly Q&A', sources: 'Verified Sources', sent: { bullish: 'Bullish', neutral: 'Neutral', bearish: 'Bearish' } },
      ja: { takeaways: '重要ポイント5選', faq: '週間Q&A', sources: '主要ニュースソース', sent: { bullish: '強気', neutral: '中立', bearish: '弱気' } },
      zh: { takeaways: '核心要点总结', faq: '本周问答 Q&A', sources: '参考新闻来源', sent: { bullish: '看涨', neutral: '中性', bearish: '看跌' } }
    };
    function escClient(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
    function applyLang(lang) {
      curLang = lang;
      document.documentElement.lang = lang;
      safeSet('sp_lang', lang);
      syncShellNav(lang);
      const loc = REPORT_CONTENT[lang] || REPORT_CONTENT.ko || REPORT_CONTENT.en || {};
      const lb = LABELS[lang] || LABELS.ko;
      document.getElementById('rp-sent').textContent = (lb.sent && lb.sent[SENT_KEY]) || SENT_KEY;
      if (loc.title) document.getElementById('rp-title').textContent = loc.title;
      if (loc.subtitle != null) document.getElementById('rp-subtitle').textContent = loc.subtitle;
      if (loc.executiveSummary != null) document.getElementById('rp-exec').textContent = loc.executiveSummary;
      if (Array.isArray(loc.sections)) {
        document.getElementById('rp-sections').innerHTML = loc.sections.map((s) =>
          '<section class="prose-section"><h2>' + escClient(s.heading) + '</h2><p>' + escClient(s.body) + '</p></section>'
        ).join('');
      }
      if (Array.isArray(loc.keyTakeaways)) {
        document.getElementById('lbl-takeaways').textContent = lb.takeaways;
        document.getElementById('rp-takeaways').innerHTML = loc.keyTakeaways.map((x) => '<li>' + escClient(x) + '</li>').join('');
      }
      if (Array.isArray(loc.faq)) {
        document.getElementById('lbl-faq').textContent = lb.faq;
        document.getElementById('rp-faq').innerHTML = loc.faq.map((f) =>
          '<div class="faq-item"><strong>Q. ' + escClient(f.q) + '</strong><p>' + escClient(f.a) + '</p></div>'
        ).join('');
      }
      const srcLbl = document.getElementById('lbl-sources');
      if (srcLbl) srcLbl.textContent = lb.sources;
    }
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.getAttribute('data-lang'))));
    applyLang(curLang);
  `;

  const html = renderShell({ title, description, canonicalPath, jsonLdList, bodyHtml, clientScript });
  const outDir = path.join(ROOT_DIR, 'weekly', slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

export function renderWeeklyHub(reports) {
  const canonicalPath = '/weekly/';
  const title = 'Weekly Bitcoin & Macro Deep-Dive Archive | SatsPulse';
  const description = '매주 일요일 밤 발행되는 비트코인 및 글로벌 거시경제 심층 결산 리포트 아카이브 (4개 국어 지원).';
  const list = Array.isArray(reports) ? reports : [];

  const cardsHtml = list.length
    ? list.map((w) => {
        const ko = w.content?.ko || w.content?.en || {};
        const slug = w.slug || w.weekId;
        const sk = w.sentiment || 'neutral';
        const sc = sk === 'bullish' ? 'pill-green' : (sk === 'bearish' ? 'pill-red' : 'pill-gray');
        return `<a class="hub-card" href="/weekly/${esc(slug)}/">
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <span class="pill pill-orange mono">${esc((w.weekId || slug).toUpperCase())}</span>
              <span class="pill ${sc}">${esc(KO_SENT[sk] || sk.toUpperCase())}</span>
            </div>
            <h2>${esc(ko.title || slug)}</h2>
            <p>${esc(ko.executiveSummary || ko.subtitle || '')}</p>
          </div>
          <div class="hub-foot">
            <span class="tabular" style="color:var(--text-soft);">${esc(w.dateRange || '')}</span>
            <span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span>
          </div>
        </a>`;
      }).join('')
    : `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">
         <p style="margin:0 0 12px;">첫 번째 주간 심층 리포트가 매주 일요일 밤(22:00 KST) 발행됩니다.</p>
         <a class="btn btn-primary" href="/">실시간 대시보드로 돌아가기 →</a>
       </div>`;

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><span data-shell-i18n="crumbWk">주간 리포트 아카이브</span></nav>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;">
      <div>
        <h1 style="margin:0 0 6px;" data-shell-i18n="hubWkH1">주간 비트코인·거시경제 심층 결산</h1>
        <p class="subtitle" style="margin:0;" data-shell-i18n="hubWkSub">매주 7일간의 6시간 시장 브리핑을 종합한 주간 심층 결산 리포트 아카이브</p>
      </div>
      <a class="btn btn-primary" href="/" data-shell-i18n="dash">← 실시간 대시보드</a>
    </div>
    <div class="hub-grid" id="hub-grid">${cardsHtml}</div>
    <section class="card" style="margin-top:22px;" aria-label="Related Deep-Dive Guides">
      <h2 style="margin:0 0 6px;font-size:18px;" data-shell-i18n="wkRelH">주간 리포트와 함께 읽는 심층 가이드</h2>
      <p class="subtitle" style="margin:0 0 14px;font-size:14px;" data-shell-i18n="wkRelSub">주간 거시경제·변동성 결산을 데이터 공식과 실전 프레임워크로 확장해 보세요.</p>
      <div class="hub-grid" style="margin-top:0;">
        <a class="hub-card" href="/guides/macro-liquidity-m2-dxy-bitcoin/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG1T">거시 유동성(M2)·금리·DXY와 BTC</h2><p data-shell-i18n="wkRelG1D">연준 실질 금리와 글로벌 M2 8~12주 시차 전이 경로 해석</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/crypto-trading-sessions-cme-gap/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG2T">글로벌 크립토 세션과 CME 갭</h2><p data-shell-i18n="wkRelG2D">아시아·유럽·미국 24시간 변동성과 주말 CME 선물 갭 분석</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/bitcoin-mdd-risk-rebalancing/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG3T">비트코인 역대 MDD와 리밸런싱 전략</h2><p data-shell-i18n="wkRelG3D">손실 비대칭성 공식과 포트폴리오 비중별 리스크 방어법</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
        <a class="hub-card" href="/guides/"><div><h2 style="font-size:15px;" data-shell-i18n="wkRelG4T">심층 가이드 아카이브 (15편 전체)</h2><p data-shell-i18n="wkRelG4D">지표·심리, 밸류에이션·거시, 단위·전략, 보안·실전 전체 보기</p></div><div class="hub-foot"><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>
      </div>
    </section>
  `;

  const compactData = list.map((w) => ({
    slug: w.slug || w.weekId,
    weekId: (w.weekId || '').toUpperCase(),
    dateRange: w.dateRange || '',
    sentiment: w.sentiment || 'neutral',
    titles: { ko: w.content?.ko?.title, en: w.content?.en?.title, ja: w.content?.ja?.title, zh: w.content?.zh?.title },
    descs: { ko: w.content?.ko?.executiveSummary, en: w.content?.en?.executiveSummary, ja: w.content?.ja?.executiveSummary, zh: w.content?.zh?.executiveSummary },
  }));

  const clientScript = `
    const ITEMS = ${safeJsonForScript(compactData)};
    function escClient(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
    function applyLang(lang) {
      curLang = lang;
      document.documentElement.lang = lang;
      safeSet('sp_lang', lang);
      syncShellNav(lang);
      if (!ITEMS.length) return;
      document.getElementById('hub-grid').innerHTML = ITEMS.map((w) => {
        const sc = w.sentiment === 'bullish' ? 'pill-green' : (w.sentiment === 'bearish' ? 'pill-red' : 'pill-gray');
        const title = (w.titles && (w.titles[lang] || w.titles.ko || w.titles.en)) || w.weekId;
        const desc = (w.descs && (w.descs[lang] || w.descs.ko || w.descs.en)) || '';
        return '<a class="hub-card" href="/weekly/' + escClient(w.slug) + '/"><div><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><span class="pill pill-orange mono">' + escClient(w.weekId) + '</span><span class="pill ' + sc + '">' + escClient(shellSent(w.sentiment)) + '</span></div><h2>' + escClient(title) + '</h2><p>' + escClient(desc) + '</p></div><div class="hub-foot"><span class="tabular" style="color:var(--text-soft);">' + escClient(w.dateRange) + '</span><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>';
      }).join('');
      syncShellNav(lang);
    }
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.getAttribute('data-lang'))));
    applyLang(curLang);
  `;

  const html = renderShell({
    title,
    description,
    canonicalPath,
    jsonLdList: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      url: `${SITE_URL}${canonicalPath}`,
    }],
    bodyHtml,
    clientScript,
  });
  const outDir = path.join(ROOT_DIR, 'weekly');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

export function renderBriefingPage(briefing, prevBriefing, nextBriefing) {
  const slug = briefing.slug;
  if (!slug) return;
  const canonicalPath = `/briefings/${slug}/`;
  const ko = briefing.content?.ko || briefing.content?.en || {};
  const title = `${ko.title || slug} | SatsPulse Market Briefing`;
  const description = ko.summary || 'SatsPulse 6-Hour Bitcoin & Macro Market Briefing';
  const sk = briefing.sentiment || 'neutral';
  const sc = sk === 'bullish' ? 'pill-green' : (sk === 'bearish' ? 'pill-red' : 'pill-gray');

  const an = ko.analysis || {};
  const stepsHtml = (an.keyEvents || an.macroLink || an.watchPoints)
    ? `<div class="step-grid" id="bp-steps">
        ${an.keyEvents ? `<div class="step-card is-events"><h3>01 · 핵심 이벤트</h3><p>${esc(an.keyEvents)}</p></div>` : ''}
        ${an.macroLink ? `<div class="step-card is-macro"><h3>02 · 거시경제 연결고리 (금리·달러·나스닥)</h3><p>${esc(an.macroLink)}</p></div>` : ''}
        ${an.watchPoints ? `<div class="step-card is-watch"><h3>03 · 향후 관전 포인트</h3><p>${esc(an.watchPoints)}</p></div>` : ''}
      </div>`
    : '<div class="step-grid hidden" id="bp-steps"></div>';

  const highlightsHtml = Array.isArray(ko.highlights) && ko.highlights.length
    ? `<div class="takeaways"><h3 id="lbl-hl">핵심 요약 포인트</h3><ul id="bp-hl">${ko.highlights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`
    : '<div class="takeaways hidden"><h3 id="lbl-hl"></h3><ul id="bp-hl"></ul></div>';

  const sourcesHtml = Array.isArray(briefing.sources) && briefing.sources.length
    ? `<div class="sources"><h4 id="lbl-src">참고 뉴스 출처</h4><div class="source-chips">${briefing.sources.map((s) => `<a class="source-chip" href="${safeExternalUrl(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.source || 'News')}</b><span>${esc(s.title || '')}</span></a>`).join('')}</div></div>`
    : '';

  const bodyHtml = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">SatsPulse</a><span>/</span>
      <a href="/briefings/" data-shell-i18n="briefings">브리핑</a><span>/</span>
      <span class="mono">${esc(slug)}</span>
    </nav>
    <article class="card">
      <div class="meta-row">
        <span class="pill pill-orange" id="bp-sess">${esc(briefing.session?.ko || '시장 브리핑')}</span>
        <span class="pill ${sc}" id="bp-sent">${esc(KO_SENT[sk] || sk.toUpperCase())}</span>
        <span class="pill pill-gray tabular">${esc(briefing.date || '')} ${esc(briefing.timeKst || '')}</span>
      </div>
      <h1 id="bp-title">${esc(ko.title || '')}</h1>
      <p class="subtitle" id="bp-summary">${esc(ko.summary || '')}</p>
      ${stepsHtml}
      ${highlightsHtml}
      <div class="exec-box" id="bp-outlook">${esc(ko.outlook || '')}</div>
      ${sourcesHtml}
    </article>
    <div class="nav-pager">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${prevBriefing?.slug ? `<a class="btn" href="/briefings/${esc(prevBriefing.slug)}/" data-shell-i18n="prev">← 이전</a>` : ''}
        ${nextBriefing?.slug ? `<a class="btn" href="/briefings/${esc(nextBriefing.slug)}/" data-shell-i18n="next">다음 →</a>` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn" href="/briefings/" data-shell-i18n="allBp">전체 브리핑</a>
        <a class="btn btn-primary" href="/" data-shell-i18n="dashFwd">실시간 대시보드 →</a>
      </div>
    </div>
  `;

  const clientScript = `
    const BP_CONTENT = ${safeJsonForScript(briefing.content || {})};
    const BP_SESSION = ${safeJsonForScript(briefing.session || {})};
    const SENT_KEY = ${safeJsonForScript(sk)};
    const LABELS = {
      ko: { fbSess: '시장 브리핑', s1: '01 · 핵심 이벤트', s2: '02 · 거시경제 연결고리 (금리·달러·나스닥)', s3: '03 · 향후 관전 포인트', hl: '핵심 요약 포인트', src: '참고 뉴스 출처', sent: { bullish: '강세', neutral: '중립', bearish: '약세' } },
      en: { fbSess: 'Market Briefing', s1: '01 · Key Events', s2: '02 · Macro Linkage (Rates · USD · Nasdaq)', s3: '03 · Watch Points', hl: 'Key Highlights', src: 'Verified Sources', sent: { bullish: 'Bullish', neutral: 'Neutral', bearish: 'Bearish' } },
      ja: { fbSess: '市場ブリーフィング', s1: '01 · 主要イベント', s2: '02 · マクロ連動 (金利・ドル・ナスダック)', s3: '03 · 今後の注目点', hl: '重要ポイント', src: '参照ニュースソース', sent: { bullish: '強気', neutral: '中立', bearish: '弱気' } },
      zh: { fbSess: '市场简报', s1: '01 · 核心事件', s2: '02 · 宏观联动 (利率·美元·纳指)', s3: '03 · 关注要点', hl: '核心要点', src: '参考新闻来源', sent: { bullish: '看涨', neutral: '中性', bearish: '看跌' } }
    };
    function escClient(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
    function applyLang(lang) {
      curLang = lang;
      document.documentElement.lang = lang;
      safeSet('sp_lang', lang);
      syncShellNav(lang);
      const loc = BP_CONTENT[lang] || BP_CONTENT.ko || BP_CONTENT.en || {};
      const lb = LABELS[lang] || LABELS.ko;
      document.getElementById('bp-sess').textContent = BP_SESSION[lang] || BP_SESSION.ko || lb.fbSess;
      document.getElementById('bp-sent').textContent = (lb.sent && lb.sent[SENT_KEY]) || SENT_KEY;
      if (loc.title) document.getElementById('bp-title').textContent = loc.title;
      if (loc.summary != null) document.getElementById('bp-summary').textContent = loc.summary;
      if (loc.outlook != null) document.getElementById('bp-outlook').textContent = loc.outlook;
      const an = loc.analysis;
      const stEl = document.getElementById('bp-steps');
      if (an && (an.keyEvents || an.macroLink || an.watchPoints)) {
        stEl.classList.remove('hidden');
        stEl.innerHTML =
          (an.keyEvents ? '<div class="step-card is-events"><h3>' + escClient(lb.s1) + '</h3><p>' + escClient(an.keyEvents) + '</p></div>' : '') +
          (an.macroLink ? '<div class="step-card is-macro"><h3>' + escClient(lb.s2) + '</h3><p>' + escClient(an.macroLink) + '</p></div>' : '') +
          (an.watchPoints ? '<div class="step-card is-watch"><h3>' + escClient(lb.s3) + '</h3><p>' + escClient(an.watchPoints) + '</p></div>' : '');
      }
      if (Array.isArray(loc.highlights)) {
        document.getElementById('lbl-hl').textContent = lb.hl;
        document.getElementById('bp-hl').innerHTML = loc.highlights.map((x) => '<li>' + escClient(x) + '</li>').join('');
      }
      const srcEl = document.getElementById('lbl-src');
      if (srcEl) srcEl.textContent = lb.src;
    }
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.getAttribute('data-lang'))));
    applyLang(curLang);
  `;

  const html = renderShell({
    title,
    description,
    canonicalPath,
    robots: 'noindex, follow',
    jsonLdList: [{
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: ko.title || slug,
      description,
      datePublished: briefing.publishedAt || briefing.date || new Date().toISOString(),
      author: { '@type': 'Organization', name: 'SatsPulse' },
      publisher: { '@type': 'Organization', name: 'SatsPulse', url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}${canonicalPath}`,
    }],
    bodyHtml,
    clientScript,
  });

  const outDir = path.join(ROOT_DIR, 'briefings', slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

export function renderBriefingsHub(briefings) {
  const canonicalPath = '/briefings/';
  const title = '6-Hour Bitcoin & Macro Market Briefings Archive | SatsPulse';
  const description = '공개 시장 데이터·지표와 글로벌 경제 매체 보도를 핵심 이벤트 → 거시경제 연결고리 → 관전 포인트 3단계 구조로 종합·정리한 6시간 시장 브리핑 전체 아카이브.';
  const list = (Array.isArray(briefings) ? briefings : []).filter((b) => b.slug);

  const cardsHtml = list.length
    ? list.slice(0, MAX_BRIEFING_HUB_ITEMS).map((b) => {
        const ko = b.content?.ko || b.content?.en || {};
        const sk = b.sentiment || 'neutral';
        const sc = sk === 'bullish' ? 'pill-green' : (sk === 'bearish' ? 'pill-red' : 'pill-gray');
        return `<a class="hub-card" href="/briefings/${esc(b.slug)}/">
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <span class="pill pill-gray tabular">${esc(b.date || '')} ${esc(b.timeKst || '')}</span>
              <span class="pill ${sc}">${esc(KO_SENT[sk] || sk.toUpperCase())}</span>
            </div>
            <h2>${esc(ko.title || b.slug)}</h2>
            <p>${esc(ko.summary || '')}</p>
          </div>
          <div class="hub-foot">
            <span style="color:var(--text-soft);">${esc(b.session?.ko || '시장 브리핑')}</span>
            <span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span>
          </div>
        </a>`;
      }).join('')
    : `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">
         <p style="margin:0 0 12px;">새로운 6시간 시장 브리핑이 발행되면 개별 아카이브 페이지가 이곳에 정리됩니다.</p>
         <a class="btn btn-primary" href="/">실시간 대시보드로 돌아가기 →</a>
       </div>`;

  const bodyHtml = `
    <nav class="breadcrumb"><a href="/">SatsPulse</a><span>/</span><span data-shell-i18n="crumbBp">브리핑 아카이브</span></nav>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;">
      <div>
        <h1 style="margin:0 0 6px;" data-shell-i18n="hubBpH1">6시간 시장 브리핑 아카이브</h1>
        <p class="subtitle" style="margin:0;" data-shell-i18n="hubBpSub">공개 시장 데이터·지표와 글로벌 경제 매체 보도를 핵심 이벤트 → 거시경제 연결고리 → 관전 포인트 3단계 구조로 종합·정리한 시장 브리핑 아카이브</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn" href="/weekly/" data-shell-i18n="weekly">주간 리포트</a>
        <a class="btn btn-primary" href="/" data-shell-i18n="dash">← 실시간 대시보드</a>
      </div>
    </div>
    <div class="hub-grid" id="bp-hub-grid">${cardsHtml}</div>
  `;

  const compactBriefings = list.slice(0, MAX_BRIEFING_HUB_ITEMS).map((b) => ({
    slug: b.slug,
    date: `${b.date || ''} ${b.timeKst || ''}`.trim(),
    sentiment: b.sentiment || 'neutral',
    session: b.session || {},
    titles: { ko: b.content?.ko?.title, en: b.content?.en?.title, ja: b.content?.ja?.title, zh: b.content?.zh?.title },
    descs: { ko: b.content?.ko?.summary, en: b.content?.en?.summary, ja: b.content?.ja?.summary, zh: b.content?.zh?.summary },
  }));

  const html = renderShell({
    title,
    description,
    canonicalPath,
    jsonLdList: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      url: `${SITE_URL}${canonicalPath}`,
    }],
    bodyHtml,
    clientScript: `
      const BP_ITEMS = ${safeJsonForScript(compactBriefings)};
      const FB_SESS = { ko: '시장 브리핑', en: 'Market Briefing', ja: '市場ブリーフィング', zh: '市场简报' };
      function escClient(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }
      function applyLang(lang) {
        curLang = lang;
        document.documentElement.lang = lang;
        safeSet('sp_lang', lang);
        syncShellNav(lang);
        if (!BP_ITEMS.length) return;
        document.getElementById('bp-hub-grid').innerHTML = BP_ITEMS.map((b) => {
          const sc = b.sentiment === 'bullish' ? 'pill-green' : (b.sentiment === 'bearish' ? 'pill-red' : 'pill-gray');
          const title = (b.titles && (b.titles[lang] || b.titles.ko || b.titles.en)) || b.slug;
          const desc = (b.descs && (b.descs[lang] || b.descs.ko || b.descs.en)) || '';
          const sess = (b.session && (b.session[lang] || b.session.ko || b.session.en)) || FB_SESS[lang] || '시장 브리핑';
          return '<a class="hub-card" href="/briefings/' + escClient(b.slug) + '/"><div><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><span class="pill pill-gray tabular">' + escClient(b.date) + '</span><span class="pill ' + sc + '">' + escClient(shellSent(b.sentiment)) + '</span></div><h2>' + escClient(title) + '</h2><p>' + escClient(desc) + '</p></div><div class="hub-foot"><span style="color:var(--text-soft);">' + escClient(sess) + '</span><span style="color:var(--btc-deep);font-weight:700;" data-shell-i18n="read">자세히 보기 →</span></div></a>';
        }).join('');
        syncShellNav(lang);
      }
      document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => applyLang(b.getAttribute('data-lang'))));
      applyLang(curLang);
    `,
  });

  const outDir = path.join(ROOT_DIR, 'briefings');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(ROOT_DIR, 'scripts', 'render_pages.mjs')) {
  const bpFile = path.join(ROOT_DIR, 'data', 'briefings.json');
  const wkFile = path.join(ROOT_DIR, 'data', 'weekly.json');
  let bpCount = 0;
  let orphanCount = 0;
  let wkCount = 0;
  const renderedSlugs = new Set();
  // 1. Non-indexed 6-hour briefings (/briefings/<slug>/ -> noindex, follow; excluded from sitemap.xml)
  if (fs.existsSync(bpFile)) {
    const bpData = JSON.parse(fs.readFileSync(bpFile, 'utf8'));
    const withSlugs = (Array.isArray(bpData.briefings) ? bpData.briefings : []).filter((b) => b.slug);
    for (let i = 0; i < withSlugs.length; i++) {
      renderBriefingPage(withSlugs[i], withSlugs[i + 1] || null, withSlugs[i - 1] || null);
      renderedSlugs.add(withSlugs[i].slug);
    }
    renderBriefingsHub(withSlugs);
    bpCount = withSlugs.length;
  }
  // Enforce noindex, follow on any legacy/orphan briefing directories outside briefings.json
  const briefingsRoot = path.join(ROOT_DIR, 'briefings');
  if (fs.existsSync(briefingsRoot)) {
    for (const entry of fs.readdirSync(briefingsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || renderedSlugs.has(entry.name)) continue;
      const orphanHtmlPath = path.join(briefingsRoot, entry.name, 'index.html');
      if (!fs.existsSync(orphanHtmlPath)) continue;
      const raw = fs.readFileSync(orphanHtmlPath, 'utf8');
      let updated = raw;
      if (/<meta\s+name=["']robots["'][^>]*>/i.test(raw)) {
        updated = raw.replace(/<meta\s+name=["']robots["'][^>]*>/i, '<meta name="robots" content="noindex, follow" />');
      } else if (/<\/head>/i.test(raw)) {
        updated = raw.replace(/<\/head>/i, '  <meta name="robots" content="noindex, follow" />\n</head>');
      }
      if (updated !== raw) {
        fs.writeFileSync(orphanHtmlPath, updated, 'utf8');
        orphanCount++;
      }
    }
  }
  // 1b. Indexed Kimchi Premium evergreen hub (/kimchi-premium/)
  renderKimchiPremiumPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR });
  // 1c. Indexed Tools hub & dedicated tool pages (/tools/, /tools/sats/, /tools/marketcap/, /tools/dca/)
  renderToolsHubPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR });
  renderToolSatsPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR });
  renderToolMarketCapPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR });
  renderToolDcaPage({ renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR });
  // 2. Indexed weekly deep-dive reports (/weekly/ & /weekly/<slug>/) — never capped
  if (fs.existsSync(wkFile)) {
    const wkData = JSON.parse(fs.readFileSync(wkFile, 'utf8'));
    const reports = (Array.isArray(wkData.reports) ? wkData.reports : []).filter((r) => r.slug || r.weekId);
    for (let i = 0; i < reports.length; i++) {
      renderWeeklyPage(reports[i], reports[i + 1] || null, reports[i - 1] || null);
    }
    renderWeeklyHub(reports);
    wkCount = reports.length;
  }
  // 3. Indexed deep-dive guides (/guides/ & /guides/<slug>/) — only rendered when GUIDES.length > 0
  let gdCount = 0;
  if (Array.isArray(GUIDES) && GUIDES.length > 0) {
    renderGuidesHubPage(GUIDES, { renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR, hasGuides: true });
    for (const guide of GUIDES) {
      renderGuideArticlePage(guide, GUIDES, { renderShell, esc, safeJsonForScript, SITE_URL, ROOT_DIR, hasGuides: true });
    }
    gdCount = GUIDES.length;
  }
  import('./build_sitemap.mjs').then(({ buildSitemap }) => {
    buildSitemap();
    console.log(`[render_pages] Re-rendered ${bpCount} briefing pages (+hub, ${orphanCount} orphan updated), ${wkCount} weekly pages (+hub), ${gdCount} guide pages, and sitemap.xml.`);
  });
}

export { renderShell, esc, safeJsonForScript, SITE_URL };
