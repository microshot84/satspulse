#!/usr/bin/env node
/**
 * SatsPulse BI Method A Guide Hero Image Composition CLI (Dark Single + Dual-Resolution)
 *
 * Converts dark raw illustrations (assets/guides/raw/guide-XX-*.{png,jpg,jpeg,webp}) into:
 *   1) Fullsize Article/OG WebP: assets/guides/guide-XX-*.webp (1600x900, quality 86)
 *      - Bottom-right watermark area soft dark-navy radial fade masking
 *      - Bottom-right SatsPulse dark-glass capsule BI badge (x=1384, y=820, 188x52, rx=26)
 *        with official brand-icon-dark.png
 *   2) Lightweight Hub Thumbnail WebP: assets/guides/thumbs/guide-XX-*.webp (800x450, quality 80)
 *      - Downscaled from the BI-composited 1600x900 image via lanczos3 kernel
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
const THUMB_WIDTH = 800;
const THUMB_HEIGHT = 450;
const WEBP_QUALITY = 86;
const THUMB_WEBP_QUALITY = 80;
const WEBP_EFFORT = 5;
const TOOLS_DIR = '/tmp/sp-img-tools';
const SUPPORTED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const BRAND_ICON_DARK_PATH = path.resolve(SCRIPT_DIR, '..', 'brand-icon-dark.png');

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

export function buildBiOverlaySvg() {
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

  <!-- SatsPulse Official Dark BI Capsule Badge (${PILL_WIDTH}x${PILL_HEIGHT}, rx=${PILL_RX}, right=${MARGIN_RIGHT}, bottom=${MARGIN_BOTTOM}) -->
  <g filter="url(#pillShadow)">
    <rect x="${PILL_X}" y="${PILL_Y}" width="${PILL_WIDTH}" height="${PILL_HEIGHT}" rx="${PILL_RX}" fill="url(#pillBg)" stroke="rgba(247,147,26,0.35)" stroke-width="1.5"/>
    <text x="${TEXT_X}" y="${TEXT_Y}" font-family="Inter, 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.4">
      <tspan fill="#FFFFFF">Sats</tspan><tspan fill="#F7931A">Pulse</tspan>
    </text>
  </g>
</svg>`);
}

export async function buildOfficialBiIconBuffer(sharp) {
  if (!fs.existsSync(BRAND_ICON_DARK_PATH)) {
    throw new Error(`Official SatsPulse dark BI icon not found at ${BRAND_ICON_DARK_PATH}`);
  }
  const circleMask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 ${ICON_SIZE} ${ICON_SIZE}">
      <circle cx="${ICON_SIZE / 2}" cy="${ICON_SIZE / 2}" r="${ICON_SIZE / 2}" fill="#FFFFFF"/>
    </svg>`
  );
  return sharp(BRAND_ICON_DARK_PATH)
    .resize(ICON_SIZE, ICON_SIZE, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .ensureAlpha()
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

export async function composeGuideImage(sharp, inputPath, outputPath, thumbPath) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  if (thumbPath) {
    fs.mkdirSync(path.dirname(thumbPath), { recursive: true });
  }
  const overlaySvg = buildBiOverlaySvg();
  const brandIconBuf = await buildOfficialBiIconBuffer(sharp);

  // 1) Compose 1600x900 lossless intermediate buffer with BI capsule
  const compositedPngBuf = await sharp(inputPath)
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { fit: 'cover', position: 'centre' })
    .composite([
      { input: overlaySvg, top: 0, left: 0 },
      { input: brandIconBuf, top: ICON_TOP, left: ICON_LEFT },
    ])
    .png()
    .toBuffer();

  // 2) Write 1600x900 Fullsize WebP (Article Hero & OG)
  await sharp(compositedPngBuf)
    .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
    .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  const meta = await sharp(outputPath).metadata();
  const result = {
    outputPath,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    bytes: stat.size,
    kb: (stat.size / 1024).toFixed(1),
    thumb: null,
  };

  // 3) Write 800x450 Lightweight Hub Thumbnail WebP (lanczos3 downscale from BI-composited buffer)
  if (thumbPath) {
    await sharp(compositedPngBuf)
      .resize(THUMB_WIDTH, THUMB_HEIGHT, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
      .webp({ quality: THUMB_WEBP_QUALITY, effort: WEBP_EFFORT })
      .toFile(thumbPath);

    const tStat = fs.statSync(thumbPath);
    const tMeta = await sharp(thumbPath).metadata();
    result.thumb = {
      outputPath: thumbPath,
      width: tMeta.width,
      height: tMeta.height,
      format: tMeta.format,
      bytes: tStat.size,
      kb: (tStat.size / 1024).toFixed(1),
    };
  }

  return result;
}

function verifyWebpFile(filePath, res, expectedW, expectedH) {
  const fd = fs.openSync(filePath, 'r');
  const hdr = Buffer.alloc(12);
  fs.readSync(fd, hdr, 0, 12, 0);
  fs.closeSync(fd);
  const riff = hdr.subarray(0, 4).toString('ascii');
  const webp = hdr.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    throw new Error(`Invalid WebP header for ${filePath}: ${riff}/${webp}`);
  }
  if (res.width !== expectedW || res.height !== expectedH) {
    throw new Error(`Unexpected dimensions for ${filePath}: ${res.width}x${res.height} (expected ${expectedW}x${expectedH})`);
  }
  if (res.bytes < 512) {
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
  const sampleThumbWebp = path.join(tmpDir, 'thumbs', 'sample-dark-navy.webp');

  try {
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

    const res = await composeGuideImage(sharp, sampleDarkPng, sampleDarkWebp, sampleThumbWebp);
    const hdrFull = verifyWebpFile(sampleDarkWebp, res, TARGET_WIDTH, TARGET_HEIGHT);
    const hdrThumb = verifyWebpFile(sampleThumbWebp, res.thumb, THUMB_WIDTH, THUMB_HEIGHT);

    console.log(`[bi-compose] Self-test (full):  ${res.width}x${res.height} ${res.format.toUpperCase()} (${res.kb} KB, header=${hdrFull.riff}/${hdrFull.webp})`);
    console.log(`[bi-compose] Self-test (thumb): ${res.thumb.width}x${res.thumb.height} ${res.thumb.format.toUpperCase()} (${res.thumb.kb} KB, header=${hdrThumb.riff}/${hdrThumb.webp})`);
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
    .filter((f) => SUPPORTED_EXTS.has(path.extname(f).toLowerCase()) && !/-light\.[^.]+$/i.test(f))
    .sort();
  if (!files.length) {
    console.log(`[bi-compose] No supported dark images found in ${inDir}.`);
    return;
  }

  const sharp = ensureSharp();
  const thumbDir = path.join(outDir, 'thumbs');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(thumbDir, { recursive: true });
  console.log(`[bi-compose] Processing ${files.length} dark image(s): ${inDir} -> ${outDir} (+ thumbs/)`);

  let totalFullBytes = 0;
  let totalThumbBytes = 0;
  for (const file of files) {
    const src = path.join(inDir, file);
    const base = path.basename(file, path.extname(file));
    const dst = path.join(outDir, `${base}.webp`);
    const dstThumb = path.join(thumbDir, `${base}.webp`);
    const res = await composeGuideImage(sharp, src, dst, dstThumb);
    totalFullBytes += res.bytes;
    totalThumbBytes += res.thumb.bytes;
    const savedPct = ((1 - res.thumb.bytes / res.bytes) * 100).toFixed(1);
    console.log(
      `  - ${file} -> full ${res.width}x${res.height} (${res.kb} KB) | thumb ${res.thumb.width}x${res.thumb.height} (${res.thumb.kb} KB, -${savedPct}%)`
    );
  }
  const totalSaved = ((1 - totalThumbBytes / totalFullBytes) * 100).toFixed(1);
  console.log(
    `[bi-compose] Totals (${files.length} guides): full ${(totalFullBytes / 1024).toFixed(1)} KB -> thumbs ${(totalThumbBytes / 1024).toFixed(1)} KB (-${totalSaved}%)`
  );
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
