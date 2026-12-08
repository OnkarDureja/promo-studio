# Script guide (read by /studio and every maker before writing a script)

Goal: a script the user can read in 30 seconds and approve. Brand voice, audience, CTA and never-claim list come from the owner `CLAUDE.md` and `brand\brand.md`. No em-dashes, no AI-sounding lines ("aaj ki tez duniya mein", "chalo shuru karte hain", "game-changer").

## Always
1. **Idea first.** Restate the idea in one line and who it is for. If the user gave a reference (his notes, a video), use its point, not its words.
2. **Three hooks.** The first line the viewer sees or hears: names the audience or their situation, gives a stake or a real question, never gives the answer. Each hook is one complete sentence that makes sense on its own (never "isliye ... hai" without saying the reason). Show 3, mark the best, let the user pick. Score them with the hook rubric in the `post-ready` skill.
3. **Facts.** Every number, study and product claim gets a source (paper, guideline, year). No source, no number: offer a safer line. Claims never promise a cure or a guaranteed result. Business numbers about a real client need permission. "Number" includes small everyday ones that sound like facts ("3 session ke baad", "roz 10 minute", "5 din mein"): use them only if the user gave them or a source does, otherwise write the line without a number.
4. **The user's own story.** Never invent his profession, background, events or feelings, and never write "maine ye app use ki" style lines unless `brand.md` or he said so. Without his facts, write the points as general stances or leave [bracket] gaps, and label the draft "suggestion, tumhare sach se match hona chahiye". The 3 hooks must be 3 different angles, not 3 rewordings. Any line that is a guess about why or how something happened goes in [square brackets] on the script until the user confirms it; never put a guess in quotes as his words, and never render a slide with a bracket still on it.
5. **Language and voice.** Default is Hinglish with the brand voice. If the script or idea is in English, or the user wants a male voice, set `"voice_variant"` in `storyboard.json` (`en_female`, `en_male`, `hi_male`; see the kit's `voice.json`) and write `vo` in plain English. Captions follow the voice language. The first time a variant is used for a brand, render one scene first and ask the user to listen before the full build.
6. **The user reads Roman Hinglish.** Write it the way an Indian creator types on Instagram. English tech and business terms stay in English.

## Faceless explainer (about 60 seconds)
- Speaking speed is about 2.5 to 2.7 words per second (measured on a test). Before showing a script, count the voice words and compare with the target length (seconds x 2.6). If it is more than 10 percent short or long, fix it first, and tell the user the word count and the expected seconds. 60 seconds is roughly 150 words. The format caps the total at 68 seconds.
- Shape: scene 1 hook (max 12 words), then 3 to 5 value scenes (one idea each, 1 or 2 short sentences), one payoff scene with the key number or result, then the end card line with the CTA.
- Each scene needs: `vo_roman` (what is shown as captions), `vo` (the same line in Devanagari for the voice; English terms can stay in English letters, test one line if unsure), `label` (1 or 2 short lines, about 4 words each). The label must add something the voice does not say: a keyword, the point in 2 to 4 words, or a contrast. Never repeat the spoken line (scene 1: voice "Meri sabse badi galti? ...", label e.g. "Galat team").
- A label that shows a number keeps its condition (who, over how long): "10 mein 7 · ek hafte ke andar", not just "10 mein 7 laute". `vo` (Devanagari) must say exactly the words of `vo_roman`, nothing added or dropped.
- The engine cannot add a voice pause. Do not write "pause" in a script or promise one to the user. If a beat is wanted, end the scene on a very short line.
- No clips yet: write a **shot list**, one line per scene: what the clip shows, 5 to 8 seconds, same look across scenes, no real customers or real faces, no text inside the clip. The user uses it as the prompt for Flow.

## Carousel
6 slides: cover (stops the scroll), 3 or 4 value slides (one idea each, about 25 words max), CTA (one action). Sources go on the stat slide. Slide text holds only what will be printed: never a note or a question to the user inside a slide.

## Poster, story, thumbnail
Headline about 10 words, one idea. Thumbnail title 5 words max with one `*highlighted*` word. Story: nothing important in the top 250 px or bottom 340 px (the poster maker handles it).

## Face reels and podcast clips
The user speaks, so do not write his words. Offer a hook line, a talking-point list and a CTA line he can say in his own way.

## Caption (every format)
Hook line, 2 to 4 short lines of value, the brand CTA, 3 to 5 hashtags. LinkedIn version longer and more professional when the owner `CLAUDE.md` asks for it.
