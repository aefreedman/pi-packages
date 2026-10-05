# pi-plastic 0.7.2 release readiness

Date: 2026-09-19

## Published outcome

The user approved publication after preparation. Version `0.7.2` is now public on npm and GitHub.

- `main`, the annotated `v0.7.2` tag, and npm `gitHead` all resolve to `196a949adcb303764db5da18ebe85d673727bbd1`.
- [Release workflow](https://github.com/aefreedman/pi-plastic/actions/runs/35467063257) and [validation workflow](https://github.com/aefreedman/pi-plastic/actions/runs/35467060909) succeeded.
- [GitHub Release](https://github.com/aefreedman/pi-plastic/releases/tag/v0.7.2) is public and stable.
- npm reports SLSA provenance metadata. Trusted-publishing authentication was exercised successfully.
- A registry-backed `0.7.2` consumer install passed the extension-loading smoke check: 5 extensions, 31 tools, skills present, no load errors. Its lockfile resolves to the npm registry tarball with the published integrity value.
- Package working tree is clean on `main`.
- The main push used the repository's configured rule bypass before hosted status checks completed; both relevant workflows subsequently passed.

The sections below retain the prepublication preparation record; authorization and publication prerequisites recorded there have since been completed as described above.

## Release blockers and corrections

No package validation or packaging blocker was found. Publication authorization remains outstanding: publishing a GitHub Release triggers the package's npm publish workflow.

Prepared source commit: `196a949adcb303764db5da18ebe85d673727bbd1` on local branch `fix/workspace-diff-release`. Package version and lockfile are `0.7.2`; the dated changelog and pinned README install examples match.

Corrections included the workspace-root Xlink boundary fix, support for both `rep` and `repository` selector spellings, synthetic regression tests, and replacement of two pre-existing project-specific fixture labels with a synthetic name. No private project paths, repository identities, or captured project content were added to the package.

## Package decisions

This is a patch release. Authored TypeScript is required because Pi loads these extension entry points and their source imports directly. Host libraries remain optional peer dependencies; the optional file-discovery integration uses independently loaded capability registration. No runtime dependencies are bundled. Tests, fixtures, evals, workflows, lockfile, and contributor/security documents remain repository-only.

No changes were made to release automation. The previous release's workflow failed only at its bounded registry-availability verification step; the currently published version, gitHead, tag target, and provenance now reconcile. Registry visibility delays remain a possible post-publication recovery case.

## Packed inventory

`npm pack --dry-run` and an actual local tarball were generated from the exact committed source in an isolated checkout.

| Packed class | Files | Bytes | Consumer purpose | Decision |
| --- | ---: | ---: | --- | --- |
| Entry point | 1 | 26,350 | Registers Pi tools | Keep |
| Extensions | 5 | 22,792 | Guards, footer status, optional integration | Keep |
| Source | 7 | 286,521 | Runtime implementation imported by extensions | Keep |
| Skills and references | 12 | 43,095 | Loaded operational guidance | Keep |
| Manifest | 1 | 3,155 | Package identity, peers, Pi resources | Keep |
| README, changelog, license | 3 | 38,001 | User documentation and license | Keep |
| Tests, evals, fixtures, CI and maintainer files | 0 | 0 | Repository validation only | Exclude |

Total: 29 files, 419,914 unpacked bytes, 101,800 compressed bytes. Development scripts in the manifest are repository-checkout commands, documented as such; their test/eval targets intentionally do not ship.

## Validation evidence

- Isolated detached checkout at the exact commit; registry-backed `npm ci --ignore-scripts --no-audit --no-fund` passed without sibling repositories.
- `npm test` passed, including strict no-emit typechecking and all deterministic test scripts.
- `npm run eval:tool-loading -- --dry-run` passed: 9 cases, 3 conditions, 1 trial configured. No provider-backed trial was run.
- The new boundary regression failed before the fix and passed afterward. Selector-alias regressions failed before the compatibility fix and passed afterward.
- Coverage includes parent/Xlink mixed batches, colliding revision IDs, distinct server identities, nested partial links, moved/deleted ownership, filesystem aliases, and explicit refusal on unknown descendant ownership.
- Read-only local validation covered two different project layouts. Clean-file pending-status inputs were synthetic, but ownership lookups, revision IDs, historical bytes and text diff execution were real. Existing pending-file comparisons were also exercised separately. Selected files and the accepted validation workspaces' pending state remained unchanged. Private validation scripts and inputs stayed outside the package.
- Gitleaks found no secrets in the tracked current-source snapshot or extracted packed bytes. Additional scans found no checked private-project identifiers in either surface after fixture cleanup. These checks do not establish absence of every possible sensitive value or rewrite older Git history.
- Lockfile inspection found no local-link, relative-file, or workspace-protocol package resolutions.
- Neutral consumer installed the tarball and registry-provided Pi 0.83.0 host peers. Pi's loader loaded all 5 declared extensions, registered 31 tools including the loader, found the skills, and reported zero errors.
- `git diff --check` passed before committing; the package working tree was clean after preparation.

## Dependency audit and authentication

The neutral consumer's deliberately selected Pi 0.83.0 host has 3 npm audit findings: high-severity `brace-expansion` and `undici`, and a moderate aggregate finding against `@earendil-works/pi-coding-agent`. These are host dependency findings, not bundled pi-plastic runtime dependencies. This release does not remediate the old host baseline; consumers should use an updated host. The package's peer range does not pin consumers to 0.83.0.

Steady-state publication uses npm OIDC trusted publishing from `.github/workflows/release.yml`, triggered by a published GitHub Release. The workflow uses a GitHub-hosted runner, Node 22.19.0, npm >=11.5.1, `id-token: write`, public access, and no npm write token. Repository metadata matches `aefreedman/pi-plastic`. The previous version has npm provenance. Trusted-publisher account settings were not independently inspected, and real publish authentication was not exercised for 0.7.2.

## Release identity and recovery

- Existing `0.7.1`: npm gitHead `0fd688a000043c2b639d39b290988f7ae2431025`; remote annotated `v0.7.1` dereferences to that commit; public GitHub Release exists; npm provenance metadata exists.
- Proposed `0.7.2`: source commit `196a949adcb303764db5da18ebe85d673727bbd1`; npm lookup returned E404; no local or remote `v0.7.2` tag and no GitHub Release were found during preparation.
- No branch push, tag creation, GitHub Release, workflow dispatch or npm publication was performed.

## Next authorized step

Obtain explicit authorization to push/integrate the prepared commit, create the matching annotated `v0.7.2` tag, and publish the GitHub Release that triggers npm publication. Before acting, recheck remote branch and release identities. Integrate only by a verified permitted fast-forward; stop on divergence.

After dispatch, verify the workflow result, npm `0.7.2` gitHead, remote tag target, public GitHub Release and provenance. If registry visibility verification times out after publish, reconcile the registry identity before resuming the same tagged workflow; do not bump again, move the tag, or attempt to replace an existing npm version.
