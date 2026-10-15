# Pi Packages Coordination Workspace

This repository contains shared documentation, coordination tooling, and project-local Pi resources for independently maintained Pi packages.

## Child Package Repositories

Each `pi-*` child directory is an independent Git repository. Child repositories are intentionally ignored here and must never be committed as ordinary content or gitlinks. Install, test, release, and publish each package from its own repository.

## Repository Contents

- `docs/` — shared plans, research, guides, and durable workspace knowledge.
- `.pi/extensions/` — project-local Pi extensions intended to be shared with this workspace.
- `tools/` — coordination utilities.

## Pi Validation Baseline

Each child package owns its exact Pi development versions in `package.json`; its lockfile preserves reproducible installs. Tests, smoke consumers, and evals derive their expected runtime from that manifest, not duplicated version literals. Consumer peer dependencies are a separate contract.

```bash
# Offline manifest/lock consistency; optionally check package-local installations.
node tools/check-pi-validation-baseline.mjs --installed

# Explicit release-review gate against the public npm latest-stable tags.
node tools/check-pi-validation-baseline.mjs --latest --installed

# Check the coordination utility itself without network access.
node --test tools/check-pi-validation-baseline.test.mjs
```

The checker does not update dependencies. Refresh manifests and lockfiles deliberately, then run each affected package's focused validation from its own root. Normal tests must not fetch or install a floating `latest` runtime. Updating validation dependencies alone does not require package releases.

## Local-Only Material

The following paths are intentionally ignored and must remain local:

- `archive/`
- `package-inventory.json`
- `.pi/settings.json`

Do not add credentials, machine-specific paths, private migration material, or child repository contents to this repository.
