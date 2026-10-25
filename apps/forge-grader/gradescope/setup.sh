#!/usr/bin/env bash
set -euo pipefail
# Gradescope runs setup.sh while building its Ubuntu base image.
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends ca-certificates curl xz-utils
case "$(uname -m)" in x86_64) node_arch=x64 ;; aarch64|arm64) node_arch=arm64 ;; *) echo 'Unsupported Node architecture' >&2; exit 1 ;; esac
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cd "$stage"
base=https://nodejs.org/dist/latest-v22.x
curl --fail --silent --show-error --location "$base/SHASUMS256.txt" -o SHASUMS256.txt
archive=$(awk -v arch="$node_arch" '$2 ~ ("^node-v22\\.[0-9]+\\.[0-9]+-linux-" arch "\\.tar\\.xz$") {print $2}' SHASUMS256.txt)
[[ "$archive" =~ ^node-v22\.[0-9]+\.[0-9]+-linux-(x64|arm64)\.tar\.xz$ ]] || { echo 'No unique Node 22 archive in release manifest' >&2; exit 1; }
curl --fail --silent --show-error --location "$base/$archive" -o "$archive"
awk -v file="$archive" '$2 == file {print}' SHASUMS256.txt | sha256sum --check --strict -
tar -xJf "$archive" -C /usr/local --strip-components=1
node -e 'if (Number(process.versions.node.split(".")[0]) !== 22) throw Error("Forge requires Node 22")'
chmod +x /autograder/source/run_autograder
