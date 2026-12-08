#!/usr/bin/env node
// Image and video generation with the Gemini API, with a hard spending guard.
// Usage:
//   node generate.mjs image --prompt-file p.txt --out raw/bg1.png [--aspect 9:16] [--ref photo.png] [--yes]
//   node generate.mjs video --prompt-file p.txt --out raw/clip1.mp4 [--aspect 9:16] [--ref start.png] [--seconds 8] [--yes]
//   node generate.mjs spend      (what has been spent)
//   node generate.mjs check      (is the key accepted; costs nothing)
// Without --yes it only prints the estimated cost and spends nothing.
// Exit codes: 0 ok, 2 needs --yes, 3 over a limit (make it by hand), 1 error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { secret } from '../formats/faceless-explainer/lib.mjs';

const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// Estimates in USD. Check https://ai.google.dev/gemini-api/docs/pricing and edit gemini-budget.json if prices change.
const DEFAULTS = {
  image_model: 'gemini-nano-banana-2.1',
  video_model: 'gemini-omni-1.2-flash',
  usd_per_image: 0.04,
  usd_per_video_second: 0.07,
  assumed_video_seconds: 10,
  max_per_item_usd: 0.75,
  max_per_day_usd: 2,
  max_per_month_usd: 15,
};
const cfgFile = path.join(STUDIO, 'gemini-budget.json');
if (!fs.existsSync(cfgFile)) fs.writeFileSync(cfgFile, `${JSON.stringify(DEFAULTS, null, 2)}\n`);
const cfg = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(cfgFile, 'utf8')) };
const logFile = path.join(STUDIO, '_usage', 'gemini.csv');
fs.mkdirSync(path.dirname(logFile), { recursive: true });
if (!fs.existsSync(logFile)) fs.writeFileSync(logFile, 'time,kind,model,usd,status,file\n');
const rows = () => fs.readFileSync(logFile, 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
const spent = (prefix) => rows().filter((r) => r[0].startsWith(prefix)).reduce((a, r) => a + (Number(r[3]) || 0), 0);
const now = new Date().toISOString();
const note = (kind, model, usd, status, file) => fs.appendFileSync(logFile, `${new Date().toISOString()},${kind},${model},${usd.toFixed(3)},${status},${path.basename(file).replace(/,/g, '_')}\n`);

const argv = process.argv.slice(2);
const opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--yes') opt.yes = true;
  else if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
const die = (m, code = 1) => { console.error(m); process.exit(code); };
const kind = pos[0];
const local = process.env.GEMINI_BASE && /^http:\/\/(127\.0\.0\.1|localhost):\d+/.test(process.env.GEMINI_BASE);
const BASE = local ? process.env.GEMINI_BASE : 'https://generativelanguage.googleapis.com/v1beta';
const headers = () => ({ 'x-goog-api-key': secret('GEMINI_API_KEY'), 'Content-Type': 'application/json' });

if (kind === 'spend') {
  console.log(`Aaj: $${spent(now.slice(0, 10)).toFixed(2)} / $${cfg.max_per_day_usd}   Is mahine: $${spent(now.slice(0, 7)).toFixed(2)} / $${cfg.max_per_month_usd}`);
  console.log('Ye andaza hai. Asli bill Google AI Studio mein dekho.');
  process.exit(0);
}
if (kind === 'check') {
  const r = await fetch(`${BASE}/models?pageSize=1000`, { headers: headers() });
  if (!r.ok) die(`Gemini key not accepted: HTTP ${r.status}`);
  const names = ((await r.json()).models || []).map((m) => m.name.replace('models/', ''));
  const missing = [cfg.image_model, cfg.video_model].filter((m) => !names.includes(m));
  console.log(missing.length ? `Key theek hai, par ye model list mein nahi: ${missing.join(', ')}` : 'Key theek hai, dono model available.');
  process.exit(0);
}
if (!['image', 'video'].includes(kind) || !opt.out || !(opt['prompt-file'] || opt.prompt)) {
  die('Usage: node generate.mjs image|video --prompt-file p.txt --out <file> [--aspect 9:16] [--ref image] [--seconds 8] [--yes]');
}
const prompt = (opt['prompt-file'] ? fs.readFileSync(opt['prompt-file'], 'utf8') : opt.prompt).trim();
if (!prompt) die('Prompt is empty.');
const out = path.resolve(opt.out);
if (fs.existsSync(out)) die(`Already exists, will not overwrite: ${out}`);
const aspect = opt.aspect || '9:16';
const model = kind === 'image' ? cfg.image_model : cfg.video_model;
const seconds = Math.min(10, Math.max(3, Number(opt.seconds) || cfg.assumed_video_seconds));
// Video length cannot be set reliably, so the estimate uses the longer of the two.
const estimate = kind === 'image' ? cfg.usd_per_image : cfg.usd_per_video_second * Math.max(seconds, cfg.assumed_video_seconds);
const day = spent(now.slice(0, 10)), month = spent(now.slice(0, 7));
console.log(`${kind} | ${model} | andaza $${estimate.toFixed(2)} | aaj $${day.toFixed(2)}/${cfg.max_per_day_usd} | mahina $${month.toFixed(2)}/${cfg.max_per_month_usd}`);
const over = estimate > cfg.max_per_item_usd + 1e-9 ? 'ek cheez ki limit' : day + estimate > cfg.max_per_day_usd + 1e-9 ? 'aaj ki limit' : month + estimate > cfg.max_per_month_usd + 1e-9 ? 'mahine ki limit' : '';
if (over) die(`MANUAL: ${over} paar ho jayegi. Ise Flow / Gemini app mein haath se banao.`, 3);
if (!opt.yes) die('Kuch kharch nahi hua. Haan ho to yahi command --yes ke saath chalao.', 2);

const input = [];
if (opt.ref) {
  const ref = path.resolve(opt.ref);
  const mime = /\.png$/i.test(ref) ? 'image/png' : /\.webp$/i.test(ref) ? 'image/webp' : 'image/jpeg';
  input.push({ type: 'image', mime_type: mime, data: fs.readFileSync(ref).toString('base64') });
}
input.push({ type: 'text', text: kind === 'video' ? `${prompt}\nLength: about ${seconds} seconds.` : prompt });
const body = {
  model, input, store: false,
  response_format: kind === 'image' ? { type: 'image', mime_type: 'image/png', aspect_ratio: aspect, image_size: '1K' } : { type: 'video', aspect_ratio: aspect, resolution: '720p', delivery: 'uri' },
};
let res, data;
try {
  res = await fetch(`${BASE}/interactions`, { method: 'POST', headers: headers(), body: JSON.stringify(body) });
  data = await res.json();
} catch (e) {
  note(kind, model, estimate, 'unknown', out); // the request may have been billed
  die(`Request beech mein toot gayi (${e.message}). Dobara chalane se pehle AI Studio mein usage dekho.`);
}
if (!res.ok) { note(kind, model, 0, `http-${res.status}`, out); die(`Gemini HTTP ${res.status}: ${String(data?.error?.message || '').slice(0, 300)}`); }
const media = (data.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).find((c) => c.type === kind);
if (!media) { note(kind, model, 0, 'no-output', out); die('Model ne file nahi di (shayad prompt block hua). Prompt badlo ya haath se banao.'); }
let bytes;
if (media.data) bytes = Buffer.from(media.data, 'base64');
else {
  // Video comes as a File API link: wait until it is ready, then download.
  const id = /files\/([A-Za-z0-9_-]+)/.exec(media.uri || '')?.[1];
  if (!id) { note(kind, model, estimate, 'no-data', out); die('Response samajh nahi aaya.'); }
  const fail = (m) => { note(kind, model, estimate, 'download-failed', out); die(`${m}. File id: ${id}. Generation ka paisa lag chuka ho sakta hai.`); };
  for (let i = 0; ; i++) {
    const s = await fetch(`${BASE}/files/${id}`, { headers: headers() });
    const state = s.ok ? (await s.json()).state : '';
    if (state === 'ACTIVE') break;
    if (state === 'FAILED') fail('Video processing failed');
    if (i >= 120) fail('Video 10 minute mein ready nahi hua');
    await new Promise((r) => setTimeout(r, local ? 50 : 5000));
  }
  const d = await fetch(`${BASE}/files/${id}:download?alt=media`, { headers: headers() });
  if (!d.ok) fail(`Download failed: HTTP ${d.status}`);
  bytes = Buffer.from(await d.arrayBuffer());
}
fs.mkdirSync(path.dirname(out), { recursive: true });
// Keep the extension honest: the API may answer with JPEG even when .png was asked.
let file = out;
if (kind === 'image' && /jpe?g/.test(media.mime_type || '') && /\.png$/i.test(out)) file = out.replace(/\.png$/i, '.jpg');
if (fs.existsSync(file)) file = file.replace(/(\.[^.]+)$/, `-${Date.now()}$1`);
fs.writeFileSync(file, bytes);
let cost = estimate;
if (kind === 'video') {
  const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const real = parseFloat(p.stdout);
  // Count the higher figure: billing may use the full default length.
  if (Number.isFinite(real)) cost = Math.max(estimate, real * cfg.usd_per_video_second);
}
note(kind, model, cost, 'ok', file);
console.log(`done: ${file}  (andaza $${cost.toFixed(2)})`);
