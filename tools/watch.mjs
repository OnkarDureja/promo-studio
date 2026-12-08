#!/usr/bin/env node
// "Read" a reference or raw clip so Claude can study it: facts, cut timing, frame sheets, spoken words.
// Usage: node watch.mjs "<file or folder>" --out "<work folder>" [--no-transcribe]
// Reads only; everything it writes goes inside --out. Music and voice tone are NOT analysed.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { secret } from '../formats/faceless-explainer/lib.mjs';

const argv = process.argv.slice(2);
const noTx = argv.includes('--no-transcribe');
const oi = argv.indexOf('--out');
const out = oi >= 0 ? argv[oi + 1] : null;
const input = argv.find((a, i) => !a.startsWith('--') && i !== oi + 1);
if (!input || !out) { console.error('Usage: node watch.mjs "<file or folder>" --out "<work folder>" [--no-transcribe]'); process.exit(1); }

const VIDEO = /\.(mp4|mov|m4v|mkv|webm|avi)$/i, IMAGE = /\.(jpe?g|png|webp|heic)$/i, AUDIO = /\.(mp3|wav|m4a|aac|ogg|opus)$/i;
const files = (fs.statSync(input).isDirectory() ? fs.readdirSync(input).sort().map((f) => path.join(input, f)) : [input])
  .filter((f) => VIDEO.test(f) || IMAGE.test(f) || AUDIO.test(f));
if (!files.length) { console.error(`No video, image or audio found in ${input}`); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${cmd}: ${(r.stderr || r.error?.message || '').trim().split('\n').slice(-3).join(' ')}`);
  return r;
}
const probe = (f) => JSON.parse(run('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', f]).stdout);

async function transcript(file, base) {
  const mp3 = path.join(out, `${base}.mp3`);
  run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', mp3]);
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(mp3)]), 'audio.mp3');
  fd.append('model', 'whisper-large-v3');
  fd.append('response_format', 'verbose_json');
  fd.append('timestamp_granularities[]', 'segment');
  fd.append('timestamp_granularities[]', 'word');
  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST', headers: { Authorization: `Bearer ${secret('GROQ_API_KEY')}` }, body: fd,
  });
  fs.rmSync(mp3, { force: true });
  if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);
  const j = await res.json();
  return { timed: (j.words || []).map((x) => `${x.word.trim()} ${x.start.toFixed(2)}-${x.end.toFixed(2)}`), lines: (j.segments || []).map((s) => `[${s.start.toFixed(1)}-${s.end.toFixed(1)}] ${s.text.trim()}`), words: String(j.text || '').split(/\s+/).filter(Boolean).length };
}

const report = ['# Watch report', '', 'Frames in each sheet run left to right, top to bottom. Music and voice tone were not analysed.', ''];
let n = 0;
for (const file of files) {
  const base = `${String(++n).padStart(2, '0')}-${path.basename(file).replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '_')}`;
  report.push(`## ${path.basename(file)}`);
  try {
    if (IMAGE.test(file)) {
      const v = probe(file).streams?.[0] || {};
      report.push(`- image ${v.width}x${v.height}. Open the file itself to see it: ${path.resolve(file)}`, '');
      continue;
    }
    const info = probe(file);
    const dur = Number(info.format?.duration || 0);
    const v = info.streams.find((s) => s.codec_type === 'video' && !AUDIO.test(file));
    const hasAudio = info.streams.some((s) => s.codec_type === 'audio');
    report.push(`- length ${dur.toFixed(1)} s, audio: ${hasAudio ? 'yes' : 'no'}`);
    if (v) {
      const turned = Math.abs(Number(v.side_data_list?.find((d) => d.rotation)?.rotation || v.tags?.rotate || 0)) % 180 === 90;
      report.push(`- size ${turned ? v.height : v.width}x${turned ? v.width : v.height}`);
      const cuts = [...run('ffmpeg', ['-i', file, '-an', '-vf', "select='gt(scene,0.3)',showinfo", '-f', 'null', '-']).stderr.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
      report.push(`- hard cuts found: ${cuts.length} (soft or animated changes are not counted, check the sheets), average shot ${(dur / (cuts.length + 1)).toFixed(1)} s${cuts.length ? `, at ${cuts.slice(0, 60).map((c) => c.toFixed(1)).join(', ')}` : ''}`);
      const step = Math.max(1, dur / 72); // at most 3 sheets of 24 frames
      run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-an', '-vf', `fps=1/${step.toFixed(3)},scale=270:-2,tile=6x4:padding=6:color=white`, '-q:v', '4', path.join(out, `${base}-sheet%02d.jpg`)]);
      const sheets = fs.readdirSync(out).filter((f) => f.startsWith(`${base}-sheet`)).sort();
      report.push(`- one frame every ${step.toFixed(1)} s. Sheets (open every one): ${sheets.join(', ')}`);
    }
    if (hasAudio && !noTx) {
      try {
        const t = await transcript(file, base);
        report.push(`- spoken words: ${t.words}${dur ? `, about ${Math.round((t.words / dur) * 60)} per minute` : ''}`, ...(t.lines.length ? ['- what is said:', ...t.lines.map((l) => `    ${l}`)] : ['- no speech found']), ...(t.timed.length ? [`- word timings (s): ${t.timed.join(' | ')}`] : []));
      } catch (e) { report.push(`- TRANSCRIPT FAILED (${e.message.split('\n')[0]}). Do not guess what is said.`); }
    } else if (hasAudio) report.push('- transcript skipped');
  } catch (e) { report.push(`- COULD NOT READ: ${e.message}`); }
  report.push('');
}
const md = path.join(out, 'report.md');
fs.writeFileSync(md, report.join('\n'));
console.log(`report: ${md}`);
