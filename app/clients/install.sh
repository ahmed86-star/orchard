#!/bin/sh
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
SRC="$HERE/orchard-models.ts"
STAMP=$(date +%Y%m%d-%H%M%S)
WANT=${1:-all}
installed=0

put() {
  dir="$1/extensions"
  if [ ! -d "$1" ]; then
    echo "$2: not installed here (no $1), skipped"
    return 0
  fi
  mkdir -p "$dir"
  if [ -f "$dir/orchard-models.ts" ] && ! cmp -s "$SRC" "$dir/orchard-models.ts"; then
    mv "$dir/orchard-models.ts" "$dir/orchard-models.ts.bak-$STAMP"
    echo "$2: kept the previous copy as orchard-models.ts.bak-$STAMP"
  fi
  if [ -f "$dir/orchard.ts" ]; then
    mv "$dir/orchard.ts" "$dir/orchard.ts.bak-$STAMP"
    echo "$2: set aside the older orchard.ts as orchard.ts.bak-$STAMP"
  fi
  cp "$SRC" "$dir/orchard-models.ts"
  echo "$2: installed $dir/orchard-models.ts"
  installed=$((installed + 1))
}

case "$WANT" in
  all|omp) put "$HOME/.omp/agent" OMP ;;
esac
case "$WANT" in
  all|pi) put "$HOME/.pi/agent" pi ;;
esac
put_dsh() {
  if ! command -v dsh >/dev/null 2>&1; then
    echo "DeepSeek Harness: not installed here (no dsh), skipped"
    return 0
  fi
  SHA=$(git -C "$HERE/../.." rev-parse --short HEAD 2>/dev/null || true)
  [ -n "$SHA" ] || SHA=unknown
  for pkg in dsh-orchard dsh-orchard-improve; do
    [ -d "$HERE/$pkg" ] || continue
    rm -rf "$HOME/.orchard/$pkg"
    cp -R "$HERE/$pkg" "$HOME/.orchard/$pkg"
    python3 -c '
import json, sys
path, sha = sys.argv[1], sys.argv[2]
with open(path) as f:
    d = json.load(f)
d["version"] = sha
with open(path, "w") as f:
    json.dump(d, f, indent=2)
    f.write("\n")
' "$HOME/.orchard/$pkg/package.json" "$SHA"
    echo "DeepSeek Harness: $pkg is $SHA at $HOME/.orchard/$pkg"
  done
  found=0
  for dir in "${DSH_HOME:-$HOME/.dsh}"/profiles/*/; do
    name=$(basename "$dir")
    [ -f "$dir/package.json" ] || continue
    grep -q '"profile"' "$dir/package.json" || continue
    found=1
    ok=1
    for pkg in dsh-orchard dsh-orchard-improve; do
      [ -d "$HOME/.orchard/$pkg" ] || continue
      if said=$(cd "$dir" && dsh plugin --profile "$name" add "$HOME/.orchard/$pkg" 2>&1); then
        echo "DeepSeek Harness: installed $pkg into the $name profile"
      else
        ok=0
        echo "DeepSeek Harness: the $name profile was not changed: $(printf '%s' "$said" | grep -i error | tail -1)" >&2
        [ "$name" = desktop ] && echo "DeepSeek Harness: in the desktop app, open Plugins in the sidebar and install $HOME/.orchard/$pkg, then restart it" >&2
      fi
    done
    [ "$ok" = 1 ] && installed=$((installed + 1))
  done
  [ "$found" = 1 ] || echo "DeepSeek Harness: no profile yet; boot one (dsh web) and run this again"
}
case "$WANT" in
  all|dsh) put_dsh ;;
esac
case "$WANT" in
  all|omp|pi|dsh) ;;
  *) echo "usage: $0 [omp|pi|dsh]" >&2; exit 2 ;;
esac
if [ "$installed" -gt 0 ] && [ -f "$HERE/orchard-test.py" ]; then
  mkdir -p "$HOME/.orchard"
  cp "$HERE/orchard-test.py" "$HOME/.orchard/orchard-test.py"
  echo "installed $HOME/.orchard/orchard-test.py (the orchard_test tool's runner)"
fi
[ "$installed" -gt 0 ] || { echo "nothing installed: no OMP, pi or DeepSeek Harness was found" >&2; exit 1; }
echo "Restart the agent to load it. It lists whatever Orchard is serving as the orchard provider."
