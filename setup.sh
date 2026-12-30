#!/usr/bin/env bash
# 음성 모델, 발음 확인 모델, 글꼴, 파이썬 패키지를 받는다 (dl/, work/는 커밋하지 않음)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dl/voice dl/fonts work
R=https://github.com/k2-fsa/sherpa-onnx/releases/download
F=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -d dl/voice/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 ] || curl -fsSL $R/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj -C dl/voice
[ -d dl/voice/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17 ] || curl -fsSL $R/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.tar.bz2 | tar xj -C dl/voice
[ -f dl/fonts/bh.ttf ] || curl -fsSL -o dl/fonts/bh.ttf $F/blackhansans/BlackHanSans-Regular.ttf
[ -f dl/fonts/noto.ttf ] || curl -fsSL -o dl/fonts/noto.ttf "$F/notosanskr/NotoSansKR%5Bwght%5D.ttf"
[ -f dl/fonts/jua.ttf ] || curl -fsSL -o dl/fonts/jua.ttf $F/jua/Jua-Regular.ttf
pip install -q sherpa-onnx==2.0.4 soundfile numpy pillow
mkdir -p work/3d
[ -d work/3d/node_modules/three ] || (cd work/3d && npm init -y >/dev/null && npm i --silent three esbuild)
