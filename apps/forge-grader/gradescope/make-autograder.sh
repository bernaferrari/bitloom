#!/usr/bin/env bash
set -euo pipefail
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
cp dist/*.mjs "$stage/"
cp gradescope/setup.sh gradescope/run_autograder "$stage/"
cp gradescope/tests.example.json "$stage/tests.json"
chmod +x "$stage/setup.sh" "$stage/run_autograder"
(cd "$stage" && zip -q "$OLDPWD/forge-autograder.zip" ./*)
printf '%s\n' 'Created forge-autograder.zip. Replace tests.json with your assignment tests before upload.'
