#!/usr/bin/env node
/**
 * SatsPulse Automated Visual & Layout QA Bot (Playwright, ESM, Node 22)
 *
 * Environment variables:
 *   QA_TARGET          - 'local' (default) or 'live'
 *   QA_BASE_URL        - Base URL for live mode (default: https://satspulse.net)
 *   QA_PAGES           - Comma-separated path filter (e.g. '/,/kimchi-premium/,/tools/sats/')
 *   QA_STRICT          - 'true' (default) exits 1 on FAIL; 'false' always exits 0
 *   QA_OUT_DIR         - Output directory (default: qa-artifacts)
 *   PLAYWRIGHT_MODULE  - Path to Playwright ESM entry (e.g. /tmp/pw-runner/node_modules/playwright/index.mjs)
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const RAW_TARGET = (process.env.QA_TARGET || '').trim().toLowerCase();
const ENV_BASE_URL = (process.env.QA_BASE_URL || '').trim().replace(/\/+$/, '');
const MODE = RAW_TARGET === 'live' || (!RAW_TARGET && ENV_BASE_URL) ? 'live' : 'local';
const STRICT = (process.env.QA_STRICT ?? 'true').trim().toLowerCase() !== 'false';
const OUT_DIR = path.resolve(REPO_ROOT, process.env.QA_OUT_DIR || 'qa-artifacts');
const SCREENSHOT_DIR = path.join(OUT_DIR, 'screenshots');

const BLOCKED_DOMAINS = [
  'googlesyndication.com',
  'googletagmanager.com',
  'google-analytics.com',
  'cloudflareinsights.com',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

const FULL_MATRIX = [
  { key: '1440x900-ko-dark', viewport: { width: 1440, height: 900 }, lang: 'ko', theme: 'dark', sweep: false, representative: true },
  { key: '1440x900-en-light', viewport: { width: 1440, height: 900 }, lang: 'en', theme: 'light', sweep: false, representative: false },
  { key: '375x812-ko-dark', viewport: { width: 375, height: 812 }, lang: 'ko', theme: 'dark', sweep: false, representative: true },
  { key: '375x812-ko-light', viewport: { width: 375, height: 812 }, lang: 'ko', theme: 'light', sweep: false, representative: false },
  { key: '375x812-en-dark', viewport: { width: 375, height: 812 }, lang: 'en', theme: 'dark', sweep: false, representative: false },
  { key: '375x812-ja-dark', viewport: { width: 375, height: 812 }, lang: 'ja', theme: 'dark', sweep: true, representative: false },
  { key: '375x812-zh-dark', viewport: { width: 375, height: 812 }, lang: 'zh', theme: 'dark', sweep: true, representative: false },
];

// ---------------------------------------------------------------------------
// Playwright loader
// ---------------------------------------------------------------------------
async function loadPlaywright() {
  const customPath = (process.env.PLAYWRIGHT_MODULE || '').trim();
  if (customPath) {
    const specifier = customPath.startsWith('file://')
      ? customPath
      : pathToFileURL(path.resolve(customPath)).href;
    const mod = await import(specifier);
    const chromium = mod.chromium || mod.default?.chromium;
    if (!chromium) throw new Error(`No chromium export found in PLAYWRIGHT_MODULE=${customPath}`);
    return chromium;
  }
  const mod = await import('playwright');
  const chromium = mod.chromium || mod.default?.chromium;
  if (!chromium) throw new Error('No chromium export found in playwright package');
  return chromium;
}

// ---------------------------------------------------------------------------
// Mock API payloads for local mode (high-digit realistic numbers)
// ---------------------------------------------------------------------------
function formatIsoDateUtc(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function round2(v) {
  return Math.round(v * 100) / 100;
}

function buildMockMarketLive() {
  return {
    ts: Date.now(),
    binance: {
      symbol: 'BTCUSDT',
      lastPrice: '91500.00',
      priceChange: '2145.50',
      priceChangePercent: '2.40',
      weightedAvgPrice: '90842.15',
      lowPrice: '88950.00',
      highPrice: '92480.00',
      volume: '34210.50',
      quoteVolume: '3120500000.00',
    },
    upbit: {
      market: 'KRW-BTC',
      trade_price: 128450000,
      opening_price: 125500000,
      high_price: 129600000,
      low_price: 124900000,
      signed_change_price: 2950000,
      signed_change_rate: 0.0235,
      acc_trade_price_24h: 485200000000,
      acc_trade_volume_24h: 3780.42,
    },
    bithumb: null,
    fx: {
      USD: 1,
      KRW: 1385.5,
      JPY: 154.2,
      CNY: 7.24,
      EUR: 0.92,
      GBP: 0.79,
      CAD: 1.39,
      SEK: 10.65,
      CHF: 0.88,
    },
  };
}

function buildMockFxHistory(searchParams) {
  const DAY_MS = 86400000;
  const rawDays = Number(searchParams.get('days') || '90');
  const days = Number.isFinite(rawDays) && rawDays >= 1 && rawDays <= 400 ? Math.floor(rawDays) : 90;
  const now = new Date();
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');

  let toMs = todayMs;
  if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
    const parsed = Date.parse(`${toParam}T00:00:00Z`);
    if (Number.isFinite(parsed)) toMs = parsed;
  }
  let fromMs = toMs - days * DAY_MS;
  if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
    const parsed = Date.parse(`${fromParam}T00:00:00Z`);
    if (Number.isFinite(parsed) && parsed <= toMs) fromMs = parsed;
  }

  const rates = {};
  const totalDays = Math.min(400, Math.max(1, Math.round((toMs - fromMs) / DAY_MS)));
  for (let i = 0; i <= totalDays; i++) {
    const ms = fromMs + i * DAY_MS;
    const date = formatIsoDateUtc(ms);
    const wave = Math.sin(i / 11) * 14.5 + Math.cos(i / 27) * 8.2;
    const krw = i === totalDays ? 1385.5 : round2(1382.0 + wave);
    rates[date] = { KRW: krw };
  }

  return {
    ok: true,
    source: 'mock-qa',
    from: formatIsoDateUtc(fromMs),
    to: formatIsoDateUtc(toMs),
    rates,
  };
}

function buildMockKimpHistory(searchParams) {
  const DAY_MS = 86400000;
  const days = searchParams.get('days') === '365' ? 365 : 90;
  const now = new Date();
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const series = [];
  let sum = 0;
  let min = Infinity;
  let max = -Infinity;

  for (let i = days - 1; i >= 0; i--) {
    const idx = days - 1 - i;
    const date = formatIsoDateUtc(todayMs - i * DAY_MS);
    const fx = i === 0 ? 1385.5 : round2(1382.0 + Math.sin(idx / 13) * 15.0);
    const usd = i === 0 ? 91500.0 : round2(86000 + Math.sin(idx / 9) * 5200 + (idx / days) * 4800);
    const prem = i === 0 ? 1.32 : round2(1.45 + Math.sin(idx / 7) * 1.95 + Math.cos(idx / 19) * 0.85);
    const krw = i === 0 ? 128450000 : Math.round(usd * fx * (1 + prem / 100));

    series.push({ date, prem, krw, usd, fx });
    sum += prem;
    if (prem < min) min = prem;
    if (prem > max) max = prem;
  }

  return {
    ok: true,
    days,
    source: 'mock-qa',
    series,
    stats: {
      avg: round2(sum / series.length),
      min: round2(min),
      max: round2(max),
    },
  };
}

// ---------------------------------------------------------------------------
// Static HTTP server for local mode
// ---------------------------------------------------------------------------
function resolveLocalFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const cleanRel = decoded.replace(/^\/+/, '');
  const candidate = path.resolve(REPO_ROOT, cleanRel);
  if (candidate !== REPO_ROOT && !candidate.startsWith(REPO_ROOT + path.sep)) {
    return null;
  }

  if (fs.existsSync(candidate)) {
    const stat = fs.statSync(candidate);
    if (stat.isFile()) return candidate;
    if (stat.isDirectory()) {
      const idx = path.join(candidate, 'index.html');
      if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return idx;
    }
  }

  if (!path.extname(candidate)) {
    const withHtml = `${candidate}.html`;
    if (fs.existsSync(withHtml) && fs.statSync(withHtml).isFile()) return withHtml;
  }

  return null;
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');

      if (url.pathname === '/api/market-live') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(buildMockMarketLive()));
        return;
      }
      if (url.pathname === '/api/fx-history') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(buildMockFxHistory(url.searchParams)));
        return;
      }
      if (url.pathname === '/api/kimp-history') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(buildMockKimpHistory(url.searchParams)));
        return;
      }

      const filePath = resolveLocalFile(url.pathname);
      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(res);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

// ---------------------------------------------------------------------------
// Sitemap & URL helpers
// ---------------------------------------------------------------------------
async function collectPagePaths(baseUrl) {
  let xml = '';
  const localSitemap = path.join(REPO_ROOT, 'sitemap.xml');

  if (MODE === 'live') {
    try {
      const resp = await fetch(`${baseUrl}/sitemap.xml`, { signal: AbortSignal.timeout(10000) });
      if (resp.ok) xml = await resp.text();
    } catch {
      // Fallback to local sitemap.xml
    }
  }
  if (!xml && fs.existsSync(localSitemap)) {
    xml = fs.readFileSync(localSitemap, 'utf8');
  }
  if (!xml) {
    throw new Error('Could not load sitemap.xml');
  }

  const paths = [];
  const seen = new Set();
  const locRe = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match;
  while ((match = locRe.exec(xml)) !== null) {
    try {
      const u = new URL(match[1].trim());
      const p = u.pathname || '/';
      if (!seen.has(p)) {
        seen.add(p);
        paths.push(p);
      }
    } catch {
      // Ignore malformed loc
    }
  }

  const filterRaw = (process.env.QA_PAGES || '').trim();
  if (!filterRaw) return paths;

  const filters = filterRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const withSlash = s.startsWith('/') ? s : `/${s}`;
      return withSlash === '/' ? '/' : withSlash.replace(/\/+$/, '');
    });

  return paths.filter((p) => {
    const norm = p === '/' ? '/' : p.replace(/\/+$/, '');
    return filters.some((f) => norm === f || norm.startsWith(`${f}/`));
  });
}

function isBlockedHost(hostname) {
  const h = (hostname || '').toLowerCase();
  return BLOCKED_DOMAINS.some((d) => h === d || h.endsWith(`.${d}`));
}

function isNoiseConsoleError(text) {
  const t = String(text || '');
  if (t.includes('ERR_BLOCKED_BY_CLIENT')) return true;
  return BLOCKED_DOMAINS.some((d) => t.includes(d));
}

function slugifyPath(pagePath) {
  const trimmed = pagePath.replace(/^\/+|\/+$/g, '');
  if (!trimmed) return 'home';
  return trimmed.replace(/[^a-zA-Z0-9_-]+/g, '-');
}

function checkLocalHrefExists(href, currentPagePath, baseOrigin) {
  if (!href) return { internal: false, exists: true };
  const trimmed = href.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:')
  ) {
    return { internal: false, exists: true };
  }

  let resolved;
  try {
    resolved = new URL(trimmed, `${baseOrigin}${currentPagePath}`);
  } catch {
    return { internal: false, exists: true };
  }

  if (resolved.origin !== baseOrigin) {
    return { internal: false, exists: true };
  }

  const targetPath = resolved.pathname;
  if (targetPath.startsWith('/api/')) {
    return { internal: true, exists: true, targetPath };
  }

  const file = resolveLocalFile(targetPath);
  return { internal: true, exists: Boolean(file), targetPath };
}

// ---------------------------------------------------------------------------
// In-page DOM inspection (runs inside Chromium via page.evaluate)
// ---------------------------------------------------------------------------
function runDomAuditInPage({ sweep, viewportWidth }) {
  const FAIL = [];
  const WARN = [];

  const normText = (s, max = 90) => {
    const clean = String(s || '').replace(/\s+/g, ' ').trim();
    return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
  };

  const cssPath = (el) => {
    if (!el || el.nodeType !== 1) return '(unknown)';
    if (el.id) return `#${el.id}`;
    const parts = [];
    let cur = el;
    let depth = 0;
    while (cur && cur.nodeType === 1 && depth < 4) {
      let part = cur.tagName.toLowerCase();
      if (cur.id) {
        part = `#${cur.id}`;
        parts.unshift(part);
        break;
      }
      const cls = typeof cur.className === 'string'
        ? cur.className.trim().split(/\s+/).filter(Boolean).slice(0, 2)
        : [];
      if (cls.length) part += `.${cls.join('.')}`;
      parts.unshift(part);
      cur = cur.parentElement;
      depth++;
    }
    return parts.join(' > ');
  };

  const isVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.5 || rect.height <= 0.5) return false;
    return true;
  };

  const isHiddenByAncestor = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const style = window.getComputedStyle(cur);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  };

  const hasDirectText = (el) => {
    for (const node of el.childNodes) {
      if (node.nodeType === 3 && node.nodeValue && node.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  };

  // 1. Horizontal overflow (FAIL)
  const docScrollW = document.documentElement.scrollWidth;
  const winInnerW = window.innerWidth;
  if (docScrollW > winInnerW + 1) {
    // Find worst offending element
    let worstSel = 'html';
    let worstRight = docScrollW;
    for (const el of document.querySelectorAll('body *')) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > winInnerW + 2) {
        worstSel = cssPath(el);
        worstRight = Math.round(r.right);
        break;
      }
    }
    FAIL.push({
      rule: 'horizontal-overflow',
      selector: worstSel,
      detail: `scrollWidth(${docScrollW}px) > innerWidth(${winInnerW}px), right=${worstRight}px`,
    });
  }

  // 2. Unreplaced tokens in visible innerText (FAIL)
  const bodyText = document.body ? document.body.innerText : '';
  const tokenChecks = [
    { name: 'undefined', re: /\bundefined\b/g },
    { name: 'NaN', re: /\bNaN\b/g },
    { name: '[object Object]', re: /\[object Object\]/g },
    { name: '±1σ', re: /±1σ/g },
  ];
  for (const tc of tokenChecks) {
    const m = tc.re.exec(bodyText);
    if (m) {
      const start = Math.max(0, m.index - 25);
      const end = Math.min(bodyText.length, m.index + m[0].length + 25);
      const snippet = normText(bodyText.slice(start, end), 80);
      // Locate specific element containing token
      let foundSel = 'body';
      for (const el of document.querySelectorAll('body *')) {
        if (!isVisible(el) || el.children.length > 3) continue;
        const txt = el.innerText || '';
        if (txt.includes(m[0])) {
          foundSel = cssPath(el);
          break;
        }
      }
      FAIL.push({
        rule: 'unreplaced-token',
        selector: foundSel,
        detail: `미치환 토큰 "${tc.name}" 발견: "${snippet}"`,
      });
    }
  }

  if (sweep) {
    return { fail: FAIL, warn: WARN, internalHrefs: [] };
  }

  // 3. Broken visible <img> (FAIL)
  for (const img of document.querySelectorAll('img')) {
    if (isHiddenByAncestor(img)) continue;
    if (img.complete && img.naturalWidth === 0) {
      FAIL.push({
        rule: 'broken-image',
        selector: cssPath(img),
        detail: `이미지 로드 실패 (src="${img.getAttribute('src') || ''}")`,
      });
    }
  }

  // 4. Collect internal <a href> for static path verification in Node
  const internalHrefs = [];
  const seenHref = new Set();
  for (const a of document.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href') || '';
    if (!href || seenHref.has(href)) continue;
    seenHref.add(href);
    internalHrefs.push({
      href,
      selector: cssPath(a),
      text: normText(a.innerText || a.getAttribute('aria-label') || '', 40),
    });
  }

  // 5. Severe text truncation (FAIL)
  const scrollSafeSelector = '.mobile-quick-track, .kp-table-wrap, .table-wrap, pre, code';
  const truncSeen = new Set();
  const truncCandidates = document.querySelectorAll(
    'h1, h2, h3, h4, button, input, select, a, label, th, td, p, span, div'
  );
  for (const el of truncCandidates) {
    if (!isVisible(el)) continue;
    if (el.closest('svg') || el.closest(scrollSafeSelector)) continue;

    const tag = el.tagName.toLowerCase();
    const isControl = tag === 'input' || tag === 'select' || tag === 'button';
    if (!isControl && !hasDirectText(el)) continue;

    const style = window.getComputedStyle(el);
    if (style.textOverflow === 'ellipsis') continue;
    if (style.overflowX === 'auto' || style.overflowX === 'scroll') continue;

    const cw = el.clientWidth;
    const sw = el.scrollWidth;
    if (cw > 0 && sw > cw + 4) {
      // Ignore pure container wrappers where child handles its own overflow
      if (!isControl && el.children.length > 0 && style.overflowX === 'visible') continue;
      const sel = cssPath(el);
      const txt = normText(isControl ? (el.value || el.innerText || el.placeholder || '') : el.innerText, 50);
      const dedupKey = `${sel}|${txt}`;
      if (truncSeen.has(dedupKey)) continue;
      truncSeen.add(dedupKey);
      FAIL.push({
        rule: 'text-truncation',
        selector: sel,
        detail: `텍스트 잘림 scrollWidth(${sw}px) > clientWidth(${cw}px): "${txt}"`,
      });
    }
  }

  // 6. Sibling overlap >= 6px x 6px (FAIL)
  const INLINE_FLOW_TAGS = new Set([
    'b', 'strong', 'em', 'i', 'span', 'small', 'mark', 'abbr', 'cite', 'code', 'sub', 'sup', 'time', 'u', 's',
  ]);
  const rectsOverlap = (r1, r2) => {
    const ox = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
    const oy = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
    return ox >= 6 && oy >= 6 ? { ox, oy } : null;
  };
  const overlapSeen = new Set();
  const parents = document.querySelectorAll('body *');
  for (const parent of parents) {
    if (!isVisible(parent)) continue;
    if (parent.closest('svg')) continue;
    const kids = [];
    for (const child of parent.children) {
      if (!isVisible(child)) continue;
      const tag = child.tagName.toLowerCase();
      if (tag === 'svg' || tag === 'canvas' || tag === 'script' || tag === 'style' || tag === 'br' || tag === 'hr') continue;
      const cs = window.getComputedStyle(child);
      if (cs.position === 'absolute' || cs.position === 'fixed') continue;
      if (cs.pointerEvents === 'none' && !normText(child.innerText, 10)) continue;
      const isControl = tag === 'input' || tag === 'select' || tag === 'button' || tag === 'textarea';
      const txt = normText(isControl ? (child.value || child.innerText || child.placeholder || '') : child.innerText, 40);
      if (!isControl && !txt) continue;
      kids.push({ el: child, tag, display: cs.display, rect: child.getBoundingClientRect(), txt });
    }
    if (kids.length < 2 || kids.length > 30) continue;

    for (let i = 0; i < kids.length; i++) {
      for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i];
        const b = kids[j];
        // Exclude inline text formatting siblings flowing in the same paragraph
        if (
          a.display === 'inline' &&
          b.display === 'inline' &&
          INLINE_FLOW_TAGS.has(a.tag) &&
          INLINE_FLOW_TAGS.has(b.tag)
        ) {
          continue;
        }

        let hit = null;
        if (a.display === 'inline' || b.display === 'inline') {
          // For inline elements that wrap across lines, compare actual line boxes via getClientRects()
          const rectsA = Array.from(a.el.getClientRects());
          const rectsB = Array.from(b.el.getClientRects());
          outer: for (const ra of rectsA) {
            if (ra.width <= 0.5 || ra.height <= 0.5) continue;
            for (const rb of rectsB) {
              if (rb.width <= 0.5 || rb.height <= 0.5) continue;
              const ov = rectsOverlap(ra, rb);
              if (ov) {
                hit = ov;
                break outer;
              }
            }
          }
        } else {
          hit = rectsOverlap(a.rect, b.rect);
        }

        if (hit) {
          const selA = cssPath(a.el);
          const selB = cssPath(b.el);
          const key = `${selA}::${selB}`;
          if (overlapSeen.has(key)) continue;
          overlapSeen.add(key);
          FAIL.push({
            rule: 'sibling-overlap',
            selector: `${selA} <-> ${selB}`,
            detail: `형제 요소 겹침 (${Math.round(hit.ox)}×${Math.round(hit.oy)}px): "${a.txt}" ↔ "${b.txt}"`,
          });
        }
      }
    }
  }

  // 7. WARN: 2-column form/input vertical misalignment >= 6px (within same card/form container only)
  const CARD_SELECTOR = 'article, .card, .tl-card, .kp-card';
  const formWarnSeen = new Set();
  for (const container of document.querySelectorAll('body *')) {
    if (!isVisible(container)) continue;
    const cs = window.getComputedStyle(container);
    if (cs.display !== 'grid' && cs.display !== 'flex' && cs.display !== 'inline-grid' && cs.display !== 'inline-flex') {
      continue;
    }
    const items = [];
    for (const child of container.children) {
      if (!isVisible(child)) continue;
      // Skip page-level card grid containers where children are separate cards
      if (child.matches(CARD_SELECTOR) || child.querySelector(CARD_SELECTOR)) continue;
      const ctrl = child.matches('input, select')
        ? child
        : child.querySelector('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select');
      if (!ctrl || !isVisible(ctrl)) continue;
      items.push({
        wrapRect: child.getBoundingClientRect(),
        ctrl,
        ctrlRect: ctrl.getBoundingClientRect(),
        card: ctrl.closest(CARD_SELECTOR),
      });
    }
    if (items.length < 2) continue;

    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        // Never compare controls belonging to different cards
        if (a.card !== b.card) continue;
        // Same horizontal row: wrappers aligned near same top, horizontally separated
        const sameRow = Math.abs(a.wrapRect.top - b.wrapRect.top) <= 12 && Math.abs(a.wrapRect.left - b.wrapRect.left) > 40;
        if (!sameRow) continue;
        const diff = Math.abs(a.ctrlRect.top - b.ctrlRect.top);
        if (diff >= 6) {
          const sel = `${cssPath(a.ctrl)} / ${cssPath(b.ctrl)}`;
          if (formWarnSeen.has(sel)) continue;
          formWarnSeen.add(sel);
          WARN.push({
            rule: 'form-row-misalignment',
            selector: sel,
            detail: `2열 입력창 상단 top 어긋남 (${Math.round(diff)}px 차이: ${Math.round(a.ctrlRect.top)}px vs ${Math.round(b.ctrlRect.top)}px)`,
          });
        }
      }
    }
  }

  // 8. WARN: Tiny font (< 12px for general text, < 10px for compact micro-badges/chips)
  const MICRO_BADGE_SELECTOR = '.pill, .info-tip-btn, .impact-tag, .flip-badge, .step-num, .ticker';
  const tinyFontSeen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (!isVisible(el)) continue;
    if (el.closest('svg, script, style, noscript')) continue;
    if (!hasDirectText(el)) continue;
    const style = window.getComputedStyle(el);
    const fs = parseFloat(style.fontSize);
    const isMicroBadge = el.matches(MICRO_BADGE_SELECTOR) || Boolean(el.closest(MICRO_BADGE_SELECTOR));
    const threshold = isMicroBadge ? 10 : 12;
    if (Number.isFinite(fs) && fs > 0 && fs < threshold) {
      const sel = cssPath(el);
      const txt = normText(el.innerText, 40);
      const key = `${sel}|${fs.toFixed(1)}`;
      if (tinyFontSeen.has(key)) continue;
      tinyFontSeen.add(key);
      WARN.push({
        rule: 'tiny-font',
        selector: sel,
        detail: `초소형 폰트 ${fs.toFixed(1)}px (< ${threshold}px): "${txt}"`,
      });
    }
  }

  // 9. WARN: Mobile touch target height < 30px (on 375px viewport, excluding inline .info-tip-btn)
  if (viewportWidth <= 400) {
    const touchSeen = new Set();
    const touchCandidates = document.querySelectorAll(
      'button, .kp-tab, .preset-btn, [role="tab"], .tab-btn, a.btn, a[class*="btn"]'
    );
    for (const el of touchCandidates) {
      if (!isVisible(el)) continue;
      if (el.matches('.info-tip-btn')) continue;
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 30) {
        const sel = cssPath(el);
        const txt = normText(el.innerText || el.getAttribute('aria-label') || '', 30);
        const key = `${sel}|${Math.round(r.height)}`;
        if (touchSeen.has(key)) continue;
        touchSeen.add(key);
        WARN.push({
          rule: 'small-touch-target',
          selector: sel,
          detail: `모바일 터치 높이 부족 ${Math.round(r.height)}px (< 30px): "${txt}"`,
        });
      }
    }
  }

  return { fail: FAIL, warn: WARN, internalHrefs };
}

// ---------------------------------------------------------------------------
// Single check runner
// ---------------------------------------------------------------------------
async function runSingleCheck(browser, baseUrl, pagePath, combo) {
  const fullUrl = `${baseUrl}${pagePath}`;
  const context = await browser.newContext({
    viewport: combo.viewport,
    deviceScaleFactor: 1,
    colorScheme: combo.theme === 'dark' ? 'dark' : 'light',
    locale: combo.lang === 'ko' ? 'ko-KR' : combo.lang === 'ja' ? 'ja-JP' : combo.lang === 'zh' ? 'zh-CN' : 'en-US',
  });

  await context.addInitScript(({ lang, theme }) => {
    try {
      window.localStorage.setItem('sp_lang', lang);
      window.localStorage.setItem('sp_theme', theme);
    } catch {}
  }, { lang: combo.lang, theme: combo.theme });

  const page = await context.newPage();

  // Route interception: block ads/analytics everywhere + mock internal & external APIs in local mode
  const CORS_HEADERS = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    'access-control-allow-headers': '*',
    'cache-control': 'no-store',
  };

  function buildLocalExternalApiMock(parsed) {
    const host = parsed.hostname.toLowerCase();
    const p = parsed.pathname;

    if (host === 'api.coingecko.com') {
      if (p.includes('/api/v3/global')) {
        return {
          json: {
            data: {
              market_cap_percentage: { btc: 56.4 },
              total_market_cap: { usd: 3250000000000 },
            },
          },
        };
      }
      if (p.includes('/api/v3/coins/markets')) {
        return {
          json: [
            {
              id: 'bitcoin',
              symbol: 'btc',
              name: 'Bitcoin',
              current_price: 14180000,
              price_change_percentage_24h: 2.35,
              market_cap: 1826000000000,
              ath: 16850000,
              ath_change_percentage: -15.8,
            },
          ],
        };
      }
      return {
        json: {
          bitcoin: {
            usd: 91500,
            krw: 128450000,
            jpy: 14180000,
            usd_24h_change: 2.4,
            usd_market_cap: 1826000000000,
          },
        },
      };
    }

    if (host === 'api.alternative.me' && p.includes('/fng')) {
      return {
        json: {
          name: 'Fear and Greed Index',
          data: [{ value: '28', value_classification: 'Fear', timestamp: '1798500000' }],
        },
      };
    }

    if (host === 'open.er-api.com' || host === 'api.frankfurter.app' || host === 'api.frankfurter.dev') {
      if (p.includes('..')) {
        return { json: buildMockFxHistory(parsed.searchParams) };
      }
      return {
        json: {
          result: 'success',
          base: 'USD',
          base_code: 'USD',
          rates: {
            USD: 1,
            KRW: 1385.5,
            JPY: 155.0,
            CNY: 7.24,
            EUR: 0.936,
            GBP: 0.79,
            CAD: 1.39,
            SEK: 10.65,
            CHF: 0.88,
          },
        },
      };
    }

    if (host === 'api.binance.com' || host === 'data-api.binance.vision' || host === 'api.binance.us') {
      if (p.includes('/klines')) {
        const DAY_MS = 86400000;
        const limit = Math.min(365, Math.max(20, Number(parsed.searchParams.get('limit') || '90') || 90));
        const now = Date.now();
        const klines = [];
        for (let i = limit - 1; i >= 0; i--) {
          const openMs = now - i * DAY_MS;
          const close = round2(86000 + Math.sin(i / 9) * 5000 + ((limit - i) / limit) * 4500);
          klines.push([openMs, String(close - 400), String(close + 800), String(close - 900), String(close), '25000']);
        }
        return { json: klines };
      }
      return { json: buildMockMarketLive().binance };
    }

    if (host === 'api.upbit.com') {
      if (p.includes('/candles/')) {
        const DAY_MS = 86400000;
        const count = Math.min(200, Math.max(20, Number(parsed.searchParams.get('count') || '90') || 90));
        const now = Date.now();
        const candles = [];
        for (let i = 0; i < count; i++) {
          const dt = formatIsoDateUtc(now - i * DAY_MS);
          const price = Math.round(128450000 - i * 45000 + Math.sin(i / 7) * 1800000);
          candles.push({ candle_date_time_utc: `${dt}T00:00:00`, trade_price: price });
        }
        return { json: candles };
      }
      return { json: [buildMockMarketLive().upbit] };
    }

    if (host === 'mempool.space') {
      if (p.includes('/blocks/tip/height')) {
        return { text: '935420', contentType: 'text/plain; charset=utf-8' };
      }
      if (p.includes('/fees/recommended')) {
        return { json: { fastestFee: 14, halfHourFee: 11, hourFee: 9, economyFee: 6, minimumFee: 2 } };
      }
      if (p.includes('/difficulty-adjustment')) {
        return {
          json: {
            progressPercent: 64.2,
            difficultyChange: 2.85,
            estimatedRetargetDate: Date.now() + 5 * 86400000,
            remainingBlocks: 721,
            remainingTime: 432600000,
            previousRetarget: 1.42,
            nextRetargetHeight: 936141,
            timeAvg: 601200,
          },
        };
      }
      if (p.includes('/mining/hashrate')) {
        return { json: { currentHashrate: 785000000000000000000, currentDifficulty: 109780000000000, hashrates: [] } };
      }
      return { json: { ok: true } };
    }

    return null;
  }

  await page.route('**/*', async (route) => {
    const reqUrl = route.request().url();
    let parsed;
    try {
      parsed = new URL(reqUrl);
    } catch {
      return route.continue();
    }

    if (isBlockedHost(parsed.hostname)) {
      return route.abort('blockedbyclient');
    }

    if (MODE === 'local') {
      if (parsed.pathname === '/api/market-live') {
        return route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(buildMockMarketLive()),
        });
      }
      if (parsed.pathname === '/api/fx-history') {
        return route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(buildMockFxHistory(parsed.searchParams)),
        });
      }
      if (parsed.pathname === '/api/kimp-history') {
        return route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(buildMockKimpHistory(parsed.searchParams)),
        });
      }

      const extMock = buildLocalExternalApiMock(parsed);
      if (extMock) {
        if (route.request().method() === 'OPTIONS') {
          return route.fulfill({ status: 204, headers: CORS_HEADERS, body: '' });
        }
        return route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: extMock.contentType || 'application/json; charset=utf-8',
          body: extMock.text !== undefined ? extMock.text : JSON.stringify(extMock.json),
        });
      }
    }

    return route.continue();
  });

  const fails = [];
  const warns = [];

  page.on('pageerror', (err) => {
    fails.push({
      rule: 'pageerror',
      selector: 'window',
      detail: String(err && err.message ? err.message : err).slice(0, 200),
    });
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!isNoiseConsoleError(text)) {
        fails.push({
          rule: 'console-error',
          selector: 'console',
          detail: text.slice(0, 200),
        });
      }
    }
  });

  let status = null;
  try {
    const resp = await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(async () => {
      return page.goto(fullUrl, { waitUntil: 'load', timeout: 25000 });
    });
    status = resp ? resp.status() : null;
    if (!resp || status >= 400) {
      fails.push({
        rule: 'http-status',
        selector: 'document',
        detail: `HTTP 상태 오류: ${status ?? 'no response'}`,
      });
    }
  } catch (err) {
    fails.push({
      rule: 'navigation-error',
      selector: 'document',
      detail: String(err && err.message ? err.message : err).slice(0, 200),
    });
  }

  // Ensure language button state matches requested lang if page has language switcher
  try {
    const langBtn = page.locator(`.lang-btn[data-lang="${combo.lang}"]`).first();
    if ((await langBtn.count()) > 0) {
      const pressed = await langBtn.getAttribute('aria-pressed');
      if (pressed !== 'true') {
        await langBtn.click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
    }
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready.catch(() => {});
      }
    });
    await page.waitForTimeout(350);
  } catch {
    // Ignore transient settle errors
  }

  // Run DOM audit
  try {
    const audit = await page.evaluate(runDomAuditInPage, {
      sweep: combo.sweep,
      viewportWidth: combo.viewport.width,
    });
    fails.push(...audit.fail);
    warns.push(...audit.warn);

    // Static check for internal <a href>
    if (!combo.sweep && Array.isArray(audit.internalHrefs)) {
      const baseOrigin = new URL(baseUrl).origin;
      for (const link of audit.internalHrefs) {
        const res = checkLocalHrefExists(link.href, pagePath, baseOrigin);
        if (res.internal && !res.exists) {
          fails.push({
            rule: 'broken-internal-link',
            selector: link.selector,
            detail: `내부 링크 404 (href="${link.href}" → ${res.targetPath}, 텍스트: "${link.text}")`,
          });
        }
      }
    }
  } catch (err) {
    fails.push({
      rule: 'audit-eval-error',
      selector: 'document',
      detail: String(err && err.message ? err.message : err).slice(0, 200),
    });
  }

  // Save screenshot if representative or if any FAIL/WARN occurred
  let screenshotRel = null;
  const shouldCapture = combo.representative || fails.length > 0 || warns.length > 0;
  if (shouldCapture) {
    const tag = fails.length > 0 ? '__FAIL' : warns.length > 0 ? '__WARN' : '';
    const fileName = `${slugifyPath(pagePath)}__${combo.viewport.width}x${combo.viewport.height}__${combo.lang}-${combo.theme}${tag}.png`;
    const filePath = path.join(SCREENSHOT_DIR, fileName);
    try {
      await page.screenshot({ path: filePath, fullPage: true });
      screenshotRel = `screenshots/${fileName}`;
    } catch {
      // Ignore screenshot failure on crashed page
    }
  }

  await context.close();

  const verdict = fails.length > 0 ? 'FAIL' : warns.length > 0 ? 'WARN' : 'PASS';
  return {
    pagePath,
    url: fullUrl,
    comboKey: combo.key,
    viewport: `${combo.viewport.width}x${combo.viewport.height}`,
    lang: combo.lang,
    theme: combo.theme,
    sweep: combo.sweep,
    status,
    verdict,
    fails,
    warns,
    screenshot: screenshotRel,
  };
}

// ---------------------------------------------------------------------------
// Markdown report builder
// ---------------------------------------------------------------------------
function escapeMd(str) {
  return String(str || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function buildMarkdownReport(report) {
  const lines = [];
  lines.push('# SatsPulse Playwright 자동 정밀 QA 리포트');
  lines.push('');
  lines.push(`- **실행 시각 (UTC):** ${report.timestamp}`);
  lines.push(`- **대상 모드:** \`${report.mode}\` (\`${report.baseUrl}\`)`);
  lines.push(`- **Strict 모드:** \`${report.strict}\``);
  lines.push(`- **검사 페이지 수:** ${report.pages.length}개 / **총 검사 조합:** ${report.summary.totalChecks}건`);
  lines.push('');

  lines.push('## 1. 전체 요약 KPI');
  lines.push('');
  lines.push('| 항목 | 수치 |');
  lines.push('| --- | ---: |');
  lines.push(`| 총 검사 조합 | ${report.summary.totalChecks} |`);
  lines.push(`| ✅ PASS 조합 | ${report.summary.passChecks} |`);
  lines.push(`| ⚠️ WARN 조합 | ${report.summary.warnChecks} |`);
  lines.push(`| ❌ FAIL 조합 | ${report.summary.failChecks} |`);
  lines.push(`| 총 FAIL 이슈 건수 | ${report.summary.totalFails} |`);
  lines.push(`| 총 WARN 이슈 건수 | ${report.summary.totalWarns} |`);
  lines.push('');

  lines.push('## 2. 페이지 × 뷰포트별 결과 매트릭스');
  lines.push('');
  const comboHeaders = FULL_MATRIX.map((c) => `\`${c.key}\``);
  lines.push(`| 페이지 | ${comboHeaders.join(' | ')} |`);
  lines.push(`| --- | ${FULL_MATRIX.map(() => ':---:').join(' | ')} |`);

  const byPage = new Map();
  for (const r of report.results) {
    if (!byPage.has(r.pagePath)) byPage.set(r.pagePath, new Map());
    byPage.get(r.pagePath).set(r.comboKey, r);
  }

  for (const pagePath of report.pages) {
    const rowMap = byPage.get(pagePath) || new Map();
    const cells = FULL_MATRIX.map((c) => {
      const r = rowMap.get(c.key);
      if (!r) return '-';
      if (r.verdict === 'FAIL') return `❌ FAIL (${r.fails.length})`;
      if (r.verdict === 'WARN') return `⚠️ WARN (${r.warns.length})`;
      return '✅ PASS';
    });
    lines.push(`| \`${pagePath}\` | ${cells.join(' | ')} |`);
  }
  lines.push('');

  // FAIL details
  lines.push('## 3. ❌ FAIL 상세 목록');
  lines.push('');
  const allFails = [];
  for (const r of report.results) {
    for (const f of r.fails) {
      allFails.push({ r, f });
    }
  }
  if (allFails.length === 0) {
    lines.push('발견된 FAIL 항목이 없습니다. 🎉');
  } else {
    lines.push('| URL | 뷰포트 | 언어 | 테마 | 규칙 | CSS 셀렉터 | 문제 상세 |');
    lines.push('| --- | --- | :---: | :---: | --- | --- | --- |');
    for (const { r, f } of allFails) {
      lines.push(
        `| \`${escapeMd(r.pagePath)}\` | \`${r.viewport}\` | \`${r.lang}\` | \`${r.theme}\` | \`${escapeMd(f.rule)}\` | \`${escapeMd(f.selector)}\` | ${escapeMd(f.detail)} |`
      );
    }
  }
  lines.push('');

  // WARN details
  lines.push('## 4. ⚠️ WARN 상세 목록');
  lines.push('');
  const allWarns = [];
  for (const r of report.results) {
    for (const w of r.warns) {
      allWarns.push({ r, w });
    }
  }
  if (allWarns.length === 0) {
    lines.push('발견된 WARN 항목이 없습니다.');
  } else {
    lines.push('| URL | 뷰포트 | 언어 | 테마 | 규칙 | CSS 셀렉터 | 문제 상세 |');
    lines.push('| --- | --- | :---: | :---: | --- | --- | --- |');
    for (const { r, w } of allWarns) {
      lines.push(
        `| \`${escapeMd(r.pagePath)}\` | \`${r.viewport}\` | \`${r.lang}\` | \`${r.theme}\` | \`${escapeMd(w.rule)}\` | \`${escapeMd(w.selector)}\` | ${escapeMd(w.detail)} |`
      );
    }
  }
  lines.push('');

  // Screenshots summary
  const captured = report.results.filter((r) => r.screenshot);
  lines.push(`## 5. 저장된 스크린샷 (${captured.length}장)`);
  lines.push('');
  lines.push('아티팩트 `qa-report-and-screenshots` 내 `qa-artifacts/screenshots/`에서 확인할 수 있습니다.');
  lines.push('');

  return `${lines.join('\n')}\n`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  let serverHandle = null;
  let baseUrl = ENV_BASE_URL || 'https://satspulse.net';
  if (MODE === 'local') {
    serverHandle = await startStaticServer();
    baseUrl = serverHandle.baseUrl;
  }

  let browser = null;
  try {
    const pages = await collectPagePaths(baseUrl);
    if (pages.length === 0) {
      throw new Error('No pages matched sitemap.xml / QA_PAGES filter.');
    }

    console.log(`[QA] Mode=${MODE} BaseURL=${baseUrl} Strict=${STRICT} Pages=${pages.length}`);

    const chromium = await loadPlaywright();
    browser = await chromium.launch({ headless: true });

    const results = [];
    for (const pagePath of pages) {
      for (const combo of FULL_MATRIX) {
        const res = await runSingleCheck(browser, baseUrl, pagePath, combo);
        results.push(res);
        const icon = res.verdict === 'FAIL' ? 'FAIL' : res.verdict === 'WARN' ? 'WARN' : 'PASS';
        console.log(
          `[QA] ${icon.padEnd(4)} ${pagePath} [${combo.key}] fail=${res.fails.length} warn=${res.warns.length}`
        );
      }
    }

    const summary = {
      totalChecks: results.length,
      passChecks: results.filter((r) => r.verdict === 'PASS').length,
      warnChecks: results.filter((r) => r.verdict === 'WARN').length,
      failChecks: results.filter((r) => r.verdict === 'FAIL').length,
      totalFails: results.reduce((acc, r) => acc + r.fails.length, 0),
      totalWarns: results.reduce((acc, r) => acc + r.warns.length, 0),
    };

    const report = {
      timestamp: new Date().toISOString(),
      mode: MODE,
      baseUrl,
      strict: STRICT,
      pages,
      summary,
      results,
    };

    const jsonPath = path.join(OUT_DIR, 'qa-report.json');
    const mdPath = path.join(OUT_DIR, 'qa-report.md');
    const mdContent = buildMarkdownReport(report);

    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
    fs.writeFileSync(mdPath, mdContent, 'utf8');

    const stepSummaryPath = process.env.GITHUB_STEP_SUMMARY;
    if (stepSummaryPath) {
      fs.appendFileSync(stepSummaryPath, mdContent, 'utf8');
    }

    console.log(
      `[QA] Done. PASS=${summary.passChecks} WARN=${summary.warnChecks} FAIL=${summary.failChecks} (totalFails=${summary.totalFails}, totalWarns=${summary.totalWarns})`
    );
    console.log(`[QA] Reports saved to ${OUT_DIR}`);

    if (STRICT && summary.totalFails > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (serverHandle) {
      await new Promise((resolve) => serverHandle.server.close(() => resolve()));
    }
  }
}

main().catch((err) => {
  console.error('[QA] Fatal error:', err);
  process.exit(1);
});
