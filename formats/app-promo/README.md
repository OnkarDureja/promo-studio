# app-promo format

1080x1920 app ad. Scenes run in order: `presenter`, `splash`, `demo`, `endcard` (use any, in any order).

## promo.json
```json
{
  "brand": "my-app",
  "app_name": "My App",
  "icon": "app-assets/icon.png",
  "ai_presenter": true,
  "window": [90, 150, 900, 1100],
  "scenes": [
    { "type": "presenter", "media": "raw/presenter.mp4", "from": 0.5, "to": 3.0 },
    { "type": "splash",    "media": "raw/splash.mp4", "seconds": 1.8 },
    { "type": "demo",      "media": "raw/screen.mp4", "from": 0, "to": 14, "seconds": 5,
      "pip": { "media": "raw/presenter.mp4", "from": 5.0 },
      "callouts": [ { "text": "Try it first", "at": 1.0 } ] },
    { "type": "endcard", "seconds": 3, "title": "My App", "sub": "One short line", "cta": "Install now" }
  ],
  "voice": [ { "file": "raw/presenter.mp4", "from": 0.5, "to": 9.0, "at": 0 } ]
}
```
- `from` / `to`: seconds inside the source file. `seconds`: length on screen. A longer source range in a shorter `seconds` plays faster.
- `voice`: audio pieces placed on the timeline (`at`). Cut a repeated word by giving two pieces.
- `audio: true` on a scene uses that clip's own sound.
- `pip`: round presenter video in the bottom right corner of a demo scene. For lip sync, `pip.from` must equal the voice position at that moment: voice `from` + (scene start - voice `at`).
- `frame`: optional 1080x1920 PNG with a transparent window (your own phone mockup). Set `window` [left, top, width, height] to that hole.
- `ai_presenter: true` shows an "AI presenter" label whenever the person is on screen. Keep it for any AI-made person.
- `endcard` with `media` plays your own end video or image instead of the built card.
- `sfx: false` turns off the whoosh.

## Run
```
node render.mjs "<project>" --still 1,4,8     # check frames first
node render.mjs "<project>"                   # render
```
Never overwrites an export: use `--out exports/promo-r2.mp4`.

## Meta ads safe area
Keep text out of about the top 14%, the bottom 35% (Reels) and 6% on each side. The corner circle sits in the lower area on purpose; do not put text there. Check Meta's current ad guide before a paid campaign.
Note: the small app-name chip and AI label sit in the top corners. Instagram's top bar can cover them in some placements, so preview the ad before spending money on it.
