# Brand kit kaise bharein (logo, colors, fonts, awaaz)

Ek app = ek kit folder: `Promo Studio/_engine/brands/<kit-id>/kit/` (`/new-brand` ya `/new-client` banata hai).

## 1. Logo
- PNG, transparent background, kam se kam 1000 px chauda.
- File `logo/` mein rakho. `brand.json` mein `"logo": "logo/<naam>.png"` likho.

## 2. Colors
`brand.json` ke `colors` mein hex codes: `primary` (mukhya rang), `dark`, `light`, `secondary`, `accent`, `text_on_dark`.

## 3. Fonts
- `.ttf` file `fonts/` mein rakho.
- `"fonts": {"heading": "<file>.ttf", "heading_family": "<font naam>", "body": "<file>.ttf", "hindi": "<file>.ttf"}`
- Font ka license check karo (Google Fonts free hain).

## 4. Handle aur naam
`handle` (bina @), `name`, `tagline`.

## 5. Awaaz (voice.json)
- Default Hindi/Hinglish. Badalne ke liye `storyboard.json` mein `"voice_variant"`: `hi_male`, `en_female`, `en_male`.
- Nayi awaaz pehle ek chhote scene par sun lo.

## 6. Test
Poster, carousel aur ek chhota faceless video banake dekho.
