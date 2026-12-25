#!/bin/sh
# 重建字型和版本。用法：sh tools/ship.sh <Huninn_400Regular.ttf>
set -e
python3 tools/font.py "$1"
node tools/release.mjs
npm test 2>&1 | grep -E '^(not ok|# (pass|fail))'
