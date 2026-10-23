---
title: "Six-package release readiness and authorization checkpoint"
status: complete
tags:
  - release
  - structured-output
  - authorization
---
# Six-package release readiness

**Subsequent outcome:** user confirmation authorized execution and all six approved versions were released on 2026-10-12. See [final release execution and verification](2026-10-12-six-package-release-execution.md). The readiness observations and operation boundary below are historical, not a claim that publication remains pending.

All six read-only release-readiness lanes completed in workflow `39e2d568-4d3a-4770-89ed-2e405c4f0564`. **No release mutation or publication was attempted.** Accepted implementation heads and feature branches remain unchanged and clean according to each lane's start/end checks.

## Approved release versions

| Package | Published version | Proposed version | Reason | Existing publication trigger |
|---|---|---|---|---|
| pi-codecks | 0.16.0 | **0.16.1** | Identity preservation/validation corrections to existing contracts | Stable GitHub release → `publish.yml` |
| pi-plastic | 0.8.0 | **0.8.1** | Bounded direct status presentation fix | Stable GitHub release → `release.yml` |
| pi-project-artifacts | 0.1.3 | **0.2.0** | Eight native tool contracts and bounded effects/presentation | Stable GitHub release → `release.yml` |
| pi-file-discovery | 0.1.5 | **0.2.0** | Public native discovery schema/observations; required runtime TypeBox | Stable GitHub release → `release.yml` |
| pi-unity-docs | 0.6.4 | **0.7.0** | Seven native docs tools, coverage/effects and supervised execution | **Release-tag push** → `release.yml` |
| pi-package-development | 0.5.4 | **0.6.0** | Four native session/eval tools; separate budgets and bounded projections | Stable GitHub release → `release.yml` |

Proposed versions were absent from npm, local/remote tags and GitHub releases in the bounded checks. Existing previous-release npm gitHeads and dereferenced tags agree; they must not be reused for the accepted new implementation. Registry/tag/release identities need fresh reconciliation before irreversible operations and every recovery attempt.

All six integrate to established `main`. Codecks requires protected PR/squash integration, not a bypassing direct fast-forward push. The resulting squash commit becomes its release identity and needs its own verification. The other lanes proposed fast-forward-only integration contingent on fresh ancestry/protection checks. No non-fast-forward fallback is approved.

## Readiness evidence

No new runtime/dependency/packed-artifact blocker was identified. Required dependencies are already public; no hard publication-order edge exists among these six packages. Latest stable Pi was independently observed as **1.1.0**.

Each lane reused unchanged exact-head implementation test/dry-pack receipts and performed missing release-specific checks in owned disposable fixtures: clean registry `npm ci` with lifecycle scripts disabled, actual tarball exposure/inventory inspection, and neutral consumer checks appropriate to its supported package surface. All six reviewed public repository exposure and packed bytes separately. Discovery verified all five bare ESM routes without Pi peers, plus production dependency resolution. Artifacts verified bare routes and eight-tool Pi registration; Unity docs verified its seven-tool packed loader, Python help and SQLite FTS5. Plastic verified five loaded entry modules and installed manual/resource links. Package-development's neutral consumer check was static and did not execute generated extensions/runners; its existing current-Pi host tests supply separate execution evidence.

Packed inventories/classes and consumer purposes are in the bound per-package reports. Working-tree versus archived tarball byte differences were disclosed and traced to line endings, not silently treated as equivalent unexplained outputs. Scans were bounded marker evidence, not universal secret-absence proof. Transitive node-domexception deprecation warnings and diagnostic helper failures remain recorded; corrected later inspection does not retroactively pass those failures.

## Required release preparation after approval

- Make one final manifest/lock/changelog version commit per package. Preserve all accepted Unreleased changes in one dated release entry, not incremental version bumps.
- Artifacts: update pinned README installation examples with its final version.
- Discovery: update the manual packed-standalone fixture's old expected 0.1.5 version, or make it version-aware; that fixture is not run by ordinary npm test.
- Validate each resulting **exact versioned/integrated commit** and packed consumer. Accepted implementation tests do not attest future metadata/squash commits.
- Reconcile source commit, npm version/gitHead, annotated tag and GitHub release. Never move a tag or overwrite a published version.
- Preserve established OIDC workflow routes. Do not also run local npm publish or launch duplicate release/recovery workflows.

## Authority and authentication checkpoints

The user confirmed the operation-specific checkpoint: the listed final versions, version/changelog commits, established integration (including Codecks protected PR/squash), pushes, annotated tags, npm publication and GitHub releases are now authorized. The same confirmation covers the explicitly disclosed automatic mutation-enabled Codecks live integration tests. Retained package workers will execute the established routes, validate final exact commits and stop on failed gates or identity conflicts.

This does not authorize manual unrelated tracker mutations, protection-rule changes, force pushes, moved tags, version reuse, global installed-consumer updates, broad automation redesign or blind retries. The read-only evidence above predates this authorization; it is not a claim that releases have already completed.

GitHub release creation automatically publishes npm in five packages. Unity-docs tag push automatically publishes npm, and its workflow does not create the GitHub release. These triggers are irreversible publication intent, not documentation-only operations.

All six are existing public packages with prior OIDC publishing evidence; manual bootstrap is unnecessary. Intended npm trusted identities are GitHub owner `aefreedman`, the matching package repository and workflow filename (`publish.yml` for Codecks, `release.yml` otherwise). Environment `npm` applies to Codecks, discovery and package-development; Plastic, artifacts and Unity docs declare no publish environment. Source runner/npm/id-token/public-access prerequisites were inspected. Current account-side trusted-publisher settings and real future write/OIDC authentication remain unverified; historical provenance or metadata access is not authentication proof.

No installed-consumer update, live Unity/Plastic operation, provider-backed eval, credential change, branch-protection bypass or publication retry is authorized by this readiness pass. Post-publication neutral disposable installation is distinct from updating the operator's installed packages.

## Retained lane handles

| Package | Retained readiness child |
|---|---|
| Codecks | `0eaf6c8b-6d96-4f26-b0ad-31dc9e5c4fd7` |
| Plastic | `16febdc2-9e23-4811-a132-a74cd23c51fe` |
| Artifacts | `875ede93-e73f-4c0d-98ac-b4ab0d6b1da2` |
| Discovery | `43514037-1bc5-4b7f-8b5c-d24a85073320` |
| Unity docs | `0443ae61-d9c4-4cb9-8acd-124a8cb0da5f` |
| Package development | `ce092481-29ad-4bbf-a3dc-705d7a9bf324` |

Use retained workers and the workflow receipt for approved follow-up, preserving one writer per repository. Readiness completion is not release completion. No additional broad implementation review is needed absent a concrete new defect or material scope change.

Related: [accepted implementation heads and evidence](2026-10-11-six-package-implementation-acceptance.md).
