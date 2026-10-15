# Agent Instructions

## Purpose

This workspace coordinates independently maintained Pi package repositories. It may be shared publicly; treat all tracked content as public.

## Repository Model

- Each child package folder is its own Git repository.
- Do not treat this repository as a publishable monorepo of child package contents.
- Do not commit child package folders as content or gitlinks.

## Local-Only Boundaries

Keep `archive/`, `package-inventory.json`, and `.pi/settings.json` local and ignored. Do not add credentials, machine-specific paths, private migration material, or unpublished assets to tracked files.

## Package Safety

Before creating or updating a child package repo for public release:

- Scan the current source files for secrets and sensitive information.
- Review README/docs, skills, prompts, agents, tests, fixtures, screenshots, binary assets, config, and lockfiles.
- Run `npm pack --dry-run` and review included files.
- Remove, redact, or relocate private material before copying into a child repo.
- Use fresh initial commits for this migration stage; do not import Git history.

## Coordinated Delivery

- Default to bounded delivery: use focused validation and at most one justified specialist review for ordinary work.
- Ask for a user checkpoint before a second broad review, a second specialist, or material scope expansion.
- Run package validation from each child repository's own manifest root (`package.json` or `Cargo.toml`).
- Repository-local task branches, commits, and verified fast-forward integration are allowed only for the owned child repository. Pushes, cross-lane or non-fast-forward merges, releases, publication, and version changes require separate authorization.

## Pi Compatibility

- Target the latest stable Pi release; older Pi versions are not a supported or used baseline.
- Each child package's `package.json` development dependencies own its exact Pi validation versions; lockfiles preserve reproducible installations. Ordinary tests and scripts must not install a floating `latest` runtime.
- Derive host assertions, smoke-test install selectors, and eval runtime checks from the owning package's development dependencies rather than repeating version literals in code or configuration. Still fail when the installed runtime differs from the declared version; manifest-derived checks alone do not prove latest-stable validation.
- Run `node tools/check-pi-validation-baseline.mjs --latest` explicitly when reviewing a Pi release or refreshing validation dependencies. Its public npm registry check fails closed and does not modify files. Use the default offline check for manifest/lock consistency; add `--installed` to verify package-local installations.
- Refresh package manifests and lockfiles deliberately when adopting the latest stable baseline. Dependency refreshes do not themselves require package version bumps or releases. Historical regression fixtures may retain old version data when that history is the subject of the test.
- Do not add backward-compatibility paths or an older-version test matrix unless explicitly requested.

## Version and Changelog Management

- Do not bump package versions for every implementation commit or corrective iteration.
- Keep unreleased work under a top-level `## Unreleased` section in `CHANGELOG.md`.
- Update `package.json` versions only when the user explicitly asks to prepare a release/publish, or when a task clearly requires a single final release version.
- If a version has already been bumped during an unreleased task and follow-up fixes happen before publishing, amend the same changelog/version target instead of adding another version bump.

## Workspace Documentation

- Shared plans, research notes, and workspace-level docs belong under `docs/`.
- Prefix new workspace artifact filenames (plans, research notes, contracts, checkpoints, handoffs, and review reports) with their creation date as `YYYY-MM-DD-`. Preserve canonical package filenames such as `README.md`, `CHANGELOG.md`, `AGENTS.md`, and `SKILL.md`; keep cross-references current when renaming artifacts.
- Child package `docs/` folders are only for public, package-facing documentation that is safe to publish and intentionally part of that package.

## Naming Defaults

- npm scope: `@aefree`
- GitHub owner: `aefreedman`
- Prefer `pi-` prefixed package names for public Pi packages.
