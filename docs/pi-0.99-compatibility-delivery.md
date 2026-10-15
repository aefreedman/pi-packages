---
title: "Pi 0.99 compatibility delivery record"
status: released
tags:
  - pi-0.99
  - compatibility
---
# Pi 0.99 compatibility delivery record

Initially recorded 2026-09-29 against installed Pi 0.99.1. The early compatibility and maintenance sections preserve their historical, pre-release state. Private-package integration and the subsequent public releases are recorded below. The separately authorized Configurator push and checkout cleanup are also recorded below.

Future improvements are tracked separately in the [native discovery migration plan](plans/261013-tool-search-update/2026-09-29-pi-native-discovery-plan.md) and [structured tool output follow-up](plans/2026-09-29-pi-0.99-followup-plan.md). Neither migration is implemented by the maintenance below.

## Required work delivered

At delivery, all 18 repositories below were clean on `feat/pi-0.99-compat`. Parent verification confirmed every direct Pi SDK development pin and installed coding-agent version was 0.99.1, no host-provided package was a production dependency, and declared host peers used `*`.

| Repository | Commit |
| --- | --- |
| pi-codecks | 88c2a2c |
| pi-markdown-utility | c7a5cd0 |
| pi-unity | da28f40 |
| pi-file-discovery | 2d7ec06 |
| pi-game-dev | af7cb32 |
| pi-onepassword | 80987dc |
| pi-openai-guidance | 016f128 |
| pi-package-references | 62e7e85 |
| pi-plastic | 46da60a |
| pi-project-artifacts | ceacfbe |
| pi-qmk-led-notifier | fca6182 |
| pi-resume-recent | 0711f67 |
| pi-skill-evals | 21eb98b |
| pi-unity-docs | 7cf24c1 |
| pi-wezterm-tools | 031c94b |
| pi-workflow | aaf2e56 |
| pi-safety-rails | 9b04943 |
| pi-package-development | ca437ef |

Changes include TypeBox peer conversion in Codecks, Markdown Utility, and Unity; wildcard Pi peers in Codecks; SDK/lock/runtime-selector updates; structured tool-result redaction; and separately counted, bounded nested session-call evidence. Pre-existing uncommitted SDK bumps in OpenAI Guidance, Resume Recent, and Skill Evals were superseded without discarding their existing commits. QMK gained a root node_modules ignore rule.

## Validation and acceptance

- Workers reported 17 complete passing package test suites; WezTerm validation is partial. Build/typecheck scripts ran where included in package tests, plus focused standalone checks and deterministic Codecks real-host smoke.
- All 18 package dry-run pack inspections passed. No paid provider evals, live tracker mutations, Unity Editor operations, hardware checks, or cross-platform CI were run.
- Safety Rails: 14 tests passed, independently rerun by the parent. Tests use actual Pi result-hook composition and cover structured-only secrets, clean typed retention, absent data, nonmutation, and error/usage preservation.
- Package Development: TypeScript build and 80 tests passed, including nested metadata privacy, malformed/omitted records, bounds, freshness, provenance, and top-level compatibility. Clean npm ci also passed.
- One fresh independent reviewer inspected all source/manifest diffs and screened lock changes. Verdict: **OK with notes**, no code findings. Most execution evidence is worker-reported, not independently rerun by that reviewer.
- **Outstanding validation:** WezTerm's Bash loader integration and subsequent package-validation sections failed with exit 127 because WSL Bash cannot execute/source Windows fixture paths. Rendering, run-command, and notifier tests passed. Rerun complete `npm test` from that package root on the intended compatible Bash host before claiming full release validation. No system tooling or execution route was silently changed.

At delivery, commits remained on feature branches for acceptance/integration. Published npm installations were unchanged, so startup warnings from those installations are not claimed resolved until updated package artifacts are released and installed separately.

## Additional maintenance delivered

The subsequent authorized maintenance wave updated 19 remaining repositories, each with one scoped commit on `feat/pi-0.99-compat`. Parent verification matched every base/final hash to its handoff and confirmed clean working trees. Capability Registry and Themes received new feature branches from their clean main branches; other repositories continued the existing compatibility branch. The initial delivery table above remains historical rather than being overwritten.

| Repository | Maintenance commit |
| --- | --- |
| pi-capability-registry | a3480a1 |
| pi-codecks | da4bddf |
| pi-file-discovery | 1dab667 |
| pi-game-dev | 28e0052 |
| pi-markdown-utility | b0cf225 |
| pi-onepassword | 1219c01 |
| pi-openai-guidance | 93d7340 |
| pi-package-development | d16239c |
| pi-package-references | 5a91f36 |
| pi-plastic | 69278b7 |
| pi-project-artifacts | 6724f13 |
| pi-resume-recent | 19208a7 |
| pi-safety-rails | faebd10 |
| pi-skill-evals | c836061 |
| pi-themes | 19b6adf |
| pi-unity | 41424cd |
| pi-unity-docs | 6bd44ad |
| pi-wezterm-tools | f24b6f6 |
| pi-workflow | 54137f2 |

### Changes

- Existing compiler selections now use TypeScript 7.0.2; retained tsx selections use 4.23.15. Existing module modes and ES2022 targets remain unchanged. File Discovery explicitly includes Node ambient types after genuine TS7 diagnostics; affected validation passed after that correction. Tracked compiled changes in three packages are source-map-only, not emitted runtime/declaration text changes.
- Pi runtime package engine declarations align to Node >=22.19.0 and direct Node types to 22.20.4. Standalone Capability Registry retains Node >=20 and uses types20.19.43 rather than its previous wider types24 surface.
- Resume Recent and Markdown Utility no longer need tsx for their tested entry points. Skill Evals tests now use native Node instead of runtime-fetching npx. Workflow retains a pinned local tsx for provider eval scripts; historical fixture scripts are preserved.
- Codecks eval guards now cover deck and hand mutations, velocity cache writes, and requested persistent report artifacts. Plastic guards cover workspace update, server merge, and persistent patch outputs, retaining actual schema-supported literal preflight behavior and artifact-free reads. Regression tests classify real registrations and verify zero blocked fake dispatches. No production approval-token or user-write policy was added.
- Unity's stale native-error comments were corrected without changing executable classification or its result hook. Solarized themes explicitly declare dark/light appearance, with focused metadata tests and unchanged palettes.
- Discovery registrations, custom loaders, exposure, native eval conditions, and event schemas remain unchanged. No main merges, pushes, release-version bumps, publication, installed-package updates, or live provider/Unity/SCM operations occurred in this wave.

### Validation and review

- The general toolchain lane passed 13 complete package suites/checks. Capability Registry compiled and passed 11 tests, but its whole suite failed one unchanged cross-repository harness. WezTerm passed three independent offline suites.
- Codecks typecheck, guard tests, and eval dry-run passed. Its unit-suite command reached a final stale tsx-version assertion after preceding suites passed; that assertion was corrected and the focused package-validation test passed. The entire suite was not redundantly rerun after the correction.
- Plastic's full offline suite, typecheck, guard tests, and eval dry-run passed. Unity typecheck and the focused registration/result-contract suite passed; its full suite was intentionally not run for tooling/comment maintenance. Themes passed both tests.
- All 19 package dry-run pack inspections and bounded source/public-content checks passed. These checks are not an exhaustive guarantee of secret absence.
- One fresh independent reviewer inspected exact base-to-final diffs, lock inventories, and relevant current source. Verdict: **OK with notes**, no issues found. The reviewer did not execute commands; test results above are writer-attested. Parent supplied the exact diffs and independently verified commit/branch/clean-state evidence.
- All execution used Node 24.13.0. Node 22.19.0 native-runner and standalone Node20 runtime-floor execution remain unverified. Floor-matched type declarations and passing Node24 tests do not substitute for that evidence.
- Capability Registry's unchanged `tests/foundation-packed-harness.test.mjs` requires absent sibling `pi-repo-search` and obsolete Workflow build/export assumptions. Its failure was preserved and not bypassed; no removed checkout was recreated. This is a stale workspace integration contract, not a diff-caused compiler failure.
- WezTerm's full Bash-dependent integration remains unverified because of the previously documented Windows Node/WSL Bash boundary. No execution-route or system-tooling workaround was attempted. Live/provider evals were intentionally excluded.

## Validation-gap closure

Subsequent validation used separately installed temporary Node executables and did not change declared versions, installed Pi, or production behavior:

- **WezTerm:** complete `npm test` passed with Windows Node and explicitly selected Git for Windows Bash (`PI_WEZTERM_TEST_BASH=C:/Program Files/Git/bin/bash.exe`). This verified the previously blocked template-loader integration and real-package shell checks without WSL path translation. The full suite also passed under Node 22.19.0 using the same Bash selection. No WezTerm source changes were needed.
- **Capability Registry:** replaced the obsolete packed harness's `pi-repo-search` and prompt-only Workflow assumptions with current Registry, Package References, and Project Artifacts tarballs and contract exports. The consumer test still checks public packed imports, independent physical copies, both registration load orders, and missing/incompatible/duplicate diagnostics. Its import-side-effect assertion explicitly allows Package References' known owner-registry symbol and rejects other new globals. `npm test` now passes 12/12 on Node24.13.0; the complete 12-test suite also passed on Node22.19.0. Commit `04004f8` on the clean compatibility feature branch. The 11 standalone Registry tests passed on Node20.20.2; the cross-package harness includes Node22-floor dependencies and was intentionally not run on Node20. The exact Node20.0.0 boundary is not attested.
- **Declared Pi-runtime floor:** executed all 18 remaining local package suites/checks under Node22.19.0, including Codecks unit tests, Plastic full offline tests, Unity's full offline suite, and WezTerm's complete suite; each passed after the Unity manifest test assertion was updated from the old tsx range to 4.23.15. Unity commit `3e38bd6` on its clean compatibility feature branch. The first direct Skill Evals test attempt lacked npm's required `npm_execpath` environment; supplying the actual installed npm CLI path allowed its generated-runner and package-validation tests to pass. No paid eval or Unity Editor run occurred.
- All package tests above used the local package manifest roots and temporary runtime installations; the Node22 batch results and bounded logs are under the local temporary `pi-node-floor-validation-20260929/logs/` folder. The installed Pi npm packages and package release versions were not changed. Tests do not prove every supported OS, shell, or all possible Node20 minor releases.

The earlier wave's blocked/partial results remain recorded above as historical evidence, not the current validation verdict. No main merges, pushes, or publication occurred for these corrections.

## Private package integration

With the user's explicit instruction to keep private packages private and merge/push their changes, fetched each remote main and verified clean fast-forward ancestry before integration. `pi-openai-guidance`, `pi-resume-recent`, and `pi-skill-evals` remain `private: true`; each local main was fast-forwarded to its validated compatibility commit, pushed to origin/main with an expected-remote lease, and verified by remote ref readback. Final remote main commits are respectively `93d7340ecd76b00787c5505754927a74be9dae49`, `19208a772405848e43bfc4fa60b3eb36d256d79d`, and `c8360618f367f39b62dd31b5f1d3ad422b9d096a`. Each worktree is clean. No npm publication, public-package merge/push, or release-version change was performed in this integration step.

## Checkout cleanup

The local `pi-qmk-led-notifier/` checkout was subsequently removed at the user's request because it is no longer used or maintained locally. Its Git history, including compatibility commit `fca6182`, was preserved in the verified local-only bundle `archive/pi-qmk-led-notifier-2026-09-29.bundle`. After the user clarified that the compatibility commit should be pushed, the branch was recovered from the bundle and pushed to `origin/feat/pi-0.99-compat`; the remote was verified at `fca6182e4e62b4fbd6d325ffe620def75c0579f1`. Main was not changed. The temporary recovery repository was removed. After remote verification, the backup bundle was also deleted at the user's request; QMK is excluded from remaining local integration work. The delivery table above retains its historical validation record.

User-authorized local checkouts `pi-codex-connectors/`, `pi-agents/`, and `pi-subagents/` were deleted. Installed external packages were not removed. Do not recreate these checkouts or include them in future local SDK sweeps.

Configurator's planned connector-catalog cleanup was cancelled when the user requested checkout removal instead. The audit found 14 unpushed commits. With subsequent explicit user authorization, local main was pushed to origin/main and the remote was verified at `2979ab47e7a5696b8de2c4a7da6ae2989c242829`. No branch/tag commits remained unpublished, and the clean local checkout was removed. Reflog-only history and ignored local artifacts were not pushed or archived. No catalog removal occurred; catalog entries for Connectors, Agents, and Subagents remain upstream. This is not an unfinished Pi compatibility fix.

## Public releases completed

On 2026-09-30, 16 independent public repositories received stable GitHub releases from exact verified commits. Fifteen packages were published through GitHub Actions npm trusted publishing; OnePassword was explicitly GitHub-only because its npm identity had not yet been bootstrapped. Final read-only reconciliation matched each remote `main`, dereferenced annotated version tag, and public stable GitHub release to the commit below. For all 15 npm packages, registry `version`, `gitHead`, and `dist.attestations` matched; registry-only neutral consumer installation and package resources/imports were checked. This was an actual release, not merely a dry pack or writer assertion.

| Repository | Version | Released commit | npm |
| --- | --- | --- | --- |
| pi-capability-registry | 0.1.1 | dbdcb82ae6a426eb3194ccacbb54f8e6d06152fa | verified |
| pi-package-references | 0.1.1 | 9765137651b61bf93e2356d6c9ee4ef43e142631 | verified |
| pi-project-artifacts | 0.1.3 | c5608dac5402a46417391b01e6e3cc055ee73b9f | verified |
| pi-file-discovery | 0.1.5 | 3968dff7ae0eb5aad88df3b5b2e5294fc76cc5ab | verified |
| pi-package-development | 0.5.4 | 8a6fed7b8281be958a6fc875e0d1eaf391e4ac47 | verified |
| pi-codecks | 0.14.2 | 98ec8e8a09cd60b73d5064833bd0176b5a941920 | verified |
| pi-plastic | 0.7.6 | 8acf82d7a4b1b8b84dbbacca3f462f4e79c8db72 | verified |
| pi-unity | 0.16.1 | c2d2da7d1009061db707241378cdd0a4eae354da | verified |
| pi-unity-docs | 0.6.4 | ff345f9e208d8290e69f37fad90663ea0acc91ad | verified |
| pi-onepassword | 0.2.1 | 8fd07080a0a4693841963d7ddcbbef62d7697cfd | GitHub-only |
| pi-wezterm-tools | 0.1.6 | 99e4c38fb34c1ca67da704a10165023ff9a85990 | verified |
| pi-game-dev | 0.1.3 | efa34b25a19cc9d7cb34cf106497fb6c054f824d | verified |
| pi-markdown-utility | 0.4.0 | 8bce32bdbb16bd4ee952aa7d4e9704591f5a306c | verified |
| pi-safety-rails | 0.2.0 | 298cf3e72df13363139c4424eaf9a4aeab2e3d8b | verified |
| pi-themes | 0.2.2 | 12d4c7834aa064370ef4c9df2d1cf79c7da6cd07 | verified |
| pi-workflow | 0.3.0 | 1d6cd675f8c2de8e8897ba6657e5916e14ec18e8 | verified |

The two already-published foundation packages lacked GitHub-to-npm workflows; `release.yml` was added without changing their npm-side trusted-publisher identity. Six other packages had dispatch-only workflows; stable published-release triggers were added while preserving dispatch recovery and existing workflow filename/environment. Unity Docs already published on tag push and received its GitHub release after npm verification. Project Artifacts first encountered the Windows lock-directory rename/`realpath` race: a scoped bounded retry with fresh physical-containment proof passed independent safety review, exact-commit Node 22/24 tests (68/68), and the serial Registry foundation harness (13/13). Codecks required PR #39 under protected squash-only rules. Its new squash SHA passed exact-commit isolated tests, four public CI contexts, and the user-authorized protected test-account integration at the actual checked-out SHA before tagging; local `main` was subsequently reconciled to the published squash commit while retaining the earlier candidate on its feature branch.

**Preserved partial-failure evidence:** Package Development, Game Dev, WezTerm Tools, Markdown Utility, Safety Rails, Themes, and Workflow have red release Actions conclusions because their bounded post-publish npm visibility checks expired while the registry was processing. Their publication steps succeeded; later independent npm gitHead/provenance and neutral consumer checks passed. No tag was moved and no failed publication was blindly retried. Plastic's first disposable consumer smoke used CommonJS top-level await and was corrected in a neutral ESM harness without changing the published package. Markdown Utility's registry-installed CLI completed preview, failing check before write, write, and passing check afterward.

Private packages remain private and were not published. OnePassword remains absent from npm by design for this request. No installed Pi packages were updated; local `pi install` consumers may still run earlier installed versions until updated separately. Native discovery and structured tool outputs remain separate unimplemented plans. Node 20.0.0, all OS/runtime combinations, live Unity/Plastic operations, optional Codecks integration fixtures, exhaustive historical secret screening, and cryptographic attestation verification were not established by this release.
