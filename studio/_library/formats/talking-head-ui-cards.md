# Format: talking-head-ui-cards

Kab use karna hai: ek tool, test, checklist ya process explain karna jahan har point ke saath ek clean "app jaisa" card upar aata hai (score, checklist, gauge, steps). Face neeche rehta hai, cards upar.

## Canvas
- 1080x1920, 30 fps
- Safe zone: text/logo/captions only between y=250 and y=1520, x=60 to x=940

## Length
- Min 25 s, max 50 s, ideal 35 to 40 s

## Layout
- Face: raw footage full frame, scaled so the eyes sit at y=58% to 62%. Upper part of the frame stays free for cards.
- Card zone: x=60 to 940, y=260 to 900. Card = rounded rectangle (radius 28 px), background brand light/background color at 96% opacity, soft shadow (0 12px 40px rgba(0,0,0,0.25)), inner padding 40 px.
- Only ONE card on screen at a time. A new card replaces the old one (slide up 20 px + fade, 250 ms). Cards never overlap captions or the face.
- Card types (build as HyperFrames components, brand colors only):
  1. Title card: brand icon/logo mark + bold title (max 4 words) + small tag pill (e.g. "Free", "3 steps").
  2. Terminal/typing card: dark strip with a line that types in (35 ms per character) with a blinking cursor.
  3. Checklist card: 2 to 4 rows, each tick animates in on the word that names it.
  4. Gauge/meter card: semicircle gauge, needle sweeps to the value when the number is spoken.
  5. Score ring card: circular progress ring counting up to the spoken score (e.g. 78/100) + 1 line label.
  6. Steps/tree card: 3 to 6 labelled boxes connected by dotted lines, appear one by one.
  7. Counter card: big number counts up to its final value in 0.8 s. The final value must be the true number; never animate to an exaggerated value.
- Logo: small, top-left inside safe zone only when no card is showing.

## Structure
| Section | Time | Kya hota hai |
|---------|------|--------------|
| Hook | 0 to 2 s | Bold claim or problem; "old way" visual crossed out (e.g. an expensive option struck through). |
| Context | 2 to 8 s | Title card of the tool/method. |
| Points | 8 s to 3 s before end | One card per point, synced to the word that introduces it. |
| Re-hook | around 50% | Card with the most surprising number or result. |
| CTA | last 3 s | End card (see reel v4-upgrades, section CTA end card). |

## Captions
- 3 to 4 words in one line, centered horizontally, y=1350 to 1480, never below y=1500
- Brand heading font, bold, sentence case, white with 2 px dark outline
- Current word full opacity, next word not shown

## Pacing
- A card change, card animation step or punch-in at least every 2.5 s
- Punch-in on the face (100% to 108%, 200 ms) on jump cuts
- SFX: soft "pop" when a card enters, "click" for each checklist tick, "whoosh" when a card leaves; volume -18 dB under voice

## CTA
- Spoken and on screen, from CLAUDE.md

## Do not
- No more than 1 card + captions on screen at any moment
- No fake UI of real third-party products with their logos; use generic UI in brand colors
- No numbers that the speaker did not say or that are not true

## Overlay rule
- overlay-limit: sequential (cards replace each other; the "max 3 overlays" hard rule counts cards visible at the same moment for this format, not cards per reel)

## Reference notes
- Pattern taken from a reference reel (talking head with animated product cards above). No branding copied.
