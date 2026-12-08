# Promo Studio: Guide Book

Is kit se aap apni app (ya client ki app) ke promo video, ads, reels, carousel, poster aur thumbnail Claude ke saath bana sakte ho. Aap bolte ho kya chahiye, Claude script likhta hai, files maangta hai, video banata hai.

Setup mein lagbhag 45 se 60 minute lagte hain, zyada tar download ka time. Har step ek hi baar karna hai.

## 0. Pehle ye cheezein haath mein rakho

| Cheez | Kyun | Paisa |
|---|---|---|
| MacBook, macOS 14 (Sonoma) ya naya | sab kuch isi par chalega | |
| Claude Pro account (apna) | studio chalane ke liye. Setup iske bina ho jata hai, kaam iske bina nahi | aapka plan |
| Admin access | programs install karne ke liye. Company Mac ho to IT se pehle poochho | |
| Google Chrome | image aur video banane ke liye | free |
| Groq account | awaaz ko text mein badalna (captions) | free plan hai, limit ke saath |
| YourVoic account | Hindi aur Indian English voiceover | kuch free credits, uske baad paid |
| Gemini API key, billing on (optional) | Claude khud AI images aur clips banaye | har generation par paisa |
| Google Flow (optional) | mehnge ya mushkil clips haath se banana | alag subscription |

Free credits aur limits badalte rehte hain, signup ke time dashboard par dekh lena.

## 1. Homebrew install karo (programs lagane wala tool)

Terminal kholo: `Command + Space`, likho `Terminal`, Enter.

Ye ek line poori copy karke paste karo, Enter dabao:

```
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

- Mac ka password maangega. Type karte waqt kuch dikhta nahi, ye normal hai.
- Aakhir mein **Next steps** likha aayega, neeche 2 ya 3 lines hongi. Unhe bhi ek ek karke chalao.
- Terminal band karke dobara kholo.

Check:

```
brew --version
```

Dikhna chahiye: `Homebrew` aur ek number.

## 2. GitHub se kit laao

GitHub account ya password ki zaroorat nahi. Terminal mein:

```
git clone https://github.com/OnkarDureja/promo-studio.git "$HOME/Promo Studio/_engine"
```

Check:

```
cat "$HOME/Promo Studio/_engine/VERSION"
```

Dikhna chahiye: version number.

## 3. Google Chrome

Agar nahi hai to google.com/chrome se install karo. Applications folder mein hona chahiye.

## 4. Setup chalao

Terminal mein ye ek line:

```
bash "$HOME/Promo Studio/_engine/scripts/setup.sh"
```

Ye Node, FFmpeg aur Git lagata hai, Claude ke skills copy karta hai, sound effects banata hai aur keys ki khaali file banata hai. Beech mein HyperFrames kuch poochhe to **Claude Code** chuno.

Aakhir mein dikhna chahiye: `SETUP HO GAYA`.

Kahin `RUKA:` dikhe to usi line mein likha hai kya karna hai. Theek karke wahi command dobara chalao.

## 5. Apni API keys banao aur daalo

**Groq**

1. console.groq.com/keys kholo, account banao.
2. **Create API Key** dabao, koi bhi naam do.
3. Key copy karo. Ye ek hi baar dikhti hai.

**YourVoic** (voiceover)

1. yourvoic.com par account banao.
2. Dashboard se API key banao aur copy karo.
3. Apne plan mein dekh lo ki banayi hui awaaz ads mein use karne ki ijazat hai.

**Gemini (optional)**

1. aistudio.google.com par API key lo (company ne di ho to wahi).
2. Billing on honi chahiye, image aur video free tier mein nahi bante.
3. Google ke billing page par bhi ek budget alert laga do.

**Keys file mein daalo.** Terminal mein:

```
open -e "$HOME/Promo Studio/.secrets.env"
```

File khulegi. `=` ke turant baad apni key paste karo, beech mein space nahi:

```
GROQ_API_KEY=yahan_groq_wali_key
YOURVOIC_API_KEY=yahan_yourvoic_wali_key
GEMINI_API_KEY=yahan_gemini_wali_key
```

Save karo (`Command + S`) aur band karo.

> Keys password jaisi hain. Kisi ko mat bhejo, chat mein paste mat karo, screenshot mat lo. Har insaan apni key use kare.

## 6. Check karo sab chal raha hai

```
node "$HOME/Promo Studio/_engine/tools/demo-check.mjs"
```

Kuch minute lagenge. Aakhir mein `0 FAIL` dikhna chahiye. Test ki files `Promo Studio/_test` mein banti hain. Wahan se ek video aur ek carousel khol ke dekh lo, aur voice files sun lo.

Koi FAIL ho to poora output copy karke Claude ko do (step 7 ke baad) ya kit dene wale ko aur bolo "ye theek karo".

## 7. Claude mein studio kholo

1. claude.ai se **Claude Desktop** app download karo aur **apne** Pro account se sign in karo. Kisi aur ka account use nahi karna.
2. Upar **Code** tab kholo.
3. Folder chuno: Home ke andar `Promo Studio`.
4. Likho: `/studio-help`

Baad mein account badalna ho to bas logout karke naye account se login karo aur wahi folder kholo. Kuch dobara install nahi karna.

Claude kuch chalane se pehle permission maangega. Padh ke allow karo. "Sab apne aap allow" wala mode mat lagao.

Face reel wale kaam ke liye HyperFrames chahiye. Agar setup mein install nahi hua tha to Terminal mein:

```
npx skills add heygen-com/hyperframes
```

## Sabse aasaan tareeka

Claude mein `Promo Studio` folder kholo aur apni baat seedhi likho. Koi command yaad rakhne ki zaroorat nahi:

```
Mujhe apni app ka ad banana hai. App ka naam ... hai, ye ... karti hai.
```

Claude khud folder banayega, bataayega files kahan daalni hain, 2-3 idea dega, script aur kharcha dikhayega, aur aapke "haan" ke baad video bana dega. Neeche ke section 8 aur 9 tabhi chahiye jab khud karna ho.

## 8. Apni app jodo

Claude mein likho:

```
/new-brand
```

(Client ki app ho to `/new-client`.) Wo naam, audience, bhasha, tone, CTA poochhega. Phir:

- App ka logo (transparent PNG) brand folder ke `brand/logo.png` mein daalo.
- Colors batao. Claude kit mein bhar dega.

`01 Demo App` sirf test ke liye hai, use rehne do.

## 9. Pehla app promo video

Pehle ye files ikattha karo:

| File | Zaroori? | Kaise banayein |
|---|---|---|
| App ki screen recording | haan | iPhone: Control Center ka Screen Recording. Saaf demo account use karo, kisi ka private data na dikhe |
| App icon PNG | haan | app ke project se |
| Presenter clip | nahi | khud record karo, ya Flow se (Claude prompt dega) |
| Splash / intro clip | nahi | apna ya Flow se |
| Mockup frame PNG (transparent window) | nahi | na ho to Claude simple phone frame banata hai |

Phir Claude mein:

```
/app-promo
Meri app <naam> ke liye 15 second ka install ad. Audience: <kaun>. CTA: Install now.
Script: <apni script, ya likho "tum likho">
```

Kya hoga: Claude folder banake batayega files kahan daalni hain, script aur plan dikhayega, aapki "haan" ke baad frames check karega, phir video banayega. Badlav seedhi bhasha mein bolo, jaise "end card 1 second lamba karo".

## Gemini se banwana aur kharcha

Claude pehle batayega kya banana hai aur andaazan kitna lagega. Aapke "haan" ke bina paisa kharch nahi karta.

| Cheez | Andaza |
|---|---|
| 1 image | lagbhag $0.04 |
| 1 video clip, 10 second, 720p | lagbhag $0.70 |

Shuru ki limit: ek cheez $0.75, ek din $2, ek mahina $15. Limit ke upar tool khud rok deta hai aur Claude aapko prompt deta hai jo aap Flow mein chalao. Limit badalni ho to `Promo Studio/gemini-budget.json` kholo (pehli baar use hone par banti hai).

Kitna kharch hua:

```
node "$HOME/Promo Studio/_engine/tools/generate.mjs" spend
```

Ye andaza hai. Asli bill aur aaj ke rate Google AI Studio mein dekho.

## 10. Aur kya bana sakte ho

Command yaad rakhne ki zaroorat nahi. `/studio` likho aur seedhi baat bolo.

| Chahiye | Aise bolo | Command |
|---|---|---|
| App promo ad | "meri app ka promo video" | `/app-promo` |
| AI image ya clip | "iske liye clip generate karo" | `/generate` |
| Bina face wali explainer reel (voiceover, captions) | "bina face ki video" | `/faceless-explainer` |
| Apna face reel edit | "maine shoot kiya hai, edit karo" | `/reel` |
| Face ke saath story photos, split screen ya phone frame | "split screen video" | `/split-story` |
| Purani se nayi photos wala video | "transition post" | `/transition-post` |
| Number ka bar chart | "is data ka chart" | `/data-chart` |
| AI clips se ad | "AI character wala ad" | `/ai-clip-ad` |
| Carousel | "carousel banao" | `/carousel` |
| Post, story, poster, thumbnail | "thumbnail chahiye" | `/poster` |
| Series | "30 din ki series" | `/new-series`, `/series-next` |
| Podcast, lambi video se clips | "isme se reels nikaalo" | `/podcast`, `/clipper` |
| Kisi reference jaisa | reference `ref` folder mein daalo | `/studio` |
| Post se pehle check | "ready hai?" | `/post-ready` |
| Mahine ka plan | "plan banao" | `/plan-month` |

**Awaaz saaf karna (noise hatana):** Claude se bolo "is recording ki awaaz saaf karo". Original file waise hi rehti hai.

## 11. Achha kaam nikalne ke tips

- Har video ka ek hi maksad aur ek hi CTA.
- Pehle script approve karo, phir video. Baad mein badalna mehenga padta hai.
- 1080p ya usse achhi footage do. WhatsApp se aayi file dhundhli dikhti hai.
- Reference do to batao usme kya pasand aaya. Claude idea leta hai, copy nahi karta.
- Ek saath ek hi render.

## 12. Niyam jo kit khud follow karti hai

- Jhoothe feature, number, rating ya review nahi banati.
- AI se bana insaan app ka "user" ban ke apna experience nahi bolta. Wo sirf presenter hai, aur "AI presenter" label rehta hai. Asli experience wali line ke liye asli user chahiye, uski ijazat ke saath.
- AI tool ka watermark ya label nahi chhupati.
- Copyright gaana nahi lagati. Instagram ya Meta ke andar ka audio use karo.
- Apne aap post nahi karti.
- Kisi asli insaan ka chehra sirf ijazat ke saath.

Ads chalane se pehle Meta ke ad rules aur AI content disclosure wale niyam khud check karo.

## 13. Kya pakka hai aur kya nahi

| Haal | Cheezein |
|---|---|
| Original studio mein Mac par chal chuka | carousel, poster, faceless video, chart, transition, split screen, noise saaf karna, clip padhna |
| Is kit mein naya | app-promo format, setup aur update script. Sirf test par chale hain, asli footage ya Mac par nahi |
| Kabhi asli API par nahi chala | Gemini generate. Nakli server par test hua hai. Pehli baar ek image se shuru karo |
| Bana hua hai, asli kaam par poora test nahi | face reel, series, podcast, clipper, learn-style, AI clip ad |

Ye package abhi kisi dusre Mac par install karke nahi dekha gaya. Pehli baar setup mein kuch atke to screenshot bhejna.

**Jo ye kit nahi karti:** lip sync, 3D animation, app-promo par running captions, multi camera podcast sync, auto posting.

**Claude Pro ki limit hoti hai.** Lamba video kaam limit jaldi khatam kar sakta hai. Limit aaye to baad mein usi folder mein bolo "pichla kaam jaari rakho".

## 14. Dikkat aaye to

| Dikh raha hai | Karo |
|---|---|
| `command not found: brew` | Step 1 ke Next steps wali lines chalao, Terminal dobara kholo |
| Clone par `Authentication failed` ya `not found` | repo private ho gaya hai ya link galat hai, kit dene wale se poochho |
| Clone par timeout | office network GitHub rok raha ho sakta hai, IT se poochho |
| `command not found: node` | Step 4 dobara chalao |
| `GROQ_API_KEY missing` ya `YOURVOIC_API_KEY missing` | Step 5. `=` ke baad key hai? File save hui? |
| `YourVoic TTS failed: HTTP 401` ya `403` | key galat hai, nayi banao |
| `YourVoic TTS failed` voice ya model ke naam par | Claude se bolo: "voice.json mein available speaker lagao" |
| `Google Chrome not found` | Step 3 |
| `/studio` Claude mein nahi dikh raha | Claude band karke kholo. Folder `Promo Studio` hi chuna hai? |
| `Already exists, will not overwrite` | theek hai, Claude se bolo naya version banao |
| Video atak raha, Mac garam | Chrome tabs aur baaki apps band karo |
| Kuch aur | poora error Claude ko paste karo. Key wali koi line ho to hata ke |

## 15. Folder ka naksha

```
Promo Studio/
  CLAUDE.md        studio ke niyam
  .secrets.env     aapki keys (chhupi file)
  01 Demo App/     sample
  04 Clients/      client apps
  _engine/         andar ka system, haath se mat badlo
  _library/        sound effects, formats, music
  _test/           check ki files
  _backups/        har badlav se pehle ki copy
```

Aapka kaam (`projects`, `raw`, `exports`) aapke app folder ke andar rehta hai. Time time par backup lo.

## 16. Naya version lena

Jab kit dene wala bole ki update aaya hai:

```
bash "$HOME/Promo Studio/_engine/scripts/update.sh"
```

Aakhir mein dikhna chahiye: `UPDATE HO GAYA: version ...`. Phir Claude band karke kholo.

Aapke brand kits, badle hue niyam, keys aur kaam waise hi rehte hain. `RUKA:` dikhe to kuch nahi badla hai, wo output kit dene wale ko bhejo.

Andar ki poori jaankari: `_engine/guide/HOW-IT-WORKS.pdf`.
