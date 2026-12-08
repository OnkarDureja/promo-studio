// 3-image transition post (e.g. a then-and-now story): images crossfade with a year and a line each.
// Usage: node transition.mjs "<project>" --brand <kit-id> [--out exports/name.mp4] [--size portrait|square|story]
// Project folder needs transition.json and the images (paths relative to the project).
// transition.json: { "title": "optional top line", "images": ["raw/a.jpg","raw/b.jpg","raw/c.jpg"],
//   "labels": [{"year":"2012","text":"Pehla idea"},{"year":"2019","text":"Pehla version"},{"year":"2026","text":"Naya update"}], "seconds_each": 3 }
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { ENGINE, ff } from './lib.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const proj = path.resolve(argv[0] || '');
const kitId = flag('--brand');
const sizeName = flag('--size', 'portrait');
const SIZES = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
if (!fs.existsSync(path.join(proj, 'transition.json')) || !kitId || !SIZES[sizeName]) {
  console.error('Usage: node transition.mjs "<project>" --brand <kit-id> [--out exports/x.mp4] [--size portrait|square|story]\nThe project needs transition.json.');
  process.exit(1);
}
const [W, H] = SIZES[sizeName];
const kit = JSON.parse(fs.readFileSync(path.join(ENGINE, 'brands', kitId, 'kit', 'brand.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(proj, 'transition.json'), 'utf8'));
const images = cfg.images || [];
const labels = cfg.labels || [];
if (images.length < 2 || images.length > 5) throw new Error('transition.json needs 2 to 5 images');
if (labels.length !== images.length) throw new Error('labels must match images one to one');
for (const im of images) if (!fs.existsSync(path.join(proj, im))) throw new Error(`image missing: ${im}`);

const secs = cfg.seconds_each || 3, XF = 0.7, FPS = 30;
const build = path.join(proj, '_build_transition'); fs.mkdirSync(build, { recursive: true });
const outRel = flag('--out', `exports/transition-${sizeName}.mp4`);
const out = path.join(proj, outRel); fs.mkdirSync(path.dirname(out), { recursive: true });
const c = kit.colors || {};
const FONT = 'Arial, Helvetica, sans-serif';

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function overlay(i) {
  const cv = createCanvas(W, H), ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.82)');
  ctx.fillStyle = g; ctx.fillRect(0, H * 0.45, W, H * 0.55);
  const pad = 70; ctx.textBaseline = 'alphabetic';
  ctx.font = `bold 150px ${FONT}`; ctx.fillStyle = c.primary || '#E4572E'; ctx.fillText(labels[i].year || '', pad, H - 300);
  ctx.font = `bold 56px ${FONT}`; ctx.fillStyle = '#FFFFFF';
  wrap(ctx, labels[i].text || '', W - pad * 2).slice(0, 2).forEach((l, k) => ctx.fillText(l, pad, H - 220 + k * 68));
  ctx.font = `600 34px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,0.85)'; if (kit.handle) ctx.fillText(`@${String(kit.handle).replace(/^@/, '')}`, pad, H - 60);
  if (cfg.title && i === 0) { ctx.font = `bold 64px ${FONT}`; ctx.fillStyle = '#FFFFFF'; wrap(ctx, cfg.title, W - pad * 2).slice(0, 2).forEach((l, k) => ctx.fillText(l, pad, 150 + k * 78)); }
  const f = path.join(build, `ov${i}.png`); fs.writeFileSync(f, cv.toBuffer('image/png')); return f;
}

// Zoom canvas must be a whole even number, else scale rounds below the crop size and FFmpeg fails.
const ZW = Math.ceil((W * 1.12) / 2) * 2, ZH = Math.ceil((H * 1.12) / 2) * 2;
const segs = [];
for (let i = 0; i < images.length; i++) {
  const seg = path.join(build, `seg${i}.mp4`), d = secs + XF;
  ff(['-loop', 1, '-t', d, '-i', path.join(proj, images[i]), '-loop', 1, '-t', d, '-i', overlay(i),
    '-filter_complex', `[0:v]scale=${ZW}:${ZH}:force_original_aspect_ratio=increase,crop=${ZW}:${ZH},zoompan=z='1.0+0.1*on/${d * FPS}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s=${W}x${H}:fps=${FPS}[bg];[bg][1:v]overlay=0:0:format=auto,format=yuv420p[v]`,
    '-map', '[v]', '-r', FPS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 18, seg]);
  segs.push(seg);
}
let chain = '', last = '[0:v]', t = secs;
for (let i = 1; i < segs.length; i++) { const tag = i === segs.length - 1 ? '[vout]' : `[x${i}]`; chain += `${last}[${i}:v]xfade=transition=fade:duration=${XF}:offset=${t}${tag};`; last = tag; t += secs; }
ff([...segs.flatMap((s) => ['-i', s]), '-filter_complex', chain.slice(0, -1), '-map', '[vout]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 18, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
console.log(`transition ${W}x${H}, ${images.length} images, ~${(secs * images.length).toFixed(1)}s -> ${out}`);
