---
name: studio
description: The front door for all content work. Use when the user says in plain words what he wants to make ("faceless video banani hai", "meri app ka promo video", "thumbnail chahiye", "3 videos is app ke liye", "aaj ka kaam"), when he types /studio, or when he does not know which command to use. Finds the brand, collects what is missing in one message, writes the script, runs the right maker skill, and handles every change.
argument-hint: "[kya banana hai]"
---

# /studio: kya banana hai?

Simple Hinglish (Roman script), short lines, no code shown. Every question must be answerable in one line, and ALL missing questions go in ONE message. `<STUDIO>` = the folder that holds the studio `CLAUDE.md`. `<owner>` = the brand folder (`01 Demo App`...) or the client folder under `04 Clients`.

## 0. Start (silent)
1. **Owner.** If the open folder is inside a brand or client folder, that is the owner (nearest `brand\brand.md` going up). If it is `<STUDIO>` itself or unclear, ask once with a numbered list: the brand folders and the clients in `04 Clients\`. Remember the answer for the whole session.
2. **Read** the owner `CLAUDE.md` and `brand\brand.md` (pillars, audience, tone, CTA, never-claim list). They bind everything below.
3. **Kit.** `brand.md` has a `Kit id:` line. The makers need `<STUDIO>\_engine\brands\<kit-id>\kit\brand.json`. If it is missing, create the kit by copying `<STUDIO>\_engine\brands\_template\kit\` and filling it from `brand.md` (fallback colors if values are TODO). Add the `Kit id:` line to `brand.md` if it is missing. If `<owner>\brand\logo.png` exists and the kit has no logo, copy it into the kit's `logo\` folder and set `logo` in `brand.json`. Say it in one line. Fonts: if the user has a font file, ask him to put it in the kit fonts folder.
4. **Resume.** If he typed only `/studio` (no request), look in `<owner>\projects\` for folders whose `brief.md` status is not `ready` or `posted` (newest 3). If any, offer first: "Pichla kaam jaari rakhna hai? 1) <name>, status <x>".

## 1. What are we making?
If he already said it, go straight to step 2. If not, show this menu (plain words) and let him pick or just describe:
| He says | Maker | He must give |
|---|---|---|
| app promo, app ad, install ad, screen recording wali video | `app-promo` | script or idea, app screen recording, icon; presenter clip and splash if any |
| faceless, no-face, explainer, "bina face ki" | `faceless-explainer` | idea or script, and Flow clips (no clips yet: script first, then a shot list for Flow) |
| face reel, talking head, "maine shoot kiya" | `reel` | raw clip in `<owner>\one-off\raw\`, topic |
| series reel, "agli reel" | `series-next` (new series: `new-series`) | the series folder |
| podcast episode / clips from a long video | `podcast` / `clipper` | the video in the episode's `raw\` |
| carousel, slides, swipe post | `carousel` | topic, any number or study |
| post, story, poster, event or webinar, quote, thumbnail | `poster` | topic, size, photo if any |
| "isi reference jaisa", or clips plus "ye bana do" | see "Teammate mode" below | reference in `ref\`, own clips in `raw\` |
| one idea in many formats | see step 8 | one idea |
| final check, "ready hai?" | `post-ready` | the finished files |
| face video with story photos or clips (split screen, phone frame) | `split-story` | his face clip, story photos or clips |
| a stat or comparison as a chart (image or animated clip) | `data-chart` | the numbers and their source |
| AI character ad, animated character video (clips made in Flow) | `ai-clip-ad` | the idea; the user makes the clips from your prompt pack |
| photos from different years as one story ("then and now") | `transition-post` | photos, a year and one line each |
| change a rule or brand detail | `change-rule` | his words |
| a month plan | `plan-month`, ONLY if he asks | nothing |
**Not built yet** (say so honestly in one line, offer the closest option, and log it, see "Wishes and problems"): talking (lip-synced) avatar of the user, 3D or line-chart motion graphics (bar charts exist: `data-chart`). Closest option for most: a faceless explainer with Flow clips.

## 2. Project folder (every new piece except face reels and series, which keep their own folders)
Create `<owner>\projects\<YYYY-MM-DD>-<short-slug>\` with `raw\` and `brief.md`. Make `raw\` by writing the file `raw\clips-yahan-daalo.txt` with the Write tool (it creates the folder); a shell `mkdir` can be blocked, so do not rely on it. Tell him: "Clips ya photos yahan daalo: <full path>\raw". If the computer allows, open that folder for him (Mac: `open "<path>/raw"`); if it asks permission or fails, just show the path.
`brief.md` (keep it short, update it as work moves):
```
type: faceless | carousel | poster | set
topic: ...
status: briefed | script-approved | clips-ready | rendered | changes | ready | posted | queued
brand kit: <kit-id>
sources: ...
log:
- <date> <what happened>
```

## 3. Brief in one message
Ask at most 2 questions, in one message, short enough to answer in one line each. Take the rest as defaults and say them in one line ("Hinglish, CTA <brand CTA>, koi must-avoid nahi"). Always offer "tum suggest karo" as an answer. Never read out the brand colors, logo or font status to the user; if the kit is placeholder, log it once in `wishlist\problems.md` and carry on. Do not open with what the piece will not contain.
If the topic is the user's own story or experience and he gave no facts: do NOT assume his profession, background or events. Ask one question for the single fact the piece rests on ("kaun si galti sabse badi thi"), or write a skeleton with [bracket] gaps he fills.

## 4. Script (before anything is rendered)
On resume, re-check an existing draft against `script-guide.md` first (invented background, quoted guesses, hooks that are rewordings) and fix it before showing it. End the script step with ONE question only, the one that blocks the next step. One question asks one thing: never join two with "aur". For a script with hooks, ask only "Kaunsa hook? Kuch galat lage to wahi line likh do."
Follow `<STUDIO>\_engine\skills\studio\script-guide.md`: three hook options, the script in Roman Hinglish for the user to read, every number and claim with a source, a shot list when he has no clips. The user approves the script and the claims; set status `script-approved`.

## 5. Make
Run the maker skill from the table, exactly as written there. The kit id goes in `--brand <kit-id>`. One render at a time. Update `brief.md` at each stage. Before a long job, say once: "Render shuru ho raha hai, Chrome aur WhatsApp band rakhna."

## 6. Changes (his words, then the smallest redo)
| He says | What you do |
|---|---|
| change a label or caption word (faceless) | edit `storyboard.json`, then `build.mjs ... --overlay-only` |
| change a spoken line | edit that scene, then `vo.mjs`, `captions.mjs`, `build.mjs` |
| swap or trim a clip | edit that scene's `clips`, then `build.mjs` |
| change text on a carousel slide or poster | edit the json, then `render.mjs ... --only N` or `render-post.mjs ... --only N` |
| a photo or a different background on a carousel or poster (this piece) | `image`, `image_mode`, `dim`, `bg`, `bg2` in the json (see the `carousel` skill), then render |
| colors, font, logo for the brand from now on | that is a brand change: `change-rule`, not this piece |
Never overwrite a file he has already seen: write the new one as `-r2`, `-r3` (set `output` or the slug) and keep the old one. Add a line to `brief.md` log. If he asks for the same kind of change three times, offer to save it as a rule with `change-rule`.

## Teammate mode: reference, raw clips and his words together
Use this whenever the user gives a reference (any format), or hands over clips and says what he wants. You are the content person in his team: you have watched everything, you have an opinion with a reason, and you build it with him. Speak in the language he writes in (Hinglish by default, English if he writes English). Prompts for image or video tools are always in English.

1. **Collect.** In the project folder, reference files go in `ref\`, his own material in `raw\`. Create `ref\` the same way as `raw\` and give him both full paths. A reference is only studied: it never appears in the output.
2. **Watch before talking.** Run `node "<STUDIO>\_engine\tools\watch.mjs" "<project>\ref" --out "<project>\work\watch-ref"` and the same for `raw` into `work\watch-raw` (skip the one that is empty). Read each `report.md`, open EVERY sheet image and every still image. If the report says a transcript failed, say so; never guess what is spoken. You cannot judge music, voice tone or sound effects: say that if it matters.
3. **Tell him what you saw**, short:
   - Reference: the hook (first 3 s), order of parts with rough timing, how fast it moves, what is on screen, how text appears, how it ends.
   - His clips: one line each, what is in it and anything weak (shaky, dark, noisy, sideways, too short).
4. **Merge.** His instructions and script come first, the reference second. The reference gives ideas (hook type, order, pace, kind of visual per part), never its words, claims, branding, characters or footage. Say in two short lists what we will take and what our tools cannot do (3D or character animation, custom motion graphics, its exact layout and fonts). For each "cannot", offer the nearest thing we can do, and log it in `wishlist\wishes.md`. Facts and numbers still need a source (script-guide), even if the reference said them.
5. **Plan table**, then ask him to approve: part | seconds | what is said | what is on screen | HAVE (file) or NEED.
6. **Get what is missing** with the prompts section below. For each NEED also say the other way: he can shoot it on his phone (give one line on how). Then stop and wait.
7. **When he says it is done** ("daal diya"): list `raw\`, check every NEED file name, run watch.mjs again and LOOK at the new files. Wrong shape, text or logo inside, odd hands or faces, does not match the part: say it plainly and give a corrected prompt. Missing files: name them. Never say you saw a file you did not open.
8. **Make it** with the right maker (face talking clip: `reel`; no face: `faceless-explainer`; face plus story photos: `split-story`; slides: `carousel`; single image: `poster`). One reference video: use it as a guide for this piece only, do not write a format file. If he wants this style again and again, use `learn-style` with 2 or more references.

## Image or clip needed and the user does not have it
Do not wait to be asked. In the same message as the script, give ready-to-paste prompts, one per image or clip:
- Still image: for Nano Banana (in the Gemini app). Video clip: for Flow.
- Each prompt is in English and says: what is shown, style, 9:16 or 4:5 or the size of this piece, no text or logo inside, calm empty area where our text sits, no real or identifiable person, no brand names.
- With each prompt: the file name to save as (`bg1.jpg`, `clip1.mp4`) and the `raw` folder path.
If a `GEMINI_API_KEY` is set, follow the `generate` skill: ask, show the estimate, and generate within the limit; the prompt-only way above is for what it marks manual. Without a key you cannot generate images or clips. Never download images or clips. If the user has his own photo, use that. Never offer an AI image as a real customers, client or result.

## 7. Several at once ("teen din ke teen faceless")
Ask for the topics in one message. Create one project folder per topic, each `brief.md` with status `queued`. Make the first one completely, then ask "Agla banau?". Never run two renders at the same time. If the plan limit is close, finish the step, save status in `brief.md`, and tell him where it will continue.

## 8. One idea, many formats ("set")
One brief, one script, ONE fact check. Then, in the order he picks: faceless video (needs clips), carousel, poster or story, thumbnail, caption per platform. Same facts and same sources in every format. Each output gets its own run of its maker skill inside the same project folder.

## 9. Finish
Say in 3 lines: where the file is, what it is, and ONE question: "Kuch badalna hai, ya ready-to-post mein daalun?". Do not mention logo, font, color or kit status here or at any step, even if the kit is placeholder (the log line in `wishlist\problems.md` is enough). Set the `brief.md` status.

## Wishes and problems (keep a record)
- Asked for something not built: append one line to `<STUDIO>\_engine\wishlist\wishes.md`: date, brand, his request in his words.
- Something failed twice: stop, tell him "Error ka screenshot isi chat mein daalo.", and append to `<STUDIO>\_engine\wishlist\problems.md`: date, brand, what he asked, the last error line (no keys, no private text).
Never edit other lines of those two files. They stay on this computer; the user can share them with whoever maintains the kit.

## Never
The studio `CLAUDE.md` rules always apply: never touch `raw\`, never delete (move to `_backups\`), never invent facts, numbers, testimonials or customer results, customer faces only with consent, no copyrighted music, no auto-posting.
