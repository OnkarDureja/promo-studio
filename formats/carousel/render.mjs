#!/usr/bin/env node
// Render a carousel project to PNGs with the system Chrome (no Chrome download).
// Project folder: slides.json (+ optional caption.txt). Output: exports/<slug>/01.png ... and caption.txt copy.
// Usage: node render.mjs "<project>" --brand demo-app [--only 3]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { slideHtml, SLIDE_W, SLIDE_H } from './template.mjs';
import { imageData } from './poster.mjs';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
if (!pos[0]) { console.error('Usage: node render.mjs "<project>" --brand <brand>'); process.exit(1); }
const dir = path.resolve(pos[0]);
const deck = JSON.parse(fs.readFileSync(path.join(dir, 'slides.json'), 'utf8'));
const brandId = opt.brand || deck.brand;
if (!brandId) { console.error('Brand missing: pass --brand or add "brand" to slides.json'); process.exit(1); }
const kit = path.join(ENGINE, 'brands', brandId, 'kit');
const brand = JSON.parse(fs.readFileSync(path.join(kit, 'brand.json'), 'utf8'));

function chromePath() {
  const local = process.env.LOCALAPPDATA || '';
  const list = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(local, 'Google\\Chrome\\Application\\chrome.exe'),
    '/usr/bin/google-chrome', '/usr/bin/chromium',
  ].filter(Boolean);
  const hit = list.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('Google Chrome not found. Install Chrome or set CHROME_PATH.');
  return hit;
}

const slug = deck.slug || path.basename(dir);
const outDir = path.join(dir, 'exports', slug);
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: SLIDE_W, height: SLIDE_H, deviceScaleFactor: 1 });
  const count = deck.slides.length;
  for (let i = 0; i < count; i++) {
    if (opt.only && Number(opt.only) !== i + 1) continue;
    await page.setContent(slideHtml({ slide: { bg: deck.bg, bg2: deck.bg2, image_mode: deck.image_mode, dim: deck.dim, ...deck.slides[i] }, index: i, count, brand, kit, handle: deck.handle, image: imageData(dir, deck.slides[i].image ?? deck.image) }), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(outDir, `${String(i + 1).padStart(2, '0')}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: SLIDE_W, height: SLIDE_H } });
    console.log(`slide ${i + 1}/${count} (${deck.slides[i].type}) -> ${file}`);
  }
} finally {
  await browser.close();
}
if (fs.existsSync(path.join(dir, 'caption.txt'))) fs.copyFileSync(path.join(dir, 'caption.txt'), path.join(outDir, 'caption.txt'));
console.log(`done: ${outDir}`);
