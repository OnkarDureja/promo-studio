---
name: generate
description: Generate an image or short video clip with the Gemini API within a spending limit, or give a manual prompt when it would cost too much. Use when a piece needs an image, background, character or clip that the user does not have, or the user types /generate or asks to generate something with Gemini.
---

# /generate

Tool: `node "<STUDIO>/_engine/tools/generate.mjs"`. Limits: `<STUDIO>/gemini-budget.json`. Spend so far: `generate.mjs spend`.

## Before spending, in this order
1. **Do we need AI at all?** First choice: the user's own file, a screen recording, or what the renderers draw for free (gradient, text card, chart, phone frame). Reuse an earlier generated file when it fits (`_library/components/`).
2. **Cheapest thing that works:** a still image (with the renderer's slow zoom) before a video clip.
3. **Ask** what is missing in one short message (what is shown, mood, who, where). Do not guess brand details.
4. **Batch plan:** list every item the piece needs with file name, image or video, and estimate. Total at the bottom. One "haan" approves that list only. A new or repeated item needs a new "haan".
5. Run each command WITHOUT `--yes` first if unsure of the price. Add `--yes` only after the user approved that item in chat. Never edit `gemini-budget.json` to get past a limit; only the user changes it.

## When to give a manual prompt instead
The tool exits with `MANUAL` (code 3) over a limit. Also choose manual, and say why in one line, when: more than 3 video clips are needed, the same person must look identical across many clips, long talking dialogue is needed, or a result needs many tries. Give the full English prompt, the app (Flow for video, Gemini app for image), the file name and the folder.

## Prompt rules
English. What is shown, style, camera, 9:16 (or the piece's size), no text, logo or watermark inside, calm area where our text goes, no real or identifiable person, no brand or character lookalikes. Put prompts in `<project>/work/prompts/<name>.txt` and pass `--prompt-file`.

## After every generation
Open the image, or run `tools/watch.mjs` on the clip and open the sheets. Check hands, face, unwanted text, shape, and the spoken line. Report problems plainly. At most ONE retry per item without asking again about the approach; after that, switch to a manual prompt.

## Never
No fake users, testimonials, before/after results or fake app screens. An AI person is a presenter only. Do not remove or hide AI watermarks or labels. Never print or copy the API key.
