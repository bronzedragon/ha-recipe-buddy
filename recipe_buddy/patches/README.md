# Ingredient review overlay (GPL-3.0)

Modified 2026-12-16 from Recipe Buddy v2.0.8, commit 55474cb766bf70f6baabafce0383af2291046899.
Upstream source and license: https://github.com/georgegebbett/recipe-buddy/tree/55474cb766bf70f6baabafce0383af2291046899

The overlay preserves the original scraped string, parses fractional amounts,
preselects uniquely matching products and units, applies the 1 Dash convention
for "to taste", and never overwrites a recipe unit with a product's stock unit.
A stock-unit mismatch is a warning, not verified conversion support.
Unresolved amounts, products and units must be completed before import.
No new dependencies, database migrations, or configuration options are introduced.

The original Grocy create-product browser link still uses the configured base
URL. Browser-accessible URL separation and verified conversions are deferred.
The existing upstream import transaction behavior is unchanged.

The feature branch Dockerfile builds the pinned upstream source plus this overlay.
It retains the upstream runtime, startup wrapper, and /data/sqlite.db path.
The source overlay and parser are provided under the upstream GPL v3 license.
Full build, TypeScript check and Home Assistant/Safari acceptance are required
before merging to main.

## Recipe picture and source link

The scraper prefers Recipe JSON-LD image fields (string, array, URL or contentUrl object) and falls back to Open Graph/Twitter image metadata. The editor shows the picture URL and a link to review it; it can be replaced or cleared. Import downloads the picture with a 20-second timeout and 10 MB limit, identifies JPEG/PNG/WebP/GIF by file signature, checks the Grocy file upload response, and assigns picture_file_name. Failed image transfer stops the import before creating a recipe. The source link is appended as the final HTML paragraph both at scrape time and on import using the stored original recipe URL; repeated application is idempotent. No schema migration is needed. Full container and live Grocy image acceptance remain pending.
