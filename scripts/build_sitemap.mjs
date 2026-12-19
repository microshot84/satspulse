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

  // 1. Root homepage
  addUrl('/', today, 'hourly', '1.0');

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

  // 3. Briefings hub & individual briefing permalink pages
  const briefingsData = readJsonSafe('data/briefings.json', { briefings: [] });
  const briefings = Array.isArray(briefingsData.briefings) ? briefingsData.briefings : [];
  if (fileExists('briefings/index.html')) {
    const latestBriefingDate = briefings[0]?.date || briefingsData.updatedAt || today;
    addUrl('/briefings/', latestBriefingDate, 'daily', '0.8');
  }
  for (const b of briefings) {
    const slug = (b.slug || '').trim();
    if (!slug) continue;
    if (fileExists(`briefings/${slug}/index.html`)) {
      addUrl(`/briefings/${slug}/`, b.date || b.publishedAt || today, 'monthly', '0.7');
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
