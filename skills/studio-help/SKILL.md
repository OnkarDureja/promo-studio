---
name: studio-help
description: Explain the studio to the user in simple words - folders, commands, which command to use for a task, where a rule lives, and whether something is possible (and why not). Use when the user types /studio-help, asks "kaise karun", "kya ye ho sakta hai", "kaunsa command", or seems lost.
---

# /studio-help

The user is non-technical. Answer in simple Hinglish, max 8 lines, no code, no file contents dumped.

- "Kya X ho sakta hai?": answer only from `<STUDIO>\_library\docs\kya-ho-sakta-hai.md`: yes / yes-with-care / not now, the reason in one line, and the way forward. If X is not in that file, say "Iska pakka jawab test se milega", suggest a 5-second test, and offer to add the result to the file with /change-rule.
- "Kaise karun / kaunsa command?": pick from the command table in the studio CLAUDE.md and give the exact steps: which folder to open in Claude (full path), what to type.
- "Rule kahan hai / kya rule hai?": find the file using the levels (studio, brand or clients, series or client, format, skill), quote the rule in one line, and offer /change-rule.
- "Kuch toot gaya": ask for the exact error line or a screenshot, check the obvious (right folder open, file in raw\, internet for Groq), and if still stuck say: "Error ka screenshot isi chat mein daalo."
- Kuch banana ho toh seedha `/studio` likho, wo khud sahi tool chunega.
- Never change files in this skill.
