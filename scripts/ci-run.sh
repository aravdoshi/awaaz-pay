#!/usr/bin/env bash
# Runs a build command; on failure, turns the last lines of its output into GitHub error notes.
log=$(mktemp)
"$@" 2>&1 | tee "$log"
code=${PIPESTATUS[0]}
if [ "$code" -ne 0 ]; then
  grep -E "error|Error|ERROR|FAILED|What went wrong|wrong:|Could not|> " "$log" | tail -25 | while IFS= read -r line; do echo "::error::${line}"; done
  tail -15 "$log" | while IFS= read -r line; do echo "::error::${line}"; done
fi
exit "$code"
