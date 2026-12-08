---
name: podcast
description: Edit a full podcast episode (one camera or one pre-mixed video) into a clean YouTube-ready episode with loudness, intro/outro, chapters, description and captions file, and suggest short clips. Use when the user types /podcast or asks to edit a podcast episode.
---

# /podcast: poora episode

Simple Hinglish. The open folder must be an episode folder (`raw\`, `episode.md`) under a show folder with a podcast CLAUDE.md. If not, run /new-podcast first.

## Step 1. Check (silent unless a problem)
- ffprobe the raw file(s): duration, resolution, fps, audio channels. More than one video file that are different camera angles: stop and explain multi-camera is not supported (see `_library\docs\kya-ho-sakta-hai.md`).
- Free disk space must be at least 3x the raw file size.
- Tell him the expected time once: render time is roughly the episode length or more on this computer; best run at night with other apps closed.

## Step 2. Transcript (Groq, chunked)
- Extract audio: mono, 16 kHz, mp3 32 kbps into work\. If the file is over 24 MB, split into 20-minute chunks with 2 s overlap, transcribe each with Groq whisper-large-v3 (verbose_json, word + segment timestamps), shift timestamps and merge, dropping the overlap duplicates. Never print the key.
- Save work\transcript.json and work\transcript.txt (with [hh:mm:ss] every paragraph).

## Step 3. Edit plan (show and get approval)
Show a short list, not the transcript:
- Start point and end point (cut the pre-roll chatter and post-roll), with the first and last sentence.
- Removals: only clear mistakes the host or guest called out ("phir se bolta hoon", "cut it"), long silences over 2.5 s (shorten to 0.8 s), and off-topic breaks he asks for. Never change the meaning of what was said.
- Chapters: 5 to 12, each with time and a 3 to 6 word title.
Ask: "Theek hai toh 'haan' likho, ya batao kya badalna hai."

## Step 4. Render the episode (FFmpeg only, no HyperFrames)
- Cut list applied with short 30 ms audio fades at every cut. Intro and outro from the show CLAUDE.md (if any). Disclaimer card 4 s at start if set (simple text, brand colors).
- Audio: high-pass 70 Hz, light noise reduction (afftdn, conservative), loudness normalize to -16 LUFS integrated, true peak -1.5 dBTP (YouTube safe).
- Video: H.264, same resolution as source (max 1920x1080), preset veryfast, CRF 21, AAC 160k. Output: exports\<date>_<show>_ep<NN>.mp4.
- One render at a time. Write progress to work\timing.log.

## Step 5. Files to hand over
- exports\...description.txt: YouTube title (3 options), description (summary, guest line, disclaimer, CTA), chapters list in YouTube format (00:00 first).
- exports\...captions.srt from the transcript, timed to the edited episode.
- work\clip-ideas.md: 5 to 8 clip candidates (start, end, hook line, why). Tell him: "Clips banane ke liye /clipper likho."

## Rules
- Accuracy: never cut a sentence so its meaning changes; flag any claim that sounds risky for him to check, do not fix it yourself.
- Guest consent: if episode.md says no consent for clips, do not suggest clips.
