# Format: faceless explainer (v6, Node)

Raw clips + script in, 1080x1920 reel out, with labels, running captions, brand end card.

## Project folder
```
<project>/
  storyboard.json   scenes: vo (Devanagari), vo_roman, caption (optional), label, style (hook/result), clips, end_card
  raw/              clips from the user (Flow etc.)
  build-v6/         work files (auto)
  exports/          final video (auto, name ends _v6.mp4)
```
Keys: `<Promo Studio>/.secrets.env` with `SARVAM_API_KEY=` and `GROQ_API_KEY=`. Never inside `_engine`.

## One-time setup (each machine)
`npm install` inside this folder (installs @napi-rs/canvas, which draws labels and captions; no libass/drawtext needed in FFmpeg).

## Run (3 steps)
```
node vo.mjs "<project>" --brand demo-app          # voiceover (Sarvam). --reuse-old-vo to copy old build/vo*.wav
node captions.mjs "<project>" --brand demo-app    # word timings (Groq whisper)
node build.mjs "<project>" --brand demo-app       # render. --no-captions to skip captions
```

## Storyboard notes
- `style: "hook"` and `style: "result"`: both lines come from `label` (no numbers hardcoded any more).
- Optional: `caption` (text shown as running captions, default `vo_roman`), `no_captions`, `pingpong`, `dissolve_in`, `own_size`, `label_top`, top-level `caption_y` (default 0.8), `language` (default hi), `max_total` (default 68).

## Known limits (v6 step A/B)
- Caption timing maps script words onto whisper words by position. Good when script and audio match; check every render.
- Brand fonts: if brand.json has no font file, system Arial Bold is used.
- No HyperFrames data visuals yet (step C).
