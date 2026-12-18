# Pi Packages

This repository coordinates independent Pi package repositories. It isn't an npm workspace. Clone each package into its own `pi-*` directory and run its install, test and release commands there.

From this directory:

- `node tools/check-pi-validation-baseline.mjs` checks manifest and lockfile consistency offline. Add `--installed` for installed versions or `--latest` to compare against the public npm registry.
- `node --test tools/check-pi-validation-baseline.test.mjs` tests the checker offline.
- `node tools/npm-publication-dashboard.mjs` compares local package versions with npm in a local web dashboard.

Use `.local/` for scratch files. Keep child repositories, `archive/`, `package-inventory.json` and `.pi/settings.json` out of version control.
