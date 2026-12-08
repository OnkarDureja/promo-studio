# Reel v5: studio folder system (read FIRST on every /reel or /series-next)

The studio now has levels (see `<STUDIO>\CLAUDE.md`). These rules replace the old Step 0 preflight in SKILL.md and every relative path in SKILL.md, v4-upgrades.md and the format files. Hard rules v4 and v4-upgrades.md still apply.

## Find the work folder (replaces old preflight step 1)
- The work folder is the open session folder if it contains `raw\`. Valid work folders: `<brand>\one-off\`, `<brand>\series\<name>\`, `<brand>\podcast\<episode>\`, `04 Clients\<client>\one-off\`, `04 Clients\<client>\series\<name>\`.
- If the open folder is a brand or client folder (has `brand\` but no `raw\`), ask: "Ye reel kahan ki hai: one-off ya kisi series ki?" and continue inside that subfolder.
- If the open folder is `<STUDIO>` itself, ask which brand or client, then which work folder.
- raw, work and exports always live inside the work folder.

## Read the rules (replaces old preflight step 2)
Read in this order and treat all as binding; a later file wins on conflict, except Hard rules:
1. `<STUDIO>\CLAUDE.md` (already loaded)
2. Level 2: the brand `CLAUDE.md` or `04 Clients\CLAUDE.md`
3. Level 3: client `CLAUDE.md` (for clients), series `CLAUDE.md` (for series), podcast `CLAUDE.md`
4. Nearest `brand\brand.md` going up from the work folder (client brand kit for clients)
5. Format file, found in this order: `<work folder>\formats\`, `<brand or client>\formats\`, `<STUDIO>\_library\formats\`
6. `checklist.md` if present at brand level

## Paths that changed
- SFX: `<STUDIO>\_library\sfx\`
- Music: `<brand>\assets\music\` then `<STUDIO>\_library\music\`
- B-roll: `<brand or client>\assets\broll\`
- Reusable components: `<STUDIO>\_library\components\<brand or client folder name>\` (not work\_components)
- Beat helper: `node "<STUDIO>\_engine\skills\reel\scripts\beats.mjs" "<music>" "work\<slug>\beats.json"`
- Timing log, plan.md, transcript: `work\<slug>\` inside the work folder

## Series extras
- If the work folder has `tracker.csv`, read the matching row (by raw file or by "n"). Apply the series badge, opening style, CTA and hashtags from the series CLAUDE.md.
- After the final export passes review, update that tracker row: status=done, export=<file name>. Never change other rows.

## Client extras
- Export name ends with `_FOR-APPROVAL` (see 04 Clients rules). Use only the client brand kit and CTA.
