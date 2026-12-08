// Split-screen / phone-frame story: the user's face video + story media (photos or clips) shown beside or over it.
// Usage: node splitstory.mjs "<project>" --brand <kit-id> [--layout split|phone] [--out exports/name.mp4]
// Project needs splitstory.json and the face clip (audio is taken from it, so clean it first if noisy).
// splitstory.json: { "face": "raw/face.mp4",
//   "story": [ {"media":"raw/a.jpg","text":"short line","seconds":4}, {"media":"raw/b.mp4","text":"...","seconds":5} ] }
// "seconds" optional (default: face length split evenly). If the story is shorter than the face clip, the last item holds.
// split = story on top, face below. phone = face full screen, story inside a phone frame (top right).
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { ENGINE, ff, duration } from './lib.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const proj = path.resolve(argv[0] || '');
const kitId = flag('--brand'), layout = flag('--layout', 'split');
if (!fs.existsSync(path.join(proj, 'splitstory.json')) || !kitId || !['split', 'phone'].includes(layout)) {
  console.error('Usage: node splitstory.mjs "<project>" --brand <kit-id> [--layout split|phone] [--out exports/x.mp4]\nThe project needs splitstory.json.');
  process.exit(1);
}
const kit = JSON.parse(fs.readFileSync(path.join(ENGINE, 'brands', kitId, 'kit', 'brand.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(proj, 'splitstory.json'), 'utf8'));
const c = kit.colors || {}, FONT = 'Arial, Helvetica, sans-serif', FPS = 30, W = 1080, H = 1920;
const faceP = path.join(proj, cfg.face || '');
if (!fs.existsSync(faceP)) throw new Error(`face clip missing: ${cfg.face}`);
const items = cfg.story || [];
if (!items.length) throw new Error('splitstory.json needs at least one story item');
for (const it of items) if (!fs.existsSync(path.join(proj, it.media))) throw new Error(`story media missing: ${it.media}`);
const D = duration(faceP);
const build = path.join(proj, '_build_split'); fs.mkdirSync(build, { recursive: true });
const out = path.join(proj, flag('--out', `exports/splitstory-${layout}.mp4`)); fs.mkdirSync(path.dirname(out), { recursive: true });

// panel size
const [PW, PH] = layout === 'split' ? [W, 1000] : [560, 1000];
const even = (n) => Math.round(n / 2) * 2;
const given = items.reduce((a, it) => a + (it.seconds || 0), 0), unset = items.filter((i) => !i.seconds).length;
const each = unset ? Math.max(1.5, (D - given) / unset) : 0;
const durs = items.map((it) => it.seconds || each);
let total = durs.reduce((a, b) => a + b, 0);
if (total < D) durs[durs.length - 1] += D - total; // hold last item
total = durs.reduce((a, b) => a + b, 0);

function wrap(ctx, text, maxW) {
  const ws = String(text).split(/\s+/), ls = []; let cur = '';
  for (const w of ws) { const t = cur ? `${cur} ${w}` : w; if (ctx.measureText(t).width > maxW && cur) { ls.push(cur); cur = w; } else cur = t; }
  if (cur) ls.push(cur); return ls;
}
function labelPng(i) {
  const cv = createCanvas(PW, PH), ctx = cv.getContext('2d');
  const t = items[i].text; if (!t) return null;
  const g = ctx.createLinearGradient(0, PH * 0.6, 0, PH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = g; ctx.fillRect(0, PH * 0.6, PW, PH * 0.4);
  ctx.font = `bold ${layout === 'split' ? 54 : 40}px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic';
  const ls = wrap(ctx, t, PW - 80).slice(0, 3), lh = layout === 'split' ? 66 : 50;
  ls.forEach((l, k) => ctx.fillText(l, 40, PH - 40 - (ls.length - 1 - k) * lh));
  const f = path.join(build, `lab${i}.png`); fs.writeFileSync(f, cv.toBuffer('image/png')); return f;
}
const isVideo = (p) => /\.(mp4|mov|m4v|webm|mkv)$/i.test(p);
const segs = [];
for (let i = 0; i < items.length; i++) {
  const seg = path.join(build, `s${i}.mp4`), m = path.join(proj, items[i].media), d = durs[i], lab = labelPng(i);
  const inp = isVideo(m) ? ['-stream_loop', -1, '-t', d, '-i', m] : ['-loop', 1, '-t', d, '-i', m];
  const base = isVideo(m)
    ? `[0:v]scale=${PW}:${PH}:force_original_aspect_ratio=increase,crop=${PW}:${PH},fps=${FPS},setsar=1[bg]`
    : `[0:v]scale=${even(PW * 1.1)}:${even(PH * 1.1)}:force_original_aspect_ratio=increase,crop=${even(PW * 1.1)}:${even(PH * 1.1)},zoompan=z='1.0+0.08*on/${Math.max(1, Math.round(d * FPS))}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d=1:s=${PW}x${PH}:fps=${FPS},setsar=1[bg]`;
  const fc = lab ? `${base};[bg][1:v]overlay=0:0:format=auto,format=yuv420p[v]` : `${base};[bg]format=yuv420p[v]`;
  ff([...inp, ...(lab ? ['-loop', 1, '-t', d, '-i', lab] : []), '-filter_complex', fc, '-map', '[v]', '-r', FPS, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 18, '-an', seg]);
  segs.push(seg);
}
const list = path.join(build, 'list.txt'); fs.writeFileSync(list, segs.map((s) => `file '${s.replace(/'/g, "'\\''")}'`).join('\n'));
const story = path.join(build, 'story.mp4');
ff(['-f', 'concat', '-safe', 0, '-i', list, '-c', 'copy', story]);

const hex = (h, d) => /^#[0-9a-f]{6}$/i.test(h || '') ? h : d;
const dark = hex(c.dark, '#121212').replace('#', '0x');
if (layout === 'split') {
  const FH = H - PH; // face panel height
  const bar = createCanvas(W, 10), bx = bar.getContext('2d'); bx.fillStyle = hex(c.primary, '#E4572E'); bx.fillRect(0, 0, W, 10);
  const barF = path.join(build, 'bar.png'); fs.writeFileSync(barF, bar.toBuffer('image/png'));
  ff(['-i', story, '-i', faceP, '-loop', 1, '-i', barF, '-t', D,
    '-filter_complex', `color=c=${dark}:s=${W}x${H}:r=${FPS}:d=${D}[bg];[1:v]scale=${W}:${FH}:force_original_aspect_ratio=increase,crop=${W}:${FH},fps=${FPS},setsar=1[face];[bg][0:v]overlay=0:0:shortest=0[a];[a][face]overlay=0:${PH}[b];[b][2:v]overlay=0:${PH - 5}:format=auto,format=yuv420p[v]`,
    '-map', '[v]', '-map', '1:a?', '-t', D, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 19, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
} else {
  const R = 56, B = 10, mask = createCanvas(PW, PH), mx = mask.getContext('2d');
  mx.fillStyle = '#fff'; mx.beginPath(); mx.roundRect(0, 0, PW, PH, R); mx.fill();
  const fr = createCanvas(PW + B * 2, PH + B * 2), fx = fr.getContext('2d');
  fx.strokeStyle = '#111'; fx.lineWidth = B * 2; fx.beginPath(); fx.roundRect(B, B, PW, PH, R); fx.stroke();
  fx.strokeStyle = hex(c.primary, '#E4572E'); fx.lineWidth = 3; fx.beginPath(); fx.roundRect(B - 6, B - 6, PW + 12, PH + 12, R + 6); fx.stroke();
  const mF = path.join(build, 'mask.png'), fF = path.join(build, 'frame.png');
  fs.writeFileSync(mF, mask.toBuffer('image/png')); fs.writeFileSync(fF, fr.toBuffer('image/png'));
  const X = W - PW - 50, Y = 170;
  ff(['-i', faceP, '-i', story, '-loop', 1, '-i', mF, '-loop', 1, '-i', fF, '-t', D,
    '-filter_complex', `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},setsar=1[face];[1:v]format=rgba[s];[2:v]format=gray[m];[s][m]alphamerge[sm];[face][sm]overlay=${X}:${Y}:format=auto[a];[a][3:v]overlay=${X - B}:${Y - B}:format=auto,format=yuv420p[v]`,
    '-map', '[v]', '-map', '0:a?', '-t', D, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 19, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
}
console.log(`splitstory ${layout} ${W}x${H}, face ${D.toFixed(1)}s, ${items.length} story items -> ${out}`);
