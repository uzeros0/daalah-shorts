#!/usr/bin/env bash
# 음성 → 시간표 → 3D 프레임 → 자막·소리. 결과: work/3d/out.mp4 (약 4분)
set -euo pipefail
E=$(cd "$(dirname "$0")" && pwd); cd "$E/../.."
python3 "$E/tts.py"; python3 "$E/timing.py"
NODE_PATH=work/3d/node_modules work/3d/node_modules/.bin/esbuild "$E/scene.js" --bundle --minify --outfile=work/3d/bundle.js
rm -rf work/3d/frames; node "$E/render.js" work/3d/frames work/3d/timing.json
python3 "$E/finish.py"
