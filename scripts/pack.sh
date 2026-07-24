#!/usr/bin/env bash
# 打包扩展：将 src/ 内容压成 dist/doh-switcher-<版本>.zip（manifest 位于 zip 根目录）
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c "import json;print(json.load(open('src/manifest.json'))['version'])")
mkdir -p dist
out="dist/doh-switcher-${version}.zip"
rm -f "$out"
(cd src && zip -qr "../$out" . -x "*.DS_Store")
echo "已生成 $out"
