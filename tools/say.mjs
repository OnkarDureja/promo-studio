#!/usr/bin/env node
// One voiceover wav with a brand's voice.
// Usage: node say.mjs --brand <kit-id> --text-file line.txt --out voice.wav [--voice hi_male] [--pace 1.05]
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, synth, duration } from '../formats/faceless-explainer/lib.mjs';

const argv = process.argv.slice(2), opt = {};
for (let i = 0; i < argv.length; i += 2) opt[argv[i].replace(/^--/, '')] = argv[i + 1];
const die = (m) => { console.error(m); process.exit(1); };
if (!opt.brand || !opt.out || !(opt['text-file'] || opt.text)) die('Usage: node say.mjs --brand <kit-id> --text-file line.txt --out voice.wav [--voice variant] [--pace 1.05]');
const file = path.join(ENGINE, 'brands', opt.brand, 'kit', 'voice.json');
if (!fs.existsSync(file)) die(`No voice.json for brand ${opt.brand}`);
const { variants = {}, ...base } = JSON.parse(fs.readFileSync(file, 'utf8'));
if (opt.voice && !variants[opt.voice]) die(`Unknown voice "${opt.voice}" (have: ${Object.keys(variants).join(', ')})`);
const out = path.resolve(opt.out);
if (fs.existsSync(out)) die(`Already exists, will not overwrite: ${out}`);
fs.mkdirSync(path.dirname(out), { recursive: true });
const text = opt['text-file'] ? fs.readFileSync(opt['text-file'], 'utf8') : opt.text;
await synth(text, out, { ...base, ...(variants[opt.voice] || {}) }, opt.pace ? Number(opt.pace) : undefined);
console.log(`done: ${out} (${duration(out).toFixed(2)}s)`);
