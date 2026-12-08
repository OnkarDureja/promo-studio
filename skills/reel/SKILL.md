---
name: reel
description: Make or edit an Instagram/LinkedIn reel from raw footage for any brand or app in the studio. Use when the user types /reel, or asks to edit, cut, caption or create a reel/short video from a file in raw/.
---

# /reel: raw footage se finished reel

The person using this is a non-technical person. Talk in simple Hinglish (Roman script), short lines, no jargon. Never show him code unless he asks. Every question you ask him must be answerable in one word or one sentence.

Usage: `/reel <format> <raw file> "<topic or script>"`
Example: `/reel educational-facecam raw/intro.mp4 "app mein pehla kaam kaise karein"`
Any part can be missing. If the format is missing, list the files in `formats/` (except `_TEMPLATE.md`) and ask which one. If the raw file is missing, list `raw/` and ask. If the topic is missing, take it from the transcript.

## Step 0. Preflight (silent unless something fails)

1. Confirm the current folder is a brand folder: it must contain `CLAUDE.md`, `brand/brand.md`, `formats/` and `raw/`. If not, stop and say: "Pehle Claude mein sahi brand ka folder kholo (Code tab > folder choose karo)."
2. Read, in this order, and treat them as binding: `CLAUDE.md`, `brand/brand.md`, `formats/<format>.md`, `checklist.md`.
3. If `brand/brand.md` still has `TODO` values for colors or fonts, tell him once: "Brand kit abhi adhoori hai, main temporary colors use kar raha hoon." Continue with the fallback values written in that file.
4. Check the raw file with `ffprobe`: duration, resolution, rotation, fps, audio present. If there is no audio track and the format needs speech, stop and tell him.
5. Every file you create (transcripts, audio, segments, compositions, drafts) goes inside `work/<slug>/`. Never write into `raw/`. Pass the output folder explicitly (for transcribe: `-d work/<slug>`).
6. If the hyperframes skills are available, follow them for every composition, lint, preview and render detail. This skill decides WHAT to make; the hyperframes skills decide HOW the HTML composition is written. Do not invent HyperFrames syntax.

## Step 1. Transcript

1. Run `npx hyperframes transcribe <raw file> --model medium --language hi -d work/<slug>` (always `medium`; NEVER switch to a bigger model such as large or large-v3 without asking, it is a multi-GB download and freezes for many minutes; if a part is unclear, ask him what he said instead of re-transcribing) (use `--language en` if `brand.md` says the brand speaks English on camera). Keep word-level timestamps.
2. Captions must be **Roman-script Hinglish**, never Devanagari. Convert every Devanagari word to how an Indian creator would type it on Instagram ("aap", "dekho", "kyunki"). Keep English words in English ("app", "download", "feature"). Keep every timestamp exactly as Whisper gave it; only the text changes.
3. Fix product and brand terms the model mishears (the app name and feature names from brand.md). Do not change meaning. If a word is unclear, mark it `[?]` and ask him at the storyboard step.
4. Whisper sometimes translates Hindi into English words that were never spoken ("lekin the real problem", "here is ki"). Read every caption line and restore what was actually said in Hinglish. Keep genuine English phrases he really spoke.
5. Save `work/<slug>/transcript.json` and `work/<slug>/captions.txt`.

## Step 2. Cut list

From the transcript, propose cuts:
- dead air longer than 0.4 s (keep 0.1 s padding either side)
- repeated takes: keep the LAST clean take of a repeated sentence
- filler words at sentence starts ("umm", "toh basically", "matlab") when cutting them does not break the sentence
- anything before the first real sentence and after the last one
Never cut more than 5 s in one piece as a "repeated take" on your own: list it in the storyboard as a question ("17 se 31 s repeat lag raha hai, kaatun?"). When unsure, keep it. Never cut inside a word. Never cut a factual statement in a way that changes its meaning.

## Step 3. Storyboard and approval (mandatory, never skip)

Show him ONE compact table, nothing else:

| # | Time | Section | Kya bola jayega (short) | Screen pe kya dikhega |
|---|------|---------|-------------------------|-----------------------|

Sections must follow the structure in the format file. If the format does not define one, use: Hook (0 to 2 s) > Context > Re-hook (around the middle) > Payoff > CTA.

Then check the content against these rules and flag problems in plain words below the table:
- Hook: does the first sentence open the brand's audience keyword (see CLAUDE.md) and create a question? If the answer comes within the first 5 seconds, warn: "Answer bahut jaldi aa raha hai, log yahin chhod denge."
- Re-hook present in the middle?
- Video ends within 2 seconds after the payoff/CTA? Anything after payoff is cut.
- Any claim, number or study mentioned: is it in the "never claim" list of brand.md? If a statistic has no source, flag it.
- Total length within the format's range.

End with exactly: "Theek hai toh 'haan' likho, ya batao kya badalna hai."
Do not build anything until he approves. Apply his changes and re-show only the rows that changed.

## Step 4. Build

1. Create `work/<slug>/` and build the composition there with HyperFrames, at 1080x1920, 30 fps, following the format file's layout exactly (face position and shape, background, caption position, logo position, safe zones).
2. Use only colors and fonts from `brand/brand.md`. Fonts load from `brand/fonts/`. Never copy colors, logos, handles or watermarks from reference reels.
3. If `assets/broll/` is empty, enlarge the face circle to about 70% of the width and place title and cards directly under it so no large empty area remains. The very first frame must already show the title (it becomes the Instagram thumbnail).
4. Captions: word-by-word highlight synced to the transcript timestamps, max 3 to 4 words on screen, inside the safe zone, style as defined in the format file.
5. B-roll and graphics: only from `assets/broll/`, the raw footage, or generated graphics (text, shapes, icons, simple charts). Do not download anything from the internet without asking. If the format needs b-roll that is not there, use a branded motion-graphic card instead and mention it in the summary.
6. Music: do NOT add music. He adds trending audio inside Instagram. Keep voice clean, normalized around -14 LUFS. Subtle SFX (whoosh, pop) on cuts only if the format file allows it and the files exist in `assets/sfx/`.
7. Run hyperframes lint and inspect; fix every error before rendering.

## Step 5. Draft, then final

1. Render a DRAFT (`--quality draft`) to `work/<slug>/draft.mp4`. Tell him: "Draft ready hai: work/<slug>/draft.mp4. Dekh ke batao kya badalna hai, ya 'final' likho." Open the folder for him if possible.
2. Apply changes. Small changes ("font bada karo", "ye line hatao") need no new storyboard.
3. On "final": render `--quality high` to `exports/<YYYY-MM-DD>_<slug>_v<n>.mp4`. Never overwrite an older export; bump the version.
4. Run the `reel-review` skill on the final export. If review fails, fix and re-render before telling him it is done.

## Step 6. Handover

Also write `exports/<same name>.txt` containing: a ready-to-paste Instagram caption in the brand's tone (hook line, 2 to 4 short lines, CTA from CLAUDE.md, 5 to 8 relevant hashtags), and for LinkedIn brands a 3 to 5 line post version.

Final message to him, max 4 lines:
- reel ka path
- caption file ka path
- ek line: Instagram pe kaunsa audio lagana better rahega (type, not a specific copyrighted song)
- agar kuch compromise hua (missing b-roll, unclear word) toh ek line

## Editing rules learned from real tests (binding; if anything above conflicts, these win)

Format choice
- If he does not name a format, or the footage does not match the format (for example a plain talking head given with educational-facecam), ASK which layout he wants before building. Never assume face-in-circle for talking-head footage. Plain talking head = `talking-head`.

Transcript
- If GROQ_API_KEY is available (env var, or the line in `<STUDIO>/.secrets.env`), transcribe with Groq: extract audio with ffmpeg (mono, 16 kHz, mp3), then curl https://api.groq.com/openai/v1/audio/transcriptions with model whisper-large-v3, language hi, response_format verbose_json, timestamp_granularities[] word and segment. Never print or write the key. Only if Groq fails, fall back to local whisper (medium on fast machines, small on 8 GB machines) and tell him it will be slow.
- Before transcribing, find the director countdown or cue at the start ("3 2 1", "action", "rolling", "start") and transcribe from after it; a countdown at the start makes Whisper stop early.
- Use REAL word timestamps from the transcriber. Never spread words evenly across a segment by estimate.

Cue words and background voices
- Check EVERY pause longer than 0.3 s (not only clip start and end) for background voices or director cues ("start", "cut", "action", "one, go", "take", "okay"). Transcribe each pause separately with an initial prompt listing those words. Cut every pause that contains one. If a cue overlaps the speaker's words and cannot be cut, tell him the exact time; never hide it.

Cuts
- Never reorder parts of a single continuous take; keep the recorded order unless he explicitly asks.
- Place every cut at the quietest point (lowest RMS in 25 ms windows) within 0.5 s of the intended cut. Room noise is often around -25 dB, so do not rely on -45 dB silencedetect.
- Never cut inside a word. Check 1 s of audio around every cut after rendering.
- No cut within 80 ms of any word's end timestamp. The cut point, including the start of its crossfade, must be at least 80 ms after the last word's end. Before placing every cut, list the word end timestamps around it and move the cut if it is too close. Word endings like "s" or "sh" are quiet and get swallowed by a crossfade that starts too early.
- Every cut gets a 60 to 80 ms audio crossfade, and a jump cut in the same take gets a small zoom punch-in (1.00 to 1.06) on the new shot so it does not feel like a jerk.

Captions and cards
- Captions show ONLY words that are clearly audible in the final audio. If the transcript has words after the last audible word, drop them.
- 4 to 6 words per caption group, max 2 lines, no lone 1 to 2 word flashes.
- Max 3 overlays per reel, CTA card included (for example key idea, context, CTA). The opening title and the captions do not count. A card must never repeat what the caption is saying at that moment.
- CTA card default position: upper part of the frame, 13 to 29% of the height (about y=250 to 560 on 1920). Make it big (main line about 88 px bold, "link bio mein" line about 56 px) and keep the eyes clear. It must never overlap the captions. This overrides the card position in the format file for the CTA card only.
- Each card appears exactly when its line starts (from word timestamps) and leaves when the next idea starts.

Re-renders
- After a small change (one card, one caption), do not render the draft again; render the final directly. Still run check and look at a snapshot of the changed moment before the final render.

Before calling a draft or final done
- Re-transcribe the rendered file and compare it line by line with the captions. Report any caption that does not match the audio, any cut word, and any cue word still audible.

## Hard rules

- One reel at a time. Finish or park the current one before starting another.
- Never delete or modify anything in `raw/`.
- Never invent product facts, statistics, testimonials or customer results. Never show customer faces or names unless he confirms consent.
- If something fails twice, stop, say in one simple line what failed, and tell him to paste a screenshot of the error in the chat.
- Keep token use low: do not re-read big files you already read in this session, and do not print transcripts or code into the chat.

## v4 upgrades
Before planning any reel, also read `.claude/skills/reel/v4-upgrades.md` and follow it (new formats, layer plan, pattern interrupts, beat sync, SFX, caption styles, CTA end card, speed). If anything there conflicts with an older line above, v4-upgrades.md wins; the "Hard rules v4" section still wins over both.

## Hard rules v4 (override anything above if they conflict)
- CUT RULE: Before every cut, read the word end timestamps from the transcript. Never cut inside a word or within the last 80 ms of a word end. Place the cut at the lowest-RMS point in the gap AFTER (word end + 80 ms). If the gap is shorter than that, do not cut there.
- OVERLAY LIMIT: Max 3 overlays visible per reel, COUNTING the title card and the CTA (title + 1 card + CTA = 3). Exception: if the format file says "overlay-limit: sequential", count only overlays visible at the same moment.
- CTA PLACEMENT: In talking-head formats the CTA card goes in the upper area of the frame (13% to 29% of the frame height), large (about 2x a normal card), with a pop-in animation. It must never overlap the captions. Check this in the draft frame before the final render.

## v5 studio
Before anything else, read v5-studio.md in this skill folder. It sets where the work folder, rules, formats, SFX and components are in the new studio levels. It overrides older paths above. Hard rules v4 still win.
