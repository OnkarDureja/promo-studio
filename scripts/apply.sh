#!/bin/bash
# Copies rules and skills into place. Safe to run again and again.
set -e
ENGINE="$(cd "$(dirname "$0")/.." && pwd)"
STUDIO="$(dirname "$ENGINE")"
cp -R "$ENGINE/studio/." "$STUDIO/"
mkdir -p "$HOME/.claude/skills" "$STUDIO/_backups/skills"
for d in "$ENGINE"/skills/*/; do
  name="$(basename "$d")"
  dest="$HOME/.claude/skills/$name"
  # A skill with the same name that did not come from this kit is saved first, never silently replaced.
  if [ -d "$dest" ] && [ ! -f "$dest/.promo-studio" ]; then
    mv "$dest" "$STUDIO/_backups/skills/$name-$(date +%Y%m%d-%H%M%S)"
    echo "existing skill saved to _backups: $name"
  fi
  mkdir -p "$dest"
  cp -R "${d%/}/." "$dest/"
  touch "$dest/.promo-studio"
done
echo "Rules and skills applied."
