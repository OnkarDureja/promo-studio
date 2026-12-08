// beats.mjs: zero-dependency beat detector for the studio.
// Usage: node beats.mjs "<audio or video file>" "<out.json>"
// Needs ffmpeg on PATH. Writes { bpm, confidence, beats[], downbeats[], duration } in seconds.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const [, , input, outPath] = process.argv;
if (!input || !outPath) {
  console.error('Usage: node beats.mjs "<audio or video file>" "<out.json>"');
  process.exit(1);
}

const SR = 22050;
const HOP = 512;
const WIN = 1024;

function decode(file) {
  return new Promise((resolve, reject) => {
    const ff = spawn("ffmpeg", ["-v", "error", "-i", file, "-vn", "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"]);
    const chunks = [];
    let err = "";
    ff.stdout.on("data", (d) => chunks.push(d));
    ff.stderr.on("data", (d) => (err += d));
    ff.on("error", reject);
    ff.on("close", (code) => {
      if (code !== 0) return reject(new Error("ffmpeg failed: " + err.trim()));
      const buf = Buffer.concat(chunks);
      resolve(new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 4)));
    });
  });
}

// Spectral-flux style onset envelope using band energies (no FFT dependency):
// split each frame into 8 sub-blocks after simple first-difference high-emphasis.
function onsetEnvelope(x) {
  // Two bands: low (one-pole low-pass ~150 Hz: kick/bass) and high (pre-emphasis: snare/hats).
  // Beats usually sit on low-band hits, so the low band is weighted more.
  const low = new Float32Array(x.length);
  const a = 1 - Math.exp((-2 * Math.PI * 150) / SR);
  let s = 0;
  for (let i = 0; i < x.length; i++) { s += a * (x[i] - s); low[i] = s; }
  const n = Math.floor((x.length - WIN) / HOP);
  const env = new Float32Array(Math.max(n, 0));
  let prevL = 0, prevH = 0;
  for (let f = 0; f < n; f++) {
    const start = f * HOP;
    let eL = 0, eH = 0;
    for (let i = 0; i < WIN; i++) {
      const k = start + i;
      eL += low[k] * low[k];
      const v = x[k] - 0.97 * (k > 0 ? x[k - 1] : 0);
      eH += v * v;
    }
    const lL = Math.log1p(1000 * eL), lH = Math.log1p(1000 * eH);
    env[f] = f === 0 ? 0 : 2.0 * Math.max(0, lL - prevL) + 1.0 * Math.max(0, lH - prevH);
    prevL = lL; prevH = lH;
  }
  // remove local mean
  const out = new Float32Array(env.length);
  const half = 8;
  for (let i = 0; i < env.length; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(env.length - 1, i + half); j++) { s += env[j]; c++; }
    out[i] = Math.max(0, env[i] - s / c);
  }
  return out;
}

function estimatePeriod(env) {
  const fps = SR / HOP;
  const minLag = Math.round((fps * 60) / 180); // 180 bpm
  const maxLag = Math.round((fps * 60) / 70);  // 70 bpm
  let best = minLag, bestVal = -Infinity, total = 0;
  const scores = [];
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = lag; i < env.length; i++) s += env[i] * env[i - lag];
    // mild preference around 120 bpm
    const bpm = (60 * fps) / lag;
    const w = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 120) / 0.9, 2));
    s *= w;
    scores.push(s);
    total += s;
    if (s > bestVal) { bestVal = s; best = lag; }
  }
  const mean = total / scores.length;
  const confidence = mean > 0 ? Math.min(1, (bestVal / mean - 1) / 2) : 0;
  return { lag: best, confidence };
}

function trackBeats(env, lag) {
  // dynamic programming beat tracker (Ellis 2007 style)
  const n = env.length;
  const score = new Float32Array(n);
  const back = new Int32Array(n).fill(-1);
  const tight = 100;
  for (let i = 0; i < n; i++) {
    let best = -Infinity, arg = -1;
    const lo = i - Math.round(2 * lag), hi = i - Math.round(lag / 2);
    for (let j = Math.max(0, lo); j <= hi; j++) {
      const d = Math.log((i - j) / lag);
      const v = score[j] - tight * d * d;
      if (v > best) { best = v; arg = j; }
    }
    score[i] = env[i] + (arg >= 0 ? Math.max(best, 0) : 0);
    back[i] = arg;
  }
  // start from the best score in the last lag window
  let i = n - 1, bestEnd = -Infinity;
  for (let k = Math.max(0, n - lag); k < n; k++) if (score[k] > bestEnd) { bestEnd = score[k]; i = k; }
  const beats = [];
  while (i >= 0) { beats.push(i); i = back[i]; }
  return beats.reverse();
}

function pickDownbeats(beatsSec, x) {
  // choose the phase (0..3) whose beats have the loudest low end (bar accents)
  const a = 1 - Math.exp((-2 * Math.PI * 150) / SR);
  const low = new Float32Array(x.length);
  let s = 0;
  for (let i = 0; i < x.length; i++) { s += a * (x[i] - s); low[i] = s; }
  const peakAt = (t) => {
    const c = Math.round(t * SR), w = Math.round(0.08 * SR);
    let m = 0;
    for (let i = Math.max(0, c - w); i < Math.min(low.length, c + w); i++) m = Math.max(m, Math.abs(low[i]));
    return m;
  };
  let bestPhase = 0, bestE = -1;
  for (let p = 0; p < 4; p++) {
    let e = 0, c = 0;
    for (let k = p; k < beatsSec.length; k += 4) { e += peakAt(beatsSec[k]); c++; }
    e = c ? e / c : 0;
    if (e > bestE) { bestE = e; bestPhase = p; }
  }
  return beatsSec.filter((_, k) => k % 4 === bestPhase);
}

const x = await decode(input);
if (x.length < SR * 2) {
  console.error("Audio too short for beat detection (needs 2 s+).");
  process.exit(2);
}
const env = onsetEnvelope(x);
const fps = SR / HOP;
const { lag, confidence } = estimatePeriod(env);
const frames = trackBeats(env, lag);
// keep only beats inside the musical region (first to last strong onset)
let maxEnv = 0;
for (const v of env) if (v > maxEnv) maxEnv = v;
let firstOn = 0, lastOn = env.length - 1;
while (firstOn < env.length && env[firstOn] < 0.3 * maxEnv) firstOn++;
while (lastOn > 0 && env[lastOn] < 0.3 * maxEnv) lastOn--;
const margin = Math.round(lag / 4);
const kept = frames.filter((f) => f >= firstOn - margin && f <= lastOn + margin);
const beats = kept.map((f) => +((f * HOP + WIN / 2) / SR).toFixed(3));
const downbeats = pickDownbeats(beats, x);
const result = {
  bpm: +((60 * fps) / lag).toFixed(1),
  confidence: +confidence.toFixed(2),
  lowConfidence: confidence < 0.25,
  duration: +(x.length / SR).toFixed(3),
  beats,
  downbeats,
};
writeFileSync(outPath, JSON.stringify(result, null, 2));
console.log(`bpm ${result.bpm}, beats ${beats.length}, downbeats ${downbeats.length}, confidence ${result.confidence}${result.lowConfidence ? " (LOW)" : ""}`);
