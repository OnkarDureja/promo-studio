// Data visual: a bar chart as a PNG and as a short animated clip (bars grow, numbers count up).
// The clip can be used as a scene clip in faceless-explainer or as story media in split-story.
// Usage: node chart.mjs "<project>" --brand <kit-id> [--out exports/name] [--size portrait|square|story]
// Project needs chart.json: { "title":"...", "unit":"%", "items":[{"label":"A","value":42},{"label":"B","value":17}],
//   "highlight":0, "source":"Author, Journal, Year", "seconds":4 }
// A chart without "source" is refused: every number needs a source (script-guide rule).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createCanvas } from '@napi-rs/canvas';
import { ENGINE } from './lib.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const proj = path.resolve(argv[0] || ''), kitId = flag('--brand'), sizeName = flag('--size', 'story');
const SIZES = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
if (!fs.existsSync(path.join(proj, 'chart.json')) || !kitId || !SIZES[sizeName]) {
  console.error('Usage: node chart.mjs "<project>" --brand <kit-id> [--out exports/name] [--size portrait|square|story]\nThe project needs chart.json.');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.join(proj, 'chart.json'), 'utf8'));
if (!cfg.source || !String(cfg.source).trim()) throw new Error('chart.json has no "source". No source, no number: get the source or use a safer line.');
const items = cfg.items || [];
if (items.length < 2 || items.length > 7) throw new Error('chart.json needs 2 to 7 items');
if (items.some((i) => !Number.isFinite(i.value) || i.value < 0)) throw new Error('every item needs a numeric value >= 0');
const kit = JSON.parse(fs.readFileSync(path.join(ENGINE, 'brands', kitId, 'kit', 'brand.json'), 'utf8'));
const c = kit.colors || {}, [W, H] = SIZES[sizeName], FONT = 'Arial, Helvetica, sans-serif', FPS = 30;
const hex = (h, d) => /^#[0-9a-f]{6}$/i.test(h || '') ? h : d;
const PRIMARY = hex(c.primary, '#E4572E'), DARK = hex(c.dark, '#121212'), MUTED = '#5b5f68';
const secs = cfg.seconds || 4, unit = cfg.unit || '', hl = Number.isInteger(cfg.highlight) ? cfg.highlight : items.reduce((m, it, i, a) => (it.value > a[m].value ? i : m), 0);
const max = Math.max(...items.map((i) => i.value)) || 1;
const base = path.join(proj, flag('--out', `exports/chart-${sizeName}`)).replace(/\.(png|mp4)$/i, '');
fs.mkdirSync(path.dirname(base), { recursive: true });

function wrap(ctx, text, maxW) {
  const ws = String(text).split(/\s+/), ls = []; let cur = '';
  for (const w of ws) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { ls.push(cur); cur = w; } else cur = t; }
  if (cur) ls.push(cur); return ls;
}
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const allInt = items.every((i) => Number.isInteger(i.value));
const fmt = (v) => (allInt ? String(Math.round(v)) : v.toFixed(1)) + unit;
function frame(p) { // p = 0..1 progress
  const cv = createCanvas(W, H), x = cv.getContext('2d'); x.textBaseline = 'alphabetic';
  x.fillStyle = DARK; x.fillRect(0, 0, W, H);
  const pad = 70; x.fillStyle = '#fff'; x.font = `bold 64px ${FONT}`;
  const tl = wrap(x, cfg.title || '', W - pad * 2).slice(0, 3); tl.forEach((l, k) => x.fillText(l, pad, 170 + k * 78));
  const n = items.length, rowH = 150, topMin = 170 + tl.length * 78 + 70, free = (H - 190) - topMin, top = topMin + Math.max(0, (free - n * rowH) / 2);
  x.font = `600 40px ${FONT}`;
  items.forEach((it, i) => {
    const y = top + i * rowH, barX = pad, barW = W - pad * 2 - 170, grow = ease(p * 1.25 - i * 0.08);
    x.fillStyle = '#ffffffcc'; x.font = `600 38px ${FONT}`; x.fillText(String(it.label), barX, y + 40);
    x.fillStyle = '#ffffff14'; x.fillRect(barX, y + 62, barW, 44);
    x.fillStyle = i === hl ? PRIMARY : MUTED; x.fillRect(barX, y + 62, Math.max(2, barW * (it.value / max) * grow), 44);
    x.fillStyle = i === hl ? PRIMARY : '#fff'; x.font = `bold 46px ${FONT}`; x.fillText(fmt(it.value * grow), barX + barW + 24, y + 100);
  });
  x.fillStyle = '#ffffff99'; x.font = `500 30px ${FONT}`;
  wrap(x, `Source: ${cfg.source}`, W - pad * 2).slice(0, 2).forEach((l, k) => x.fillText(l, pad, H - 120 + k * 40));
  x.fillStyle = PRIMARY; x.font = `bold 32px ${FONT}`; if (kit.handle) x.fillText(`@${String(kit.handle).replace(/^@/, '')}`, pad, H - 50);
  return cv.toBuffer('image/png');
}
fs.writeFileSync(`${base}.png`, frame(1));
const total = Math.round(secs * FPS), hold = Math.round(0.8 * FPS), grow = total - hold;
const ffm = spawn('ffmpeg', ['-hide_banner', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${base}.mp4`], { stdio: ['pipe', 'ignore', 'pipe'] });
let err = ''; ffm.stderr.on('data', (d) => { err += d; });
for (let f = 0; f < total; f++) { const buf = frame(Math.min(1, f / Math.max(1, grow))); if (!ffm.stdin.write(buf)) await new Promise((r) => ffm.stdin.once('drain', r)); }
ffm.stdin.end();
const code = await new Promise((r) => ffm.on('close', r));
if (code !== 0) throw new Error(`ffmpeg failed:\n${err.slice(-1500)}`);
console.log(`chart ${W}x${H}, ${items.length} bars, ${secs}s -> ${base}.mp4 and ${base}.png`);
