#!/usr/bin/env python3
"""Apply reviewed GPL source replacements only to matching upstream blobs."""
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parent
dest = pathlib.Path(sys.argv[1]).resolve()
expected = {
  "src/app/(dashboard)/recipes/[id]/recipeForm.tsx": "8792f8d3eb7480f2ca321aafd3b09d4357a54fda",
  "src/components/ingredient-table.tsx": "960a57e255ac5ec9154b1e29b2b4b89b28070297",
  "src/server/api/modules/grocy/procedures/createRecipeInGrocySchema.ts": "899a826c75aafaf5f7cf6cd1c723d66b4e7bb54d",
  "src/components/grocy-unit-combobox.tsx": "85f7a966a16e986973256b319baa5a661cbe7fdc",
  "src/server/api/modules/grocy/procedures/createRecipeInGrocy.ts": "a8ddbfa672fbd77797a2ebcdb460a5ab33f459d0"
}
for relative, sha in expected.items():
    target = dest / relative
    actual = subprocess.check_output(["git", "hash-object", str(target)], text=True).strip()
    if actual != sha:
        raise SystemExit(f"Upstream mismatch: {relative}: {actual} != {sha}")
for relative in expected:
    (dest / relative).write_bytes((root / "overlay" / relative).read_bytes())
print(f"Applied {len(expected)} reviewed source replacements")
