---
name: poster
description: Make a single branded image for any brand or client - an Instagram post, story, poster, event announcement, LinkedIn image or video thumbnail (PNG plus caption). Use when the user asks for a poster, thumbnail, story image, single image post, event or webinar creative, or a quote or stat graphic.
---

# Poster, single image post, story, thumbnail

Output: one PNG per image, in the brand's colors, logo and fonts, plus a ready caption.

## What it can make
| Type | Use it for | Fields |
|---|---|---|
| headline | topic or announcement post | kicker, title, sub, action |
| stat | one big number | number, label, source |
| quote | a line someone really said | text, by |
| announce | event, webinar, offer | kicker, title, lines[], action |
| thumb | video or podcast thumbnail | tag, title, image |
| Size | Pixels | Default for |
|---|---|---|
| square | 1080x1080 | feed post |
| portrait | 1080x1350 | feed post (best reach) |
| story | 1080x1920 | story or reel cover (top and bottom bars kept clear) |
| thumbnail | 1280x720 | YouTube, podcast, LinkedIn video |
| linkedin | 1200x627 | LinkedIn link image |
In any title, put `*word*` to show that word in the brand color. Optional photo: `"image": "photo.jpg"` (file inside the project folder) with `"image_side": "right"` (thumbnail default) or `"bg"` (full background, text on top).

Background colour for one image: `"bg": "#1A2B3C"`, optional `"bg2"` for a top-to-bottom blend.

## Where things are
- Format code: `_engine/formats/carousel/` (same folder as the carousel: `poster.mjs`, `render-post.mjs`). Brand kits: `_engine/brands/<brand>/kit/`.
- Each set is its own project folder (NOT inside `_engine`), made by /studio: `<owner>/projects/<YYYY-MM-DD>-<slug>/` with `posts.json`, any photos in `raw/`, and `caption.txt`. `--brand` is the kit id (the `Kit id:` line in the owner's `brand/brand.md`). Example: `_engine/formats/carousel/example-posts/posts.json`.

## Steps
1. **Ask only what is missing, in one message:** brand, what it is for (post, story, poster, thumbnail), topic, who it is for, language (Hinglish default), the one action wanted (save, share, DM, book), any number or study, and a photo if one should appear.
2. **Fact check (mandatory).** Every number and product claim needs a source, shown on a stat image. No source, no number. The user approves before rendering.
3. **Draft the text in chat first.** Headline max about 10 words, one idea per image. Thumbnail title max 5 words with one `*highlighted*` word. Wait for the user's okay.
4. **Write `posts.json`:** `brand`, `slug`, `handle`, `posts[]`. One file can hold several images, for example the same message as a portrait post, a story and a thumbnail. Write `caption.txt`: hook line, 2 to 4 short lines, the action, 3 to 5 hashtags. Plain words, no em-dashes.
5. **Render** from the format folder: `node render-post.mjs "<project>" --brand <brand>` (`--only N` redoes one image).
6. **Check before saying done:** open every PNG and look at it. Text cut off, too small, crowded, or a face hard to see means shorter words or another image side, then re-render that image.
7. **Hand over:** folder path, image list, caption. The user posts it himself.

## Rules
- Colors, fonts and logo always from the brand kit.
- Never invent statistics or quotes. A quote needs a real person who said it and their okay.
- Photos: only ones the user gives. No customer faces or names without consent recorded in the client or series CLAUDE.md. No downloaded photos of other people.
- Same image works for LinkedIn; caption can be longer and more professional.
