#!/usr/bin/env node
// Render single-image posts (post, story, poster, LinkedIn image, thumbnail) with the system Chrome.
// Project folder: posts.json (+ optional photos, caption.txt). Output: exports/<slug>/NN-<type>-<size>.png
// Usage: node render-post.mjs "<project>" --brand demo-app [--only 2]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { postHtml, imageData, SIZES, TYPES } from './poster.mjs';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
if (!pos[0]) { console.error('Usage: node render-post.mjs "<project>" --brand <brand>'); process.exit(1); }
const dir = path.resolve(pos[0]);
const set = JSON.parse(fs.readFileSync(path.join(dir, 'posts.json'), 'utf8'));
const brandId = opt.brand || set.brand;
if (!brandId) { console.error('Brand missing: pass --brand or add "brand" to posts.json'); process.exit(1); }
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

// Validate everything before opening Chrome, so a typo fails fast with a plain message.
set.posts.forEach((p, i) => {
  if (!TYPES.includes(p.type)) throw new Error(`Post ${i + 1}: unknown type "${p.type}". Use ${TYPES.join(', ')}.`);
  p.size = p.size || (p.type === 'thumb' ? 'thumbnail' : 'portrait');
  if (!SIZES[p.size]) throw new Error(`Post ${i + 1}: unknown size "${p.size}". Use ${Object.keys(SIZES).join(', ')}.`);
});

const slug = set.slug || path.basename(dir);
const outDir = path.join(dir, 'exports', slug);
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] });
try {
  const page = await browser.newPage();
  for (let i = 0; i < set.posts.length; i++) {
    if (opt.only && Number(opt.only) !== i + 1) continue;
    const post = set.posts[i];
    const [W, H] = SIZES[post.size];
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    await page.setContent(postHtml({ post, size: post.size, brand, kit, handle: set.handle, image: imageData(dir, post.image) }), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(outDir, `${String(i + 1).padStart(2, '0')}-${post.type}-${post.size}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: W, height: H } });
    console.log(`post ${i + 1}/${set.posts.length} (${post.type}, ${post.size} ${W}x${H}) -> ${file}`);
  }
} finally {
  await browser.close();
}
if (fs.existsSync(path.join(dir, 'caption.txt'))) fs.copyFileSync(path.join(dir, 'caption.txt'), path.join(outDir, 'caption.txt'));
console.log(`done: ${outDir}`);
