# Recipe Buddy for Home Assistant

Unofficial Home Assistant OS app wrapper for [Recipe Buddy](https://github.com/georgegebbett/recipe-buddy), which imports recipes from websites into Grocy.

## Installation

In Home Assistant, open Settings → Apps → App Store → Repositories and add:

https://github.com/bronzedragon/ha-recipe-buddy

Install Recipe Buddy, configure the Grocy base URL, API key, authentication secret and external URL, then start the app. See [configuration documentation](recipe_buddy/DOCS.md).

For local development, copy the `recipe_buddy` directory into `/addons` and refresh the store.

## Migration from a local installation

Back up the existing app and its persistent data before installing this repository version. The repository app has a different Supervisor identifier and does not automatically inherit local app storage. Stop the local app before starting the repository app on the same host port. Do not remove the original until data and functionality have been verified.

## Versions

The wrapper version follows the upstream version with a packaging revision suffix. The initial baseline is 2.0.8-1, using upstream Recipe Buddy v2.0.8.

This wrapper is unofficial and is not maintained by the Recipe Buddy or Home Assistant projects.
