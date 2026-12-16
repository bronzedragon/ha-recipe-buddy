# Ingredient review editor integration

Development branch only; not yet installed or released. Upstream source is Recipe Buddy v2.0.8, GPL v3. Replacements are marked modified on 2026-12-16; original notices and upstream LICENSE are retained in staged source.

- Parse each original ingredient on editor initialization.
- Wait for Grocy product and unit queries before prefill; select only unique normalized exact matches. No automatic conversions.
- Preserve source text and explicit recipe units when the product changes.
- “To taste” defaults to 1 Dash, even if another quantity is present.
- Require positive finite amount and nonempty selected product/unit IDs for active rows. Fractional quantities remain valid. Ignored rows remain exempt.
- Warn about unit mismatch; existing upstream import behavior for Grocy conversions is unchanged.
- Unknown Grocy product IDs fail before recipe creation instead of silently dropping ingredients.

## Build and validate

From repository root:
```sh
node --test development/ingredient-review/ingredient-parser.test.mjs
sh development/ingredient-review/stage-upstream.sh /tmp/recipe-buddy-review-source
docker build -t recipe-buddy-review:2.0.8-3 /tmp/recipe-buddy-review-source
```

The staging script checks the exact Git blob SHA for every replaced upstream file. The build uses the upstream Dockerfile. To prepare a local wrapper build, run:
```sh
docker build --build-arg UPSTREAM_IMAGE=recipe-buddy-review:2.0.8-3 -t ha-recipe-buddy-review:2.0.8-3 recipe_buddy
```

No image is pushed and no app version is bumped. Build/type checking and actual Safari/Grocy import validation remain release gates. Test fractions, to-taste Dash, missing/duplicate units, manual override, ignored rows, and the product stock-unit mismatch. Use a test Grocy instance for writes. The existing upstream import is not transactional and unit conversion behavior is unchanged. Browser-visible Grocy URL separation, advanced product matching and conversion validation are deferred.
