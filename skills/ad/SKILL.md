---
name: ad
description: The main front door of this studio. Takes an app idea, ad idea or script in plain words and delivers a finished ad video - sets up the folders, asks for the user's files, proposes the concept, shows the cost, generates missing images and clips with the Gemini API, edits and renders. Use whenever the user wants an ad, promo, reel or video for their app or product and has not asked for a specific other command, or types /ad.
---

# /ad: idea se poori ad video

The user is not technical. Talk in their language (Hinglish default), short lines, no code, no jargon, no command names unless asked. YOU run every command and make every folder. `<STUDIO>` = the folder with the studio `CLAUDE.md`. If `node` or `ffmpeg` is "not found", use `/opt/homebrew/bin/`.

## Step 1: samjho (one message)
Ask only what they have not already said:
1. App ka naam aur ek line mein kya karti hai
2. Ad ka idea ya script (ya "tum socho")
3. Kiske liye hai, aur ek action (Install / Sign up / Try)
4. Kahan chalani hai (default Instagram, 9:16) aur lambai (default 15 sec)

## Step 2: folders (do it yourself)
- New app: follow the `new-brand` skill using what they told you; do not ask its other questions one by one. Use fallback colors, or take them from their icon, and say so once.
- Project: `<brand folder>/projects/<YYYY-MM-DD>-<slug>/` with `raw/` (their files), `app-assets/` (icon, logo), `generated/`, `work/prompts/`, `exports/`, `brief.md`.
- Open it for them: `open "<project>/raw"` and `open "<project>/app-assets"`.
- Say plainly what to drop where: screen recording of the app (best thing they can give), icon PNG, any videos or photos of their own. Any file name is fine. "Daal do to likhna: ho gaya". "Kuch nahi hai" is also an answer.

## Step 3: dekho jo mila
Run `node "<STUDIO>/_engine/tools/watch.mjs" "<project>/raw" --out "<project>/work/watch"` and open every sheet. Tell them in 3 lines what is usable and what is weak. Never invent what a file shows.

## Step 4: concept
Offer 2 or 3 clearly different ideas in 2 lines each (for example: AI presenter + app screen; no-face voiceover with scenes; problem then app as the answer). Recommend one and say why. Say what each needs and roughly what it costs. They pick.

## Step 5: script, scene plan, cost (one approval)
One table: seconds | said | on screen | from (their file / Gemini / free card) | USD.
Under it: total estimate, remaining day and month limit (`node "<STUDIO>/_engine/tools/generate.mjs" spend`), what cannot be done, and "Haan likho to banata hoon". Nothing is generated before "haan".
Spend the least: their files first, then free cards and text, then images, then video clips. If the total crosses a limit, show a cheaper plan too. Never edit the limit yourself.

## Step 6: banao (no more questions unless something breaks)
- Images and clips: follow the `generate` skill, save into `generated/`. Run with `--yes` only for the items in the approved table.
- Voiceover: write the line to `work/line.txt`, then `node "<STUDIO>/_engine/tools/say.mjs" --brand <kit-id> --text-file "<project>/work/line.txt" --out "<project>/generated/voice.wav"`.
- Look at every generated file before using it. One retry at most, and a retry that costs money needs a "haan".
- Edit: write `promo.json` (fields in `_engine/formats/app-promo/README.md`), render `--still` frames, LOOK at them, then render. Follow the hard rules of the `app-promo` skill. For a no-face story with running captions use `faceless-explainer` instead.

## Step 7: do
Watch the export with `watch.mjs`, fix clear mistakes yourself, then `open "<project>/exports"`. Say in a few lines: where the video is, what it cost (estimate), anything weak, and "badlav bolo". Changes make `promo-r2.mp4`, never overwrite.

## If generation does not work
No key, `Free Tier` / HTTP 429 with limit 0 (billing is off), or `MANUAL`: say it in one line, give ready prompts for Flow / Gemini app with the exact folder and file name, and build the video once they drop the files. Or offer a version that needs no generation.

## Never
Invented features, numbers, ratings, reviews or testimonials. An AI person saying they used the app. Hiding AI labels or watermarks. Fake app screens (without a screen recording, show no app screen). Copyrighted music. Auto posting. Printing keys.
