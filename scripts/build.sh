#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"

rm -rf "$dist_root"
mkdir -p "$dist_root/server" "$dist_root/.openai"
node build.cjs
node test.cjs
node room-test.cjs
node api-test.cjs
node friends-test.cjs
node portrait-test.cjs
node mobile-test.cjs
rm "$dist_root/index.html" "$dist_root/photo.html"


echo "Built $dist_root"
