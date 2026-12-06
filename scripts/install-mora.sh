#!/usr/bin/env bash
set -euo pipefail
archive=mora-0.4.1-x86_64-unknown-linux-gnu.tar.gz
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
curl -fsSL --retry 3 "https://github.com/MuaraAI/Mora/releases/download/v0.4.1/$archive" -o "$stage/$archive"
echo "4449e040c19793a1fe7e23ace35d67e8b1fdb19929cc54a029629e79d038660e  $stage/$archive" | sha256sum -c -
tar -xzf "$stage/$archive" -C "$stage"
binary=$(find "$stage" -type f -name mora -print -quit)
test -n "$binary"
install -Dm755 "$binary" runtime/mora
runtime/mora check src/vercel.mr
