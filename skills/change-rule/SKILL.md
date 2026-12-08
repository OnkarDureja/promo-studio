---
name: change-rule
description: Change any studio rule, brand detail, format or skill behaviour from a plain-language request, always with a backup, a plain explanation, and a re-apply of the rules. Use when the user types /change-rule or says things like "ab se captions bade karo", "CTA badlo", "ye format aisa karo".
---

# /change-rule: rule badlo, safe tareeke se

The user is non-technical. He never opens files; you do it. Simple Hinglish. `<STUDIO>` = the folder that holds the studio `CLAUDE.md` (see its Paths section).

## Step 1. Understand and choose the right place
Decide WHERE the change belongs, smallest scope first. Paths are relative to `<STUDIO>`:
| He wants it for | File |
|---|---|
| one series only | `<brand or client>\series\<name>\CLAUDE.md` |
| one client app only | `04 Clients\<client>\CLAUDE.md` or its `brand\brand.md` |
| all clients | `04 Clients\CLAUDE.md` |
| one brand (tone, CTA, audience) | `<brand>\CLAUDE.md` |
| one brand's look (colors, fonts, logo) | `<brand>\brand\brand.md` AND `_engine\brands\<kit-id>\kit\brand.json` (same values in both; the makers read the kit) |
| how a format looks, for everyone | `_library\formats\<format>.md` |
| a format only for one brand or client | copy it to `<brand or client>\formats\` and change the copy |
| how editing works everywhere | `_engine\skills\reel\v4-upgrades.md` (or the right skill file under `_engine\skills\`) |
| what is possible | `_library\docs\kya-ho-sakta-hai.md` |
| studio-wide rules | `CLAUDE.md` |
If the scope is unclear, ask ONE question: "Ye sirf <X> ke liye ya sab ke liye?"

## Step 2. Safety checks
- Hard rules (cut rule, safe zone, CTA placement, overlay limit, no fake claims, consent, never touch raw\) cannot be removed or weakened. If asked, explain in one line why and offer the closest safe option.
- If the new rule conflicts with an existing rule in the same or a higher level, say which one and ask which should win.

## Step 3. Show before changing
Tell him in max 4 lines: which file (plain name like "Demo App ki rule-book"), the old line (or "naya rule"), the new line, and where it will apply. Ask: "Badal doon? 'haan' likho."

## Step 4. Find the real file (synced or local)
- **Synced** = a copy exists in the engine: skills live at `<STUDIO>\_engine\skills\<skill>\...`; rule files live at `<STUDIO>\_engine\studio\<same path as under <STUDIO>>`. Edit THIS engine copy. The apply script then puts it in place.
- **Local only** = the file has no engine copy (series, client folders, any new brand). Edit it in place and tell him: "Ye badlav sirf is computer pe lagu hai."
Never edit the installed skills under the user's `.claude` folder directly; the next update would overwrite them.

## Step 5. Change
1. Backup first: copy the CURRENT file to `<STUDIO>\_backups\<YYYY-MM-DD_HH-mm>_<short-name>\` keeping its path relative to `<STUDIO>` (for skills: `_engine\skills\...`), plus `change.txt` with: date, relative path, synced yes/no, old text, new text, his request in his words.
2. Edit only the needed lines in the file from Step 4. Keep the rest exactly as it was.
3. Synced changes only: add one line to `<STUDIO>\_engine\CHANGELOG.md`: `- <YYYY-MM-DD> <relative path>: <his request, short>`. Then run the sync:
   - `bash "<STUDIO>/_engine/scripts/apply.sh"`
   If an error shows, tell him: "Error ka screenshot isi chat mein daalo."
4. Re-read the edited part in the live file under `<STUDIO>` to confirm it is there.
5. Tell him: "Ho gaya. Agli reel se lagu hoga. Wapas karna ho toh /undo-change." If a skill file changed, add: "Naya rule pakka lagu ho, iske liye ek baar Claude band karke kholo."

## Never
- Never delete files. Never edit raw\. Never change more than one rule per request without listing each.
