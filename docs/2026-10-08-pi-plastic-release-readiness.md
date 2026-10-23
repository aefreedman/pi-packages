---
title: Pi Plastic release readiness
package: pi-plastic
status: released
created: 2026-10-08
---

# Pi Plastic release readiness

## Published release checkpoint — 2026-10-08

**Released and verified: `@aefree/pi-plastic@0.8.0`.**

- Validated source, npm `gitHead`, and local/remote dereferenced `v0.8.0` all match `33eb9024bdfd0593d541afd715a0c401b22d4cc5`.
- Annotated tag object: `756b9e8b32012936dce69c02d59e1bc91659c28b`.
- Public, non-draft, non-prerelease GitHub release: https://github.com/aefreedman/pi-plastic/releases/tag/v0.8.0.
- Successful trusted-publishing run: https://github.com/aefreedman/pi-plastic/actions/runs/37826790822. It revalidated source/tag/changelog, clean install, full tests, eval dry-run and packing before publication. Real OIDC publication authentication was exercised successfully.
- npm registry version `0.8.0`, matching `gitHead`, `latest: 0.8.0`, and SLSA provenance attestation are verified. The publish log confirms a signed provenance statement and transparency-log submission.
- Initial post-publication E404s reflected npm processing. Bounded read-only availability checks eventually verified identity; no second publication attempt or tag move occurred.
- Neutral registry installation passed: package and XML dependency installed, version `0.8.0` confirmed, and every declared Pi extension/skill path exists. This remains a dependency/resource smoke check, not a new interactive Pi or live Plastic test.

The historical readiness/CI checkpoints below describe earlier states, not current release blockers.

## CI correction checkpoint — 2026-10-08

Corrected and pushed the deterministic test failures in commits `75dd5bdd8f45a7ddb5f2932c219d376d3ee856a2` and `33eb9024bdfd0593d541afd715a0c401b22d4cc5`. No runtime guard was changed and the unpublished version remains `0.8.0`.

- Branch-create and compound-closeout tests now retain Windows profile coverage while explicitly asserting unsupported-source rejection and zero Plastic dispatch on other platforms. The first corrected run exposed two more closeout test assumptions; both are now corrected.
- The workspace diff fixture canonicalizes its created root before emitting synthetic paths. The hosted Windows failure was `outside_workspace`; a local junction-backed TEMP reproduced it before the correction and passed afterward. Physical containment remains enforced.
- Local full suite passed on Windows Node 22.19.0 and in a sibling-free WSL Linux checkout using Node 22.19.0. Initial npm-exec validation attempts hit Windows/Linux PATH contamination; those environment failures are not package test results and were corrected before acceptance.
- Exact-source hosted CI passed all three runners, including clean install, full tests/typecheck and pack dry-run: https://github.com/aefreedman/pi-plastic/actions/runs/37825879625.
- Staged secret scan and whitespace checks passed. Normal fast-forward pushes succeeded; GitHub reported the existing account's required-check bypass during push, but release validation was not bypassed.

The previous CI blocker is resolved. No tag, GitHub release or npm publication was created during this correction task. Before publication, use commit `33eb9024bdfd0593d541afd715a0c401b22d4cc5` as the validated source candidate and re-reconcile npm/tag/GitHub release identity.

## Release execution checkpoint — 2026-10-08

The user authorized `0.8.0` and continuation of the release workflow, and reported several days of Git-main usage without blocking issues after additional fixes. This is user-reported live acceptance, not a claim of exhaustive disposable-sandbox validation by this assessment.

- Finalized version/lockfile, consolidated the public `0.8.0` changelog, and updated pinned installation examples.
- Committed and pushed release preparation as `748569c51b1829d29e5aa770014b17e47fc8d8eb` (`chore(release): prepare 0.8.0`).
- Exact-commit local full tests, 450-turn host tests, eval dry-run, audit, diff checks and packing passed. Final inventory: 160 files, 1,027,972 unpacked bytes, 264,013-byte dry-run tarball; root class 35,281 bytes, other class counts/sizes unchanged from the original assessment below. Staged Gitleaks scan found no leaks.
- The normal fast-forward push succeeded, but GitHub reported repository-rule bypasses: one existing merge commit and three required checks not yet available. No force push or history rewrite was requested or performed. Hosted validation was still required before tagging/releasing.
- **Stopped before tag/GitHub release/npm publication:** exact-source cross-platform CI failed: https://github.com/aefreedman/pi-plastic/actions/runs/37822081148.
- Linux and macOS failed `tests/plastic-branch-create-output.test.ts:52:25`; Windows failed `tests/plastic-workspace-diff.test.ts:54:46`. These reproduce the earlier hosted failures and must be diagnosed; local Node 24 success does not establish Node 22/platform acceptance.
- `0.8.0` was absent from npm, local/remote tags and GitHub releases during initial reconciliation. No new public release artifact was created by this attempt.

Next step: diagnose and correct these CI failures, retain the same unpublished `0.8.0` version, validate the corrected exact source across all three runners, then re-reconcile identity before tagging and triggering trusted publication. Do not retry or bypass failing validation to publish.

The sections below preserve the initial readiness assessment and evidence before release finalization.

## 1. Release blockers

**Not ready to publish yet.** Assessed local `main` at `1a49b41c07198e6801611f148a3673d47b2934d1`, plus the uncommitted preparation changes listed below. Package version remains `0.7.6`; that version is already public and must not be reused.

- Choose and authorize the new version and finalize its changelog. The current Unreleased section is a development ledger, with repeated headings, intermediate schema counts, and operator wording such as “no version bump.”
- Select and commit the exact release source, then validate that exact commit. Passing working-tree tests are not final release-commit evidence.
- Obtain green Windows/macOS/Linux validation for that source. The latest inspected remote run failed on all three platforms: https://github.com/aefreedman/pi-plastic/actions/runs/37467252472. Linux/macOS failed `plastic-branch-create-output.test.ts:52`; Windows failed `plastic-workspace-diff.test.ts:54`. That run is an older commit, not proof that the current local source fails or passes on hosted runners.
- Confirm narrow live acceptance and cleanup evidence for changed real Plastic behavior, especially server conflict analysis/resolution submission and checked-out pending-record admission. CONTRIBUTING requires authenticated disposable-sandbox validation; this pass ran no live Plastic commands and does not establish completion of that gate.

## 2. Required corrections and changes made

Completed non-version preparation corrections:

- Updated exact SDK/TUI development pins and lockfile from Pi `1.0.2` to registry stable `1.1.0`.
- Aligned active host/rendering assertions, tool-loading eval configuration/guard, and development/eval documentation. Historical evidence remains historical.
- Added an Unreleased baseline entry without converting the release section.
- Corrected CONTRIBUTING's obsolete Git text-diff prerequisite to a compatible non-GUI `diff` executable.

Changed files: `package.json`, `package-lock.json`, `CHANGELOG.md`, `CONTRIBUTING.md`, `docs/2026-10-06-development.md`, `evals/tool-loading/{README.md,config.json,run-eval.ts}`, and three tests: `pi-host-status-output.test.ts`, `plastic-rendering-runtime-isolation.test.ts`, `plastic-tool-rendering.test.ts`.

No package-version change, commit, push, tag, GitHub release, publication, global Pi update, or Plastic mutation occurred.

Remaining corrections: consolidate the changelog into consumer-facing Added/Changed/Fixed entries; call out removed specialized diff tools and other intentional contract changes; investigate any failures reproduced on final-source CI rather than assuming the older run's failures are resolved.

## 3. Package-specific decisions

- Recommend **0.8.0**, subject to authorization: this is substantial feature/contract work, including specialized diff registration removal without aliases, not merely a patch. Do not infer permission to bump from this recommendation.
- Keep authored TypeScript: Pi loads the declared `.ts` entry points directly, which import `src/`. There is no generated `dist/`, build command, or duplicate compiled implementation to publish.
- Keep the public task-oriented `docs/` and progressive skill references; installed documentation links require them.
- Keep tests, evals, CI, contributor/security docs, lockfile, and private/local state repository-only. The allowlist already excludes them from npm.
- Runtime dependency is registry-pinned `@xmldom/xmldom@0.9.12`; clean install resolves it. Pi SDK/TUI/TypeBox are host peers, not bundled dependencies. File discovery is an optional peer and registry-rendezvous integration; core loading does not require installing it.
- No dependency release must precede this release. Lockfile inspection found no local links, sibling resolutions, or `file:`/`workspace:` dependencies.
- Packed manifest retains repository validation scripts pointing at excluded tests/evals. Those are contributor commands, not consumer runtime APIs; do not advertise running them from npm installations. Checkout instructions correctly target repository source.

## 4. Complete packed-content inventory

Measured with `npm pack --dry-run --json` after the baseline corrections. **160 files, 1,041,088 unpacked bytes; 268,145-byte dry-run tarball.** An actual tarball was built in the isolated copy and installed separately.

| Packed class | Files | Bytes | Consumer purpose | Decision |
|---|---:|---:|---|---|
| `src/` | 126 | 821,898 | Runtime implementations, schemas, domain admission, execution, presentation | Keep |
| `extensions/` | 5 | 22,774 | Declared footer, guards, file-discovery integration and shared guard implementation | Keep |
| `skills/` | 12 | 51,906 | Loaded workflow skill and on-demand references | Keep |
| `docs/` | 12 | 96,113 | Public installed manual and linked task/tool navigation | Keep |
| `index.ts` | 1 | 511 | Declared Pi core extension entry | Keep |
| `package.json` | 1 | 4,961 | Package metadata, dependency and Pi resource declarations | Keep |
| `README.md` | 1 | 5,207 | Installation, prerequisites, safety and documentation routing | Keep |
| `CHANGELOG.md` | 1 | 36,647 | Public change history; release narrative still needs consolidation | Keep |
| `LICENSE` | 1 | 1,071 | MIT legal notice | Keep |
| Tests/evals/CI/lockfile/contributor/security/local artifacts | 0 | 0 | Repository development or local-only material | Excluded |

## 5. Validation and exposure evidence

Commands ran from `pi-plastic`'s manifest root unless explicitly identified as isolated/consumer checks.

| Check | Result |
|---|---|
| Original-baseline `npm test` | Passed |
| Pi 1.1.0 `npm test` including strict no-emit typecheck | Passed |
| `npm run test:host:status` on Pi 1.1.0 | Passed: 450 deterministic local turns; real file loading/finalization and synthetic CLI; zero network |
| `npm run eval:tool-loading -- --dry-run` | Passed: 9 cases × 3 conditions; no provider trial or Plastic execution |
| `npm run test:docs` | Passed after final contributor edit |
| Documentation test against complete dry-run manifest | Passed: 28 routes, 147 local links/anchors/packed targets, 38 examples |
| Isolated tracked-file copy, no sibling repositories: `npm ci --ignore-scripts --no-audit --no-fund`, then `npm test` | Passed |
| Actual tarball install into neutral npm consumer | Passed; only package and XML runtime dependency installed |
| Installed packed-core harness smoke | Passed: 28 registrations, 27 output schemas, balanced filtering, all declared Pi resource paths present; uses isolated latest-Pi development host, no Plastic |
| `npm audit` after update | Zero vulnerabilities, including development dependencies |
| `git diff --check` | Passed |

The isolated install emitted a development-transitive `node-domexception@1.0.0` deprecation warning; it is not a packed runtime dependency.

Exposure checks treated public repository and npm contents separately:

- Reviewed manifest, README, changelog, workflow, development/contribution/security docs, inventory, runtime imports and documentation closure. All 270 tracked files were included in the repository pattern scan, including tests/evals/fixtures/config/lockfile; no tracked binary asset class appeared.
- Credential/private-path pattern scans covered all 160 packed source files. The only name/path heuristic match was the intended copyright holder in LICENSE, not a secret or private path.
- Gitleaks 8.30.0 found no leaks in a tracked-file source snapshot (~1.83 MB), actual installed tarball bytes copied outside ignored `node_modules` (~1.04 MB), or changes since `v0.7.6` (60 non-merge commits scanned).
- The initial packed Gitleaks invocation inside `node_modules` scanned zero bytes and was discarded as insufficient evidence; the successful copied-byte scan above is authoritative.
- These are bounded automated scans and focused content review, not a guarantee that every possible sensitive semantic detail has been identified. Initial-publication narrative/history rewriting is not applicable to this established public package.

The temporary packed smoke initially modeled the host active set incorrectly; after initializing all registrations as Pi does, it passed. No package behavior was changed to accommodate that harness mistake.

## 6. Authentication and trusted publishing

The existing steady-state path is GitHub Actions OIDC in `.github/workflows/release.yml`:

- Public GitHub repository identity matches package repository metadata: `aefreedman/pi-plastic`.
- GitHub-hosted Ubuntu runner; `id-token: write`; Node `22.19.0`; npm `^11.5.1`; `npm publish --access public`.
- No npm write token supplied in the workflow; GitHub token is used for GitHub release lookup.
- Existing release resumes via workflow_dispatch and skips npm only when both version and gitHead match. Mismatch/malformed/non-E404 registry failures stop.

Before publication, confirm npm's trusted-publisher settings name owner `aefreedman`, repository `pi-plastic`, and workflow filename **`release.yml`**, with matching environment policy if one is configured. Account-side configuration was not inspected. Prior provenance is supporting evidence, not proof that current authentication will succeed. **No real publication authentication was exercised.**

## 7. Existing release identity reconciliation

| Artifact | Observed |
|---|---|
| npm latest | `0.7.6` |
| npm `@aefree/pi-plastic@0.7.6` gitHead | `8acf82d7a4b1b8b84dbbacca3f462f4e79c8db72` |
| Local dereferenced `v0.7.6` | Same commit |
| Remote annotated tag object | `4862e2b5a87efd8e94717051554459af8ffb3131` |
| Remote dereferenced `v0.7.6` | Same npm gitHead |
| GitHub release `v0.7.6` | Public, non-draft, non-prerelease; targetCommitish `main`; tag establishes the source identity |
| npm provenance | Attestation present with SLSA provenance predicate |
| Local assessed source | `1a49b41c07198e6801611f148a3673d47b2934d1` plus preparation edits |
| Remote main at inspection | `22c55819a5b63d451784aeea14b2a86bcff49a00` |

Existing release identity is consistent. No new release artifact was created. Reconcile the selected new version against npm, local/remote tag and GitHub release immediately before the first irreversible action and every retry.

## 8. Unverified checks

- Final version/changelog/release commit and green exact-source hosted CI, including Node 22.19.0 floor. Local runtime was Node 24.13.0 / npm 11.6.2 on Windows.
- Fresh macOS/Linux execution of final source; older failed CI is not current acceptance evidence.
- Live Plastic acceptance/cleanup for changed operations, populated shelveset/review fixtures, and other explicitly documented client/platform limits.
- Provider-backed behavioral trials; dry-run is configuration evidence only.
- Full packed installation through Pi's package manager and a real interactive session, including footer/guard behavior; dependency installation, packed-core harness and source real-host tests are narrower checks.
- Current npm trusted-publisher account configuration and real OIDC authentication.
- New-release registry identity, provenance and post-publication neutral install.

## 9. Proposed order, recovery state and next authorization

1. Approve a version (recommended `0.8.0`) and consolidate/finalize its changelog once.
2. Resolve or explicitly document live acceptance prerequisites; commit preparation/source changes locally and validate the exact release commit.
3. Authorize push separately; obtain green cross-platform CI for that commit.
4. Confirm trusted-publisher settings and reconcile all existing artifacts for the selected version.
5. Follow the existing repository order: create/confirm matching annotated tag and publish its GitHub release; that public-release event triggers OIDC npm publication.
6. Verify npm version/gitHead/provenance and packed consumer installation. The repository order differs from npm-first guidance but has resumable identity checks.

Recovery: this pass created no remote release state. For a partial future release, rerun the existing workflow only for the same reconciled tag/commit. Never reuse a published version, move a tag or bypass a mismatched gitHead. A GitHub release being public does not prove npm publication succeeded.

**Next authorized step requested:** confirm the proposed version and authorize changelog finalization; identify the disposable-sandbox live evidence or authorize a narrowly scoped live-validation task. Push and publication still require separate explicit authorization.
