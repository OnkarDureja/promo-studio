# Format: carousel (v6)

Instagram/LinkedIn carousel, 1080x1350 PNG slides, brand colors, logo and fonts from the brand kit. Rendered with the system Google Chrome (puppeteer-core, no Chrome download).

## Project folder
```
<project>/
  slides.json    brand, slug, handle, slides[]
  caption.txt    post caption (optional, copied next to the PNGs)
  exports/<slug>/01.png ...
```

## Slide types
| type | fields | look |
|---|---|---|
| cover | kicker, title, sub | dark |
| point | n (optional), title, body | light |
| stat | number, label, source | dark, big number |
| list | title, items[] | light, bullets |
| quote | text, by | light |
| cta | title, sub, action | dark |
Add `"light": true` or `"dark": true` on a slide to flip its background. Per slide or for the whole deck: `image` (+ `image_mode` bg or top, `dim` 0.2 to 0.9), `bg` / `bg2` colours. Text shrinks automatically to fit.

## Run
```
npm install                                   # once per machine (Update Studio does it)
node render.mjs "<project>" --brand demo-app  # all slides
node render.mjs "<project>" --brand demo-app --only 3   # redo one slide
```

## Single images (poster, story, thumbnail)
Same folder, same Chrome renderer. Project folder has `posts.json` (see `example-posts/posts.json`). Types: headline, stat, quote, announce, thumb. Sizes: square, portrait, story, thumbnail, linkedin. `*word*` in a title shows it in the brand color. Optional `image` + `image_side` (`right` or `bg`).
```
node render-post.mjs "<project>" --brand demo-app [--only 2]
```
Output: `exports/<slug>/NN-<type>-<size>.png`. Skill: `poster`.
