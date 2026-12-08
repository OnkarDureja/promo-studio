---
name: clipper
description: Find the strongest short moments inside a long video (podcast, talk, long take) and turn the approved ones into vertical reels. Use when the user types /clipper or asks to make short clips or reels from a long video.
---

# /clipper: lambi video se short reels

1. Source: a video in raw\ (or an exported podcast episode). Reuse work\transcript.json if it exists; otherwise transcribe with Groq (chunk files over 24 MB as in the podcast skill).
2. Find 5 to 8 candidates, each 20 to 60 s, that: start with a strong hook sentence (question, surprising claim, clear problem), make sense without context, end on a complete thought, and contain no customer-identifying details. Never cut mid-sentence; apply the Hard rules cut rule at both ends.
3. Show a compact table: #, start-end, length, hook line (max 12 words), why it works (max 8 words). Ask: "Kaunse banane hain? Number likho (jaise 1,3,4) ya 'sab'."
4. For each chosen clip: cut it into work\clip-<n>\source.mp4 (re-encode, accurate cut), then run the /reel flow with format talking-head-ui-cards for single-speaker talking clips or talking-head for others, unless the brand or series says otherwise. Vertical 1080x1920: if the source is horizontal, crop around the active speaker's face (detect face position from a few frames) instead of letterboxing. Storyboard approval stays mandatory, but show all chosen clips' storyboards together to save time.
5. Exports go to clips\ (podcast episode) or exports\ (others), named <date>_<slug>_clip<n>.mp4, each with its caption .txt.
6. One render at a time. Stop cleanly if the plan limit is near and note progress in work\clip-plan.md.
