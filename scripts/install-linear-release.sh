#!/bin/sh
# Installs the pinned Linear Release CLI (v0.18.1) into .ci-tools, checksum-verified.
set -eu

case "$(uname -m)" in
  x86_64) arch=x64; checksum=627446ddbeaf6223450a237dd54ccc1a4369c1430c258e8d22c92695b1d1c499 ;;
  aarch64|arm64) arch=arm64; checksum=6f19811ae256095440a9b522ec95f56d6cef4499c2031be91d2d7fd34e062c4b ;;
  *) echo 'Unsupported runner architecture' >&2; exit 1 ;;
esac
mkdir -p .ci-tools/node_modules/.bin
target=.ci-tools/node_modules/.bin/linear-release
curl --fail --silent --show-error --location --max-time 120 \
  "https://github.com/linear/linear-release/releases/download/v0.18.1/linear-release-linux-$arch" \
  --output "$target"
printf '%s  %s\n' "$checksum" "$target" | sha256sum --check --status
chmod 755 "$target"
