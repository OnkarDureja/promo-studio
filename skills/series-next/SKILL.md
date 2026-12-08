---
name: series-next
description: Make the next pending reel of the series whose folder is open, using its tracker, and update the tracker when done. Use when the user types /series-next, or says "agli reel", "next reel", "aaj ki reel" inside a series folder.
---

# /series-next: series ki agli reel

1. The open folder must contain `tracker.csv` and a series CLAUDE.md. If not, list series folders of the current brand/client and ask which one.
2. Read tracker.csv. Pick the first row with status `pending` (or `in-progress` if one exists: resume it from work\<slug>\timing.log and plan.md). Say in one line: "Aaj ki reel: #<n> <title> (<raw_file>)." If raw_file is empty or missing on disk, say so and stop.
3. Set the row status to `in-progress` and save.
4. Run the full /reel flow on that raw file with the row's format and the series rules (badge with n/total, series CTA, hashtags). Slug: `<series-slug>-<n>`. All storyboard approval steps stay mandatory.
5. When the final export passes review: row status `done`, export = file name. Add the exact posting caption file name in notes.
6. Last message (max 4 lines): reel path, caption path, "Series: <done>/<total> done", and if he wants another one today: "Aur banana hai toh /series-next likho."

Rules: never change other rows; if the plan limit or an error stops the work, leave status `in-progress` and write in notes where it stopped.
