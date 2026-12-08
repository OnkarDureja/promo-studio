#!/usr/bin/env node
// Voiceover: one wav per scene with the brand voice. Retries a scene if it has a dead gap > 0.7 s,
// raises pace in 0.05 steps until total <= max (default 68 s, or storyboard "max_total").
// Usage: node vo.mjs "<project>" --brand demo-app [--pace 1.05] [--max 68] [--reuse-old-vo]
import fs from 'node:fs';
import path from 'node:path';
import { loadProject, synth, duration, ffLog, voPath, BREATH } from './lib.mjs';

const P = loadProject(process.argv.slice(2));
const scenes = P.sb.scenes;

if (P.opt['reuse-old-vo']) {
  // Acceptance test: reuse the wavs from the old Python build, no Sarvam cost.
  for (const s of scenes) {
    const src = path.join(P.dir, 'build', `vo${s.id}.wav`);
    if (!fs.existsSync(src)) throw new Error(`Old voiceover missing: ${src}`);
    fs.copyFileSync(src, voPath(P, s));
  }
  const d = scenes.map((s) => duration(voPath(P, s)));
  console.log(`reused old vo: ${d.map((x) => x.toFixed(2)).join(', ')} | total ${d.reduce((a, x) => a + x + BREATH, 0).toFixed(2)}s`);
  process.exit(0);
}

const MAX = parseFloat(P.opt.max || P.sb.max_total || 68);

function deadGaps(p) {
  const log = ffLog(['-i', p, '-af', 'silencedetect=noise=-38dB:d=0.7', '-f', 'null', '-']);
  const total = duration(p);
  const st = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  while (en.length < st.length) en.push(total);
  return st.map((s, i) => [s, en[i]]).filter(([s, e]) => s > 0.3 && e < total - 0.1 && e - s >= 0.7);
}

async function generate(pace) {
  const d = [];
  for (const s of scenes) {
    const out = voPath(P, s);
    let gaps = [];
    for (let attempt = 1; attempt <= 5; attempt++) {
      await synth(s.vo, out, P.voice, pace);
      gaps = deadGaps(out);
      if (!gaps.length) break;
      console.log(`scene ${s.id}: dead gap ${JSON.stringify(gaps)}, retry ${attempt}`);
    }
    if (gaps.length) console.log(`scene ${s.id}: WARNING gap remains ${JSON.stringify(gaps)}`);
    d.push(duration(out));
  }
  return d;
}

const fixed = Boolean(P.opt.pace);
let pace = fixed ? parseFloat(P.opt.pace) : (P.voice.pace || 1.0);
for (;;) {
  const d = await generate(pace);
  const total = d.reduce((a, x) => a + x + BREATH, 0);
  console.log(`pace ${pace}: ${d.map((x) => x.toFixed(2)).join(', ')} | total ${total.toFixed(2)}s`);
  if (fixed || total <= MAX || pace + 0.05 > 1.1501) break;
  pace = Math.round((pace + 0.05) * 100) / 100;
}
fs.writeFileSync(path.join(P.build, 'pace.txt'), String(pace));
