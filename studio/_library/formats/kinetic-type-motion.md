# Format: kinetic-type-motion

Kab use karna hai: tips, quotes ya short ideas jo poori tarah motion graphics + text se bane. Voice-over ho sakta hai (the user ka audio) ya sirf music track.

Input: voice audio file and/or a music track from assets/music/. If there is neither, ask for one.

## Canvas
- 1080x1920, 30 fps
- Safe zone: text/logo/captions only between y=250 and y=1520, x=60 to x=940

## Length
- Min 15 s, max 40 s, ideal 20 to 30 s

## Layout
- Background: brand background color; alternate with brand dark color for contrast scenes.
- Main text: centered, large (90 to 140 px), max 4 words per screen, brand heading font. Key word in brand primary color.
- Number cards: "No.1", "No.2" style full-screen section titles between tips.
- Graphic elements: simple generated shapes only (lines, circles, particles, brush-like strokes drawn with SVG/canvas). Allowed to adapt open-source effect code ONLY if its licence allows reuse; note the source in work/<slug>/credits.txt.
- Reference image or screenshot cards: rounded white card with shadow, centered, max 70% width.

## Structure
| Section | Time | Kya hota hai |
|---------|------|--------------|
| Hook | 0 to 2 s | One bold animated statement on the first beat. |
| Tips | 2 s to 3 s before end | "No.N" title, then 2 to 4 text screens per tip. |
| CTA | last 3 s | End card. |

## Captions
- The kinetic text IS the caption: every spoken word appears on screen in sync
- If there is no voice, text appears on beats

## Pacing
- If a music track is used: run the beat helper (reel v4-upgrades, Beat sync). Big moves (scene change, number card) land on downbeats (every 4th beat); small moves (word pop) on beats.
- Text entries: scale 90% to 100% + fade, 180 ms; exits 120 ms
- SFX: "whoosh" on scene change only if no music is used

## CTA
- On screen, from CLAUDE.md

## Do not
- No copied artwork or another creator's visual signature
- Never more than 4 words on screen at once

## Overlay rule
- overlay-limit: sequential

## Reference notes
- Pattern taken from a reference reel (motion design tips with kinetic captions). No branding copied.
