import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = 'https://satspulse.net';
const ROOT_DIR = process.cwd();

function readJsonSafe(relPath, fallback) {
  try {
    const raw = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT_DIR, relPath));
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

const STATIC_CORE_URLS = [
  { path: '/', changefreq: 'hourly', priority: '1.0' },
  { path: '/about/', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
];

const EVERGREEN_SECTIONS = [
  { dir: 'guides', hubChangefreq: 'weekly', hubPriority: '0.85', itemChangefreq: 'monthly', itemPriority: '0.8' },
  { dir: 'kimchi-premium', hubChangefreq: 'daily', hubPriority: '0.85', itemChangefreq: 'weekly', itemPriority: '0.8' },
  { dir: 'tools', hubChangefreq: 'weekly', hubPriority: '0.85', itemChangefreq: 'monthly', itemPriority: '0.8' },
];

function getFileMtimeDate(relPath, fallback) {
  try {
    const stat = fs.statSync(path.join(ROOT_DIR, relPath));
    return stat.mtime.toISOString().slice(0, 10);
  } catch {
    return fallback;
  }
}

export function buildSitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [];
  const seen = new Set();

  function addUrl(locPath, lastmod, changefreq, priority) {
    const loc = `${SITE_URL}${locPath.startsWith('/') ? locPath : '/' + locPath}`;
    if (seen.has(loc)) return;
    seen.add(loc);
    urls.push({ loc, lastmod: toIsoDate(lastmod || today), changefreq, priority });
  }

  // 1. Core static pages (root, about, privacy)
  for (const page of STATIC_CORE_URLS) {
    addUrl(page.path, today, page.changefreq, page.priority);
  }

  // 2. Weekly hub & individual weekly permalink pages
  const weeklyData = readJsonSafe('data/weekly.json', { reports: [] });
  const reports = Array.isArray(weeklyData.reports) ? weeklyData.reports : [];
  if (fileExists('weekly/index.html')) {
    const latestWeeklyDate = reports[0]?.publishedAt || weeklyData.updatedAt || today;
    addUrl('/weekly/', latestWeeklyDate, 'weekly', '0.9');
  }
  for (const w of reports) {
    const slug = (w.slug || w.weekId || '').trim();
    if (!slug) continue;
    if (fileExists(`weekly/${slug}/index.html`)) {
      addUrl(`/weekly/${slug}/`, w.publishedAt || today, 'monthly', '0.85');
    }
  }

  // 3. Briefings hub only (individual /briefings/<slug>/ pages are noindex and excluded)
  const briefingsData = readJsonSafe('data/briefings.json', { briefings: [] });
  const briefings = Array.isArray(briefingsData.briefings) ? briefingsData.briefings : [];
  if (fileExists('briefings/index.html')) {
    const latestBriefingDate = briefings[0]?.date || briefingsData.updatedAt || today;
    addUrl('/briefings/', latestBriefingDate, 'daily', '0.8');
  }

  // 4. Evergreen sections (/guides/, /kimchi-premium/, /tools/ and their subpages when present)
  for (const sec of EVERGREEN_SECTIONS) {
    const hubRel = `${sec.dir}/index.html`;
    if (fileExists(hubRel)) {
      addUrl(`/${sec.dir}/`, getFileMtimeDate(hubRel, today), sec.hubChangefreq, sec.hubPriority);
    }
    const secAbs = path.join(ROOT_DIR, sec.dir);
    if (!fs.existsSync(secAbs) || !fs.statSync(secAbs).isDirectory()) continue;
    const entries = fs.readdirSync(secAbs, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const itemRel = `${sec.dir}/${entry.name}/index.html`;
      if (fileExists(itemRel)) {
        addUrl(`/${sec.dir}/${entry.name}/`, getFileMtimeDate(itemRel, today), sec.itemChangefreq, sec.itemPriority);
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

  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap.xml'), xml, 'utf8');
  console.log(`[sitemap] Updated sitemap.xml with ${urls.length} URLs.`);
  return urls.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  buildSitemap();
}
