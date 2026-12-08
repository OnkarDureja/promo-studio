---
name: new-podcast
description: Set up a podcast show for a brand, or create a new episode folder for an existing show. Use when the user types /new-podcast or says he has a new podcast or episode to edit.
---

# /new-podcast: podcast show ya naya episode

Simple Hinglish, one question at a time.

## New show (no podcast\<show> folder yet for this brand)
1. Ask: which brand; show name; one line what it is about; hosts; language; usual length; camera setup (1 camera / studio gives one mixed video / 2+ separate cameras); outputs wanted (full YouTube episode, audio only, short clips); intro/outro files (or none); medical disclaimer line; clip CTA.
2. If he says 2+ separate cameras: explain once from `_library\docs\kya-ho-sakta-hai.md` that multi-camera sync is not supported and ask the studio for one mixed video, or use one camera.
3. Create `<brand>\podcast\<show-slug>\` and copy `_templates\podcast\CLAUDE.md`, fill all `{{...}}`.

## New episode
1. Ask: episode number, topic, guest (name, role), recording date, consent from guest for video/clips (yes/no).
2. Create `<show folder>\ep-<NN>-<topic-slug>\` with `raw\`, `work\`, `exports\`, `clips\` and `episode.md` holding those answers.
3. Tell him: "Episode ki video file <path>\raw mein daalo, phir is folder ko kholke /podcast likho."
