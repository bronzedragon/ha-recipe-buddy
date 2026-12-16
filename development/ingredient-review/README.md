# Ingredient and quantity review — development baseline

Added 2026-12-16. This is a development branch, not a deployable app update.

Upstream Recipe Buddy v2.0.8 source (GPL v3): https://github.com/georgegebbett/recipe-buddy/tree/v2.0.8

Confirmed upstream issues:
- recipeForm.tsx uses the first integer in the scraped name as the amount.
- ingredient-table.tsx replaces the selected unit with the product stock unit when a product is chosen.
- Unit and product comboboxes require Grocy data and user selection.

The new dependency-free helper parses quantities and recognizes explicit units, preserves original source text, flags ambiguity and provides unique exact product/unit suggestions. No unit conversion or database writes are performed. The helper is now connected to a candidate UI source overlay in recipe_buddy/patches. The feature branch builds it from pinned upstream source; main is unchanged. Full build and deployment validation are pending.

Recipe convention: any ingredient containing the phrase "to taste" is assigned
quantity 1 and unit Dash, including when an explicit quantity is also present.
The original text is retained, and the phrase is removed from the suggested
ingredient name. Resolve the unit against a unique existing Grocy Dash/Dashes
record; if unavailable or ambiguous, leave it unselected for review. This
convention is not a physical conversion.

Run: node --test recipe_buddy/patches/ingredient-parser.test.mjs

Integration acceptance:
1. Use parsed quantities in recipeForm defaults, keep raw scraped text; do not infer a number for ranges or unquantified ingredients except the explicit to-taste convention.
2. Show parsed ingredient names, explicit unit suggestions and review flags; keep manual editing and never overwrite a selected unit on product changes.
3. Validate required product/unit IDs and positive fractional quantities on submission; distinguish missing quantities from zero.
4. Check Grocy product-specific unit conversions before any automatic conversion, never convert mass and volume without verified product-specific data.
5. Add a configurable browser-visible Grocy URL for the Add Product link (the internal Docker DNS hostname may not resolve in the browser).
6. Rebuild from pinned upstream source with tracked modifications and license/attribution preserved. Verify the complete build and Safari review/import workflow before merging and bumping the app version.

Startup diagnostics, branding, and SQLite retention testing are outside this milestone. Main remains on 2.0.8-2.
