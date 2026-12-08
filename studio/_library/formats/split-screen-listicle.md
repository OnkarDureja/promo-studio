# Format: split-screen-listicle

Kab use karna hai: "5 cheezein", "3 galtiyan", "4 tips" jaisi list wali reel. Upar har point ka visual, neeche speaker.

## Canvas
- 1080x1920, 30 fps
- Safe zone: text/logo/captions only between y=250 and y=1520, x=60 to x=940

## Length
- Min 30 s, max 60 s, ideal 40 to 55 s

## Layout
- Opening (first 2 to 3 s): full-frame title screen in brand background color: big number + 2-line title (line 1 bold sans, line 2 italic or accent color) + small illustration/icon.
- Main layout after the opening:
  - Top panel: y=0 to 960 (upper half). Shows the visual for the current point: b-roll from assets/broll, a screen recording, a generated graphic or a card. Panel background brand light color, content inset 40 px with rounded corners 24 px.
  - Label strip: one bold keyword (current spoken word or point name) centered at y=900 to 950, brand accent color, on the top panel's bottom edge.
  - Bottom panel: y=960 to 1920, speaker footage cropped so the face is centered at about y=1350.
- Counter badge: pill "01/05" style at x=60, y=1010 in the bottom panel, updates when the point changes (scale pop 110% to 100%, 150 ms).
- Brand handle/logo: small, x=60, y=1180, only on points 1, 3, 5 (not always visible).

## Structure
| Section | Time | Kya hota hai |
|---------|------|--------------|
| Hook | 0 to 3 s | Full-frame title screen: number + promise. |
| Points | 3 s to 4 s before end | Each point: counter updates, top panel changes, keyword strip shows the point name. |
| Re-hook | before the last point | "Aur last wala sabse important hai" type line, bigger counter pop. |
| CTA | last 3 s | End card (reel v4-upgrades, CTA end card). |

## Captions
- In split layout the keyword strip replaces normal captions: 1 to 3 words, synced to speech
- During the full-frame opening: no captions, title text only

## Pacing
- Top panel visual changes at least every 3 s (new b-roll, new graphic, zoom inside the panel)
- Speaker panel: hard cuts with punch-in alternating 100% and 106%
- SFX: "whoosh" on point change, "pop" on counter update

## CTA
- Spoken and on screen, from CLAUDE.md

## Do not
- Max 5 points; if the script has more, ask to split into two reels
- Never put text over the speaker's face

## Overlay rule
- overlay-limit: sequential (top panel content replaces itself; counter badge and keyword strip are layout, not overlays)

## Reference notes
- Pattern taken from a reference reel (numbered skills list, visual top half, speaker bottom half). No branding copied.
