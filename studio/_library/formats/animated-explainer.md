# Format: animated-explainer

Kab use karna hai: jab shoot nahi karna. The user ki recorded voice note (ya clean voice audio) ke upar poori reel animation se banti hai: mascot, headlines, mock screens. Face camera pe nahi aata.

Input: an audio file (voice note, .m4a/.mp3/.wav/.opus) or a video whose audio track is used. The video picture is ignored.

## Canvas
- 1080x1920, 30 fps
- Safe zone: text/logo/captions only between y=250 and y=1520, x=60 to x=940

## Length
- Min 20 s, max 45 s, ideal 25 to 35 s

## Layout
- Background: brand background color (light), flat. Optional very faint grid or dot pattern at 4% opacity.
- Headline block: y=300 to 560, centered. Two lines: line 1 bold sans in brand text color, line 2 italic serif in brand primary color, underline swipe under line 2 (300 ms). Max 3 words per line. Changes every scene.
- Middle stage: y=600 to 1250. One of: mascot pose, mock phone/app screen (generic UI in brand colors), icon pair (e.g. mic crossed out), big keyword.
- Mascot: a simple original character built from shapes (round face, simple eyes, brand-colored outfit), 3 to 5 expressions (neutral, happy, surprised, thinking, pointing). Lives bottom-left at about x=150, y=1350 when the stage shows a screen; centered when it is the main subject. Never copy an existing creator's mascot.
- Captions: y=1400 to 1480 (see below).

## Structure
| Section | Time | Kya hota hai |
|---------|------|--------------|
| Hook | 0 to 2 s | Headline with a twist ("Ye voice? / Record nahi hui."), mascot big. |
| Scenes | 2 s to 3 s before end | One scene per sentence or idea: headline changes, stage shows matching mock screen or icon. |
| Re-hook | around 50% | Struck-through word animation (e.g. "~~Mic~~ / No retakes"). |
| CTA | last 3 s | End card with the CTA from CLAUDE.md in huge brand-color type + mascot excited. |

## Captions
- Full spoken sentence chunk, max 7 words, one line, small (36 px), centered
- Current word underlined in brand primary color
- Hindi words in Roman script (same rule as the reel skill)

## Pacing
- New scene (headline change or stage change) every 2 to 3 s
- Element entries: fade + 16 px rise, 250 ms, staggered 80 ms
- Mock screen: cursor or tap animation to show an action
- SFX: soft "pop" for headline change, "click" for cursor taps

## CTA
- On screen, from CLAUDE.md

## Do not
- No copied mascots, logos or app UIs of real companies
- Do not claim the voice is AI-generated unless it is

## Overlay rule
- overlay-limit: sequential (each scene replaces the previous one)

## Reference notes
- Pattern taken from a reference reel (Hindi animated explainer with mascot and two-line serif headlines). No branding copied.
