#!/bin/bash
# Read-only check of a Mac before setup. Installs and changes nothing, reads no keys.
echo "1 macOS: $(sw_vers -productVersion)  chip: $(uname -m)"
id -Gn | tr " " "\n" | grep -qx admin && echo "2 admin: haan" || echo "2 admin: NAHI"
echo "3 khali jagah: $(df -h "$HOME" | tail -1 | awk "{print \$4}")"
xcode-select -p >/dev/null 2>&1 && echo "4 apple tools: haan, $(git --version)" || echo "4 apple tools: nahi"
for c in brew node npm ffmpeg ffprobe; do
  p=$(command -v $c); [ -z "$p" ] && for d in /opt/homebrew/bin /usr/local/bin; do [ -x $d/$c ] && p=$d/$c && break; done
  case $c in ff*) f=-version;; *) f=--version;; esac
  if [ -n "$p" ]; then echo "5 $c: $("$p" $f 2>&1 | head -1)  [$p]"; else echo "5 $c: nahi"; fi
done
for a in "Google Chrome" Claude; do [ -d "/Applications/$a.app" ] && echo "6 $a: haan" || echo "6 $a: nahi"; done
for u in github.com api.groq.com api.sarvam.ai generativelanguage.googleapis.com; do
  code=$(curl -s -o /dev/null -m 10 -w "%{http_code}" https://$u); [ "$code" = 000 ] && echo "7 $u: BLOCKED" || echo "7 $u: khula"
done
[ -e "$HOME/Promo Studio" ] && echo "8 Promo Studio folder: PEHLE SE HAI" || echo "8 Promo Studio folder: nahi"
echo "9 purani Claude skills: $(ls "$HOME/.claude/skills" 2>/dev/null | tr "\n" " ")"
echo "JAANCH KHATAM"
