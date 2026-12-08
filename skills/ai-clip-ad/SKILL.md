---
name: ai-clip-ad
description: Plan an AI character ad or an animated-character video (for example a character of the user for an app) as a prompt pack for Flow and Nano Banana, then assemble the clips into a finished video. Use when the user wants a character based ad or an animated explainer with AI-made clips.
argument-hint: "[kya ad / kaun sa character]"
---

# /ai-clip-ad: character ad ya animated video, Flow ke clips se

Simple Hinglish. `<STUDIO>` = folder that holds the studio `CLAUDE.md`. Reached through `/studio`; project folder `<owner>\projects\<YYYY-MM-DD>-<slug>\` with `raw\`.

What is automatic and what is not: the engine writes the script, the character sheet prompt and one prompt per clip, and builds the final video. Short clips and stills can be made with the `generate` skill inside the spending limit; character ads usually need many clips with the same face, which the user makes in Google Flow / Nano Banana. Say in one line at the start which clips will be which.

Rules first:
- A character of the user needs his OK and his own photos only. No real customers, no real client staff, no celebrities, no brand or character lookalikes.
- Claims: no invented feature, no guaranteed result, no before/after promises. Claims in the script need sources (`script-guide.md`).
- Flow output carries a watermark and Instagram may label it as AI. Tell the user once; leave the label on, do not try to hide it.
- No text inside the clips (the engine adds labels and captions). No real faces except the user's own photos.

Steps:
1. **Brief** (one message, max 2 questions): what the ad sells or teaches, who sees it, one must-say. Defaults: 30 to 45 seconds, Hinglish voice, CTA from the brand `CLAUDE.md`.
2. **Script** with `script-guide.md` (3 hooks, sourced facts, word count vs seconds). The user approves.
3. **Character sheet prompt** (once per character, for Nano Banana): fixed look in plain words (age range, clothes in 2 colors from the brand kit, simple flat-illustration or semi-real style, plain background, front + side + 3/4 view). The user saves the result in `raw\character\`. Every later prompt starts with: "Same character as the reference image" and repeats the fixed look line.
4. **Clip prompts**, one per scene: what is shown, camera (static or slow push-in), 6 to 8 seconds, same style line, no text, vertical 9:16. Number them `clip1` to `clipN` so file names match scenes. Give the whole pack as one message the user can paste into Flow one by one.
5. The user drops the finished clips in `raw\` named `clip1.mp4`... Check the count and length of each (`ffprobe`); say which scene is missing.
6. **Build** with the `faceless-explainer` skill: storyboard from the approved script, clips from `raw\`, voice (YourVoic or the user's own, see the brand kit), captions, labels, end card. Same `-r2` rule for changes.
7. Then `/post-ready`.
Limits for now: no automatic lip-sync talking avatar of the user. If the user wants his face to talk, use a real face reel (`/reel`) or `split-story`, and log the wish in `wishlist\wishes.md`.
