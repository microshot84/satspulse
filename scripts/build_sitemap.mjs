import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = 'https://satspulse.net';

function readJsonSafe(rootDir, relPath, fallback) {
  try {
    const raw = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function fileExists(rootDir, relPath) {
  return fs.existsSync(path.join(rootDir, relPath));
}

function hasNoindexMeta(rootDir, relPath) {
  try {
    const html = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
    const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
    for (const tag of metaTags) {
      if (!/\bname\s*=\s*["'](?:robots|googlebot)["']/i.test(tag)) continue;
      const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
      if (contentMatch && /\bnoindex\b/i.test(contentMatch[1])) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

function isIndexableHtml(rootDir, relPath) {
  return fileExists(rootDir, relPath) && !hasNoindexMeta(rootDir, relPath);
}

function normalizeLocPath(locPath) {
  let p = String(locPath || '/').trim();
  if (!p.startsWith('/')) p = '/' + p;
  p = p.replace(/\/{2,}/g, '/');
  if (p !== '/' && !p.endsWith('/')) p += '/';
  return p;
}

function toIsoDate(val) {
  if (!val) return new Date().toISOString().slice(0, 10);
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

function escXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Core static pages (never capped)
const STATIC_CORE_URLS = [
  { path: '/', relFile: 'index.html', changefreq: 'hourly', priority: '1.0' },
  { path: '/about/', relFile: 'about/index.html', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy/', relFile: 'privacy/index.html', changefreq: 'yearly', priority: '0.5' },
];

// Evergreen & tool sections auto-discovered from disk (never capped; only included when index.html exists and is not noindex)
const EVERGREEN_SECTIONS = [
  { dir: 'kimchi-premium', hubChangefreq: 'daily', hubPriority: '0.9', itemChangefreq: 'weekly', itemPriority: '0.85' },
  { dir: 'tools', hubChangefreq: 'weekly', hubPriority: '0.85', itemChangefreq: 'monthly', itemPriority: '0.9' },
  { dir: 'guides', hubChangefreq: 'weekly', hubPriority: '0.9', itemChangefreq: 'monthly', itemPriority: '0.85' },
];

function getFileMtimeDate(rootDir, relPath, fallback) {
  try {
    const stat = fs.statSync(path.join(rootDir, relPath));
    return stat.mtime.toISOString().slice(0, 10);
  } catch {
    return fallback;
  }
}

export function buildSitemap({ rootDir = process.cwd() } = {}) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  const seen = new Set();

  function addUrl(locPath, lastmod, changefreq, priority) {
    const normalizedPath = normalizeLocPath(locPath);
    // Individual 6-hour briefings (/briefings/<slug>/) are noindex, follow and must NEVER be included in sitemap.xml
    if (/^\/briefings\/.+/.test(normalizedPath)) return;
    const loc = `${SITE_URL}${normalizedPath}`;
    if (seen.has(loc)) return;
    seen.add(loc);
    urls.push({ loc, lastmod: toIsoDate(lastmod || today), changefreq, priority });
  }

  // 1. Core static pages (root, about, privacy) — no item cap
  for (const page of STATIC_CORE_URLS) {
    if (isIndexableHtml(rootDir, page.relFile)) {
      addUrl(page.path, getFileMtimeDate(rootDir, page.relFile, today), page.changefreq, page.priority);
    }
  }

  // 2. Weekly hub & all individual weekly permalink pages — no item cap
  const weeklyData = readJsonSafe(rootDir, 'data/weekly.json', { reports: [] });
  const reports = Array.isArray(weeklyData.reports) ? weeklyData.reports : [];
  if (isIndexableHtml(rootDir, 'weekly/index.html')) {
    const latestWeeklyDate = reports[0]?.publishedAt || weeklyData.updatedAt || getFileMtimeDate(rootDir, 'weekly/index.html', today);
    addUrl('/weekly/', latestWeeklyDate, 'weekly', '0.8');
  }
  for (const w of reports) {
    const slug = (w.slug || w.weekId || '').trim();
    if (!slug) continue;
    const relFile = `weekly/${slug}/index.html`;
    if (isIndexableHtml(rootDir, relFile)) {
      addUrl(`/weekly/${slug}/`, w.publishedAt || getFileMtimeDate(rootDir, relFile, today), 'monthly', '0.8');
    }
  }

  // 3. Briefings hub only (individual /briefings/<slug>/ pages are noindex and strictly excluded)
  const briefingsData = readJsonSafe(rootDir, 'data/briefings.json', { briefings: [] });
  const briefings = Array.isArray(briefingsData.briefings) ? briefingsData.briefings : [];
  if (isIndexableHtml(rootDir, 'briefings/index.html')) {
    const latestBriefingDate = briefings[0]?.date || briefingsData.updatedAt || getFileMtimeDate(rootDir, 'briefings/index.html', today);
    addUrl('/briefings/', latestBriefingDate, 'daily', '0.6');
  }

  // 4. Evergreen sections (/kimchi-premium/, /tools/<slug>/, /guides/, /guides/<slug>/) — no item cap, disk-verified & non-noindex only
  for (const sec of EVERGREEN_SECTIONS) {
    const hubRel = `${sec.dir}/index.html`;
    if (isIndexableHtml(rootDir, hubRel)) {
      addUrl(`/${sec.dir}/`, getFileMtimeDate(rootDir, hubRel, today), sec.hubChangefreq, sec.hubPriority);
    }
    const secAbs = path.join(rootDir, sec.dir);
    if (!fs.existsSync(secAbs) || !fs.statSync(secAbs).isDirectory()) continue;
    const entries = fs.readdirSync(secAbs, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const itemRel = `${sec.dir}/${entry.name}/index.html`;
      if (isIndexableHtml(rootDir, itemRel)) {
        addUrl(`/${sec.dir}/${entry.name}/`, getFileMtimeDate(rootDir, itemRel, today), sec.itemChangefreq, sec.itemPriority);
      }
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => [
      '  <url>',
      `    <loc>${escXml(u.loc)}</loc>`,
      `    <lastmod>${escXml(u.lastmod)}</lastmod>`,
      `    <changefreq>${escXml(u.changefreq)}</changefreq>`,
      `    <priority>${escXml(u.priority)}</priority>`,
      '  </url>',
    ].join('\n')),
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), xml, 'utf8');
  console.log(`[sitemap] Updated sitemap.xml with ${urls.length} URLs.`);
  return urls.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildSitemap();
}
