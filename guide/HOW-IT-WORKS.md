# Andar kaise chalta hai

## 1. Poora raasta

```
aapki baat -> Claude Code -> skill (niyam) -> project folder (json + raw files) -> renderer (Node) -> Chrome / canvas / FFmpeg -> exports/
```

Claude khud video nahi banata. Wo skill ke niyam padhta hai, ek chhoti json file likhta hai aur renderer chalata hai. Isliye wahi json dobara chalane par wahi video banta hai.

## 2. Hisse

| Hissa | Kahan | Kya karta hai |
|---|---|---|
| Rule-books | `studio/*/CLAUDE.md` | studio, brand, client ke niyam. Claude har session mein padhta hai |
| Skills | `skills/<naam>/SKILL.md` | har kaam ka tareeka. `~/.claude/skills` mein copy hote hain |
| Brand kit | `brands/<id>/kit/` | `brand.json` (rang, logo, font), `voice.json` (awaaz) |
| Renderers | `formats/` | asli image aur video yahin bante hain |
| Tools | `tools/` | awaaz safai, clip padhna, Gemini generation, poora check |
| Keys | `../.secrets.env` | git ke bahar |

## 3. Renderers

| Command / format | File | Input | Kaise banta hai |
|---|---|---|---|
| carousel | `formats/carousel/render.mjs` | `slides.json` | HTML slide, Chrome screenshot, PNG |
| poster, story, thumbnail | `formats/carousel/render-post.mjs` | `posts.json` | wahi tareeka |
| app promo | `formats/app-promo/render.mjs` | `promo.json` | FFmpeg se frames nikale, Chrome mein layout aur animation, frame screenshot, FFmpeg se video aur audio |
| faceless explainer | `formats/faceless-explainer/{vo,captions,build}.mjs` | `storyboard.json` | YourVoic voice, Groq se word timing, FFmpeg se clips, canvas se labels aur captions |
| bar chart | `.../chart.mjs` | `chart.json` | canvas se frames, FFmpeg. Source ke bina chart nahi banta |
| transition | `.../transition.mjs` | `transition.json` | photos crossfade |
| split screen, phone frame | `.../splitstory.mjs` | `splitstory.json` | face video aur story media |
| face reel, series, clips, podcast | koi fixed renderer nahi | footage | Claude skill ke niyam se FFmpeg aur HyperFrames use karta hai |

Har format folder ka `README.md` ya script ke upar likhe comments mein poore options hain.

## 4. FFmpeg kya karta hai
Video kaatna, jodna, scale, crossfade, overlay, frames nikalna, awaaz mix karna, loudness -14 LUFS par laana, noise hatana.

**Noise safai** (`tools/clean-audio.mjs`) ka kram: 48 kHz, mono, 80 Hz se neeche ki gadgad kaatna, RNNoise model (`tools/rnnoise/sh.rnnn`), loudness do pass mein, stereo. Is kram ko mat badlo. Video ki picture waise hi copy hoti hai, original file nahi badalti.

```
node "$HOME/Promo Studio/_engine/tools/clean-audio.mjs" "<file ka poora path>"
```

## 5. HyperFrames kya hai
HeyGen ka open source (Apache 2.0) tool: HTML aur CSS se animated video. Ye kit ka hissa nahi, alag se lagta hai (`npx skills add heygen-com/hyperframes`). Face reel wali skill cards, captions aur animation ke liye ise use karti hai. App-promo, carousel aur faceless iske bina chalte hain. Iska apna version alag se badalta hai, `update.sh` use update nahi karta.

## 6. Bahar ki services

| Service | Kab | Kya jata hai |
|---|---|---|
| Claude | har kaam | aapki baat aur jo files Claude padhta hai |
| Groq (whisper-large-v3) | captions, clip padhna | sirf audio |
| YourVoic | voiceover | sirf script ka text |
| Gemini API (`tools/generate.mjs`) | image ya clip, aapke haan ke baad | prompt, aur reference image agar di ho |
| Flow | aap khud use karte ho | jo aap wahan daalo |

Rendering aapke Mac par hi hoti hai. Company ka private data hai to bhejne se pehle company ke niyam dekho.

## 7. Clip "dekhna"
`tools/watch.mjs` video se frame sheets, cut timing aur bole gaye shabd nikalta hai, tab Claude use padh pata hai. Music aur awaaz ka tone ye nahi samajhta.

## 8. Account se kya juda hai
Kuch nahi. Skills `~/.claude/skills` mein, niyam folder mein, keys file mein hain. Claude account badalne par bas logout, naya login, wahi folder kholo. Purani baatchit ki yaad naye account mein nahi aati; kaam `brief.md` aur project folders se aage badhta hai.

## 9. Generation par pehra
`generate.mjs` bina `--yes` sirf andaza dikhata hai. Per item, per din, per mahina limit code mein jaanchi jaati hai (`gemini-budget.json`), aur har call `_usage/gemini.csv` mein likhi jaati hai. Image: `gemini-nano-banana-2.1`, 1K. Video: `gemini-omni-1.2-flash`, 720p. Google models aur rate badalta hai; tab json mein model aur rate badlo.

## 10. Updates
`_engine` ek git folder hai. `update.sh` naya version laata hai, aapke local badlav upar rakhta hai aur kuch bhi bahar nahi bhejta. Takrav ho to kuch nahi badalta aur wo files ki list dikhata hai.

## 11. Naya format jodna
`formats/<naam>/` mein renderer, `skills/<naam>/SKILL.md` mein niyam, `studio` skill ki table mein ek line, `demo-check.mjs` mein ek test, aur `VERSION` badhao.
