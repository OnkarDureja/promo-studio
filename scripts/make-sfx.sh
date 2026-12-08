#!/bin/bash
# Generates small sound effects with FFmpeg (made here, no licence needed). Existing files are kept.
OUT="${1:?usage: make-sfx.sh <folder>}"
mkdir -p "$OUT"
gen() { [ -f "$OUT/$1.wav" ] || ffmpeg -v error -y -f lavfi -i "$2" -af "$3" -ar 48000 -ac 2 "$OUT/$1.wav" || exit 1; }
gen pop    "sine=frequency=520:duration=0.09" "afade=t=out:st=0.01:d=0.08"
gen click  "sine=frequency=1800:duration=0.03" "afade=t=out:st=0:d=0.03"
gen tick   "sine=frequency=2600:duration=0.025" "afade=t=out:st=0:d=0.025,volume=0.7"
gen ding   "sine=frequency=1320:duration=0.6" "afade=t=out:st=0.02:d=0.58"
gen thud   "sine=frequency=90:duration=0.22" "afade=t=out:st=0.02:d=0.2,volume=2"
gen whoosh "anoisesrc=color=pink:duration=0.36:amplitude=0.6:seed=7" "highpass=f=300,lowpass=f=3500,afade=t=in:d=0.18,afade=t=out:st=0.18:d=0.18"
gen whoosh-reverse "anoisesrc=color=pink:duration=0.36:amplitude=0.6:seed=9" "highpass=f=500,lowpass=f=5000,afade=t=in:d=0.28,afade=t=out:st=0.28:d=0.08"
gen swipe  "anoisesrc=color=white:duration=0.18:amplitude=0.35:seed=3" "highpass=f=1500,afade=t=in:d=0.07,afade=t=out:st=0.07:d=0.11"
