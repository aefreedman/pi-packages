---
title: "Six-package release execution"
status: complete
tags:
  - release
  - structured-output
---
# Six-package release execution

User confirmed the versions and release operations proposed in the [readiness checkpoint](2026-10-11-six-package-release-readiness.md), including the specifically disclosed automatic Codecks live integration tests. Retained workers executed one release per independent repository in workflow `853625e7-420a-440b-a38d-184bca6f54d6`, mission `4dbc964e-7394-4d5c-a5d1-30453ba14a5a`. No global installed-consumer updates or protection-rule changes are authorized.

**Completed 2026-10-12.** All six versions are publicly published through their established OIDC workflows, with annotated tags, stable GitHub releases and passing post-publication neutral consumer checks. Parent final read-only reconciliation at 02:11 UTC independently matched each npm gitHead, remote main/tag peel, release state, successful publication run and clean local checked-out release identity. No duplicate publish or workflow retry occurred.

**Subsequent corrective release:** user-reported Pi dependency warnings led to a separately authorized file-discovery 0.2.1 release later on 2026-10-12. Required TypeBox peer classification, package-manifest warning regression, hosted CI and both published consumer routes passed. See [0.2.1 release evidence](2026-10-12-file-discovery-0.2.1-release.md). The table below preserves the original six-package release checkpoint, not the latest discovery version.

## Final verified state

| Package | Version | State | Release identity / latest gate |
|---|---|---|---|
| pi-codecks | 0.16.1 | **Published and parent identity verified** | `d3eb49c26765d62599ccc04a18c94b2ad9e0705b`; [GitHub release](https://github.com/aefreedman/pi-codecks/releases/tag/v0.16.1), [successful OIDC run](https://github.com/aefreedman/pi-codecks/actions/runs/38193992478). Protected PR #46, main CI and explicitly authorized live integration passed; corrected published-consumer smoke passed. |
| pi-plastic | 0.8.1 | **Published and parent identity verified** | `b1fff2287956068d834fafeddfcd2c6c76f2a55f`; [GitHub release](https://github.com/aefreedman/pi-plastic/releases/tag/v0.8.1), [successful OIDC run](https://github.com/aefreedman/pi-plastic/actions/runs/38193585887). All three exact-SHA required checks passed before release. |
| pi-project-artifacts | 0.2.0 | **Published and parent identity verified** | `37faaecd857e912109a29c9d08dde817c5c16253`; [GitHub release](https://github.com/aefreedman/pi-project-artifacts/releases/tag/v0.2.0), [successful OIDC run](https://github.com/aefreedman/pi-project-artifacts/actions/runs/38193119190). |
| pi-file-discovery | 0.2.0 | **Published and parent identity verified** | Final fixture-corrected `4c23ec265655f0ae13186f025d31f066b443553a`; [GitHub release](https://github.com/aefreedman/pi-file-discovery/releases/tag/v0.2.0), [successful OIDC run](https://github.com/aefreedman/pi-file-discovery/actions/runs/38193515548). New candidate matrix 38193401117 passed all four jobs. |
| pi-unity-docs | 0.7.0 | **Published and parent identity verified** | `422d403349d8011745b7720fa4c3673a77d89874`; [GitHub release](https://github.com/aefreedman/pi-unity-docs/releases/tag/v0.7.0), [successful OIDC run](https://github.com/aefreedman/pi-unity-docs/actions/runs/38193164853). |
| pi-package-development | 0.6.0 | **Published and parent identity verified** | `7960dd29d348b22e8208d2e41d0d58c34f3a453f`; [GitHub release](https://github.com/aefreedman/pi-package-development/releases/tag/v0.6.0), [successful OIDC run](https://github.com/aefreedman/pi-package-development/actions/runs/38193401307). |

All six publication workflows completed successfully on attempt 1. All six release versions have advertised provenance; workers reconciled downloaded bytes/source/digest metadata, but did not independently cryptographically verify signatures/certificates/transparency inclusion. At release acceptance, five local checkouts were clean synchronized main; Codecks was clean detached at its release SHA, with pre-existing divergent local main intentionally preserved. The subsequent user-authorized synchronization below now places all six on synchronized main.

## Completed-lane evidence

All six package workers reran required final-version suites, isolated clean installation/pack exposure and neutral consumer checks at the exact new commits; hosted OIDC release gates passed. Published explicit-version neutral installs and runtime/resource checks passed. Downloaded registry bytes, source and advertised provenance digest/workflow identity were reconciled. Line-ending differences between Windows local packs and Linux published tarballs were disclosed and normalized for content comparison.

Parent separately observed npm version/gitHead, annotated remote tag peel, stable GitHub release, advertised provenance and clean local release head for artifacts/Unity-docs at 2026-10-12 01:53 UTC, package-development at 01:55 UTC, Plastic at 01:59 UTC and discovery at 02:00 UTC. All identities agreed. Local main and remote main were synchronized for those five packages; Codecks' preserved divergence is documented separately. Receipts are local ignored evidence under `archive/structured-output-release-validation/`.

Parent repeated the complete six-package remote/registry/run/local-identity checks at 02:11 UTC; all passed. Final receipts are `*-parent-final-identity.json` in the ignored release-validation directory. These are parent metadata/CI-state checks, separate from worker-executed consumer and test gates.

This is successful real OIDC publication, not dry-run authentication evidence. Advertised provenance/source/digest consistency is not independent cryptographic DSSE/certificate/transparency verification. Bounded public exposure scans are not universal secret-absence guarantees.

## Preserved exceptions and scoped decisions

- **Discovery:** local exact-version suite/consumer passed, but Windows22 and macOS22 CI failed a Unicode mocked-match fixture assertion while Ubuntu22/24 passed. Parent authorized bounded diagnosis and one proven fixture/path correction, a separate commit, full affected revalidation and a new candidate push/CI. No skip/coercion/runtime/containment changes or blind failed-run retry allowed. A runtime defect required another decision. Worker reproduced the failure through an owned temp-directory junction: lexical synthetic paths differed from the canonical admitted root, so production containment correctly rejected them. Fixture-only commit `4c23ec2` canonicalized the created root with realpath; assertions and production code were unchanged. Focused/full tests, neutral consumer and new four-job CI passed, then publication completed once. Parent inspected the two-line/one-file correction and independently reconciled final npm/tag/release identities.
- **Plastic:** ordinary authorized main push succeeded but GitHub explicitly reported account-level bypass of three pending required checks. No admin flag or protection edit was used; the push is not retrospectively described as protection-satisfied. Parent required all three correctly named/app-scoped checks to pass on the exact SHA and no other unsatisfied protection requirement before any release artifact. No force push, protection changes or reliance on the exemption allowed.
- **Package-development:** temporary notes extraction assumed LF and failed on checked-out CRLF; shell stopped before GitHub release creation. Parent authorized normalization only in the owned temporary extraction input/script, followed by unique/nonempty section checks and fresh npm/tag/release reconciliation. Existing source/version/tag remain unchanged; continuation is the first release trigger, not a publication retry.
- **Codecks:** normal protected PR merge succeeded, but local main contained pre-existing divergent commits and fast-forward synchronization failed without changes. Parent authorized preserving local main and original feature/release refs, continuing from detached verified integrated SHA after exact main/live gates. No reset/rebase/force movement or unrelated-history integration. Final detached checkout is `d3eb49c26765d62599ccc04a18c94b2ad9e0705b`; divergent local main `cf843c969521f1141b20c164c24dfd4261ad271e`, original feature `6e2c6e3` and release branch `d447496` remain untouched. Parent verified that divergence remains preserved; local main is not synchronized.

Metadata propagation E404 responses after successful published workflows remain failed lookup observations, not failed publication proof. Read-only bounded reconciliation resolved all lanes without re-triggering publication. No repeated publish, moved tag or version reuse occurred.

### Codecks post-publication consumer harness corrections

The worker initially misattributed copied consumer-smoke launch failure to the independent metadata E404. Full-log inspection corrected the record: two direct Node invocations failed before npm/runtime execution with Windows spawnSync npm.cmd EINVAL because npm_execpath was absent. An explicitly approved existing npm-runner invocation then inherited offline mode, causing cached ETARGET before consumer installation/runtime. These are separate failed harness/provisioning attempts, not package-runtime failures.

Parent approved the final distinct-hypothesis correction: existing installed npm runner, offline environment removed, explicit public version, supported peers, no new execution tool or source edit. That invocation passed at 02:06 UTC; actual entry/resource/schema/native-error and inert helper assertions executed, with zero live backend dispatch. No republication was involved. Original failed probes remain failed; their attribution is corrected rather than erased.

Codecks push also advertised one moderate default-branch Dependabot alert, but its details endpoint returned HTTP403. Fresh candidate npm-ci audit reported zero vulnerabilities; the inaccessible hosted alert is not claimed resolved. This is a separate outstanding repository-maintenance visibility item, not grounds for inventing a release failure or broad unsolicited dependency change.

## Remaining authority boundary

Proceed through existing approved routes only. Stop on failed gates, drift, conflicting identities, uncertain publication or newly discovered live effects. Runtime corrections, protection changes, force pushes, alternative credentials, publication retries and installed-consumer updates require separate decisions. All six lane handoffs and parent final identity checks are complete. No further release operation is needed; do not repeat publication. Global installed packages remain unchanged. Inaccessible alert investigation, crypto verification and consumer updates remain separate work.

## Subsequent user-authorized Codecks synchronization

On 2026-10-12 the user explicitly requested local branch synchronization. Parent fetched origin/main and verified clean checkout, unchanged release SHA, identical old-local/squashed-release file trees and preservation of old main in the existing `release/0.15.1` branch. A compare-and-swap local ref update moved main from `cf843c969521f1141b20c164c24dfd4261ad271e` to `d3eb49c26765d62599ccc04a18c94b2ad9e0705b`, then switched the checkout to main. Final main/origin-main match and the checkout is clean. No remote push, content change, tag change or lost old commit occurred. The preceding divergence/detached-state observations remain historical release-stage evidence.
