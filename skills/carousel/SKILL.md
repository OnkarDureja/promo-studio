---
name: carousel
description: Make an Instagram or LinkedIn carousel (5 to 8 branded PNG slides plus caption) for any brand or client. Use when the user asks for a carousel, slides post, swipe post or educational post with multiple images.
---

# Carousel

Output: 1080x1350 PNG slides in the brand's colors, logo and fonts, plus a ready caption.

## Where things are
- Format code: `_engine/formats/carousel/` (README lists slide types). Brand kits: `_engine/brands/<brand>/kit/`.
- Each carousel is its own project folder (NOT inside `_engine`), made by /studio: `<owner>/projects/<YYYY-MM-DD>-<slug>/`. `--brand` is the kit id (the `Kit id:` line in the owner's `brand/brand.md`).
- First time on a machine: `npm install` in the format folder (Update Studio does it).

## Steps
1. **Ask only what is missing, in one message:** brand, topic, who it is for (users, buyers or businesses), language (Hinglish default), goal (save, share, DM, book), any number or study the user wants in it.
2. **Fact check (mandatory).** List every number and product claim with its source. No source, no number. The user approves before rendering. Put the source on the stat slide.
3. **Draft the text first, in chat:** slide by slide, short. Rules: cover must stop the scroll (a question, a surprising number, or a clear promise); one idea per slide; max about 25 words on a slide; last slide is a CTA with one action. Usually 6 slides: cover, 3 or 4 value slides, CTA. Wait for the user's okay or changes.
4. **Write `slides.json`** with `brand`, `slug`, `handle` (brand's Instagram handle if known) and `slides`. Write `caption.txt`: hook line, 2 to 4 short lines of value, the CTA, 3 to 5 relevant hashtags. Plain words, no em-dashes.
5. **Render** from the format folder: `node render.mjs "<project>" --brand <brand>`.
6. **Check before saying done:** open every PNG and look at it. Text cut off, too small, or crowded means fix the words (shorter) and re-render that slide with `--only N`.
7. **Hand over:** folder path, slide count, caption. The user posts it himself.

## When the user asks for a background image or a different background (this piece only)
Fields in `slides.json`, on one slide or at the top level for all slides:
- `"image": "raw/photo.jpg"`: photo behind the text, dimmed. `"dim"` 0.2 to 0.9 (default 0.65; lower shows more photo).
- `"image_mode": "top"`: photo on the top part, text below.
- `"bg": "#1A2B3C"` for a background colour, plus `"bg2"` for a top-to-bottom blend. Text turns light or dark on its own.
The photo is one the user gives (his own, or made by him in Flow / Nano Banana) and sits in the project `raw/`. If he has none, use the `generate` skill (estimate and his yes first); without a Gemini key, give him a one-line prompt instead (vertical 4:5, no text in the image, calm area behind the words). No customer faces without recorded consent, no downloaded photos. After rendering, open every PNG: text must read clearly over the photo.
Not possible in this format: free layouts, moving text to any spot, stickers or shapes, copying a reference design. Say so in one line and log it in `wishlist/wishes.md`.

## Rules
- Colors, fonts and logo come from the brand kit, unless the user asks for a different background for this piece.
- Never invent statistics or quotes. A quote needs a real person who said it and their okay.
- Same carousel for LinkedIn: same PNGs work; caption can be longer and more professional.
