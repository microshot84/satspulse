#!/usr/bin/env node
/**
 * SatsPulse BI Method A Guide Hero Image Composition CLI
 *
 * Converts raw illustrations (assets/guides/raw/*.{png,jpg,jpeg,webp}) into
 * production 1600x900 WebP assets (assets/guides/*.webp) with:
 *   1) Bottom-right watermark area soft dark-navy radial fade masking
 *   2) Bottom-right SatsPulse dark-glass capsule BI badge (x=1358, y=818, 214x54, rx=27)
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
import { pathToFileURL } from 'node:url';

const TARGET_WIDTH = 1600;
const TARGET_HEIGHT = 900;
const WEBP_QUALITY = 86;
const WEBP_EFFORT = 5;
const TOOLS_DIR = '/tmp/sp-img-tools';
const SUPPORTED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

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
    <linearGradient id="pulseBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7931A"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
    <filter id="pillShadow" x="-10%" y="-20%" width="125%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.42"/>
    </filter>
  </defs>

  <!-- Watermark suppression vignette -->
  <rect x="1280" y="640" width="320" height="260" fill="url(#wmMask)"/>

  <!-- SatsPulse BI Method A Capsule Badge (x=1358, y=818, 214x54, rx=27) -->
  <g filter="url(#pillShadow)">
    <rect x="1358" y="818" width="214" height="54" rx="27" fill="url(#pillBg)" stroke="rgba(247,147,26,0.35)" stroke-width="1.5"/>
    <rect x="1369" y="828" width="34" height="34" rx="10" fill="url(#pulseBg)"/>
    <polyline points="1374,845 1380,845 1383.5,836.5 1388.5,853.5 1392.5,841.5 1395.5,845 1398,845" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="1413" y="853" font-family="Inter, 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.4">
      <tspan fill="#FFFFFF">Sats</tspan><tspan fill="#F7931A">Pulse</tspan>
    </text>
  </g>
</svg>`);
}

export async function composeGuideImage(sharp, inputPath, outputPath) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const overlaySvg = buildBiOverlaySvg();

  await sharp(inputPath)
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { fit: 'cover', position: 'centre' })
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
    .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  const meta = await sharp(outputPath).metadata();
  return {
    outputPath,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    bytes: stat.size,
    kb: (stat.size / 1024).toFixed(1),
  };
}

async function runSelfTest() {
  const sharp = ensureSharp();
  const tmpDir = '/tmp/sp-bi-selftest';
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const samplePng = path.join(tmpDir, 'sample-dark-navy.png');
  const sampleWebp = path.join(tmpDir, 'sample-dark-navy.webp');

  try {
    // Generate synthetic 16:9 dark-navy PNG with a mock bottom-right watermark mark
    const synthSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0B1120"/>
          <stop offset="50%" stop-color="#111C33"/>
          <stop offset="100%" stop-color="#0B0E14"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#bg)"/>
      <circle cx="800" cy="450" r="220" fill="#F7931A" fill-opacity="0.14"/>
      <circle cx="800" cy="450" r="110" fill="none" stroke="#F7931A" stroke-width="6" stroke-opacity="0.65"/>
      <path d="M1535 835 L1545 855 L1565 865 L1545 875 L1535 895 L1525 875 L1505 865 L1525 855 Z" fill="#FFFFFF" fill-opacity="0.7"/>
    </svg>`);
    await sharp(synthSvg).png().toFile(samplePng);

    const res = await composeGuideImage(sharp, samplePng, sampleWebp);

    // Verify RIFF/WEBP binary header
    const fd = fs.openSync(sampleWebp, 'r');
    const hdr = Buffer.alloc(12);
    fs.readSync(fd, hdr, 0, 12, 0);
    fs.closeSync(fd);
    const riff = hdr.subarray(0, 4).toString('ascii');
    const webp = hdr.subarray(8, 12).toString('ascii');

    if (riff !== 'RIFF' || webp !== 'WEBP') {
      throw new Error(`Invalid WebP header: ${riff}/${webp}`);
    }
    if (res.width !== TARGET_WIDTH || res.height !== TARGET_HEIGHT) {
      throw new Error(`Unexpected dimensions: ${res.width}x${res.height}`);
    }
    if (res.bytes < 1024) {
      throw new Error(`Output WebP unexpectedly small: ${res.bytes} bytes`);
    }

    console.log(`[bi-compose] Self-test output: ${res.width}x${res.height} ${res.format.toUpperCase()} (${res.kb} KB, header=${riff}/${webp})`);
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
    console.log(`  - ${file} -> ${path.relative(process.cwd(), dst)} (${res.width}x${res.height}, ${res.kb} KB)`);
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
