---
name: split-story
description: Make a story video where the user's face clip plays together with story photos or clips (split screen, or inside a phone frame). Use for storytelling videos for founder stories and client story videos.
argument-hint: "[kahani + kaun si clip]"
---
# /split-story: chehra + kahani ek screen pe

Simple Hinglish. `<STUDIO>` = folder that holds the studio `CLAUDE.md`. Usually reached through `/studio`; project folder `<owner>\projects\<YYYY-MM-DD>-<slug>\` with `raw\`.

Two looks (ask the user once, default `split`):
- `split`: story on top (about half the screen), the user's face below, brand-color divider.
- `phone`: the user's face fills the screen, the story plays inside a phone frame at the top right.

1. Needs: the user's face clip (he talks the story), and 2 to 6 story items (photos or short clips) with an optional one-line text each. Ask for what is missing in one message. If the user has only the face clip, offer the script help from `script-guide.md` first, then he records, then you build.
2. Noisy voice? Run `node "<STUDIO>\_engine\tools\clean-audio.mjs"` on the face clip first and use the cleaned file (the video takes its audio from the face clip).
3. Write `splitstory.json` in the project folder:
```
{"face":"raw/face.mp4","story":[{"media":"raw/a.jpg","text":"short line","seconds":4},{"media":"raw/b.mp4","text":"..."}]}
```
`seconds` is optional (the rest is split evenly). If the story is shorter than the face clip, the last item holds. Text under about 8 words. Only the user's real photos and clips, no real customers without consent.
4. Make it: `node "<STUDIO>\_engine\formats\faceless-explainer\splitstory.mjs" "<project>" --brand <kit-id> --layout split --out exports/<name>.mp4` (or `--layout phone`). Output 1080x1920.
5. Look at 2 frames (one early, one late) before showing the user. Changes: edit `splitstory.json`, rerun with a new `--out` (`-r2`).
6. Not built yet: burned-in captions on this layout. If the user wants captions, say so honestly, log it in `wishlist\problems.md`, and offer the `reel` skill's captioned version meanwhile.
