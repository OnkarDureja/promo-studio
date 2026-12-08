---
name: post-ready
description: Final check before posting anything (video, carousel, poster, thumbnail) - technical check, hook score, fact check, caption and LinkedIn text, then copy everything into a ready-to-post folder. Use when the user types /post-ready, or says "post karne layak hai?", "ready hai?", or when a piece of content is finished.
---

# /post-ready: post karne se pehle poora check

Simple Hinglish. `<STUDIO>` = the folder that holds the studio `CLAUDE.md`. Usage: `/post-ready <file or folder>`. With no path, take the newest export in the open work folder.

## Step 1. Know what it is
Brand or client (from the folder), type (video, carousel, poster or thumbnail) and its plan row if `<owner>\plans\` has one. Read the owner `CLAUDE.md`, `brand\brand.md` and `checklist.md`. Client content: client rules and consent log only.

## Step 2. Technical and visual check
- **Video:** run the `reel-review` skill on it and follow its result. Do not repeat its checks.
- **Carousel or poster:** read each PNG's size with `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 <file>`. Expected: carousel 1080x1350; poster sizes 1080x1080, 1080x1350, 1080x1920, 1280x720, 1200x627 as planned. Then open every image and look at it: text cut off, too small, crowded, a face or logo stretched, brand colors wrong, any other brand's name or logo, handle or watermark of someone else. Story images: nothing important in the top 250 px or bottom 340 px.
- Any failure: fix it (shorter words, re-render with the right command) and check again, max 2 rounds. Then report.

## Step 3. Hook score
Score the first line the viewer sees or hears (video: first 3 seconds; carousel: cover; poster: headline). 0 to 2 each:
1. Names the audience or their situation in specific words.
2. Gives a stake, a surprise or a real question.
3. Does NOT give the answer yet.
4. Readable in 2 seconds with sound off.
8 or 7 = good. 5 to 6 = offer one better line. 4 or less = rewrite it and show both. Never auto-change a hook; the user decides.

## Step 4. Fact check (mandatory)
List every number, study, product claim and quote as a short table: claim, where it appears, source. Mark `NO SOURCE` where there is none. Stop and ask if any: unsourced number, "100% theek", "permanent cure", a guaranteed result, a customer faces, name or report without consent in the client or series CLAUDE.md, a quote without a real person's okay. Never invent a source.

## Step 5. Words to post with it
- `caption.txt`: hook line, 2 to 4 short lines, the brand CTA from the owner `CLAUDE.md`, 3 to 5 hashtags. Plain words, no em-dashes.
- If the owner `CLAUDE.md` asks for a LinkedIn version : write `linkedin.txt`, longer and more professional, same facts.

## Step 6. Pack it
Copy (never move) the final files into `<owner>\ready-to-post\<YYYY-MM-DD>\<slug>\`: the video or PNGs, `caption.txt`, `linkedin.txt` if any, and `check.txt` with: type, sizes, hook score, the fact table, the date. If a plan row exists, set its `status` to `ready` and fill `file`.
Tell him in 3 lines: PASS or what is still open, the folder path, and "Phone pe bhej do aur khud post karo."

## Never
- Never post anything. Never delete or overwrite the originals. Never mark something ready while a check is open.
