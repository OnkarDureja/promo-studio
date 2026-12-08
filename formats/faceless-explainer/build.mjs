#!/usr/bin/env node
// Build the reel: scene segments from raw clips (speed fit, hold with push-in, dissolve), end card with logo,
// voiceover mix with loudnorm -14 LUFS, then labels + running captions drawn as PNGs (Node canvas) and overlaid.
// No libass/drawtext needed, so it works with any FFmpeg build on Mac and Windows.
// Usage: node build.mjs "<project>" --brand demo-app [--no-captions] [--overlay-only] [--out exports/name.mp4]
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { loadProject, ff, duration, headingFont, logoFile, voPath, W, H, BREATH } from './lib.mjs';

const P = loadProject(process.argv.slice(2));
const { sb, build: B, fps: FPS } = P;
const C = P.brand.colors;
const font = headingFont(P);
const logo = logoFile(P);
GlobalFonts.registerFromPath(font.file, 'StudioHead');
const F = (size) => `bold ${size}px StudioHead`;

// ---------- source clips ----------
function source(s) {
  const parts = s.clips.map(([clip, a, b], k) => {
    const p = path.join(B, `part${s.id}_${k}.mp4`);
    ff(['-ss', a, '-t', (b - a).toFixed(3), '-i', path.join(P.dir, clip), '-vf',
      `fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},setsar=1`,
      '-an', '-c:v', 'libx264', '-crf', 14, '-pix_fmt', 'yuv420p', p]);
    return p;
  });
  const lst = path.join(B, `srcl${s.id}.txt`);
  fs.writeFileSync(lst, parts.map((p) => `file '${path.basename(p)}'\n`).join(''));
  const src = path.join(B, `src${s.id}.mp4`);
  if (s.pingpong) {
    const cat = path.join(B, `cat${s.id}.mp4`);
    ff(['-f', 'concat', '-safe', 0, '-i', lst, '-c', 'copy', cat]);
    ff(['-i', cat, '-filter_complex', '[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0', '-an', '-c:v', 'libx264', '-crf', 14, '-pix_fmt', 'yuv420p', src]);
  } else {
    ff(['-f', 'concat', '-safe', 0, '-i', lst, '-c', 'copy', src]);
  }
  return src;
}

function segment(s, n, prev) {
  const out = path.join(B, `seg${s.id}.mp4`), dur = n / FPS;
  const enc = ['-frames:v', n, '-an', '-r', FPS, '-c:v', 'libx264', '-preset', 'medium', '-crf', 18, '-pix_fmt', 'yuv420p', out];
  const light = C.light.replace('#', '');
  if (s.end_card) {
    const bg = ['-f', 'lavfi', '-i', `color=c=0x${light}:s=${W}x${H}:r=${FPS}`];
    if (logo) {
      ff([...bg, '-loop', 1, '-framerate', FPS, '-i', logo, '-filter_complex',
        `[1:v]scale=${Math.round(W * 0.38)}:-1[lg];[0:v][lg]overlay=(W-w)/2:${Math.round(H * 0.24)},fade=t=in:st=0:d=0.25:color=0x${light}[v]`, '-map', '[v]', ...enc]);
    } else {
      ff([...bg, '-vf', `fade=t=in:st=0:d=0.25:color=0x${light}`, ...enc]);
    }
    return logo ? 'end card + logo' : 'end card (no logo in brand kit yet)';
  }
  const clip = source(s);
  const avail = duration(clip);
  const speed = avail >= dur ? 1.0 : Math.max(0.7, avail / dur);
  const played = Math.min(dur, avail / speed), hold = dur - played;
  let vf = `[0:v]setpts=(PTS-STARTPTS)/${speed.toFixed(5)},fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,`
    + `crop=${W}:${H},setsar=1,tpad=stop_mode=clone:stop_duration=${(hold + 0.5).toFixed(3)}`;
  if (hold > 0.2) {
    const z = `(1+0.05*clip((on/${FPS}-${played.toFixed(3)})/${hold.toFixed(3)},0,1))`;
    vf += `,scale=${W * 2}:${H * 2},zoompan=z='${z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=${W}x${H}:fps=${FPS}`;
  }
  const extra = [];
  const fade = s.dissolve_in;
  if (fade && prev) {
    const last = path.join(B, `last${s.id}.png`);
    ff(['-sseof', '-0.2', '-i', prev, '-update', 1, last]);
    extra.push('-loop', 1, '-framerate', FPS, '-i', last);
    vf += `[m];[1:v]format=rgba,fade=t=out:st=0:d=${fade}:alpha=1[p];[m][p]overlay=0:0:format=auto:enable='lt(t,${fade})'`;
  }
  vf += '[v]';
  ff(['-t', avail.toFixed(3), '-i', clip, ...extra, '-filter_complex', vf, '-map', '[v]', ...enc]);
  return `speed ${speed.toFixed(2)}x, hold ${hold.toFixed(2)}s`;
}

// ---------- overlay drawing (labels, captions, end card text) ----------
const mctx = createCanvas(10, 10).getContext('2d');
function fit(text, size, maxw) {
  let s = size;
  for (;;) { mctx.font = F(s); if (mctx.measureText(text).width <= maxw || s <= 24) return s; s -= 2; }
}
function rgba(hex, a = 1) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}

const plain = sb.scenes.filter((s) => s.label && !s.style && !s.end_card).flatMap((s) => s.label);
const bodySize = plain.length ? Math.min(...plain.map((t) => fit(t, Math.round(W * 0.074), W * 0.84))) : Math.round(W * 0.074);

function labelSpec(s) {
  if (!s.label || !s.label.length || s.end_card) return null;
  let spec;
  if (s.style === 'hook') spec = [[s.label[0], 0.215, C.primary], [s.label[1], 0.062, C.light]];
  else if (s.style === 'result') spec = [[s.label[0], 0.17, C.primary], [s.label[1], 0.105, C.light]];
  else spec = s.label.map((t) => [t, null, '#FFFFFF']);
  return spec.filter(([t]) => t != null).map(([t, k, c]) => ({
    t, c, size: k == null ? (s.own_size ? fit(t, bodySize, W * 0.88) : bodySize) : fit(t, Math.round(W * k), W * 0.84),
  }));
}

function drawLabel(ctx, s) {
  const spec = labelSpec(s);
  if (!spec) return;
  const lh = spec.map((x) => Math.round(x.size * 1.25));
  const bw = Math.max(...spec.map((x) => { ctx.font = F(x.size); return ctx.measureText(x.t).width; })) + 64;
  const bh = lh.reduce((a, x) => a + x, 0) + 44;
  const top = Math.round(H * (s.label_top ?? sb.label_top ?? 0.2));
  ctx.fillStyle = rgba(C.dark, 0.84);
  ctx.beginPath(); ctx.roundRect((W - bw) / 2, top, bw, bh, 18); ctx.fill();
  let y = top + 14;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  spec.forEach((x, i) => {
    ctx.font = F(x.size);
    ctx.lineWidth = x.c === '#FFFFFF' ? 4 : 6; ctx.strokeStyle = 'black';
    ctx.strokeText(x.t, W / 2, y + lh[i] / 2);
    ctx.fillStyle = x.c; ctx.fillText(x.t, W / 2, y + lh[i] / 2);
    y += lh[i];
  });
  ctx.fillStyle = C.primary;
  ctx.fillRect(W / 2 - 70, top + bh - 20, 140, 7);
}

function drawCaption(ctx, chunk, active) {
  const words = chunk.map((w) => w.w);
  let size = fit(words.join(' '), Math.round(W * 0.078), W * 0.86);
  ctx.font = F(size);
  const space = ctx.measureText(' ').width;
  const widths = words.map((w) => ctx.measureText(w).width);
  let x = (W - (widths.reduce((a, v) => a + v, 0) + space * (words.length - 1))) / 2;
  const y = Math.round(H * (sb.caption_y ?? 0.8));
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  words.forEach((w, i) => {
    ctx.lineWidth = 12; ctx.strokeStyle = 'black'; ctx.strokeText(w, x, y);
    ctx.fillStyle = i === active ? C.primary : '#FFFFFF'; ctx.fillText(w, x, y);
    x += widths[i] + space;
  });
}

function drawEnd(ctx, s) {
  const [l1 = '', l2 = ''] = s.end_card;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = F(fit(l1, Math.round(W * 0.09), W * 0.86)); ctx.fillStyle = '#141C24'; ctx.fillText(l1, W / 2, H * 0.48);
  ctx.fillStyle = C.primary; ctx.fillRect(W / 2 - 80, H * 0.515, 160, 6);
  ctx.font = F(fit(l2, Math.round(W * 0.058), W * 0.86)); ctx.fillText(l2, W / 2, H * 0.56);
}

function buildOverlay(starts, ns, total) {
  let words = {};
  const wj = path.join(B, 'words.json');
  if (!P.opt['no-captions']) {
    if (fs.existsSync(wj)) words = JSON.parse(fs.readFileSync(wj, 'utf8'));
    else console.log('No build-v6/words.json: run captions.mjs first. Rendering WITHOUT running captions.');
  }
  // Timeline of states: [start, end, sceneIndex, chunk|null, activeWord]
  const states = [];
  sb.scenes.forEach((s, i) => {
    const a = starts[i], b = a + ns[i] / FPS;
    const ws = (!s.end_card && words[s.id]) || [];
    const chunks = [];
    let cur = [];
    ws.forEach((w) => { cur.push(w); if (cur.length === 3 || /[.,!?।]$/.test(w.w)) { chunks.push(cur); cur = []; } });
    if (cur.length) chunks.push(cur);
    let t = a;
    chunks.forEach((ch, ci) => {
      const chunkEnd = ci + 1 < chunks.length ? a + chunks[ci + 1][0].start : b;
      ch.forEach((w, wi) => {
        const st = Math.max(t, a + w.start);
        const en = Math.min(b, wi + 1 < ch.length ? a + ch[wi + 1].start : chunkEnd);
        if (st > t + 0.001) states.push([t, st, i, null, -1]);
        if (en - st > 0.001) { states.push([st, en, i, ch, wi]); t = en; }
      });
    });
    if (b > t + 0.001) states.push([t, b, i, null, -1]);
  });

  const dir = path.join(B, 'ov');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const cache = new Map();
  let list = '', last = '';
  for (const [st, en, i, ch, wi] of states) {
    const s = sb.scenes[i];
    const key = `${i}|${ch ? ch.map((w) => w.w).join(' ') : ''}|${wi}`;
    if (!cache.has(key)) {
      const cv = createCanvas(W, H);
      const ctx = cv.getContext('2d');
      if (s.end_card) drawEnd(ctx, s); else { drawLabel(ctx, s); if (ch) drawCaption(ctx, ch, wi); }
      const name = `ov/${String(cache.size).padStart(4, '0')}.png`;
      fs.writeFileSync(path.join(B, name), cv.toBuffer('image/png'));
      cache.set(key, name);
    }
    last = cache.get(key);
    list += `file '${last}'\nduration ${(en - st).toFixed(4)}\n`;
  }
  list += `file '${last}'\n`;
  fs.writeFileSync(path.join(B, 'ov.txt'), list);
  console.log(`overlay: ${states.length} states, ${cache.size} images, timeline ${total.toFixed(2)}s`);
}

// ---------- main ----------
const ns = sb.scenes.map((s) => {
  const vo = voPath(P, s);
  if (!fs.existsSync(vo)) throw new Error(`Voiceover missing for scene ${s.id}. Run vo.mjs first.`);
  return Math.round((duration(vo) + BREATH) * FPS);
});
const starts = ns.map((_, i) => ns.slice(0, i).reduce((a, x) => a + x, 0) / FPS);
const total = ns.reduce((a, x) => a + x, 0) / FPS;
const video = path.join(B, 'video.mp4'), voAll = path.join(B, 'vo_all.wav');

if (P.opt['overlay-only'] && fs.existsSync(video) && fs.existsSync(voAll)) {
  console.log('overlay-only: reusing build-v6/video.mp4 and vo_all.wav');
} else {
  let prev = null;
  sb.scenes.forEach((s, i) => {
    const info = segment(s, ns[i], prev);
    prev = path.join(B, `seg${s.id}.mp4`);
    console.log(`scene ${s.id}: vo ${duration(voPath(P, s)).toFixed(2)}s, scene ${(ns[i] / FPS).toFixed(2)}s | ${info}`);
  });
  fs.writeFileSync(path.join(B, 'list.txt'), sb.scenes.map((s) => `file 'seg${s.id}.mp4'\n`).join(''));
  ff(['-f', 'concat', '-safe', 0, '-i', path.join(B, 'list.txt'), '-c', 'copy', video]);
  const inputs = [];
  let chain = '';
  sb.scenes.forEach((s, k) => {
    inputs.push('-i', voPath(P, s));
    chain += `[${k}:a]apad,atrim=0:${(ns[k] / FPS).toFixed(5)},asetpts=PTS-STARTPTS[a${k}];`;
  });
  chain += sb.scenes.map((_, k) => `[a${k}]`).join('') + `concat=n=${ns.length}:v=0:a=1[out]`;
  ff([...inputs, '-filter_complex', chain, '-map', '[out]', voAll]);
}

const target = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const log = ff(['-i', voAll, '-af', `${target}:print_format=json`, '-f', 'null', '-']);
const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
const af = `${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;

buildOverlay(starts, ns, total);

const outRel = P.opt.out || String(sb.output || 'exports/reel.mp4').replace(/(_v\d+)?\.mp4$/, '') + '_v6.mp4';
const out = path.resolve(P.dir, outRel);
fs.mkdirSync(path.dirname(out), { recursive: true });
// Run inside build-v6 so the concat list uses plain relative paths on both Mac and Windows.
ff(['-i', 'video.mp4', '-f', 'concat', '-safe', 0, '-i', 'ov.txt', '-i', 'vo_all.wav',
  '-filter_complex', `[1:v]fps=${FPS},format=rgba[o];[0:v][o]overlay=0:0:format=auto:eof_action=pass[v]`,
  '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', 18, '-pix_fmt', 'yuv420p',
  '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', 48000, '-t', total.toFixed(3), '-movflags', '+faststart', out], { cwd: B });
console.log(`total ${total.toFixed(2)}s, ${W}x${H} -> ${out}`);
