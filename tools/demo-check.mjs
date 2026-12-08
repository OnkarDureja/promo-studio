#!/usr/bin/env node
// One command that proves this machine can run the studio: tools, keys and a real render of every maker.
// Output goes to <Promo Studio>/_test/demo-check-<time>/ (never inside _engine).
// Usage: node demo-check.mjs [--offline]   (--offline: no Sarvam, no Groq, no Chrome; for development only)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STUDIO = path.resolve(ENGINE, '..');
const OFFLINE = process.argv.includes('--offline');
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 13);
const OUT = path.join(STUDIO, '_test', `demo-check-${stamp}`);
const FACELESS = path.join(ENGINE, 'formats', 'faceless-explainer');
const CAROUSEL = path.join(ENGINE, 'formats', 'carousel');
const PROMO = path.join(ENGINE, 'formats', 'app-promo');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const note = (status, name, info = '') => {
  results.push({ status, name, info });
  console.log(`${status.padEnd(4)}  ${name}${info ? `  (${info})` : ''}`);
};
async function check(name, fn) {
  try { note('PASS', name, (await fn()) || ''); }
  catch (e) {
    const lines = String(e.message || e).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('at ') && !l.startsWith('Node.js'));
    const key = lines.filter((l) => /error|invalid|fail|missing|not found/i.test(l));
    note('FAIL', name, (key.length ? key : lines).slice(-3).join(' | ').slice(0, 400));
  }
}
const skip = (name, why) => note('SKIP', name, why);

function run(cmd, args) {
  const r = spawnSync(cmd, args.map(String), { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error((r.stderr || r.stdout || `${cmd} failed`).slice(-1500));
  return { out: r.stdout || '', err: r.stderr || '' };
}
const node = (script, args) => run(process.execPath, [script, ...args]);
const ffmpeg = (args) => run('ffmpeg', ['-hide_banner', '-y', ...args]);
const probe = (file) => parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).out);

function loudEnough(file) {
  const log = run('ffmpeg', ['-hide_banner', '-i', file, '-vn', '-af', 'volumedetect', '-f', 'null', '-']).err;
  const mean = parseFloat((log.match(/mean_volume: (-?[\d.]+) dB/) || [])[1]);
  if (!Number.isFinite(mean) || mean < -40) throw new Error(`audio is silent or missing (mean ${mean} dB): ${path.basename(file)}`);
  return mean;
}
function video(file, min = 1) {
  if (!fs.existsSync(file)) throw new Error(`not created: ${file}`);
  const d = probe(file);
  if (!(d >= min)) throw new Error(`too short (${d}s): ${path.basename(file)}`);
  return d;
}
function project(name, files = {}) {
  const dir = path.join(OUT, name);
  fs.mkdirSync(path.join(dir, 'raw'), { recursive: true });
  for (const [f, data] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), JSON.stringify(data, null, 1));
  return dir;
}
const testClip = (file, secs, size = '1080x1920') => ffmpeg(['-f', 'lavfi', '-i', `testsrc2=s=${size}:r=30:d=${secs}`, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', file]);
const testImage = (file, color) => ffmpeg(['-f', 'lavfi', '-i', `color=c=${color}:s=1200x1600`, '-frames:v', 1, file]);
const tone = (file, secs) => ffmpeg(['-f', 'lavfi', '-i', `sine=frequency=220:duration=${secs}`, '-ar', 24000, '-ac', 1, file]);

console.log(`\nStudio demo check  |  ${process.platform}  |  output: ${OUT}\n`);

// ---------- tools ----------
await check('Node', () => process.version);
await check('FFmpeg + ffprobe', () => {
  const v = run('ffmpeg', ['-version']).out.split('\n')[0];
  run('ffprobe', ['-version']);
  const filters = run('ffmpeg', ['-hide_banner', '-filters']).out;
  const missing = ['arnndn', 'loudnorm', 'zoompan', 'xfade', 'overlay'].filter((f) => !filters.includes(` ${f} `));
  if (missing.length) throw new Error(`filters missing: ${missing.join(', ')}`);
  return v.replace('ffmpeg version ', '').split(' ')[0];
});
await check('Engine version', () => fs.readFileSync(path.join(ENGINE, 'VERSION'), 'utf8').trim());

let lib = null;
await check('Node packages', async () => {
  lib = await import(new URL('../formats/faceless-explainer/lib.mjs', import.meta.url));
  for (const [dir, pkg] of [[FACELESS, '@napi-rs/canvas'], [CAROUSEL, 'puppeteer-core'], [PROMO, 'puppeteer-core']]) {
    run(process.execPath, ['--input-type=module', '-e', `import {createRequire} from 'node:module'; createRequire(${JSON.stringify(path.join(dir, 'x.js'))})(${JSON.stringify(pkg)})`]);
  }
});

if (OFFLINE) skip('API keys', 'offline');
else await check('API keys (.secrets.env)', () => { lib.secret('SARVAM_API_KEY'); lib.secret('GROQ_API_KEY'); return 'both present'; });

// ---------- carousel and poster, every brand ----------
const brands = fs.readdirSync(path.join(ENGINE, 'brands')).filter((b) => !b.startsWith('_') && fs.existsSync(path.join(ENGINE, 'brands', b, 'kit', 'brand.json')));
for (const brand of brands) {
  if (OFFLINE) { skip(`Carousel ${brand}`, 'offline'); continue; }
  await check(`Carousel ${brand}`, () => {
    const deck = JSON.parse(fs.readFileSync(path.join(CAROUSEL, 'example', 'slides.json'), 'utf8'));
    const dir = project(`carousel-${brand}`, { 'slides.json': { ...deck, brand, slug: 'test' } });
    node(path.join(CAROUSEL, 'render.mjs'), [dir, '--brand', brand]);
    const n = fs.readdirSync(path.join(dir, 'exports', 'test')).filter((f) => f.endsWith('.png')).length;
    if (n !== deck.slides.length) throw new Error(`${n} of ${deck.slides.length} slides`);
    return `${n} slides`;
  });
}
if (OFFLINE) skip('Carousel with photo and custom background', 'offline');
else await check('Carousel with photo and custom background', () => {
  const dir = project('carousel-photo', { 'slides.json': { brand: 'demo-app', slug: 'test', slides: [
    { type: 'cover', kicker: 'test', title: 'Photo peeche', sub: 'test only', image: 'raw/a.jpg' },
    { type: 'point', n: 1, title: 'Photo upar', body: 'test only', image: 'raw/a.jpg', image_mode: 'top' },
    { type: 'point', n: 2, title: 'Do rang', body: 'test only', bg: '#3B0D60', bg2: '#0B1530' },
  ] } });
  testImage(path.join(dir, 'raw', 'a.jpg'), 'skyblue');
  node(path.join(CAROUSEL, 'render.mjs'), [dir, '--brand', 'demo-app']);
  const n = fs.readdirSync(path.join(dir, 'exports', 'test')).filter((f) => f.endsWith('.png')).length;
  if (n !== 3) throw new Error(`${n} of 3 slides`);
  return '3 slides';
});
await check('Watch a clip (reference reading)', () => {
  const dir = project('watch', {});
  const clip = path.join(dir, 'raw', 'c.mp4');
  const made = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=540x960:rate=25:duration=6', '-pix_fmt', 'yuv420p', clip]);
  if (made.status !== 0) throw new Error('test clip not made');
  node(path.join(ENGINE, 'tools', 'watch.mjs'), [path.join(dir, 'raw'), '--out', path.join(dir, 'work'), '--no-transcribe']);
  const md = fs.readFileSync(path.join(dir, 'work', 'report.md'), 'utf8');
  if (md.includes('COULD NOT READ') || !md.includes('sheet01.jpg') || !fs.existsSync(path.join(dir, 'work', '01-c-sheet01.jpg'))) throw new Error('report or sheet missing');
  return 'report and frame sheet';
});
if (OFFLINE) skip('Poster set', 'offline');
else await check('Poster set (5 sizes/types)', () => {
  const set = JSON.parse(fs.readFileSync(path.join(CAROUSEL, 'example-posts', 'posts.json'), 'utf8'));
  const dir = project('poster', { 'posts.json': { ...set, slug: 'test' } });
  node(path.join(CAROUSEL, 'render-post.mjs'), [dir, '--brand', 'demo-app']);
  const n = fs.readdirSync(path.join(dir, 'exports', 'test')).filter((f) => f.endsWith('.png')).length;
  if (n !== set.posts.length) throw new Error(`${n} of ${set.posts.length} images`);
  return `${n} images`;
});

// ---------- faceless video, full chain ----------
const story = {
  brand: 'demo-app', fps: 30, output: 'exports/test.mp4',
  scenes: [
    { id: 1, vo: 'यह सिर्फ एक टेस्ट वीडियो है।', vo_roman: 'Yeh sirf ek test video hai.', label: ['TEST', 'video'], style: 'hook', clips: [['raw/a.mp4', 0, 3]] },
    { id: 2, vo: 'आवाज़ और कैप्शन साथ चलने चाहिए।', vo_roman: 'Awaaz aur caption saath chalne chahiye.', label: ['Sync check'], clips: [['raw/a.mp4', 3, 6]], dissolve_in: 0.3 },
    { id: 3, vo: 'धन्यवाद।', end_card: ['Test', 'demo check'] },
  ],
};
const fl = project('faceless', { 'storyboard.json': story });
let voiceFile = null;
await check(OFFLINE ? 'Faceless video (offline tone voice)' : 'Faceless video (Sarvam voice + Groq captions)', () => {
  testClip(path.join(fl, 'raw', 'a.mp4'), 7);
  const args = [fl, '--brand', 'demo-app'];
  if (OFFLINE) {
    fs.mkdirSync(path.join(fl, 'build-v6'), { recursive: true });
    for (const s of story.scenes) tone(path.join(fl, 'build-v6', `vo${s.id}.wav`), 2);
  } else {
    node(path.join(FACELESS, 'vo.mjs'), args);
    node(path.join(FACELESS, 'captions.mjs'), args);
  }
  node(path.join(FACELESS, 'build.mjs'), args);
  const out = path.join(fl, 'exports', 'test_v6.mp4');
  const d = video(out, 4);
  loudEnough(out);
  voiceFile = path.join(fl, 'build-v6', 'vo_all.wav');
  return `${d.toFixed(1)}s`;
});

// ---------- voice variants ----------
for (const name of ['hi_male', 'en_female', 'en_male']) {
  if (OFFLINE) { skip(`Voice ${name}`, 'offline'); continue; }
  await check(`Voice ${name} (live Sarvam)`, async () => {
    const P = lib.loadProject([fl, '--brand', 'demo-app', '--voice', name]);
    const out = path.join(OUT, `voice-${name}.wav`);
    await lib.synth(name.startsWith('en') ? 'This is only a voice test for the studio.' : 'यह सिर्फ आवाज़ का टेस्ट है।', out, P.voice);
    loudEnough(out);
    return 'sun ke dekho';
  });
}

// ---------- chart, transition, split story ----------
await check('Data chart', () => {
  const dir = project('chart', { 'chart.json': { title: 'SAMPLE DATA, test only', unit: '%', items: [{ label: 'A', value: 42 }, { label: 'B', value: 17 }], source: 'sample data', seconds: 3 } });
  node(path.join(FACELESS, 'chart.mjs'), [dir, '--brand', 'demo-app', '--out', 'exports/chart']);
  video(path.join(dir, 'exports', 'chart.mp4'), 2);
});
await check('Transition post', () => {
  const dir = project('transition', { 'transition.json': { title: 'Test', images: ['raw/a.jpg', 'raw/b.jpg', 'raw/c.jpg'], labels: ['A', 'B', 'C'].map((y) => ({ year: y, text: 'test line' })), seconds_each: 2 } });
  ['red', 'blue', 'green'].forEach((c, i) => testImage(path.join(dir, 'raw', `${'abc'[i]}.jpg`), c));
  for (const size of ['portrait', 'square', 'story']) {
    node(path.join(FACELESS, 'transition.mjs'), [dir, '--brand', 'demo-app', '--size', size, '--out', `exports/t-${size}.mp4`]);
    video(path.join(dir, 'exports', `t-${size}.mp4`), 5);
  }
  return 'portrait, square, story';
});
for (const layout of ['split', 'phone']) {
  await check(`Split story (${layout})`, () => {
    const dir = project(`story-${layout}`, { 'splitstory.json': { face: 'raw/face.mp4', story: [{ media: 'raw/a.jpg', text: 'test one' }, { media: 'raw/b.mp4', text: 'test two' }] } });
    ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=1080x1920:r=30:d=5', '-f', 'lavfi', '-i', 'sine=frequency=300:duration=5', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', path.join(dir, 'raw', 'face.mp4')]);
    testImage(path.join(dir, 'raw', 'a.jpg'), 'orange');
    testClip(path.join(dir, 'raw', 'b.mp4'), 2, '720x720');
    node(path.join(FACELESS, 'splitstory.mjs'), [dir, '--brand', 'demo-app', '--layout', layout, '--out', 'exports/s.mp4']);
    const out = path.join(dir, 'exports', 's.mp4');
    video(out, 4);
    loudEnough(out);
  });
}

// ---------- noise cleanup ----------
await check('Noise cleanup (clean-audio)', () => {
  const input = path.join(OUT, 'noisy.wav');
  const label = voiceFile && !OFFLINE ? 'generated voice + noise' : 'generated tone + noise';
  if (!voiceFile) { voiceFile = path.join(OUT, 'tone.wav'); tone(voiceFile, 5); }
  ffmpeg(['-i', voiceFile, '-f', 'lavfi', '-i', 'anoisesrc=amplitude=0.02', '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first', '-ac', 2, '-ar', 44100, input]);
  // loudnorm hides NaN samples, so look at RNNoise output BEFORE loudnorm. Keep in step with clean-audio.mjs.
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', input, '-vn', '-af', 'aresample=48000,aformat=channel_layouts=mono,highpass=f=80,arnndn=m=sh.rnnn:mix=0.9,astats', '-f', 'null', '-'],
    { cwd: path.join(ENGINE, 'tools', 'rnnoise'), encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(r.stderr.slice(-800));
  const nans = [...r.stderr.matchAll(/Number of NaNs: ([\d.]+)/g)].map((m) => +m[1]);
  if (nans.some((n) => n > 0)) throw new Error(`RNNoise produced NaN samples (${Math.max(...nans)})`);
  const out = path.join(OUT, 'noisy_clean.wav');
  node(path.join(ENGINE, 'tools', 'clean-audio.mjs'), [input, '--out', out]);
  loudEnough(out);
  return `${label}; sun ke dekho: ${path.basename(out)}`;
});

// ---------- Gemini (no spend) ----------
let hasGemini = false;
try { lib.secret('GEMINI_API_KEY'); hasGemini = true; } catch { /* optional */ }
if (OFFLINE || !hasGemini) skip('Gemini key', OFFLINE ? 'offline' : 'no GEMINI_API_KEY, generation off');
else await check('Gemini key (costs nothing)', () => node(path.join(ENGINE, 'tools', 'generate.mjs'), ['check']).out.trim());

// ---------- app promo ----------
if (OFFLINE) skip('App promo video', 'offline');
else await check('App promo video (4 scenes)', () => {
  const dir = project('app-promo', { 'promo.json': { brand: 'demo-app', ai_presenter: true, scenes: [
    { type: 'presenter', media: 'raw/p.mp4', from: 0, to: 2 },
    { type: 'splash', media: 'raw/s.jpg', seconds: 1 },
    { type: 'demo', media: 'raw/screen.mp4', from: 0, to: 4, seconds: 2, pip: { media: 'raw/p.mp4', from: 2 }, callouts: [{ text: 'Sample', at: 0.4 }] },
    { type: 'endcard', seconds: 1.5, title: 'Demo App', sub: 'test only', cta: 'Install now' },
  ], voice: [{ file: 'raw/p.mp4', from: 0, to: 5, at: 0 }] } });
  ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=1080x1920:r=30:d=6', '-f', 'lavfi', '-i', 'sine=frequency=300:duration=6', '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', path.join(dir, 'raw', 'p.mp4')]);
  testClip(path.join(dir, 'raw', 'screen.mp4'), 4, '720x1560');
  testImage(path.join(dir, 'raw', 's.jpg'), 'purple');
  node(path.join(PROMO, 'render.mjs'), [dir]);
  const out = path.join(dir, 'exports', 'promo.mp4');
  const d = video(out, 6);
  loudEnough(out);
  return `${d.toFixed(1)}s; dekh lo: ${out}`;
});

// ---------- summary ----------
const fails = results.filter((r) => r.status === 'FAIL');
const skips = results.filter((r) => r.status === 'SKIP').length;
const summary = `${results.length - fails.length - skips} PASS, ${fails.length} FAIL, ${skips} SKIP`;
fs.writeFileSync(path.join(OUT, 'result.txt'), `${results.map((r) => `${r.status}  ${r.name}  ${r.info}`).join('\n')}\n\n${summary}\n`);
console.log(`\n${summary}\nFolder: ${OUT}`);
process.exit(fails.length ? 1 : 0);
