#!/usr/bin/env node
// Word timings for running captions. Groq whisper (word timestamps) on each scene's voiceover,
// then the SCRIPT words (caption, else vo_roman) are spread over those timings, so spelling stays ours.
// Output: build-v6/words.json. Usage: node captions.mjs "<project>" --brand demo-app
import fs from 'node:fs';
import path from 'node:path';
import { loadProject, secret, duration, voPath } from './lib.mjs';

const P = loadProject(process.argv.slice(2));
const key = secret('GROQ_API_KEY');
const result = {};

async function whisper(wav) {
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(wav)]), path.basename(wav));
  fd.append('model', 'whisper-large-v3');
  fd.append('response_format', 'verbose_json');
  fd.append('timestamp_granularities[]', 'word');
  fd.append('language', P.sb.language || P.lang || 'hi');
  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: fd,
  });
  if (!res.ok) throw new Error(`Groq whisper failed: HTTP ${res.status} ${(await res.text()).slice(0, 400)}`);
  return (await res.json()).words || [];
}

for (const s of P.sb.scenes) {
  if (s.end_card || s.no_captions) continue;
  const script = String(s.caption || s.vo_roman || '').split(/\s+/).filter(Boolean);
  if (!script.length) continue;
  const wav = voPath(P, s);
  if (!fs.existsSync(wav)) throw new Error(`Voiceover missing for scene ${s.id}. Run vo.mjs first.`);
  const heard = await whisper(wav);
  let words;
  if (heard.length) {
    const n = heard.length, m = script.length;
    words = script.map((w, i) => {
      const a = Math.min(n - 1, Math.floor((i * n) / m));
      const b = Math.max(a, Math.min(n - 1, Math.floor(((i + 1) * n) / m) - 1));
      return { w, start: heard[a].start, end: heard[b].end };
    });
  } else {
    // Fallback: spread by characters over the clip length.
    const dur = duration(wav), chars = script.join('').length;
    let t = 0;
    words = script.map((w) => { const d = (dur * w.length) / chars; const o = { w, start: t, end: t + d }; t += d; return o; });
    console.log(`scene ${s.id}: whisper returned no words, used even spread`);
  }
  for (let i = 1; i < words.length; i++) if (words[i].start < words[i - 1].start) words[i].start = words[i - 1].start;
  result[s.id] = words;
  console.log(`scene ${s.id}: ${script.length} caption words, ${heard.length} heard`);
}
fs.writeFileSync(path.join(P.build, 'words.json'), JSON.stringify(result, null, 1));
console.log(`saved ${path.join(P.build, 'words.json')}`);
