# Kya ho sakta hai, kya nahi, aur kyun

Ye file /studio-help padhta hai jab the user poochte hain "ye ho sakta hai kya?". Har jawab isi se dena. Jo cheez yahan nahi likhi, uske liye seedha haan/na mat bolo: pehle chhota test suggest karo.

Setup: Mac, Claude Pro plan, HyperFrames + FFmpeg (video), Groq (transcription, free tier).

## Ho sakta hai (aaram se)
| Kaam | Kaise | Note |
|---|---|---|
| App ka promo ad (presenter, splash, app screen, end card) | /app-promo | Screen recording aur icon chahiye. Max 15 se 30 sec rakho |
| Image ya chhoti clip Gemini se banana | /generate | Paid Gemini key chahiye. Pehle kharcha dikhta hai, haan ke baad banta hai. Limit ke upar haath se |
| Kuch bhi banana ho, bas bolo kya chahiye | /studio | Brand pehchanta hai, script likhta hai, sahi tool chalata hai, badlav bhi karta hai. Ek saath kai videos ya ek idea ke kai formats bhi |
| Bina face ki explainer reel (voiceover, labels, running captions, end card) | /faceless-explainer | Clips the user Flow se banate hain, awaaz YourVoic se. Render ke time Chrome aur WhatsApp band rakho |
| Carousel (6 slides plus caption) | /carousel | Brand ke rang, logo, fonts apne aap. Har number ka source zaroori |
| Ek image: post, story, poster, event ya webinar creative, thumbnail | /poster | 5 tarah ke layout aur 5 size. Photo the user khud dein |
| Mahine ka content calendar (kya, kab, kaunsa format, hook line) | /plan-month | Roz ka kaam: /plan-month aaj. CSV Excel mein khulta hai |
| Post se pehle poora check (technical, hook, fact check, caption, LinkedIn text) | /post-ready | Sab ready-to-post folder mein aata hai. Post the user khud karte hain |
| Talking-head reel edit (cuts, captions, cards, CTA) | /reel ya /series-next | Ek reel mein Claude ka ~25-35 min lagta hai, render ~2.5-3 min |
| 7 formats: talking-head, educational-facecam, ui-cards, split-screen list, animated explainer, kinetic text, broll-grid | formats\ mein | Naya format reference reels se: /learn-style |
| Series (30 din, roz 1 reel) | /new-series phir roz /series-next | Badge, intro, CTA, hashtags ek baar set, har reel mein apne aap |
| Naya brand / client app | /new-brand, /new-client | Har client ka alag brand kit, alag rules |
| Voice note se bina face ki animated reel | /reel animated-explainer <audio> | Awaaz the user ki recording honi chahiye |
| Music pe beat-sync | track assets\music mein daalo | Music the user khud dein; download nahi hota |
| Lambi video se short reels nikaalna | /clipper | Pehle list aati hai, approve ke baad reels |
| Podcast ka poora episode (1 camera ya studio se mixed video) | /podcast | Cut, awaaz saaf, loudness, intro/outro, chapters, YouTube description, captions file |
| Rules badalna bina file khole | /change-rule | Pehle backup, phir change; /undo-change se wapas |
| Instagram/LinkedIn caption + hashtags | har reel ke saath .txt | Brand tone mein |

## Ho sakta hai, par dhyan se (time ya limit)
| Kaam | Kyun dhyan | Kya karein |
|---|---|---|
| Ek din mein bahut reels | Pro plan ki limit; ek reel ~30 min | Din mein 3-5 reels realistic. Limit aaye toh agle session mein /series-next wahin se chalega |
| Podcast poora episode render | kam RAM wale computer pe 1 ghante ka episode 30-60+ min le sakta hai | Raat ko chalao, baaki apps band |
| Heavy motion graphics (particles, 3D) | Render slow ya crash ho sakta hai | Simple shapes aur text wale effects use karo |
| 480p / WhatsApp wali footage | Output soft dikhega | Cable/Drive se 1080p bhejo |
| Lamba audio transcribe (1.5 ghante+) | Groq free tier ek file 25 MB tak | Skill khud tukdon mein kaatta hai |

## Abhi nahi ho sakta (aur kyun)
| Kaam | Kyun nahi | Rasta |
|---|---|---|
| Multi-camera podcast sync (2-3 camera) | Automatic sync + angle switching is setup pe bharosemand nahi, aur RAM bahut lagti hai | Studio se mixed/final video lo, ya ek camera |
| AI se aawaz banana (voiceover clone) | ElevenLabs free plan mein commercial use aur voice cloning nahi | ElevenLabs Starter ($6/mahina) lene par ho sakta hai |
| Lighting theek karna (relight) | Free tools commercial use allow nahi karte | Shoot ke time front light |
| Instagram se viral reels apne aap dhoondhna | Instagram ke rules scraping allow nahi karte, account risk | Hafte mein 3-4 achhi reels khud save karo, /learn-style mein daalo |
| Reel apne aap Instagram pe post karna | Ye setup posting nahi karta | Export file phone pe bhejo, khud post karo |
| Copyright wala gaana reel mein lagana | Copyright risk | Instagram app ke andar trending audio lagao |
| Ek saath do reels render | Computer atak sakta hai | Ek ke baad ek |

## Agar kuch naya chahiye
1. /studio-help se poochho "X ho sakta hai?".
2. Agar yahan nahi likha: ek chhota test (5 sec clip) karke dekho.
3. Kaam ho gaya toh /change-rule se ise is file mein "Ho sakta hai" mein likhwa do.
