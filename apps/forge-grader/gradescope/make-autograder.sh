#!/usr/bin/env bash
set -euo pipefail
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp gradescope/setup.sh gradescope/run_autograder "$stage/"
chmod +x "$stage/setup.sh" "$stage/run_autograder"
if [[ "${1-}" == --computer ]]; then
  through="${2-computer}"
  case "$through" in
    not|and|half|full|word|alu|cpu|pipeline|computer|forwarding) ;;
    *) echo "Invalid computer checkpoint: $through" >&2; exit 2 ;;
  esac
  cp dist/forge-grade.mjs "$stage/"
  printf '%s\n' "$through" > "$stage/computer-through.txt"
  name=computer-autograder.zip
  echo "Computer assignment · $through."
else
  cp dist/*.mjs "$stage/"
  cp gradescope/tests.example.json "$stage/tests.json"
  name=forge-autograder.zip
  echo "Replace tests.json with your assignment tests before upload."
fi
# Create a fresh archive so files from a previous assignment cannot leak into this upload.
(cd "$stage" && zip -q "$name" ./*)
mv "$stage/$name" "$name"
printf 'Created %s\n' "$name"
