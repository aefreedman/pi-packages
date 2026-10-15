# Updated package release completion

Status: complete. All 14 approved public updates are published on npm and have stable GitHub releases. Their exact npm version/gitHead identities match immutable annotated tag targets and successful exact-head publication workflows. Provenance/attestation metadata is present for all 14. A fresh registry consumer installed all 14 versions successfully.

The operator excluded pi-openai-guidance and pi-resume-recent (remain private), and pi-onepassword (remains git-only). No publication guard, package identity, or version was changed for those exclusions; their prior local validation-pinning work remains intact.

## Published identities

| Package | Version | npm gitHead / release tag commit | Publication workflow |
|---|---|---|---|
| @aefree/pi-codecks | 0.16.2 | 33cc016093687be757df7b909c17d2cb85484980 | [Passed](https://github.com/aefreedman/pi-codecks/actions/runs/38417121621) |
| @aefree/pi-plastic | 0.8.2 | ea2a252c1dc2d80607f1154bd32e750c4fe82de1 | [Passed](https://github.com/aefreedman/pi-plastic/actions/runs/38417435311) |
| @aefree/pi-unity | 0.16.3 | d5cd26735c18fdb5869a6e9fbc36a7a835b34042 | [Passed](https://github.com/aefreedman/pi-unity/actions/runs/38417447733) |
| @aefree/pi-unity-docs | 0.7.1 | 8ecd729f44d8aac4656ff603bc90906f2d5d9fd8 | [Passed](https://github.com/aefreedman/pi-unity-docs/actions/runs/38417453058) |
| @aefree/pi-file-discovery | 0.2.2 | 02767397e0509fba83283867b3c0b60b56bb880b | [Passed](https://github.com/aefreedman/pi-file-discovery/actions/runs/38412977650) |
| @aefree/pi-project-artifacts | 0.2.1 | ee7cbfb773eb75a33cd48b8d66d5cb8f0e72ac8b | [Passed](https://github.com/aefreedman/pi-project-artifacts/actions/runs/38412987806) |
| @aefree/pi-package-development | 0.6.1 | 6926f0df7889a97872fe341c7f375b0724c129f7 | [Passed](https://github.com/aefreedman/pi-package-development/actions/runs/38412994914) |
| @aefree/pi-game-dev | 0.1.4 | 72758d6632a830f6555eaa45281ff1a5ccb9989f | [Passed](https://github.com/aefreedman/pi-game-dev/actions/runs/38417463534) |
| @aefree/pi-markdown-utility | 0.4.1 | e0b515472181d9b28e135a07062d4afefaea48f5 | [Passed](https://github.com/aefreedman/pi-markdown-utility/actions/runs/38417472960) |
| @aefree/pi-package-references | 0.1.2 | 92ae509f795677b328067bf95e1f23ffbf719ee4 | [Passed](https://github.com/aefreedman/pi-package-references/actions/runs/38412975744) |
| @aefree/pi-safety-rails | 0.2.1 | cc4b0d22d08e1af49d284d574b10426f283a9a05 | [Passed](https://github.com/aefreedman/pi-safety-rails/actions/runs/38417482483) |
| @aefree/pi-wezterm-tools | 0.1.7 | 0a27fbf95bd1cd030b8d6b092ab5fb253b85c355 | [Passed](https://github.com/aefreedman/pi-wezterm-tools/actions/runs/38417491585) |
| @aefree/pi-workflow | 0.3.1 | 7b6b22cfb8c6f624e67ba5d3a385ce21a96e399a | [Passed](https://github.com/aefreedman/pi-workflow/actions/runs/38417501726) |
| @aefree/pi-themes | 0.2.3 | c4319771ce3766325cdd903a32dc4440b38747a4 | [Passed](https://github.com/aefreedman/pi-themes/actions/runs/38417511668) |

## Codecks protected delivery

The initial atomic main/tag push was rejected by GH013. Neither remote main nor the tag changed during that failed push. Following explicit operator approval, [release PR #49](https://github.com/aefreedman/pi-codecks/pull/49) passed the three required checks and was squash-merged without admin bypass.

At publication time, Codecks required a PR but zero human review approvals. Repository protection was unchanged during publication; see the subsequent solo-maintainer setup change below. The published v0.16.2 tag retains validated source commit 33cc016093687be757df7b909c17d2cb85484980; the approved squash merge is 19d2cf9782440d0795b63f713b0a1d7df1aa0bb7. Their source trees were compared and are identical. No release tag was moved. Local main was synchronized to the approved squash result with a guarded reference compare-and-swap; the original validated source is retained in its branch and published tag.

### Subsequent solo-maintainer setup change

After publication, the operator explicitly authorized making maintainer PRs optional. The Codecks ruleset was updated and read back: its PR requirement was removed while active enforcement, main-only scope, all three required Public CI checks, strict up-to-date checks, linear history, deletion protection and non-fast-forward protection were preserved. No bypass actor was added. The existing workflow_dispatch route was intended to provide branch CI before a normal fast-forward push to main; the subsequent delivery attempt below did not establish that GitHub accepts those checks for direct delivery. The package's repository-only release documentation and Unreleased notes were initially updated locally; subsequent delivery and its trigger correction are recorded below. No new version, tag, or publication was created.

### Documentation delivery checkpoint (2026-10-15)

The follow-up documentation is committed as `00d49f838cb6b32d7265adb4c53c6f139c037f1c` on remote branch `docs/optional-maintainer-prs-20261013`. [Public CI](https://github.com/aefreedman/pi-codecks/actions/runs/38742602120) passed all three required jobs for that exact SHA; check-run names, head identities, successful conclusions, and GitHub Actions app ID were independently verified.

The operator subsequently approved the automatic mutation-enabled integration side effect. After revalidating all three exact-head checks, the expected remote main, and the direct-parent relationship, local main was fast-forwarded to the candidate. A single normal push was rejected by GH013: “3 of 3 required status checks are expected.” Immediately after that rejected attempt, remote main remained `19d2cf9782440d0795b63f713b0a1d7df1aa0bb7`; local main and the remote topic branch retained candidate `00d49f838cb6b32d7265adb4c53c6f139c037f1c`.

Read-only follow-up confirmed that the effective ruleset's three names/app ID exactly match the successful candidate check runs (GitHub Actions app 15368). Ruleset evaluation `4542219241` passed linear-history, non-fast-forward, deletion, and secret-scanning rules but rejected required status checks. That read-back alone did not establish the reason for GitHub's check-acceptance discrepancy. No main-push workflow or live integration run was triggered by the rejected push. It was not blindly retried; the separately authorized investigation and correction follow.

### Trigger correction and completed delivery (2026-10-15)

The investigation identified the event-eligibility problem documented by [GitHub](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks#checks-from-some-workflow-jobs-are-not-evaluated): successful manual `workflow_dispatch` job checks do not satisfy the required-status-check gate. The rejected candidate's sole successful run used that event. The earlier direct-delivery instructions incorrectly treated manual success as eligible protection evidence.

Following explicit operator approval, commit `6ab13a55560aabc6d7a32d6f7044891bbcab2c97` changed Public CI to run on all branch pushes, retained manual diagnostics, corrected maintainer instructions, and added positive/negative regression coverage for candidate triggers and main-only live integration. No dependency, package version, live-integration workflow, or publishing workflow changed.

- [Candidate push CI](https://github.com/aefreedman/pi-codecks/actions/runs/38746087484) passed all three required jobs for that exact commit. Event `push`, SHA, check-suite membership, check names, conclusions, and GitHub Actions app ID were verified before delivery.
- A normal fast-forward push moved remote main from `19d2cf9782440d0795b63f713b0a1d7df1aa0bb7` to `6ab13a55560aabc6d7a32d6f7044891bbcab2c97`, with no PR or bypass. Ruleset evaluation `4542582724` passed.
- Automatic [main Public CI](https://github.com/aefreedman/pi-codecks/actions/runs/38746757503) passed all three jobs at the delivered SHA.
- The explicitly approved automatic [Maintainer Codecks Integration](https://github.com/aefreedman/pi-codecks/actions/runs/38746757399) passed at the same SHA, including protected configuration and the explicit live-validation step. No workflow was rerun manually.
- Local and remote Codecks main are synchronized and the worktree is clean. Read-back confirmed active main-only enforcement, the same three app-bound required checks, strict up-to-date policy, linear history, deletion/non-fast-forward protection, and no bypass actors.

The direct-delivery workflow is now verified end-to-end. No force-push, synthetic status, tag movement, new release, or npm publication was used. Guidance development and tool-search migration remain paused.

## Completed validation

- Full npm test suites passed for all 14 exact recorded release commits, including the final Unity full suite under a larger bounded outer deadline.
- Latest-stable and installed Pi checks passed for all 17 validation manifests: exact 1.2.0. The 14 public package versions were bumped once; Pi peers and runtime dependency ranges were preserved.
- Real-host Codecks/Plastic declaration gates, Codecks typecheck and credential-free packed smoke/manifest validation, and Plastic provider-free dry-run evaluation passed.
- Release-specific stale checks/metadata were corrected: Plastic documentation routes validation version selection to its manifest; Unity integration diagnostics match the release manifest; Unity package validation checks the latest finalized changelog; project-artifacts installation examples name its new version.
- Themes install locked development dependencies before CI tests. The canonical schema URLs, strict actual-Pi validator coverage, workflow-order assertions and unchanged palettes passed validation.
- Dry-run inventories and actual tarballs were reviewed from manifest roots, grouped by consumer content class, and installed in an isolated consumer. Packed tests/evals/fixtures/cache directories were absent. File-discovery's authored source/maps are intentionally documented for its TypeScript adapter and Node debugging.
- Bounded repository and packed-file token/private-key/operator-path scans returned no flagged findings. Such scans cannot prove absence of sensitive material. Neutral installed tarball bytes were independently compared with validated source.
- Post-publication, a fresh registry consumer installed all 14 exact versions with exact host test dependencies and peer suppression. Published manifests, declared Pi resource paths and file contents matched the release source commits, allowing only line-ending normalization; Git-ignored dist artifacts matched the declared, validated build outputs from the same source trees. Generated output was not incorrectly required to be committed.
- npm metadata, annotated remote tags, stable GitHub releases and successful publication jobs were reconciled for all 14. Two Unity metadata visibility delays resolved through bounded read-only checks. No publication operation was retried for visibility or read-locator corrections.

## Local maintenance closeout (2026-10-15)

- Git-only OnePassword validation maintenance is committed and fast-forwarded to local main at `cd3194ff39a5f1b7fdf26f4abf92c9e531e79873`. Typecheck, the manifest guard tests and four existing validation harnesses, sensitive-content scan, pack validation, and offline packed-consumer smoke all passed. Version remains 0.2.1; no push or publication was performed.
- Private Resume Recent validation maintenance is committed and fast-forwarded to local main at `f08b7546e608880eb0d87e81c17a8bae136e260b`. Typecheck and all 21 tests passed. Version remains 0.1.0 and `private: true` is preserved; no push or publication was performed.
- Both packages preserve their identities, runtime/peer contracts, engines, publication configuration, and unrelated development versions. Updated lock sources were checked as public npm registry URLs with integrity fields.
- The workspace baseline checker passed its five offline tests and the explicit latest-stable/installed gate for all 17 manifests at exact Pi 1.2.0. The gate made read-only public npm metadata requests and did not update dependencies.
- Workspace commits include only the owned baseline policy/tooling, earlier deferred-plan relocation/link repairs, and release/pilot evidence. Unrelated document edits, deletions, and new files remain unstaged and untouched. Guidance package changes remain paused and uncommitted. No tool-search implementation was started.

## Boundaries and next work

During the release stage, real npm authentication was exercised only through the existing trusted-publishing workflows; no local publishing token path was used. That stage did not perform paid/live model evaluation, credential access, real tracker/SCM domain mutation, global Pi updates, namespace migration, or OpenAI-guidance behavior changes.

Detailed logs, inventories, scans, consumer checks, commit/tree certificates and remote-action receipts are retained in session-local artifacts outside tracked package contents. The release stage is complete. Subsequent OpenAI-guidance offline typecheck and 18 tests passed against exact package-local Pi 1.2.0, including actual loader/runner user/custom dispatch. The operator corrected Luna's ID to `gpt-6-luna`; a separately authorized six-request [live pilot](2026-10-13-guidance-live-pilot.md) subsequently verified the three exact model IDs on Codex, with identical passing answers for guidance off/on and no demonstrated quality benefit on that simple case. Guidance development is now paused. Tool-search migration remains deferred.
