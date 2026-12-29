#!/usr/bin/env node
/**
 * SatsPulse BI Method A Guide Hero Image Composition CLI
 *
 * Converts raw illustrations (assets/guides/raw/*.{png,jpg,jpeg,webp}) into
 * production 1600x900 WebP assets (assets/guides/*.webp) with:
 *   1) Bottom-right watermark area soft dark-navy radial fade masking
 *   2) Bottom-right SatsPulse dark-glass capsule BI badge (x=1384, y=820, 188x52, rx=26) with official brand-icon-dark.png
 *
 * Zero repository root dependencies: `sharp` is loaded from /tmp/sp-img-tools
 * (auto-installed into /tmp/sp-img-tools if missing).
 *
 * Usage:
 *   node scripts/compose_guide_images.mjs
 *   node scripts/compose_guide_images.mjs --in assets/guides/raw --out assets/guides
 *   node scripts/compose_guide_images.mjs --self-test
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TARGET_WIDTH = 1600;
const TARGET_HEIGHT = 900;
const WEBP_QUALITY = 86;
const WEBP_EFFORT = 5;
const TOOLS_DIR = '/tmp/sp-img-tools';
const SUPPORTED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAND_ICON_DARK_PATH = path.resolve(SCRIPT_DIR, '..', 'brand-icon-dark.png');
const BRAND_ICON_LIGHT_PATH = path.resolve(SCRIPT_DIR, '..', 'brand-icon-light.png');

// Symmetrically fitted bottom-right BI capsule geometry:
// [padLeft 9] + [official icon 34] + [gap 10] + [SatsPulse ~117] + [padRight 18] = 188px
const MARGIN_RIGHT = 28;
const MARGIN_BOTTOM = 28;
const PILL_WIDTH = 188;
const PILL_HEIGHT = 52;
const PILL_RX = PILL_HEIGHT / 2;
const PILL_X = TARGET_WIDTH - MARGIN_RIGHT - PILL_WIDTH;   // 1384
const PILL_Y = TARGET_HEIGHT - MARGIN_BOTTOM - PILL_HEIGHT; // 820
const ICON_SIZE = 34;
const ICON_LEFT = PILL_X + 9;                              // 1393 (concentric with rx=26)
const ICON_TOP = PILL_Y + Math.round((PILL_HEIGHT - ICON_SIZE) / 2); // 829
const TEXT_X = ICON_LEFT + ICON_SIZE + 10;                 // 1437
const TEXT_Y = PILL_Y + Math.round(PILL_HEIGHT / 2) + 8;   // 854 (visually centered)

function ensureSharp() {
  const sharpPkgPath = path.join(TOOLS_DIR, 'node_modules', 'sharp', 'package.json');
  if (!fs.existsSync(sharpPkgPath)) {
    fs.mkdirSync(TOOLS_DIR, { recursive: true });
    console.log(`[bi-compose] Installing sharp into ${TOOLS_DIR} (repo root untouched)...`);
    execSync(`npm install --no-audit --no-fund --prefix "${TOOLS_DIR}" sharp`, {
      stdio: 'inherit',
      cwd: TOOLS_DIR,
    });
  }
  const req = createRequire(path.join(TOOLS_DIR, 'package.json'));
  return req('sharp');
}

export function detectImageTheme(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  return /-light$/i.test(base) ? 'light' : 'dark';
}

export function buildBiOverlaySvg(theme = 'dark') {
  if (theme === 'light') {
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TARGET_WIDTH}" height="${TARGET_HEIGHT}" viewBox="0 0 ${TARGET_WIDTH} ${TARGET_HEIGHT}">
  <defs>
    <!-- Soft pearl-white/alabaster radial fade over bottom-right watermark zone (x: 1340..1600, y: 710..900) -->
    <radialGradient id="wmMaskLight" cx="1515" cy="842" r="220" fx="1530" fy="852" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F8FAFC" stop-opacity="0.96"/>
      <stop offset="48%" stop-color="#F8FAFC" stop-opacity="0.80"/>
      <stop offset="78%" stop-color="#F8FAFC" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#F8FAFC" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pillBgLight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#F8FAFC" stop-opacity="0.94"/>
    </linearGradient>
    <filter id="pillShadowLight" x="-10%" y="-20%" width="125%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.14"/>
    </filter>
  </defs>

  <!-- Watermark suppression vignette (light pearl fade) -->
  <rect x="1280" y="640" width="320" height="260" fill="url(#wmMaskLight)"/>

  <!-- SatsPulse Official Light Frosted Glass BI Capsule Badge (${PILL_WIDTH}x${PILL_HEIGHT}, rx=${PILL_RX}, right=${MARGIN_RIGHT}, bottom=${MARGIN_BOTTOM}) -->
  <g filter="url(#pillShadowLight)">
    <rect x="${PILL_X}" y="${PILL_Y}" width="${PILL_WIDTH}" height="${PILL_HEIGHT}" rx="${PILL_RX}" fill="url(#pillBgLight)" stroke="rgba(15,23,42,0.14)" stroke-width="1.5"/>
    <text x="${TEXT_X}" y="${TEXT_Y}" font-family="Inter, 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.4">
      <tspan fill="#0F172A">Sats</tspan><tspan fill="#F7931A">Pulse</tspan>
    </text>
  </g>
</svg>`);
  }

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${TARGET_WIDTH}" height="${TARGET_HEIGHT}" viewBox="0 0 ${TARGET_WIDTH} ${TARGET_HEIGHT}">
  <defs>
    <!-- Soft dark-navy radial fade over bottom-right watermark zone (x: 1340..1600, y: 710..900) -->
    <radialGradient id="wmMask" cx="1515" cy="842" r="220" fx="1530" fy="852" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B0E14" stop-opacity="0.96"/>
      <stop offset="48%" stop-color="#0B0E14" stop-opacity="0.78"/>
      <stop offset="78%" stop-color="#0B0E14" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#0B0E14" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pillBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#131822" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#0B0E14" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="pillShadow" x="-10%" y="-20%" width="125%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.42"/>
    </filter>
  </defs>

  <!-- Watermark suppression vignette -->
  <rect x="1280" y="640" width="320" height="260" fill="url(#wmMask)"/>

  <!-- SatsPulse Official BI Capsule Badge (${PILL_WIDTH}x${PILL_HEIGHT}, rx=${PILL_RX}, right=${MARGIN_RIGHT}, bottom=${MARGIN_BOTTOM}) -->
  <g filter="url(#pillShadow)">
    <rect x="${PILL_X}" y="${PILL_Y}" width="${PILL_WIDTH}" height="${PILL_HEIGHT}" rx="${PILL_RX}" fill="url(#pillBg)" stroke="rgba(247,147,26,0.35)" stroke-width="1.5"/>
    <text x="${TEXT_X}" y="${TEXT_Y}" font-family="Inter, 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.4">
      <tspan fill="#FFFFFF">Sats</tspan><tspan fill="#F7931A">Pulse</tspan>
    </text>
  </g>
</svg>`);
}

export async function buildOfficialBiIconBuffer(sharp, theme = 'dark') {
  const iconPath = theme === 'light' ? BRAND_ICON_LIGHT_PATH : BRAND_ICON_DARK_PATH;
  if (!fs.existsSync(iconPath)) {
    throw new Error(`Official SatsPulse ${theme} BI icon not found at ${iconPath}`);
  }
  const circleMask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 ${ICON_SIZE} ${ICON_SIZE}">
      <circle cx="${ICON_SIZE / 2}" cy="${ICON_SIZE / 2}" r="${ICON_SIZE / 2}" fill="#FFFFFF"/>
    </svg>`
  );
  return sharp(iconPath)
    .resize(ICON_SIZE, ICON_SIZE, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

export async function composeGuideImage(sharp, inputPath, outputPath, explicitTheme) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const theme = explicitTheme || detectImageTheme(inputPath);
  const overlaySvg = buildBiOverlaySvg(theme);
  const brandIconBuf = await buildOfficialBiIconBuffer(sharp, theme);

  await sharp(inputPath)
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { fit: 'cover', position: 'centre' })
    .composite([
      { input: overlaySvg, top: 0, left: 0 },
      { input: brandIconBuf, top: ICON_TOP, left: ICON_LEFT },
    ])
    .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
    .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  const meta = await sharp(outputPath).metadata();
  return {
    outputPath,
    theme,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    bytes: stat.size,
    kb: (stat.size / 1024).toFixed(1),
  };
}

function verifyWebpFile(filePath, res) {
  const fd = fs.openSync(filePath, 'r');
  const hdr = Buffer.alloc(12);
  fs.readSync(fd, hdr, 0, 12, 0);
  fs.closeSync(fd);
  const riff = hdr.subarray(0, 4).toString('ascii');
  const webp = hdr.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    throw new Error(`Invalid WebP header for ${filePath}: ${riff}/${webp}`);
  }
  if (res.width !== TARGET_WIDTH || res.height !== TARGET_HEIGHT) {
    throw new Error(`Unexpected dimensions for ${filePath}: ${res.width}x${res.height}`);
  }
  if (res.bytes < 1024) {
    throw new Error(`Output WebP unexpectedly small for ${filePath}: ${res.bytes} bytes`);
  }
  return { riff, webp };
}

async function runSelfTest() {
  const sharp = ensureSharp();
  const tmpDir = '/tmp/sp-bi-selftest';
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const sampleDarkPng = path.join(tmpDir, 'sample-dark-navy.png');
  const sampleDarkWebp = path.join(tmpDir, 'sample-dark-navy.webp');
  const sampleLightPng = path.join(tmpDir, 'sample-pearl-light.png');
  const sampleLightWebp = path.join(tmpDir, 'sample-pearl-light.webp');

  try {
    // 1) Synthetic 16:9 dark-navy PNG with a mock bottom-right watermark
    const synthDarkSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="bgDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0B1120"/>
          <stop offset="50%" stop-color="#111C33"/>
          <stop offset="100%" stop-color="#0B0E14"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#bgDark)"/>
      <circle cx="800" cy="450" r="220" fill="#F7931A" fill-opacity="0.14"/>
      <circle cx="800" cy="450" r="110" fill="none" stroke="#F7931A" stroke-width="6" stroke-opacity="0.65"/>
      <path d="M1535 835 L1545 855 L1565 865 L1545 875 L1535 895 L1525 875 L1505 865 L1525 855 Z" fill="#FFFFFF" fill-opacity="0.7"/>
    </svg>`);
    await sharp(synthDarkSvg).png().toFile(sampleDarkPng);

    // 2) Synthetic 16:9 light pearl PNG with a mock bottom-right watermark
    const synthLightSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="bgLight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="50%" stop-color="#F8FAFC"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#bgLight)"/>
      <circle cx="800" cy="450" r="220" fill="#F7931A" fill-opacity="0.12"/>
      <circle cx="800" cy="450" r="110" fill="none" stroke="#F7931A" stroke-width="6" stroke-opacity="0.75"/>
      <path d="M1535 835 L1545 855 L1565 865 L1545 875 L1535 895 L1525 875 L1505 865 L1525 855 Z" fill="#64748B" fill-opacity="0.5"/>
    </svg>`);
    await sharp(synthLightSvg).png().toFile(sampleLightPng);

    const resDark = await composeGuideImage(sharp, sampleDarkPng, sampleDarkWebp);
    const hdrDark = verifyWebpFile(sampleDarkWebp, resDark);
    if (resDark.theme !== 'dark') throw new Error(`Expected dark theme, got ${resDark.theme}`);
    console.log(`[bi-compose] Self-test (dark):  ${resDark.width}x${resDark.height} ${resDark.format.toUpperCase()} (${resDark.kb} KB, header=${hdrDark.riff}/${hdrDark.webp})`);

    const resLight = await composeGuideImage(sharp, sampleLightPng, sampleLightWebp);
    const hdrLight = verifyWebpFile(sampleLightWebp, resLight);
    if (resLight.theme !== 'light') throw new Error(`Expected light theme, got ${resLight.theme}`);
    console.log(`[bi-compose] Self-test (light): ${resLight.width}x${resLight.height} ${resLight.format.toUpperCase()} (${resLight.kb} KB, header=${hdrLight.riff}/${hdrLight.webp})`);

    console.log('BI_COMPOSE_SELFTEST_OK');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function runBatch(inDir, outDir) {
  if (!fs.existsSync(inDir)) {
    console.log(`[bi-compose] Input directory not found (${inDir}); nothing to process.`);
    return;
  }
  const files = fs.readdirSync(inDir)
    .filter((f) => SUPPORTED_EXTS.has(path.extname(f).toLowerCase()))
    .sort();
  if (!files.length) {
    console.log(`[bi-compose] No supported images found in ${inDir}.`);
    return;
  }

  const sharp = ensureSharp();
  fs.mkdirSync(outDir, { recursive: true });
  console.log(`[bi-compose] Processing ${files.length} image(s): ${inDir} -> ${outDir}`);
  for (const file of files) {
    const src = path.join(inDir, file);
    const base = path.basename(file, path.extname(file));
    const dst = path.join(outDir, `${base}.webp`);
    const res = await composeGuideImage(sharp, src, dst);
    console.log(`  - [${res.theme}] ${file} -> ${path.relative(process.cwd(), dst)} (${res.width}x${res.height}, ${res.kb} KB)`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) {
    await runSelfTest();
    return;
  }
  const inIdx = args.indexOf('--in');
  const outIdx = args.indexOf('--out');
  const inDir = inIdx !== -1 && args[inIdx + 1] ? path.resolve(args[inIdx + 1]) : path.resolve(process.cwd(), 'assets/guides/raw');
  const outDir = outIdx !== -1 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : path.resolve(process.cwd(), 'assets/guides');
  await runBatch(inDir, outDir);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error('[bi-compose] ERROR:', err);
    process.exit(1);
  });
}
