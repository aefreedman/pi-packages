---
title: Game Dev Modular Decomposition Implementation Evidence
kind: implementation-evidence
status: completed-local-validation
date: 2026-07-26
related_plan: docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md
---
# Game Dev Modular Decomposition Implementation Evidence

## Boundary and Result

Wave 3 local consolidation is complete. The result is release-ready local evidence, not a release, publication, consumer cutover, real-project Unity migration, compatibility removal, or any live provider operation.

A post-implementation owner correction removed the tool-mediated mutation approval design in full. `workflow_authorize_mutation`, authorization request fields/tokens/provenance, sink consumption, and package-owned UI confirmation no longer exist. Mutation requests retain explicit actions and exact targets; required VCS/tracker/publication providers and operation-specific preflight still fail closed, while Codecks/Plastic direct mutation tools retain payload/path/command validation and one-attempt execution. The canonical readiness surface is now accurately named `workflow_preflight` and can be disabled per session or process for A/B testing; its machine results distinguish `ready`, `ready_with_gaps`, and `blocked` without implying that the requested operation ran.

The canonical packages, profile, and providers are split as planned. `pi-game-dev` is a profile/compatibility package; canonical implementations remain in their owner packages. `pi-package-references` was **not** created: the post-co-location packed-install inventory found one remaining consumer of the legacy-reference delivery mechanism—the `pi-game-dev` compatibility facade—rather than multiple independent consumers.

## Validated Package Set

| Package | Current local version | Role in the packed set |
|---|---:|---|
| `@aefree/pi-capability-registry` | `0.1.0` | Code-only registry kernel |
| `@aefree/pi-repo-search` | `0.1.0` | Canonical repository search |
| `@aefree/pi-project-artifacts` | `0.1.0` | Canonical artifact and todo lifecycle |
| `@aefree/pi-workflow` | `0.1.0` | Canonical workflow, mutation-intent, and VCS-routing contracts |
| `@aefree/pi-game-dev` | `0.1.0` | Game profile and legacy facades |
| `@aefree/pi-unity` | `0.8.3` | Unity profiles and synthetic-only migrator |
| `@aefree/pi-plastic` | `0.3.0` | Plastic and repository-search provider |
| `@aefree/pi-codecks` | `0.8.0` | Tracker provider |
| `@aefree/pi-agents` | `0.1.4` | Optional provider-neutral supplementary agent catalog |
| `@aefree/pi-subagents` | `0.7.0` | Agent runtime/provider |

These are observed local manifest versions, not approved release versions. Release versions remain an explicit follow-up decision.

## Test Evidence — PASS

On 2026-07-26, `npm test` exited successfully in all ten decomposition packages and, after restoring its pinned development install with `npm ci --ignore-scripts`, in the unchanged legacy baseline:

```text
pi-capability-registry  pi-repo-search  pi-project-artifacts  pi-workflow
pi-game-dev             pi-unity        pi-plastic            pi-codecks
pi-agents               pi-subagents    pi-compound-game-dev (legacy baseline)
```

Key executable evidence:

- `pi-capability-registry/tests/foundation-packed-harness.test.mjs` packs and installs the Wave 0 packages in a neutral temporary consumer, checks side-effect-free contract imports, physical-copy rendezvous, both registration orders, and missing/incompatible/duplicate diagnostics.
- `pi-game-dev/tests/packed-install.test.mjs` is the Wave 2 all-tarball checkpoint. It uses offline temporary consumers, not sibling paths, and exercises real packed Pi resources in provider-before-consumer and consumer-before-provider orders.
- `pi-game-dev/tests/facades.test.mjs`, `tests/package.test.mjs`, and `tests/cutover-auditor.test.mjs` cover facade schema/result mapping, exact reference-map generation, profile thinness, and prelaunch install-set diagnostics.
- `pi-project-artifacts/tests/{artifact-search,atomic-lock,todo-lifecycle}.test.mjs` cover deterministic indexing and hash/journal/lock guarded todo operations.
- `pi-unity/tests/unity-docs-migration.test.ts` covers synthetic collision, interruption, recovery, link, backup, and VCS-checkpoint fixture behavior only.
- `pi-workflow/tests/{contracts,runtime}.test.mjs`, `pi-codecks/tests/codecks-mutation-dispatch.test.ts`, and `pi-plastic/tests/plastic-mutation-execution.test.ts` cover the final mutation-intent policy: exact actions and targets remain explicit, provider routing and operation validation remain fail-closed, and directly invoked mutation tools perform at most one mocked dispatch/spawn without package-owned approval tokens or UI confirmation.

No live Plastic tests, credentialed Codecks calls, model eval pilots, publication, remote push, consumer cutover, or Unity Editor/actual-project migration was run.

## Neutral Packed Matrix — PASS

`pi-game-dev/tests/packed-install.test.mjs` passed with 10 tarballs in a temporary offline consumer. It validated package-owned `sourceInfo`, unique tools/commands/prompts/skills/agents, service registration, real Pi collision diagnostics, session isolation/reload, provider routing, missing/incompatible behavior, and this install matrix:

| Matrix row | Result |
|---|---|
| full new package set | supported |
| legacy only | supported and prelaunch-audited |
| legacy plus new | blocked by order-neutral prelaunch auditor |
| provider before consumer | all services available |
| consumer before provider | all services available |
| new set without agents | supported degraded |
| mixed set loaded despite audit | duplicate aliases non-callable and diagnosed |
| new set without Unity/Codecks/agents/subagents | generic plus sequential degraded behavior |
| profile only | structured incomplete-profile block |
| duplicate physical root | provider-ID conflict |

The test also proves no packed package path escapes the tarball and no installed package is a sibling symlink. A post-implementation ownership refinement centralized the provider-neutral `cg-repo-researcher` in `pi-agents` and left `pi-game-dev` without an agent directory. The then-existing legacy-reference provider was subsequently retired under [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md); it is not a current filtering or composition capability.

## Retired 86-Reference Legacy Parity Fixture — Historical Evidence

This section records a superseded local-validation result only. The 86-reference fixture and its legacy-reader/provider scaffolding were removed under [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md); they are not current package behavior, a required consumer check, or a rerunnable packed-matrix target.

The former packed matrix had read every row in both load orders and compared its SHA-256, byte count, line count, canonical owner, bounded output, and absence of an absolute installation path.

| Canonical owner | Rows |
|---|---:|
| `@aefree/pi-workflow` | 54 |
| `@aefree/pi-unity` | 14 |
| `@aefree/pi-project-artifacts` | 11 |
| `@aefree/pi-plastic` | 4 |
| `@aefree/pi-agents` | 2 |
| `@aefree/pi-codecks` | 1 |

## Current `npm pack --dry-run` Evidence — PASS

The following current manifests were inspected with `npm pack --dry-run --json` after building the four new TypeScript resource packages. Their compiled `dist/` exports were verified present in the resulting file inventories.

| Package | Files | Packed bytes | Unpacked bytes |
|---|---:|---:|---:|
| `@aefree/pi-capability-registry@0.1.0` | 14 | 19,237 | 80,630 |
| `@aefree/pi-repo-search@0.1.0` | 37 | 50,301 | 228,393 |
| `@aefree/pi-project-artifacts@0.1.0` | 115 | 137,058 | 640,750 |
| `@aefree/pi-workflow@0.1.0` | 147 | 150,318 | 619,673 |
| `@aefree/pi-game-dev@0.1.0` | 54 | 57,059 | 306,259 |
| `@aefree/pi-unity@0.8.3` | 110 | 136,819 | 559,526 |
| `@aefree/pi-plastic@0.3.0` | 69 | 113,700 | 482,290 |
| `@aefree/pi-codecks@0.8.0` | 18 | 118,894 | 641,101 |
| `@aefree/pi-agents@0.1.4` | 27 | 26,031 | 78,163 |
| `@aefree/pi-subagents@0.7.0` | 23 | 52,077 | 198,381 |

## Review Gates

| Gate | Result | Evidence |
|---|---|---|
| Architecture | PASS | Code-only registry has no Pi resources; packed consumer loads canonical packages independently; `pi-game-dev` facades delegate by service contracts rather than copied cores or extension-entrypoint imports. |
| Data integrity | PASS | Artifact/todo fixtures cover locking, hash guards, rollback, conflict blocking, and containment; Unity migration uses synthetic collision/interruption/link/backup/recovery fixtures. |
| Security | PASS | Mutation tests preserve exact action/target validation, provider routing, attachment integrity/TOCTOU checks, command allowlists, and one-attempt dispatch without an approval subsystem. A scoped publishable-source scan found no private-key or common live-token signatures. |
| Packaging | PASS | Current dry-run matrix above; packed install tests reject sibling paths and duplicate roots. |

The inherited development-only `brace-expansion <=5.0.7` advisory through the observed legacy Pi `0.82.1` shrinkwrap remains an accepted historical advisory. It is not treated as a release-readiness or decomposition gate.

## Repository and Operational State

After implementation validation, the owner explicitly requested Git hardening. Each participating repository now uses the dedicated local branch `refactor/game-dev-modular-decomposition`, with one scoped implementation commit per package:

| Package | Commit |
|---|---|
| `pi-capability-registry` | `55cb40d` |
| `pi-repo-search` | `b96daff` |
| `pi-project-artifacts` | `725f684` |
| `pi-workflow` | `88fac93` |
| `pi-game-dev` | `6d4458f` |
| `pi-unity` | `7759c2e` |
| `pi-plastic` | `35d4057` |
| `pi-codecks` | `5c874c3` |
| `pi-agents` | `884a64d` |
| `pi-subagents` | `e51600a` |

The five new repositories use fresh root commits without imported history. Existing package changes are based on their previously checked-out revisions; the Codecks branch is intentionally stacked on the existing `feature/deck-description-editing` head `0d64417`. The later approval-tool removal is a reviewed, fully tested but currently uncommitted correction across `pi-workflow`, `pi-codecks`, `pi-plastic`, and `pi-game-dev`; the hashes above remain the original decomposition implementation commits rather than current-tree identifiers. No remote push, tag, publish, deployment, credentialed provider action, or live external operation was performed. Release-version commits, remote publication, and cutover remain separately gated.

## Deferred Work

The next authorized work is `docs/plans/2026-07-26-pi-game-dev-post-implementation-release-cutover-and-migration-plan.md`. Todo-document conversion remains consumer-owned and is outside both this implementation evidence and the follow-up package-release plan.
