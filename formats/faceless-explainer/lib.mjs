// Shared helpers for the faceless-explainer format: paths, secrets, ffmpeg, brand kit, TTS (YourVoic or Sarvam).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const FORMAT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ENGINE = path.resolve(FORMAT_DIR, '..', '..');
export const STUDIO = path.resolve(ENGINE, '..');
export const W = 1080, H = 1920, BREATH = 0.3;

// Keys live in one file: <Promo Studio>/.secrets.env (outside the repo). Env vars win if set.
export function secret(name) {
  if (process.env[name]) return process.env[name];
  const f = path.join(STUDIO, '.secrets.env');
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && m[1] === name) return m[2].replace(/^["']|["']$/g, '');
    }
  }
  throw new Error(`${name} missing. Add a line ${name}=... to ${f}`);
}

export function ff(args, opts = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args.map(String)], { cwd: opts.cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg failed:\n${(r.stderr || r.error || '').toString().slice(-2500)}`);
  return r.stderr;
}

export function ffLog(args) {
  return spawnSync('ffmpeg', ['-hide_banner', ...args.map(String)], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr || '';
}

export function duration(p) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], { encoding: 'utf8' });
  const d = parseFloat(r.stdout);
  if (!Number.isFinite(d)) throw new Error(`ffprobe could not read ${p}`);
  return d;
}

function parseArgs(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { opt[a.slice(2)] = next; i++; } else opt[a.slice(2)] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

// Loads project folder (storyboard.json + raw/), brand kit and voice. Work files go to <project>/build-v6.
export function loadProject(argv) {
  const { pos, opt } = parseArgs(argv);
  if (!pos[0]) throw new Error('Usage: node <script> "<project folder>" --brand <brand>');
  const dir = path.resolve(pos[0]);
  const sb = readJson(path.join(dir, 'storyboard.json'));
  const brandId = opt.brand || sb.brand;
  if (!brandId) throw new Error('Brand missing: pass --brand <brand> or add "brand" to storyboard.json');
  const kit = path.join(ENGINE, 'brands', brandId, 'kit');
  if (!fs.existsSync(kit)) throw new Error(`Brand kit not found: ${kit}`);
  const brand = readJson(path.join(kit, 'brand.json'));
  let voice = readJson(path.join(kit, 'voice.json'));
  const variants = voice.variants || {};
  delete voice.variants; // never sent to the TTS API
  const vname = opt.voice || sb.voice_variant;
  if (vname) {
    if (!variants[vname]) throw new Error(`Voice variant "${vname}" not in ${path.join(kit, 'voice.json')} (have: ${Object.keys(variants).join(', ') || 'none'})`);
    voice = { ...voice, ...variants[vname] };
  }
  const lang = String(voice.target_language_code || 'hi-IN').slice(0, 2);
  const build = path.join(dir, 'build-v6');
  fs.mkdirSync(build, { recursive: true });
  return { dir, sb, brand, voice, lang, kit, build, opt, fps: sb.fps || 30 };
}

// Heading font: brand kit file if set, else a system bold font. Returns file + family name for ASS.
const FALLBACK = [
  ['/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'Arial'],
  ['C:\\Windows\\Fonts\\arialbd.ttf', 'Arial'],
  ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'DejaVu Sans'],
];
export function headingFont(P) {
  const f = P.brand.fonts || {};
  if (f.heading && f.heading !== 'TO_ADD' && f.heading_family) {
    const file = path.join(P.kit, 'fonts', f.heading);
    if (fs.existsSync(file)) return { file, family: f.heading_family };
  }
  const hit = FALLBACK.find(([p]) => fs.existsSync(p));
  if (!hit) throw new Error('No heading font found. Add one to the brand kit fonts folder.');
  return { file: hit[0], family: hit[1] };
}

export function logoFile(P) {
  if (!P.brand.logo || P.brand.logo.includes('TO_ADD')) return null;
  const p = path.join(P.kit, P.brand.logo);
  return fs.existsSync(p) ? p : null;
}

// Voice comes from the brand's voice.json: "provider": "yourvoic" (default) or "sarvam".
export async function synth(text, out, voice, pace) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if ((voice.provider || 'yourvoic') === 'sarvam') return sarvam(clean, out, voice, pace);
  const test = process.env.YOURVOIC_BASE;
  const base = test && /^http:\/\/127\.0\.0\.1:\d+$/.test(test) ? test : 'https://yourvoic.com';
  let res;
  for (let attempt = 1; ; attempt++) {
  res = await fetch(`${base}/api/v1/tts/generate`, {
    method: 'POST',
    headers: { 'X-API-Key': secret('YOURVOIC_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean, voice: voice.voice, language: voice.language, model: voice.model, speed: pace || voice.pace || 1.0, output_format: 'wav' }),
  });
    if (res.status !== 429 || attempt >= 4) break;
    // Free plans allow only a few requests per minute: wait and try again.
    const info = await res.json().catch(() => ({}));
    const wait = Math.min(65, Number(info?.error?.retry_after) || 20);
    console.log(`YourVoic limit, ${wait}s ruk raha hoon...`);
    await new Promise((r) => setTimeout(r, test ? 50 : wait * 1000));
  }
  const type = res.headers.get('content-type') || '';
  if (!res.ok || type.includes('json')) throw new Error(`YourVoic TTS failed: HTTP ${res.status} ${(await res.text()).slice(0, 500)}`);
  const tmp = `${out}.download`;
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  ff(['-i', tmp, '-ar', 24000, '-ac', 1, out]); // always a real wav, whatever came back
  fs.rmSync(tmp);
}

async function sarvam(text, out, voice, pace) {
  const v = { ...voice };
  delete v.provider;
  if (pace) v.pace = pace;
  const res = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': secret('SARVAM_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...v, text }),
  });
  if (!res.ok) throw new Error(`Sarvam TTS failed: HTTP ${res.status} ${(await res.text()).slice(0, 500)}`);
  const data = await res.json();
  fs.writeFileSync(out, Buffer.from(data.audios[0], 'base64'));
}

export const voPath = (P, s) => path.join(P.build, `vo${s.id}.wav`);
