#!/usr/bin/env node
// App promo ad, 1080x1920: presenter, splash, app screen with a corner presenter circle, end card.
// Usage: node render.mjs "<project>" [--brand <kit-id>] [--still 1.2,5,9] [--out exports/name.mp4]
// Project folder: promo.json (see README.md) plus the media it names. Work files go to build-promo/.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const STUDIO = path.dirname(ENGINE);
const W = 1080, H = 1920;
const argv = process.argv.slice(2);
const opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
const die = (m) => { console.error(m); process.exit(1); };
if (!pos[0]) die('Usage: node render.mjs "<project>" [--brand <kit-id>] [--still 1,5] [--out exports/x.mp4]');
const dir = path.resolve(pos[0]);
const spec = JSON.parse(fs.readFileSync(path.join(dir, 'promo.json'), 'utf8'));
const brandId = opt.brand || spec.brand;
if (!brandId) die('Brand missing: pass --brand or add "brand" to promo.json');
const kit = path.join(ENGINE, 'brands', brandId, 'kit');
const brand = JSON.parse(fs.readFileSync(path.join(kit, 'brand.json'), 'utf8'));
const fps = spec.fps || 30;
const primary = brand.colors?.primary || '#7C4DFF';
const dark = brand.colors?.dark || '#140F24';
const isImage = (p) => /\.(png|jpe?g|webp)$/i.test(p);
const file = (p) => {
  const full = path.resolve(dir, p);
  if (!fs.existsSync(full)) die(`File not found: ${p}`);
  return full;
};
const url = (p) => pathToFileURL(p).href;
function run(cmd, args) {
  const r = spawnSync(cmd, args.map(String), { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error || r.status !== 0) die(`${cmd} failed:\n${(r.stderr || String(r.error)).slice(-2000)}`);
  return r.stdout;
}
const hasAudio = (p) => run('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', p]).trim() !== '';
const length = (p) => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]));

if (!Array.isArray(spec.scenes) || !spec.scenes.length) die('promo.json has no scenes');
const build = path.join(dir, 'build-promo');
fs.rmSync(build, { recursive: true, force: true });
fs.mkdirSync(path.join(build, 'out'), { recursive: true });

// Pull frames of one media range. Returns a function: local source seconds -> image url.
let n = 0;
function frames(media, from, to) {
  const src = file(media);
  if (isImage(src)) { const u = url(src); return () => u; }
  const total = length(src);
  const end = Math.min(to ?? total, total);
  if (!(end > from)) die(`Bad range for ${media}: from ${from} to ${end} (clip is ${total.toFixed(2)}s)`);
  const out = path.join(build, `m${++n}`);
  fs.mkdirSync(out);
  run('ffmpeg', ['-v', 'error', '-ss', from, '-t', end - from, '-i', src, '-vf', `fps=${fps},scale='min(1080,iw)':-2`, '-q:v', 3, path.join(out, '%05d.jpg')]);
  const count = fs.readdirSync(out).length;
  return (t) => url(path.join(out, `${String(Math.max(1, Math.min(count, Math.floor(t * fps + 1e-6) + 1))).padStart(5, '0')}.jpg`));
}

let clock = 0;
const scenes = spec.scenes.map((s, i) => {
  if (!['presenter', 'splash', 'demo', 'endcard'].includes(s.type)) die(`Scene ${i + 1}: unknown type ${s.type}`);
  const from = s.from ?? 0;
  let to = s.to;
  if (s.media && !isImage(s.media) && to === undefined) to = length(file(s.media));
  const seconds = s.seconds ?? (s.media && !isImage(s.media) ? to - from : undefined);
  if (!(seconds > 0)) die(`Scene ${i + 1} (${s.type}): give "seconds"`);
  const sc = { ...s, seconds, start: clock, speed: s.media && !isImage(s.media) ? (to - from) / seconds : 1 };
  if (s.media) sc.get = frames(s.media, from, to);
  if (s.type === 'demo' && !s.media) die(`Scene ${i + 1}: demo needs "media" (screen recording)`);
  if (s.pip) {
    sc.pipFrom = s.pip.from ?? 0;
    sc.pipGet = frames(s.pip.media, sc.pipFrom, sc.pipFrom + seconds);
  }
  clock += seconds;
  return sc;
});
const END = clock;

const label = spec.ai_presenter ? (spec.ai_label || 'AI presenter') : '';
const win = spec.window || [90, 150, 900, 1100];
const frameImg = spec.frame ? url(file(spec.frame)) : '';
const iconFile = spec.icon ? file(spec.icon) : null;
const icon = iconFile ? url(iconFile) : '';
const appName = spec.app_name || brand.name || '';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const html = `<!doctype html><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:${dark};font-family:-apple-system,"Helvetica Neue",Inter,Arial,sans-serif}
.l{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;display:none}
.full{width:${W}px;height:${H}px;object-fit:cover;display:block}
#demo{background:linear-gradient(165deg,${primary},${dark} 70%)}
#win{position:absolute;left:${win[0]}px;top:${win[1]}px;width:${win[2]}px;height:${win[3]}px;background:#000;overflow:hidden;${frameImg ? '' : 'border-radius:56px;border:12px solid #0d0d10;box-shadow:0 30px 80px rgba(0,0,0,.45)'}}
#app{width:100%;height:100%;object-fit:contain;background:#fff}
#frame{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
#pip{position:absolute;right:34px;bottom:34px;width:300px;height:300px;border-radius:50%;overflow:hidden;border:8px solid #fff;box-shadow:0 0 0 6px ${primary},0 18px 44px rgba(0,0,0,.45);display:none}
#pipimg{width:100%;height:100%;object-fit:cover;object-position:50% ${(spec.pip_focus_y ?? 20)}%}
#chip{position:absolute;right:30px;top:32px;display:none;align-items:center;gap:14px;padding:10px 24px 10px ${icon ? 10 : 24}px;border-radius:44px;background:rgba(18,12,30,.86);color:#fff;font-weight:700;font-size:34px}
#chip img{width:62px;height:62px;border-radius:16px}
#ai{position:absolute;left:40px;top:44px;padding:8px 16px;border-radius:10px;background:rgba(0,0,0,.55);color:#fff;font-weight:600;font-size:24px;display:none}
.call{position:absolute;left:90px;padding:14px 28px;border-radius:20px;font-weight:800;font-size:54px;background:${primary};color:#fff;box-shadow:0 14px 34px rgba(0,0,0,.35);display:none;transform-origin:left center}
#card{position:absolute;left:0;top:300px;width:${W}px;display:flex;flex-direction:column;align-items:center;gap:36px;text-align:center;color:#fff}
#card img{width:260px;height:260px;border-radius:60px}
#card h1{font-size:90px;font-weight:800;max-width:940px;line-height:1.05}
#card p{font-size:42px;opacity:.9;max-width:860px}
#card .cta{margin-top:20px;padding:28px 64px;border-radius:60px;background:#fff;color:${dark};font-size:54px;font-weight:800}
</style><body>
<div class="l" id="presenter"><img class="full" id="presenterimg"></div>
<div class="l" id="splash"><img class="full" id="splashimg"></div>
<div class="l" id="demo"><div id="win"><img id="app"></div>${frameImg ? `<img id="frame" src="${frameImg}">` : ''}<div id="calls"></div></div>
<div class="l" id="endcard" style="background:linear-gradient(165deg,${primary},${dark} 75%)"><img class="full" id="endimg"><div id="card"></div></div>
<div id="pip"><img id="pipimg"></div>
<div id="chip">${icon ? `<img src="${icon}">` : ''}${esc(appName)}</div>
<div id="ai">${esc(label)}</div>
</body>`;
const pageFile = path.join(build, 'page.html');
fs.writeFileSync(pageFile, html);

function chromePath() {
  const list = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
  const hit = list.find((p) => fs.existsSync(p));
  if (!hit) die('Google Chrome not found. Install Chrome or set CHROME_PATH.');
  return hit;
}
const stills = opt.still ? String(opt.still).split(',').map(Number) : null;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--no-sandbox', '--allow-file-access-from-files', '--force-color-profile=srgb', '--font-render-hinting=none'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H });
  await page.goto(url(pageFile), { waitUntil: 'load' });
  const total = Math.round(END * fps);
  const list = stills ? stills.map((t) => Math.min(total - 1, Math.max(0, Math.round(t * fps)))) : [...Array(total).keys()];
  for (const k of list) {
    const t = k / fps;
    let i = scenes.findIndex((s) => t >= s.start && t < s.start + s.seconds);
    if (i < 0) i = scenes.length - 1;
    const s = scenes[i];
    const prev = scenes[i - 1];
    const local = t - s.start;
    const state = {
      type: s.type, local, seconds: s.seconds, index: i,
      media: s.get ? s.get(local * s.speed) : '',
      pip: s.pipGet ? s.pipGet(local) : '',
      under: prev ? { type: prev.type, media: prev.get ? prev.get((prev.seconds - 1 / fps) * prev.speed) : '' } : null,
      callouts: (s.callouts || []).map((c, j) => ({ text: c.text, at: c.at ?? j, top: c.top ?? Math.min(win[1] + win[3] - 260, 960) + j * 100 })),
      card: s.type === 'endcard' && !s.media ? { icon, title: s.title || appName, sub: s.sub || '', cta: s.cta || 'Install now' } : null,
    };
    await page.evaluate(async (st) => {
      const $ = (id) => document.getElementById(id);
      const clamp = (x) => Math.max(0, Math.min(1, x));
      const out = (x) => 1 - Math.pow(1 - clamp(x), 3);
      const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
      const imgOf = { presenter: 'presenterimg', splash: 'splashimg', demo: 'app', endcard: 'endimg' };
      const set = async (id, src) => {
        const el = $(id);
        el.style.visibility = src ? 'visible' : 'hidden';
        if (src && el.getAttribute('src') !== src) el.src = src;
        if (src) await el.decode().catch(() => {});
      };
      for (const id of Object.keys(imgOf)) { const el = $(id); el.style.display = 'none'; el.style.clipPath = ''; el.style.transform = ''; el.style.opacity = 1; el.style.zIndex = 0; }
      const enter = out(st.local / 0.34);
      // previous scene stays underneath while the new one opens
      if (st.under && enter < 1 && st.under.type !== st.type) { $(st.under.type).style.display = 'block'; await set(imgOf[st.under.type], st.under.media); }
      const cur = $(st.type);
      cur.style.display = 'block'; cur.style.zIndex = 1;
      await set(imgOf[st.type], st.media);
      if (st.index > 0) {
        if (st.type === 'demo') cur.style.transform = `translateY(${(1 - enter) * 520}px)`;
        else if (st.type === 'presenter') cur.style.opacity = enter;
        else cur.style.clipPath = `circle(${enter * 2300}px at ${st.type === 'endcard' ? '900px 1730px' : '540px 860px'})`;
      }
      if (st.type === 'presenter') cur.querySelector('img').style.transform = `scale(${1 + 0.04 * clamp(st.local / st.seconds)})`;
      await set('pipimg', st.pip);
      $('pip').style.display = st.pip ? 'block' : 'none';
      $('pip').style.zIndex = 3;
      if (st.pip) $('pip').style.transform = `scale(${pop((st.local - 0.15) / 0.34)})`;
      $('calls').innerHTML = '';
      for (const c of st.callouts) {
        if (st.local < c.at) continue;
        const d = document.createElement('div');
        d.className = 'call'; d.textContent = c.text; d.style.display = 'block'; d.style.top = `${c.top}px`;
        d.style.transform = `scale(${pop((st.local - c.at) / 0.3)})`;
        $('calls').appendChild(d);
      }
      const card = $('card');
      card.innerHTML = '';
      if (st.card) {
        const add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; card.appendChild(e); return e; };
        if (st.card.icon) { const im = add('img', ''); im.src = st.card.icon; await im.decode().catch(() => {}); }
        add('h1', st.card.title);
        if (st.card.sub) add('p', st.card.sub);
        add('div', st.card.cta, 'cta').style.transform = `scale(${pop((st.local - 0.4) / 0.35)})`;
      }
      const person = st.type === 'presenter' || Boolean(st.pip);
      $('chip').style.display = st.type === 'presenter' || st.type === 'demo' ? 'flex' : 'none';
      $('chip').style.zIndex = 4;
      $('ai').style.display = person && $('ai').textContent ? 'block' : 'none';
      $('ai').style.zIndex = 4;
    }, state);
    const name = stills ? `still-${t.toFixed(2)}.jpg` : `${String(k + 1).padStart(5, '0')}.jpg`;
    await page.screenshot({ path: path.join(build, 'out', name), type: 'jpeg', quality: 94 });
  }
} finally {
  await browser.close();
}
if (stills) { console.log(`stills: ${path.join(build, 'out')}`); process.exit(0); }

// ---------- audio: voice pieces + optional own scene sound + soft whoosh on scene changes ----------
const inputs = [], parts = [];
const add = (src, from, to, at, volume) => {
  const full = file(src);
  if (!hasAudio(full)) die(`No audio in ${src}`);
  const idx = inputs.length / 2 + 1; // input 0 is the picture
  inputs.push('-i', full);
  const trim = to !== undefined ? `atrim=${from}:${to}` : `atrim=start=${from}`;
  parts.push(`[${idx}:a]${trim},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=${volume},adelay=${Math.round(at * 1000)}:all=1[a${parts.length}]`);
};
for (const v of spec.voice || []) add(v.file, v.from ?? 0, v.to, v.at ?? 0, v.volume ?? 1);
for (const s of scenes) if (s.audio && s.media) add(s.media, s.from ?? 0, (s.from ?? 0) + s.seconds * s.speed, s.start, s.volume ?? 1);
const whoosh = path.join(STUDIO, '_library', 'sfx', 'whoosh.wav');
if (spec.sfx !== false && fs.existsSync(whoosh)) {
  for (const s of scenes.slice(1)) {
    const idx = inputs.length / 2 + 1;
    inputs.push('-i', whoosh);
    parts.push(`[${idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.25,adelay=${Math.max(0, Math.round((s.start - 0.18) * 1000))}:all=1[a${parts.length}]`);
  }
}
const speech = (spec.voice || []).length || scenes.some((s) => s.audio);
const silent = `anullsrc=r=48000:cl=stereo,atrim=0:${END}[s]`;
const mixIn = `[s]${parts.map((_, i) => `[a${i}]`).join('')}`;
const filter = [silent, ...parts, `${mixIn}amix=inputs=${parts.length + 1}:duration=first:normalize=0${speech ? ',loudnorm=I=-14:TP=-1.5:LRA=11' : ''},aresample=48000[mix]`].join(';');
const outFile = path.resolve(dir, opt.out || spec.output || 'exports/promo.mp4');
if (fs.existsSync(outFile)) die(`Already exists, will not overwrite: ${outFile}\nUse --out exports/promo-r2.mp4`);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
run('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', path.join(build, 'out', '%05d.jpg'), ...inputs, '-filter_complex', filter,
  '-map', '0:v', '-map', '[mix]', '-c:v', 'libx264', '-preset', 'medium', '-crf', 18, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', END, '-movflags', '+faststart', outFile]);
console.log(`done: ${outFile} (${END.toFixed(2)}s)`);
