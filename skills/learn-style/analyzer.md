# learn-style v4: Analyzer (read on every /learn-style, after SKILL.md)

These rules add to SKILL.md. Transcription stays Groq-first as already written in SKILL.md.

## Measure, do not guess
For each reference reel, write these numbers into work/learn-style/<format-name>/metrics.md (one table row per reel):

| Metric | How to get it |
|--------|---------------|
| duration_s | ffprobe |
| resolution | ffprobe |
| cuts_total | ffmpeg scene detect: `ffmpeg -i <file> -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1` and count pts_time lines |
| avg_shot_s | duration_s / (cuts_total + 1) |
| words_per_min | word count from transcript / (duration_s / 60) |
| hook_type | first 2 s: question / bold claim / visual interrupt / number / crossed-out old way |
| answer_at_s | time when the main answer or first tip starts |
| text_on_screen_pct | share of sampled frames (1 per s) that have big text or a card |
| captions_style | word-pop / underline-highlight / two-tone / keyword-strip / kinetic / none |
| words_per_caption | typical count |
| face_layout | full / split-bottom / circle / none |
| cards_per_10s | overlays or cards appearing per 10 s |
| sfx | yes/no + type heard |
| music | none / bed / beat-synced |
| cta_type | comment keyword / follow / link / none, and seconds before end |

Then a "Pattern" row: median of numbers, majority for categories.

## Use the numbers in the format file
- Pacing section must quote the measured avg_shot_s and cards_per_10s (rounded), not adjectives.
- Structure section timings come from measured answer_at_s and cta position.
- If the pattern matches one of the existing v4 formats (talking-head-ui-cards, split-screen-listicle, animated-explainer, kinetic-type-motion, talking-head-broll-grid), say so in one line and offer to update that format instead of making a new one.

## Summary to him
Keep the 8-line summary from SKILL.md, but each line must carry one number (e.g. "Har 1.4 s pe cut", "Answer 3 s pe aata hai").
