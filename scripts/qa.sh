#!/usr/bin/env bash
# QA v2: bash scripts/qa.sh <video.mp4> [adaptor-framing.ts]
# 1) framing tanpa render (bila adaptor diberi)  2) durasi/ukuran  3) bingkai beku atau hitam  4) kenyaringan  5) lembar kontak
set -u; V="${1:?pakai: bash scripts/qa.sh video.mp4 [src/videos/<nama>/framing.ts]}"; A="${2:-}"; OUT="$(dirname "$V")"; bad=0
if [ -n "$A" ]; then echo "--- framing (tanpa render)"; node scripts/framing-check.mjs "$A" || bad=1; fi
echo "--- format"; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$V"
echo "--- beku/hitam (kosong = bagus)"; X=$(ffmpeg -i "$V" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true); [ -n "$X" ] && { echo "$X"; bad=1; }
echo "--- kenyaringan (target sekitar -15 LUFS, puncak <= -1.5 dB)"; ffmpeg -i "$V" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
ffmpeg -v error -y -i "$V" -vf "fps=2,scale=180:-1,tile=10x7" -frames:v 1 "$OUT/qa_sheet.jpg" && echo "lembar kontak: $OUT/qa_sheet.jpg"
exit $bad
