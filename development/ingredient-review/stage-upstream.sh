#!/bin/sh
set -eu
# Build in a new, dedicated staging directory. Never modify a user's upstream checkout.
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
if [ "$#" -ne 1 ]; then echo "Usage: $0 NEW_STAGING_DIRECTORY" >&2; exit 2; fi
DEST="$1"
if [ -e "$DEST" ]; then echo "Refusing to overwrite existing staging directory" >&2; exit 2; fi
git clone --depth 1 --branch v2.0.8 https://github.com/georgegebbett/recipe-buddy.git "$DEST"
python3 "$ROOT/apply-overlay.py" "$DEST"
cp "$ROOT/ingredient-parser.mjs" "$DEST/src/lib/ingredient-parser.mjs"
cp "$ROOT/ingredient-parser.d.mts" "$DEST/src/lib/ingredient-parser.d.mts"
echo "Staged upstream revision: $(git -C "$DEST" rev-parse HEAD)"
echo "Build with: docker build -t recipe-buddy-review:2.0.8-3 '$DEST'"
