---
name: new-series
description: Create a new content series (e.g. "30 din, roz 1 reel") for a brand or client app, with its own rule-book, recurring elements and tracker. Use when the user types /new-series or says he has a new series idea or a batch of reels to plan.
---

# /new-series: nayi series ka folder aur rule-book

Talk in simple Hinglish, one question at a time, each answerable in one line. Never show code.

## Step 1. Five questions (skip any the user already answered)
1. "Ye series kiski hai?" List brand folders (01, 02, 03 ...) and clients in `04 Clients\` as numbered options.
2. "Series ka naam aur ek line mein idea?"
3. "Kitni reels aur kitni baar post hongi?" (example: 30, roz 1)
4. "Har reel mein kya same rahega?" Offer defaults he can accept with "haan": badge "Day {n}/{total}" top-left, brand CTA, no fixed intro. Also ask for series hashtags (or "auto").
5. "Kaunsa format zyada use hoga?" List formats from `_library\formats\` plus brand/client formats, one line each.

## Step 2. Create
1. Folder: `<owner>\series\<slug>\` where slug = short lowercase-dashed name. If it exists, ask before using it.
2. Copy `<STUDIO>\_templates\series\` into it (CLAUDE.md, tracker.csv). Create `raw\`, `work\`, `exports\`.
3. Fill every `{{...}}` in the new CLAUDE.md from the answers. Unanswered optional fields: write "none". Consent: "none yet".
4. tracker.csv: one row per reel, n = 1..total, status = pending, title empty, raw_file empty, format = default format.

## Step 3. Raw files
Tell him in max 3 lines:
- "SSD se clips is folder mein daalo: <full path>\raw"
- "Naam 01.mp4, 02.mp4 ... rakho toh Day number apne aap match hoga. Naam alag hain toh bhi chalega."
- "Daal do, phir mujhe 'scan karo' likho."

## Step 4. Scan (when he says scan, or files are already there)
1. List video files in raw\. Match to tracker rows: by leading number in file name, else in sorted order. Write raw_file for each row.
2. For each clip: ffprobe (duration, resolution) and a quick Groq transcript (same method as the reel skill, mp3 mono 16 kHz into work\). From the transcript write a short title (max 6 words) in the title column, and a note if: under 1080p, longer than the format max, background voices, or no speech.
3. Show a compact table: n, title, length, problem (if any). Ask: "Order theek hai? Koi reel aage-peeche karni ho toh batao."
4. Save. Final line: "Series ready. Roz is folder ko Claude mein kholo aur /series-next likho."

## Rules
- Never move or rename files in raw\ (only record their names in the tracker).
- Do not start editing any reel in this skill.
