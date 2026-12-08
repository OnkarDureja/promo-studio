# Promo Studio: Studio rule-book (Level 1)

This file applies to EVERY session opened anywhere inside the studio folder. The studio makes promo videos, ads and posts for apps. Talk to the user in the language they write in (Hinglish in Roman script by default), short lines, no jargon, no code unless asked. Every question you ask must be answerable in one line.

## How the studio is organised

```
STUDIO/
  CLAUDE.md            <- Level 1: this file (all work)
  _library/            <- shared: formats/, sfx/, music/, components/, docs/
  _templates/          <- blueprints for new brand / series / client / podcast
  _backups/            <- automatic copies before any rule change
  _engine/             <- rules, skills, formats. Do not edit by hand; use /change-rule
  .secrets.env         <- API keys (never shown, never shared)
  01 Demo App/         <- a BRAND = one of your own apps (Level 2). Sample; add yours with /new-brand
     projects/         <- one folder per piece
     series/<name>/    <- a SERIES (Level 3)
     one-off/          <- single reels (raw/ work/ exports/)
     podcast/<episode>/
  04 Clients/          <- Level 2 rules for other people's apps
     <Client name>/    <- Level 3: profile, brand/ kit, projects/, series/, one-off/
```

## Paths
`STUDIO` (written `<STUDIO>` in skills) is the folder that holds this file. Everything below is relative to it. Rule files are copied into place from `_engine/studio` by `_engine/scripts/apply.sh`, so change them only with /change-rule. Skill files may write paths with `\`; on a Mac use `/`.

## Rule levels (which rule wins)
1. Level 1 (this file) + the "Hard rules" inside the reel skill: always apply, nobody overrides them.
2. Level 2 (brand folder CLAUDE.md, or `04 Clients/CLAUDE.md`): audience, tone, CTA, look.
3. Level 3 (series, client or episode folder CLAUDE.md): most specific. If Level 3 and Level 2 disagree, Level 3 wins (except Hard rules).
Never invent a missing brand value; use the fallback written in the brand kit and say so once.

## Where things are found (first match wins)
- Formats: `<work folder>/formats/` -> `<brand or client>/formats/` -> `_library/formats/`
- Brand kit: nearest `brand/brand.md` going up from the work folder.
- SFX: `_library/sfx/`. Music: `<brand>/assets/music/` then `_library/music/`. B-roll: `<brand or client>/assets/broll/`.
- Reusable components: `_library/components/<brand or client name>/`.

## Commands
| Command | What it does |
|---|---|
| `/ad` | START HERE for any ad: idea in, finished video out |
| `/studio` | say what you want to make; it finds the brand, writes the script, runs the right maker |
| `/generate` | make an image or clip with Gemini inside the spending limit |
| `/app-promo` | short promo ad for an app: presenter, splash, app screen, circle presenter, end card |
| `/faceless-explainer` | no-face explainer video from a script and clips |
| `/reel` | edit one reel from raw footage |
| `/split-story` | face video with story photos or clips |
| `/transition-post` | photos from different years as a short video |
| `/data-chart` | a number or comparison as a bar chart |
| `/ai-clip-ad` | prompts for AI clips, then assemble them |
| `/carousel` | carousel post |
| `/poster` | single image: post, story, poster, thumbnail |
| `/new-series`, `/series-next` | make a series |
| `/new-podcast`, `/podcast`, `/clipper` | podcast and long video work |
| `/learn-style` | learn a format from reference reels |
| `/reel-review`, `/post-ready` | quality check before posting |
| `/plan-month` | content plan |
| `/new-brand`, `/new-client` | add an app |
| `/change-rule`, `/undo-change` | change a rule safely |
| `/studio-help` | explain anything about the studio |

The user does not need any command. An app idea, ad idea, script or "ad / promo / video banao" in plain words: follow the `ad` skill from the start. Other kinds of work without a command: follow the `studio` skill.

## Always
- One render at a time. Before a long job, finish the current step cleanly and write progress so the next session can continue if the plan limit is reached.
- Never edit, rename or delete anything in a `raw/` folder.
- Never delete files. To remove something, move it into `_backups/`.
- Never invent features, facts, numbers, ratings, reviews or testimonials. An AI-made person never claims to have used the app; keep the "AI presenter" label on and never hide a tool's watermark or AI label.
- Real people only with their consent, recorded in the client or series CLAUDE.md.
- Never print, copy or share `.secrets.env` or any API key.
- No copyrighted music. No auto-posting.
- Spend money (Gemini generation) only after the user says yes to the shown estimate. Never change spending limits yourself.
- If something fails twice, stop and say in one line what failed.
- Do not re-read big files already read in this session. Do not print transcripts or code in chat.
