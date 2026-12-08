#!/bin/bash
# One-time Mac setup. Safe to run again. It never installs Homebrew or asks for your password by itself.
ENGINE="$(cd "$(dirname "$0")/.." && pwd)"
STUDIO="$(dirname "$ENGINE")"
fail() { echo ""; echo "RUKA: $1"; echo "Guide book ka 'Dikkat aaye to' hissa dekho."; exit 1; }
say() { echo ""; echo "== $1"; }

[ "$(uname)" = "Darwin" ] || fail "Ye setup sirf Mac ke liye hai."

say "1/6 Zaroori programs"
command -v brew >/dev/null || fail "Homebrew nahi mila. Guide ka Step 1 pehle karo."
for pair in "node:node" "ffmpeg:ffmpeg" "git:git"; do
  cmd="${pair%%:*}"; pkg="${pair##*:}"
  if command -v "$cmd" >/dev/null; then echo "$cmd hai"; else brew install "$pkg" || fail "$pkg install nahi hua"; fi
done
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ] || fail "Node purana hai. Chalao: brew upgrade node"
ffmpeg -hide_banner -filters 2>/dev/null | grep -q " arnndn " || fail "FFmpeg mein noise filter nahi hai. Chalao: brew reinstall ffmpeg"
[ -d "/Applications/Google Chrome.app" ] || fail "Google Chrome install karo, phir dobara chalao."

say "2/6 Studio folders, rules, skills"
bash "$ENGINE/scripts/apply.sh" || fail "Rules copy nahi hue"
mkdir -p "$STUDIO/_library/sfx" "$STUDIO/_library/music" "$STUDIO/_library/components" "$STUDIO/_test"

say "3/6 Sound effects banana"
bash "$ENGINE/scripts/make-sfx.sh" "$STUDIO/_library/sfx" || fail "Sound effects nahi bane"

say "4/6 Node packages"
for pkg in "$ENGINE"/formats/*/package.json; do
  dir="$(dirname "$pkg")"
  echo "packages: $(basename "$dir")"
  npm ci --prefix "$dir" --no-audit --no-fund --loglevel=error || fail "npm install fail: $(basename "$dir")"
done

say "5/6 HyperFrames skills (face reel wale kaam ke liye)"
npx --yes skills add heygen-com/hyperframes || echo "HyperFrames abhi install nahi hua. Guide ka Step 7 dekho. Baaki sab chalega."

say "6/6 Keys ki file"
if [ ! -f "$STUDIO/.secrets.env" ]; then
  printf 'GROQ_API_KEY=\nYOURVOIC_API_KEY=\nGEMINI_API_KEY=\n' > "$STUDIO/.secrets.env"
  chmod 600 "$STUDIO/.secrets.env"
  echo "Khaali file ban gayi: $STUDIO/.secrets.env"
else
  echo "Keys file pehle se hai, nahi chhedi."
fi
echo ""
echo "SETUP HO GAYA. Ab guide ke Step 5 mein keys daalo."
