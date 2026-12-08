---
name: app-promo
description: Make a short promo video or install ad for a mobile or web app (presenter clip, splash, app screen recording, round presenter in the corner, end card). Use when the user types /app-promo, or wants an app promo, app ad, install ad or product video made from a script and a screen recording.
---

# /app-promo

Talk in the user's language (Hinglish default), short lines, no code shown. `<STUDIO>` = the folder with the studio `CLAUDE.md`. Renderer and field list: `<STUDIO>/_engine/formats/app-promo/README.md` (read it first).

## Hard rules
- Show only what the app really does, as the screen recording shows it. No invented features, numbers, ratings or reviews.
- An AI-made person is a presenter. Never write or keep first-person experience lines for them ("I used it", "it changed my mind"). Write them as "see how it works". Real experience lines need a real person who used the app, with consent.
- AI-made person: set `ai_presenter: true`. Never hide a generator's watermark or label.
- No copyrighted music. Never touch `raw/`. Never overwrite an export.

## Steps
1. **Ask only what is missing, one message:** app (brand folder; none yet: `new-brand`), who the ad is for, length (default 12 to 15 s), the one action (default "Install now"), script or "tum likho".
2. **Project:** `<owner>/projects/<date>-<slug>/` with `raw/`, `app-assets/`, `brief.md`. Give full paths. Needed: app screen recording (`raw/screen.mp4`), icon PNG. Optional: presenter clip, splash clip, mockup frame PNG, end video.
3. **Script and plan** before anything: about 2.5 words per second. Show a table: seconds | said | on screen | HAVE or NEED. Wait for approval.
4a. **Generation cost plan (before any spend):** from the approved script, show one table: each image or clip, file name, made by Gemini API or by hand, estimate in USD, then the total, what is left of today's and this month's limit (`generate.mjs spend`), and that the real bill is in Google AI Studio. Generate only after the user says yes to that table; run the commands yourself with `--yes`. Google Flow has no tool here: anything meant for Flow is a manual prompt.
4. **Missing presenter or splash:** use the `generate` skill (estimate and a yes first). If it says manual, or there is no Gemini key, give ready-to-paste English prompts (Flow for video, Nano Banana for stills): 9:16, person, place, exact line to speak in quotes, natural accent named, no text or logo inside. File name to save as.
5. **Watch every file** with `node "<STUDIO>/_engine/tools/watch.mjs" "<project>/raw" --out "<project>/work/watch"`. Open every sheet. Check what is really spoken (word timings in the report); a repeated or wrong word gets cut using two `voice` pieces. Never guess.
6. **Write `promo.json`**, run `--still` at one time per scene, LOOK at the stills (face cropped well, text not covering the app, nothing in the Meta safe-area edges), then render.
7. **Check the export:** watch.mjs on it again; length, what is spoken, frames. Report anything weak in one line.
8. Changes: edit `promo.json`, render with `--out exports/promo-r2.mp4`.

## Not built
Burned-in captions on this format, lip-sync, 3D motion graphics. Say so, offer the closest option, log it in `_engine/wishlist/wishes.md`.
