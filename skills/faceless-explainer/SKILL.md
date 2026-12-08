---
name: faceless-explainer
description: Make a no-face explainer reel (AI clips + Hindi voiceover + labels + running captions + brand end card) from a script and raw clips. Use when the user asks for a faceless, no-face, explainer or educational reel for any brand or client.
---

# Faceless explainer reel

Output: 1080x1920 reel, brand voice (YourVoic), word-by-word captions, brand colors, end card with logo, loudness -14 LUFS.

## Where things are
- Engine: the `_engine` folder inside the Promo Studio folder. Format code: `_engine/formats/faceless-explainer/`. Brand kits: `_engine/brands/<brand>/kit/`.
- Keys: `<Promo Studio>/.secrets.env` (YOURVOIC_API_KEY, GROQ_API_KEY). Never print, copy or commit this file.
- Each reel is its own project folder (NOT inside `_engine`), made by /studio: `<owner>/projects/<YYYY-MM-DD>-<slug>/` with `storyboard.json`, `raw/` (clips), `brief.md`; the tools create `build-v6/` and `exports/`.
- `--brand` is the kit id: the `Kit id:` line in the owner's `brand/brand.md` (for example `demo-app`).
- First time on a machine: run `npm install` inside the format folder.

## Steps
1. **Ask only what is missing:** brand, topic or the user's script, raw clips (usually Flow clips). If the user gives only a topic, draft the script with `_engine/skills/studio/script-guide.md` and show it to him before anything else.
2. **Fact check (mandatory).** List every number and product claim in the script with its source (paper, guideline, year). If a claim has no solid source, say so and suggest a safer line. The user approves the claims before voiceover. Put the main source on screen in one label (example: "701 adults · Lancet 2024").
3. **Look at the clips.** For each clip make a contact sheet (1 frame per second) with ffmpeg and pick in/out points that match each scene.
4. **Write `storyboard.json`** in the project folder. Fields:
   - top: `brand`, `fps` (30), `label_top` (0.2), `output` (`exports/<slug>.mp4`), optional `max_total` (default 68 s), `caption_y` (0.8), `language` (hi)
   - per scene: `id`, `vo` (Devanagari, for the voice), `vo_roman` (Hinglish in Roman script, shown as captions), `label` (1 or 2 short lines), optional `style` (`hook` for scene 1, `result` for the key number), `clips` [["raw/01.mp4", start, end], ...], optional `label_top`, `pingpong`, `dissolve_in`
   - last scene: `end_card` [client name, tagline] with a short CTA in `vo`
   - Keep labels above 0.65 of the height so they never touch the captions.
5. **Run, one at a time, from the format folder** (a changed reel gets a new `output` name like `-r2`; never overwrite an export the user has seen) (show the user the output of each):
   - `node vo.mjs "<project>" --brand <brand>`
   - `node captions.mjs "<project>" --brand <brand>`
   - `node build.mjs "<project>" --brand <brand>`
   - Text-only changes later: `node build.mjs "<project>" --brand <brand> --overlay-only` (fast, no re-render of clips)
6. **Check before saying done:** ffprobe (1080x1920, length), a frame grid of 8 frames across the reel (look at it), and the caption word counts from step 5 (script words vs heard words should be close; a big gap means captions will drift). Report problems honestly.
7. **Hand over:** path of the export, length, list of sources used. The user posts it himself.

## Rules
- Voice and colors always come from the brand kit. Do not change them per reel.
- Never invent statistics. No source, no number.
- If a clip shows a real customers or a real person, ask the user whether written consent exists before using it.
- AI-made clips: remind the user about Instagram's AI label when the reel shows AI-made people or scenes.
- Voice from a real recording (the user's own) must first go through `node _engine/tools/clean-audio.mjs "<file>"`.
