---
name: data-chart
description: Make a bar chart as an image and as a short animated clip (bars grow, numbers count up) from numbers that have a source. Use when a post, carousel or video needs a stat or a comparison shown as a chart.
argument-hint: "[kya compare karna hai]"
---
# /data-chart: number ko chart mein

Simple Hinglish. `<STUDIO>` = folder that holds the studio `CLAUDE.md`. Usually reached through `/studio`; project folder `<owner>\projects\<YYYY-MM-DD>-<slug>\`.

Hard rule: no source, no chart. Every value needs a source (paper, guideline, report, year). If the user has a number without a source, find one with search and show it to him, or offer a line without a number. Health or money numbers never promise a cure or a guaranteed result. Never use a real client's numbers without permission. Never make up values, even for a demo, unless the chart says "sample data" in the title.

1. Get from the user (one message): what is compared, the values, the unit, and where the numbers come from. Offer to search for a source.
2. Write `chart.json` in the project folder:
```
{"title":"Short title, one idea","unit":"%","items":[{"label":"A","value":42},{"label":"B","value":17}],
 "highlight":0,"source":"Author, Journal, Year","seconds":4}
```
2 to 7 bars, labels under about 20 characters. `highlight` is the bar shown in the brand color (default: the biggest).
3. Make it: `node "<STUDIO>\_engine\formats\faceless-explainer\chart.mjs" "<project>" --brand <kit-id> --size story --out exports/<name>` (sizes: `story` 1080x1920, `portrait` 1080x1350, `square`). You get `<name>.png` (final numbers) and `<name>.mp4` (4 seconds, bars grow).
4. Use the clip: as a scene clip in `faceless-explainer`, or as story media in `split-story`. Use the PNG as a carousel/poster image (`image` field).
5. Look at the PNG before showing the user. Check the source line is readable. Changes: edit `chart.json`, rerun with a new `--out` (`-r2`).
Only bar charts for now. Line charts and other types: log in `wishlist\wishes.md`.
