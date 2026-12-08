---
name: new-brand
description: Create a new brand (company, content brand, personal brand or podcast show) inside the studio with its own rule-book and brand kit. Use when the user types /new-brand or says he is starting a new page, brand or channel.
---

# /new-brand: naya brand

Simple Hinglish, one question at a time.

1. Ask: name; type (company / content brand / personal brand / podcast show); one line on what it is; who watches (audience keyword); language; tone in 3 words; CTA exact words; platforms; never-say list (or "none").
2. Folder: `<STUDIO>\<next number> <Name>\` (next free two-digit number below 90; `04 Clients` stays reserved). Create: `brand\`, `brand\fonts\`, `formats\`, `formats\refs\`, `assets\broll\`, `assets\music\`, `series\`, `one-off\raw\`, `one-off\work\`, `one-off\exports\`, `podcast\`.
3. Copy `_templates\brand\CLAUDE.md` and `_templates\brand\brand\brand.md`; fill all `{{...}}`. Colors/fonts not given: keep fallbacks and mark TODO.
3b. Kit: kit id = the name in lowercase with dashes. Create `<STUDIO>\_engine\brands\<kit-id>\kit\` by copying `<STUDIO>\_engine\brands\_template\kit\` and filling `brand.json` from the answers (fallback colors where the user has none). Write `Kit id: <kit-id>` on the third line of the new `brand\brand.md`. Without the kit, the makers cannot run for this brand.
4. Tell him (max 4 lines): what was created, "Logo PNG brand\logo.png naam se daalo", "Colors aur font batao toh /change-rule se bhar dunga", and that /new-series and /reel now work in this brand.
