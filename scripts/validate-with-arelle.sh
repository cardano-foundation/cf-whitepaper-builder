#!/usr/bin/env bash
# Validates exported white papers with Arelle against ESMA's MiCA taxonomy
# package, including ESMA's formula (validation) rules.
#
# Usage:
#   scripts/validate-with-arelle.sh <mica-taxonomy-package.zip> <file.xhtml>...
#
# Requirements: Python 3.9+ with Arelle (`pip install arelle-release`), or set
# ARELLE to the command that starts Arelle's command line, e.g.
#   ARELLE="/path/to/venv/bin/python -m arelle.CntlrCmdLine"
# The taxonomy package is ESMA's "MiCA taxonomy 2025-03-31" zip.
#
# For every file a log is written next to it (<file>.arelle.log) and a
# summary line with the number of ERROR and WARNING messages is printed.
# Exits with status 1 when any file has an ERROR-level message.
set -euo pipefail

if [ "$#" -lt 2 ]; then
  sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
fi

package="$1"
shift
if [ ! -f "$package" ]; then
  echo "Taxonomy package not found: $package" >&2
  exit 2
fi

read -r -a arelle <<< "${ARELLE:-python3 -m arelle.CntlrCmdLine}"
config_dir="$(mktemp -d)"
trap 'rm -rf "$config_dir"' EXIT

status=0
for file in "$@"; do
  log="$file.arelle.log"
  rm -f "$log"
  "${arelle[@]}" \
    --xdgConfigHome="$config_dir" \
    --packages "$package" \
    --file "$file" \
    --validate \
    --logFormat "[%(levelname)s] [%(messageCode)s] %(message)s - %(file)s" \
    --logFile "$log" > /dev/null 2>&1 || true
  if [ ! -s "$log" ]; then
    echo "$file: Arelle did not run (no log written)" >&2
    status=1
    continue
  fi
  errors=$(grep -c '^\[ERROR' "$log" || true)
  warnings=$(grep -c '^\[WARNING' "$log" || true)
  echo "$file: errors=$errors warnings=$warnings (log: $log)"
  if [ "$errors" -gt 0 ]; then
    status=1
    grep '^\[ERROR' "$log" | cut -c1-240 | sed 's/^/  /'
  fi
done
exit "$status"
