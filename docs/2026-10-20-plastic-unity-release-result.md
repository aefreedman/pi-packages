# Plastic and Unity release completion

Date: 2026-10-20. User authorized merging, completing both public release workflows, and cleaning merged task branches/worktrees.

## Published identities

| Package | Version / GitHub tag | Exact source commit | Publish workflow |
|---|---|---|---|
| `@aefree/pi-plastic` | `0.8.4` / `v0.8.4` | `b6f0863f9d7e3a11bce275ac8c7b7066b94b66d8` | [39429451195](https://github.com/aefreedman/pi-plastic/actions/runs/39429451195) — success |
| `@aefree/pi-unity` | `0.16.4` / `v0.16.4` | `ea1fa8bc33053770d18f97f86be42b6c289fdb97` | [39429461649](https://github.com/aefreedman/pi-unity/actions/runs/39429461649) — success |

Both annotated remote tags dereference to the exact validated/published commits. GitHub releases are public, stable and non-draft. npm version/gitHead and SLSA provenance metadata match; both versions are latest. Actual authentication exercised existing GitHub Actions OIDC trusted publishing, without a manual/token fallback. No release identity was overwritten or tag moved.

- [Plastic release](https://github.com/aefreedman/pi-plastic/releases/tag/v0.8.4)
- [Unity release](https://github.com/aefreedman/pi-unity/releases/tag/v0.16.4)

Plastic registry visibility initially lagged its successful publish. A bounded read-only propagation check later confirmed exact version/gitHead/provenance. Publication was not retried. Both published packages were then installed from the npm registry in a neutral consumer and their extension entry points imported successfully with exact Pi 1.3.0.

## Validation and corrections

- Explicit workspace latest-stable check discovered Pi 1.3.0 had superseded 1.2.0. Refreshed exact Pi development dependencies and reproducible lockfiles only in these two owned packages. A selected-package latest/manifest/lock/installed check passed; unrelated packages were not refreshed.
- Prepared one final patch release per package, retained empty Unreleased sections, and included all accepted implementation changes.
- Isolated clean worktrees: `npm ci --ignore-scripts --no-audit --no-fund`, full `npm test` and package dry-run passed at exact release commits. Plastic tool-loading eval dry-run also passed.
- Unity's first release-candidate test exposed two optional integration diagnostics still naming the prior package version. Corrected them to 0.16.4, committed, then reran the full clean-worktree suite successfully before merging/publication.
- Plastic GitHub Validation run [39428443966](https://github.com/aefreedman/pi-plastic/actions/runs/39428443966) passed. Unity macOS [39428450990](https://github.com/aefreedman/pi-unity/actions/runs/39428450990), Windows [39428450820](https://github.com/aefreedman/pi-unity/actions/runs/39428450820), and Linux [39428450631](https://github.com/aefreedman/pi-unity/actions/runs/39428450631) passed before release creation. Both publication workflows independently ran clean installs and tests again.
- Repository source/content scan covered 279 tracked Plastic files and 104 tracked Unity files; private-key/token and actual local-machine identity checks found zero candidates. Sanitized regression fixtures and package content were reviewed separately; raw session/native receipts remain outside the packages.
- No live Unity, consumer Plastic workspace, or additional sandbox operation was required for release validation. Earlier bounded sandbox evidence and offline producer/typed/core/registered tests remain the behavioral evidence; see [resolution scope](2026-10-20-package-issue-resolution-plan.md).

## Packed content

Authored TypeScript is required at runtime by Pi; it is not duplicate generated build output. No repository-only tests, evals, raw receipts, session artifacts, node_modules, or workflow configuration are included.

| Package / class | Files | Bytes | Consumer purpose / decision |
|---|---:|---:|---|
| Plastic root metadata/entry | 5 | 37,591 | Manifest, extension entry and public/legal documentation — keep |
| Plastic `docs/` | 12 | 98,627 | Public operation contracts referenced by skills/readme — keep |
| Plastic `extensions/` | 5 | 22,774 | Pi-loaded extensions — keep |
| Plastic `skills/` | 12 | 51,866 | Loaded skills and on-demand references — keep |
| Plastic `src/` | 127 | 839,632 | Runtime implementation — keep |
| Unity root metadata/entry | 5 | 175,538 | Manifest, extension entry and public/legal documentation — keep |
| Unity `skills/` | 8 | 44,057 | Loaded skills/references — keep |
| Unity `src/` | 22 | 271,796 | Runtime implementation — keep |

Plastic totals: 161 files, 1,050,490 unpacked bytes. Unity totals: 35 files, 491,391 unpacked bytes. Registry consumer installation confirms required runtime dependencies resolve without sibling repositories.

## Integration and cleanup

Both task feature branches fast-forwarded into their package's main and main was pushed. Local required-check bypass was reported by Plastic's push permissions; the exact-head GitHub validation subsequently passed before any tag/release creation.

After successful publication:

- Removed merged local `fix/session-protocol-coverage` and `fix/terminal-test-evidence` branches using non-force deletion after ancestry checks.
- Removed only the two clean, task-created detached release worktrees, after verifying their exact heads and clean Git status.
- Both primary package checkouts are clean on main. Task branches were never pushed; no corresponding remote task branch required deletion.
- Preserved unrelated pre-existing branches/worktrees, including other Plastic session/integration work. No broad prune or forced cleanup was performed.
- Kept local investigation/release evidence and neutral-consumer scratch outside public package repositories. Existing unrelated workspace documentation changes remain untouched.

## Remaining limits

This release retains the explicitly bounded Plastic observed-profile limitations documented in the resolution plan. It does not claim universal merge/Xlink/client support or identify every historical uncertain receipt's cause. No live Unity integration test or provider-backed behavioral eval was added. Package content scans are evidence, not a guarantee that every possible sensitive pattern was detectable; a full dependency vulnerability audit was not performed. The clean installation emitted a `node-domexception` deprecation warning in the Pi validation dependency tree; deterministic checks and consumer imports still passed.
