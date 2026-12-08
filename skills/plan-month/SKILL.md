---
name: plan-month
description: Plan a month of content for one brand or client (what to make on which day, in which format, with a hook line for each) and later tell the user what to make today. Use ONLY when the user types /plan-month or himself asks for a content calendar or "is mahine kya banayein". Never start planning on your own; the user decides his work day by day with /studio.
---

# /plan-month: mahine ka content calendar

Simple Hinglish, short lines, one question at a time unless a list is faster. `<STUDIO>` = the folder that holds the studio `CLAUDE.md`. The owner folder is the brand folder (`01 Demo App`) or the client folder under `04 Clients`.

## Mode 1: plan a month (`/plan-month` or `/plan-month <brand> <month>`)

### Step 1. Ask only what is missing, in one message
1. Brand or client, and which month.
2. How many of each per week. Offer a starting point and let him change it with one word. Starting point: 3 short videos and 2 carousels a week; change it as the user likes.
3. Three dates that matter this month (festival, launch, event, webinar). Do not guess dates.
4. Anything that must be covered or avoided.

### Step 2. Read before planning (silent)
- Owner `CLAUDE.md` (pillars, audience, CTA, tone) and `brand\brand.md`.
- Last month's plan in `<owner>\plans\` and what is already in `exports\` and `ready-to-post\`: never repeat a topic or a hook from the last 2 months; the style of videos should change month to month.
- Any series `tracker.csv`: pending rows are planned first.
- `_library\docs\kya-ho-sakta-hai.md` so no row asks for something the studio cannot do.

### Step 3. Build the plan
- Each row is one thing to post. Pick its format from what exists: `faceless` (/faceless-explainer), `carousel` (/carousel), `poster` (/poster), `reel` (/reel, needs the user on camera), `series` (/series-next), `podcast-clip` (/clipper).
- Every pillar from the owner `CLAUDE.md` appears at least once a week. Same weekday carries the same pillar, so the rhythm feels familiar.
- No format more than 2 days in a row. One buffer day each week with nothing planned.
- Rows that need the user on camera are grouped so he can shoot them in 1 or 2 sessions, and listed separately.
- Each row has a topic, a hook (the first line the viewer sees or hears: one specific audience word, a stake or a question, never the answer), and `needs_fact` = yes when it has any number, study or product claim.
- Client client plans use only that client's brand and CTA.

### Step 4. Save and show
Create `<owner>\plans\<YYYY-MM>\` with:
- `plan.csv` with columns `date,day,format,command,topic,hook,pillar,audience,needs_fact,status,file,notes`. `status` starts as `planned`.
- `shoot-list.txt`: only the rows that need the user on camera, grouped by shoot session, with the script topic.
- `facts-needed.txt`: every row with `needs_fact` = yes and what has to be checked, so research can be done before the day.
In chat show: counts per format and per pillar, plus the first week as a short table. Ask: "Plan lock kar doon? 'haan' likho, ya kya badlun."
He can open `plan.csv` in Excel. If he edits it, read it again before the next step.

## Mode 2: today (`/plan-month aaj`)
Find the plan for this month in the owner folder. Tell him in 3 lines: today's row (topic and hook), which command to type, and what he must provide (footage, number to check). If today has no row, say so and offer the next planned row. After the work is finished and checked with /post-ready, set that row's `status` to `ready` and fill `file`. Mark `posted` only when he says he posted it.

## Never
- Never invent statistics, studies, quotes or dates. A row that needs one is marked `needs_fact` and waits for a real source.
- Never plan posting for him; he posts himself.
- Never overwrite a locked plan without asking; write changes as a new version `plan-v2.csv`.
