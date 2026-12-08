---
name: learn-style
description: Study 3 to 5 reference reels and turn their editing style into a reusable format file for the current content brand. Use when the user types /learn-style, adds reference reels to formats/refs/, or asks to copy/learn the style or layout of some reels.
---

# /learn-style: reference reels se format banana

The user is a non-technical person. Simple Hinglish (Roman script), short lines.

Usage: `/learn-style <format-name>` (example: `/learn-style myth-buster`)
Reference reels must be in `formats/refs/<format-name>/`. If that folder is missing or has fewer than 2 videos, tell him exactly: "formats/refs/<format-name> naam ka folder banao aur usme 3 se 5 reference reels daalo, phir dobara /learn-style <format-name> likho." and stop.

The goal is to learn the STRUCTURE and RHYTHM of the references, then express it in this brand's identity. We never copy another creator's branding.

## Step 1. Look at every reference (do not skip any)

For each video:
1. `ffprobe`: duration, resolution, fps.
2. Extract frames: one every 1.5 s, plus scene-change frames (`ffmpeg ... select='gt(scene,0.3)'`). Tile them into contact sheets of at most 24 frames each so you can view them in a few image reads. Look at them.
3. Transcribe to get spoken structure and pacing. If GROQ_API_KEY is available (env var, or the line in `<STUDIO>/.secrets.env`), transcribe with Groq first: extract audio with ffmpeg (mono, 16 kHz, mp3) into `work/`, never into `formats/refs/`, then curl https://api.groq.com/openai/v1/audio/transcriptions with model whisper-large-v3, language hi (or en), response_format verbose_json, timestamp_granularities[] word and segment. Never print or write the key. Only if Groq fails, fall back to local whisper with `npx hyperframes transcribe <file> --language hi` (or en) (medium on fast machines, small on 8 GB machines) and tell him it will be slow. If there is no speech, note it.
4. Count cuts per 10 seconds from scene changes.

## Step 2. Extract the pattern (what is common across the references)

Write down only what at least 2 references share:
- **Layout**: where the face is (full screen, circle, split, corner), its size and position as % of the frame, background type (b-roll, solid, gradient, screen recording), where text sits.
- **Hook**: first 2 s: text on screen? spoken question? visual pattern interrupt?
- **Structure**: sections and their rough timing (hook, context, re-hook, payoff, CTA).
- **Captions**: words on screen at once, case, weight, highlight style (color word, box, underline), position.
- **Text graphics**: titles, numbered points, lower thirds, icons, charts.
- **Pacing**: cuts per 10 s, zoom/push-ins, transitions (hard cut, whip, zoom).
- **Sound**: music bed, SFX on cuts, silence.
- **Length**: range.
- **CTA**: spoken, on-screen, comment keyword.

Ignore: the other creator's colors, fonts, logo, handle, watermark, catchphrases and topic.

## Step 3. Write the format file

1. Copy `formats/_TEMPLATE.md` to `formats/<format-name>.md` and fill EVERY field. Map visual style to this brand: colors and fonts come from `brand/brand.md` only.
2. Percentages and pixel values must assume 1080x1920 and respect the safe zone in the template.
3. In the "Reference notes" section, list each reference file name with one line on what it contributed.
4. If the references disagree on something, pick the one that fits this brand's CLAUDE.md and say why in one line.

## Step 4. Confirm with him

Show a short summary (max 8 lines, no tables of raw data): layout in one line, hook style, structure, caption style, pacing, length, CTA. Then ask: "Ye format theek laga? 'haan' likho ya batao kya badalna hai."
Apply his changes to the file. Then tell him: "Ab is format se reel banane ke liye likho: /reel <format-name> raw/<video> \"topic\""

## Rules

- Never upload, repost or re-render the reference reels. They are only for study and stay in `formats/refs/`.
- Do not create a format from 1 reference only; patterns need at least 2.
- Keep the format file under 120 lines. It is read on every reel, so it must be precise, not long.

## v4 analyzer
Also read `.claude/skills/learn-style/analyzer.md` and follow it: measure every reference with numbers and put those numbers into the format file.

## v5 studio
Before anything else, read v5-studio.md in this skill folder. It sets where the work folder, rules, formats, SFX and components are in the new studio levels. It overrides older paths above. Hard rules v4 still win.
