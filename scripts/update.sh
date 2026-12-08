#!/bin/bash
# Gets the latest kit from GitHub and applies it. Local changes (your rules, your brand kits) are kept.
# Nothing is ever pushed from this computer.
main() {
  ENGINE="$(cd "$(dirname "$0")/.." && pwd)"
  cd "$ENGINE" || exit 1
  [ -d .git ] || { echo "RUKA: ye folder git se nahi aaya. Guide ka 'GitHub se laao' step dekho."; exit 1; }
  me=(-c user.name="local" -c user.email="local@localhost")
  if [ -n "$(git status --porcelain)" ]; then
    git add -A && git "${me[@]}" commit -qm "local changes $(date '+%Y-%m-%d %H:%M')" || { echo "RUKA: local badlav save nahi hue."; exit 1; }
    echo "Aapke badlav save kar liye."
  fi
  git fetch -q origin || { echo "RUKA: GitHub tak nahi pahunch paya. Internet aur access check karo."; exit 1; }
  if ! git "${me[@]}" rebase -q origin/main; then
    git rebase --abort
    echo "RUKA: update aapke kisi badlav se takra raha hai. Kuch nahi badla, sab pehle jaisa chalega."
    echo "Kit dene wale ko ye list bhejo:"
    git diff --name-only origin/main...HEAD
    exit 1
  fi
  bash scripts/apply.sh || exit 1
  for pkg in formats/*/package.json; do
    dir="$(dirname "$pkg")"
    npm ci --prefix "$dir" --no-audit --no-fund --loglevel=error || exit 1
  done
  echo "UPDATE HO GAYA: version $(cat VERSION)"
}
main "$@"; exit
