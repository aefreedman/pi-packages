# Pi Packages Coordination Workspace

This repository contains shared documentation, coordination tooling, and project-local Pi resources for independently maintained Pi packages.

## Child Package Repositories

Each `pi-*` child directory is an independent Git repository. Child repositories are intentionally ignored here and must never be committed as ordinary content or gitlinks. Install, test, release, and publish each package from its own repository.

## Repository Contents

- `docs/` — shared plans, research, guides, and durable workspace knowledge.
- `.pi/extensions/` — project-local Pi extensions intended to be shared with this workspace.
- `tools/` — coordination utilities.

## Local-Only Material

The following paths are intentionally ignored and must remain local:

- `archive/`
- `package-inventory.json`
- `.pi/settings.json`

Do not add credentials, machine-specific paths, private migration material, or child repository contents to this repository.
