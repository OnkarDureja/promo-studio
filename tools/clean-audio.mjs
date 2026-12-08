#!/usr/bin/env node
// Voice cleanup for any recording (video or audio): rumble cut, RNNoise speech denoise, loudness -14 LUFS.
// Video stream is copied untouched. Output goes next to the input as <name>_clean.<ext>.
// Usage: node clean-audio.mjs "<file>" [--mix 0.9] [--out "<file>"]
//   --mix: 1.0 = full denoise, lower keeps more of the original room (default 0.9 sounds more natural)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MODEL_DIR = path.join(HERE, 'rnnoise'); // sh.rnnn = "somnolent-hogwash": speech signal, recording noise (GregorR/rnnoise-models, not copyrighted)

const argv = process.argv.slice(2);
const opt = {};
const pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else pos.push(argv[i]);
}
if (!pos[0]) { console.error('Usage: node clean-audio.mjs "<file>" [--mix 0.9] [--out "<file>"]'); process.exit(1); }
const input = path.resolve(pos[0]);
if (!fs.existsSync(input)) { console.error(`File not found: ${input}`); process.exit(1); }
if (!fs.existsSync(path.join(MODEL_DIR, 'sh.rnnn'))) { console.error(`Model missing: ${path.join(MODEL_DIR, 'sh.rnnn')}`); process.exit(1); }
const ext = path.extname(input);
const out = path.resolve(opt.out || path.join(path.dirname(input), `${path.basename(input, ext)}_clean${ext}`));
const mix = Math.min(1, Math.max(0, parseFloat(opt.mix ?? '0.9')));

function ffmpeg(args) {
  // cwd = model folder so the filter can use a plain relative model path on Mac and Windows.
  const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { cwd: MODEL_DIR, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) { console.error((r.stderr || '').slice(-2000)); process.exit(1); }
  return r.stderr;
}

const hasVideo = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', input], { encoding: 'utf8' })
  .stdout.includes('video');

// RNNoise works on mono: fold stereo (or more) to mono first, restore stereo at the end.
const clean = `aresample=48000,aformat=channel_layouts=mono,highpass=f=80,arnndn=m=sh.rnnn:mix=${mix}`;
const target = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const log = ffmpeg(['-i', input, '-vn', '-af', `${clean},${target}:print_format=json`, '-f', 'null', '-']);
const m = JSON.parse(log.slice(log.lastIndexOf('{'), log.lastIndexOf('}') + 1));
const af = `${clean},${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000,aformat=channel_layouts=stereo`;

const audioCodec = ['.wav'].includes(ext.toLowerCase()) ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'aac', '-b:a', '192k'];
ffmpeg(['-i', input, ...(hasVideo ? ['-map', '0:v:0', '-c:v', 'copy'] : ['-vn']), '-map', '0:a:0', '-af', af, ...audioCodec,
  ...(hasVideo ? ['-movflags', '+faststart'] : []), out]);
console.log(`cleaned (mix ${mix}, input loudness ${m.input_i} LUFS -> -14) -> ${out}`);
