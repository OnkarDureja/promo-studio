# Reel v4 upgrades (read on every /reel, after the format file)

These rules add to SKILL.md. If they conflict with an older line in SKILL.md, this file wins. The "Hard rules v4" (cut rule, CTA placement) still win over everything here.

## 1. New formats
formats/ now has: talking-head-ui-cards, split-screen-listicle, animated-explainer, kinetic-type-motion, talking-head-broll-grid (plus the older ones). When asking which format, show each with its one-line "Kab use karna hai".
- animated-explainer and kinetic-type-motion accept an AUDIO file as the raw input (.m4a, .mp3, .wav, .opus) or a video whose picture is ignored. Do not stop because there is no face.
- Overlay limit: if the format file has "overlay-limit: sequential", the max-3 rule counts overlays visible at the same moment, not per reel. Otherwise the max-3 per reel rule applies.

## 2. Layer plan (write it in work/<slug>/plan.md before building)
- V1: main footage (speaker) or background
- V2: b-roll / top panel / stage visuals
- V3: titles, cards, keyword boxes, counters, CTA end card
- C: captions (always above V3, never covered)
- A1: voice (normalize around -14 LUFS)
- A2: SFX (assets/sfx only)
- A3: music (only if a track is provided, see section 4)
Every V2/V3 event must be anchored to a word timestamp from the transcript (word start time), never to a guessed time.

## 3. Pattern interrupt and emphasis
- Visual change at least every 3 s (2.5 s for ui-cards). A visual change = cut with punch-in, card change, b-roll change, zoom step. After planning, list gaps longer than 3 s in plan.md and fill them before building.
- Keyword emphasis: every 5 to 8 s, the most important word gets emphasis in the format's style (card, bracket box, keyword strip, color highlight). Do not emphasize filler words.
- Punch-in on jump cuts: alternate 100% and 106% to 108%, so consecutive shots differ.

## 4. Music and beat sync
- Default: NO music (he adds trending audio in Instagram). Keep this unless (a) the format is kinetic-type-motion, or (b) he says to add music, or (c) a track is in assets/music/.
- Only use music files he provides. Never download music.
- When music is used:
  1. Run: `node .claude/skills/reel/scripts/beats.mjs "<music file>" work/<slug>/beats.json`
  2. beats.json gives bpm, beats[] and downbeats[] in seconds. Big moves (scene change, card entry, number card) go on the nearest downbeat within 0.15 s; small moves (word pop, tick) on the nearest beat within 0.1 s. If no beat is that close, keep the word-synced time.
  3. If the helper reports low confidence, use word timing only and tell him in one line.
  4. Mix: music at -20 dB under voice with sidechain ducking (ffmpeg sidechaincompress, voice as the key), -12 dB where there is no voice. Fade out the last 1 s.

## 5. SFX
assets/sfx/ now contains: pop.wav, click.wav, whoosh.wav, whoosh-reverse.wav, swipe.wav, ding.wav, tick.wav, thud.wav (generated, free to use, no licence issues).
- Use only the ones the format file asks for. Volume -18 dB under voice (about 0.12 linear), -10 dB where there is no voice.
- Never more than one SFX per 0.5 s. No SFX on every cut; only on card/scene events.
- Place the SFX so its peak lands on the visual event (pop and click peak at 0.00 to 0.02 s; whoosh peaks around 0.18 s, so start it 0.18 s early).

## 6. Caption style library
Use the style the format file asks for. Names:
- word-pop: 1 to 2 words, centered, bold, current word only
- underline-highlight: full chunk (max 7 words), current word underlined in brand primary color
- two-tone: 3 to 4 words, current word in brand accent color
- keyword-strip: only key words on a strip (split-screen-listicle)
- kinetic: every word is the motion graphic (kinetic-type-motion)
All styles: Roman-script Hinglish, synced to word timestamps, never over the face, never covered by a card.

## 7. CTA end card (all new formats)
- Last 2.5 to 3 s. Show the CTA from CLAUDE.md (short on-screen version, max 6 words). Use a "Comment <KEYWORD>" card ONLY if CLAUDE.md or the approved script gives a comment keyword. Brand primary color, large (90 px+), pop-in 110% to 100%.
- For talking-head formats: speaker stays visible; the card sits in the upper 13% to 29% of height (Hard rules v4), large, never overlapping captions.
- For animated formats: full-screen end card, mascot or brand mark beside the CTA text.
- Video ends within 0.5 s after the CTA card settles.

## 8. Speed
- Small changes after the draft (text, color, size, one card): re-render only the final, no second draft.
- Reuse components: build cards, counters, gauges and end cards as reusable HyperFrames components inside work/_components/ the first time, and reuse them in later reels of the same brand. Check work/_components/ before building a new one.

## 9. Timing log (every reel)
- At the start create work/<slug>/timing.log. For every step append "HH:MM:SS start <step>" and "HH:MM:SS end <step>" using the real clock (PowerShell: Get-Date -Format HH:mm:ss). Steps: preflight, transcript, cut-planning, storyboard, approval-wait, build, draft-render, draft-check, changes, final-render, review.
- In the final handover message add one line: Claude time (without approval waits) and total render time.

## 10. Draft check = final review
- Run every check of the reel-review skill on the DRAFT (safe zones, caption position, overlaps, audio vs captions, loudness, cut cues) and fix every failure before asking for "final". The final render must pass review on the first try.
- Caption changes alone do not count as a visual change for the 3 s rule; a card, card animation step or the frame must change.
