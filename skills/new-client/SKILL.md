---
name: new-client
description: Add a new client app (client of the studio owner) with its own profile, brand kit, consent log and folders, so its reels never mix with other clients. Use when the user types /new-client or mentions a new client or client page.
---

# /new-client: naya client app

Simple Hinglish, one question at a time. Read `04 Clients\CLAUDE.md` first.

1. Ask: client name; city/area; what the app does; target users; language; tone; Instagram handle; CTA (exact words + number/link); studio credit line yes/no; who approves videos; never-say list. If he does not know something now, write TODO and continue.
2. Folder: `<STUDIO>\04 Clients\<Client Name>\` with `brand\`, `brand\fonts\`, `formats\`, `assets\broll\`, `series\`, `one-off\raw\`, `one-off\work\`, `one-off\exports\`.
3. Copy `_templates\client\CLAUDE.md` and `_templates\client\brand\brand.md`, fill all `{{...}}`.
3b. Kit: kit id = the client name in lowercase with dashes. Create `<STUDIO>\_engine\brands\<kit-id>\kit\` by copying `<STUDIO>\_engine\brands\_template\kit\` and filling `brand.json` (client name, handle, fallback colors if unknown). Write `Kit id: <kit-id>` on the third line of the client's `brand\brand.md`. Without the kit, the makers cannot run for this client.
4. Tell him (max 4 lines): created path, "Client ka logo brand\logo.png mein daalo", "Koi asli customer camera pe aaye toh consent CLAUDE.md ke consent log mein likhwana (/change-rule)", "Ab is client ka folder kholke /reel ya /new-series chalao."
