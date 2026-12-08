---
name: reel-review
description: Quality-check a finished reel against the brand kit, the format file and the brand checklist before it is posted. Use when the user types /reel-review, at the end of every /reel, or when asked whether a video is ready to post.
---

# /reel-review: post karne se pehle check

Usage: `/reel-review <video path>`. If no path is given, review the newest file in `exports/`.
Read `CLAUDE.md`, `brand/brand.md`, `checklist.md` and the format file named in the reel's work folder (if known).

Run every check. Do not trust that something is right because it was intended; verify it on the actual rendered file.

## A. Technical (measure with ffprobe/ffmpeg)

- Resolution exactly 1080x1920, 30 fps (or the format's fps), H.264, AAC audio.
- Duration within the format's range.
- Loudness: integrated about -14 LUFS (accept -16 to -12), true peak below -1 dBTP (`ffmpeg -af loudnorm=print_format=summary -f null -`).
- No silent gap longer than 0.6 s (`silencedetect=n=-40dB:d=0.6`), except where the format intends one.
- No black or frozen frames longer than 0.5 s (`blackdetect`, `freezedetect`).
- File size below 250 MB.

## B. Visual (look at frames)

Extract frames at 0.0 s, 0.5 s, 1.5 s, every 3 s after, and the last 1 s. Tile into contact sheets and look at them. Check:
- Hook frame (0 to 1.5 s) is readable and makes sense with sound off.
- No text, caption or logo inside the unsafe zones (top 250 px, bottom 400 px, right 140 px).
- Colors and fonts match `brand/brand.md`; logo present where the format says, not stretched.
- Captions: Roman-script Hinglish (no Devanagari unless brand.md allows it), no spelling mistakes in brand or product terms, not covering the face.
- Face never cut off awkwardly; circle/frame layout matches the format.
- Nothing from a reference creator (handle, watermark, logo) is visible.

## C. Content (read the captions file / transcript)

- First line opens with the brand's audience keyword or a clear question, as CLAUDE.md requires.
- The answer is not given in the first 5 s; a re-hook exists around the middle.
- Video ends within 2 s after the payoff or CTA.
- CTA matches the brand's CTA in CLAUDE.md.
- No item from brand.md's "never claim" list. No unsourced statistic, no guaranteed outcome ("100% theek", "permanent cure"), no customer identity without consent.
- Every item in `checklist.md`.

## D. Captions vs audio (mandatory)
- Re-transcribe the rendered file (Groq if GROQ_API_KEY is set, else local whisper) and compare with the captions line by line. FAIL if any caption is not in the audio, any word is cut at a cut point, or any director cue ("action", "cut", "one, go", "3 2 1") is audible.
- FAIL if more than 3 cards, or if a card repeats the caption shown at the same time, or a card appears more than 0.5 s away from its line.

## Output

Reply to the user in Hinglish, short:
- `PASS` with one line, or
- `FIX NEEDED` and a numbered list, each item one line: what is wrong, at what second, and the fix.
If this review was called from /reel, fix the items yourself, re-render, and review again (max 2 rounds), then report.

## v5 studio
Before anything else, read v5-studio.md in this skill folder. It sets where the work folder, rules, formats, SFX and components are in the new studio levels. It overrides older paths above. Hard rules v4 still win.
