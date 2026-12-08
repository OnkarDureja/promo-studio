---
name: transition-post
description: Make a 2 to 5 photo transition post (for example old phone to new app, year by year) as a short video for LinkedIn or Instagram. Use when the user has photos from different years and wants the story as one post.
argument-hint: "[kis kahani ki photos hain]"
---
# /transition-post: purani photo se aaj tak, ek video mein

Simple Hinglish. `<STUDIO>` = folder that holds the studio `CLAUDE.md`. Usually reached through `/studio`; the project folder is `<owner>\projects\<YYYY-MM-DD>-<slug>\` with `raw\`.

1. Ask only: kitni photos (2 se 5), har photo ka saal, aur har saal ki ek line. Offer "tum suggest karo", but the years and facts are the user's: never invent them, leave [bracket] gaps. One question, one message.
2. Photos go in `raw\`. Face photos are the user's own, fine. Other people's faces only with his OK, and tag them in the caption if he wants.
3. Write `transition.json` in the project folder:
```
{"title":"3 saal, 3 chehre","images":["raw/a.jpg","raw/b.jpg","raw/c.jpg"],
 "labels":[{"year":"2012","text":"..."},{"year":"2019","text":"..."},{"year":"2026","text":"..."}],"seconds_each":3}
```
Title shows on the first photo only. Keep each line under about 8 words.
4. Make it: `node "<STUDIO>\_engine\formats\faceless-explainer\transition.mjs" "<project>" --brand <kit-id> --out exports/transition-portrait.mp4` (add `--size square` or `--size story` for other shapes). 1080x1350 by default, about 3 seconds per photo, slow zoom, crossfade.
5. Look at 2 frames before showing the user (first and last). Changes: edit `transition.json` and rerun with a new `--out` name (`-r2`).
6. Caption in the brand voice: the story in 3 lines, one question, the CTA. Then offer `/post-ready`.
