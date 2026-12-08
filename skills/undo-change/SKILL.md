---
name: undo-change
description: Undo a recent rule change made with /change-rule by restoring the file from the studio backups, and apply the undo. Use when the user types /undo-change or says "pichla change wapas karo", "purana wala rule wapas lao".
---

# /undo-change

`<STUDIO>` = the folder that holds the studio `CLAUDE.md`.

1. List the latest 5 folders in `<STUDIO>\_backups\` (newest first) that contain change.txt. Show each as: number, date-time, his request (from change.txt, max 10 words).
2. Ask: "Kaunsa wapas karun? Number likho." (If he said "pichla", use number 1 but still confirm.)
3. Find the file to restore from change.txt (its path relative to `<STUDIO>`). If the path starts with `_engine\`, the target is that path. Else if `<STUDIO>\_engine\studio\<path>` exists, the target is that engine copy (it is synced). Else the target is `<STUDIO>\<path>` (local only).
4. Before restoring, back up the CURRENT version the same way as /change-rule (so the undo itself can be undone), with change.txt saying "undo of <folder>".
5. Restore the target from the chosen backup. If the target was an engine copy, add a line to `<STUDIO>\_engine\CHANGELOG.md` (`- <date> <path>: undo`) and run the sync exactly as in /change-rule Step 5.3.
6. Confirm in one line which rule is back.
