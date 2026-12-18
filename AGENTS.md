# Pi package coordination

- Treat tracked content as public. Keep child repositories independent: never stage their contents or gitlinks here. Keep `archive/`, `package-inventory.json`, `.pi/settings.json`, credentials, machine-specific paths and unpublished assets local.
- Work from the owning child repository's manifest root. Preserve unrelated changes. Use task branches, atomic commits and verified fast-forward integration only in the owned repository. Get separate approval for pushes, cross-lane or non-fast-forward merges, version changes, releases and publication.
- Use focused validation and at most one justified specialist review for ordinary work. Ask before a second specialist, another broad review or material scope expansion.
- Keep plans, progress and handoffs in conversation. Use ignored `.local/` for scratch files. Don't create repository reports, task lists or guides without explicit approval. Keep consumer contracts and reproducible test instructions with the package; keep work logs and session evidence out of published files.

## Validation and releases

- Target latest stable Pi only unless explicitly asked otherwise. Pin exact validation versions in each package's dev dependencies and lockfile. Derive test, smoke and eval versions from the manifest, verify installed versions, and never install floating `latest` in ordinary checks.
- For Pi release reviews or dependency refreshes, run `node tools/check-pi-validation-baseline.mjs --latest` from this root. Omit `--latest` for offline checks; add `--installed` to verify local installs. Preserve historical versions when they're the subject of a fixture.
- Keep unreleased changes under `## Unreleased` in the package changelog. Don't bump versions for dependency refreshes or each correction. Use one approved version per release.
- Before public release, review sources, configuration, fixtures, assets and lockfiles for private material. Run `npm pack --dry-run` and inspect the file list. Never import private migration history.

Default names: `@aefree/pi-*` on npm, `aefreedman` on GitHub.
