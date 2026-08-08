---
title: "Retire pi-compound-game-dev Migration Scaffolding"
status: "done"
packages:
  - "pi-plastic"
  - "pi-configurator"
  - "pi-repo-search"
  - "pi-compound-game-dev"
tags:
  - "refactor"
---
# Retire pi-compound-game-dev Migration Scaffolding

## Goal

Remove stale code, tests, configuration, generated state, and detailed migration artifacts whose purpose is to preserve, compare with, or enforce compatibility with `@aefree/pi-compound-game-dev`.

The decomposed packages are now canonical and have evolved beyond that source package. Keep the original `pi-compound-game-dev` repository available as the sole manual comparison source; do not preserve a second distributed archive or an executable conformity oracle.

## Execution Outcome

Completed on 2026-07-28. `pi-plastic` removed its legacy-reference provider and copied payload; `pi-configurator` retired old-package catalog and migration scaffolding; and `pi-repo-search` retained its generic policy-directive coverage without legacy-parity framing. Parent migration maps, inventories, prototypes, and the 86-reference parity fixture were removed after link reconciliation.

The accepted retirement authority is [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md). The deleted parity fixture and removed providers are not active capabilities or rerunnable validation. The original detailed checklist below is retained as execution history; the completed-record checklist is authoritative.

### Completed record

- [x] Confirmed the standalone `pi-compound-game-dev` repository is the sole retained historical source.
- [x] Removed legacy-reference/provider and copied-payload scaffolding from current packages.
- [x] Removed retired catalog, profile, fixture, and legacy-parity scaffolding while retaining current owner-local behavior.
- [x] Removed parent migration-only maps, inventories, prototypes, and the 86-reference parity fixture; repaired retained operational claims and links.
- [x] Added the accepted parent retirement decision.
- [x] Performed focused link and exact-term reconciliation; package-local validation evidence remains with the owning package changes.

## Decision

- Keep `pi-compound-game-dev/` unchanged as a standalone historical source repository unless a separately authorized archival action says otherwise.
- Remove live legacy-reference providers, copied payloads, alias-conflict policy, parity fixtures, and tests whose expected result is conformity with the old package.
- Preserve tests for current public contracts, provider lifecycle, cancellation, safety, and current package composition. Rename or rewrite a test when only its wording is stale; delete it only when its behavior exists solely for legacy parity.
- Reduce parent documentation to durable decisions and current operational guidance. Remove exact migration maps, one-time diagnostic outputs, prototypes, pinned package-set ledgers, and generated indexes that are no longer authoritative.
- Do not copy anything from `pi-compound-game-dev` into a current package during cleanup. If cleanup exposes a still-needed behavior, define it from current requirements and test it at its canonical owner.
- Do not bump versions, publish, push, or mutate remote trackers as part of this plan.

## Confirmed Evidence

### Live compatibility machinery

`pi-plastic` still contains a legacy registry implementation omitted from the earlier six-package retirement inventory:

- `pi-plastic/src/legacy-reference-provider.ts`
- `pi-plastic/compatibility/legacy-reference-v1/**`
- registration in `pi-plastic/extensions/repository-search-provider.ts`
- legacy assertions in `pi-plastic/tests/repository-search-provider-registration.test.ts`
- legacy assertions in `pi-plastic/tests/repository-search-provider-optional-workflow.test.ts`

The implementation registers `@aefree/pi-game-dev/legacy-reference-services/v1` and serves four copied `cg-*` resources. This is the same distributed archival pattern the completed retirement decision prohibited.

### Configurator migration behavior requiring an explicit sunset decision

`pi-configurator` still catalogs `@aefree/pi-compound-game-dev`, includes it in the local-source template, and encodes old/new alias-owner conflicts across multiple profiles. Relevant roots include:

- `pi-configurator/catalog/toolkit-catalog-v1.json`
- `pi-configurator/catalog/local-sources-template-v1.json`
- `pi-configurator/catalog/profiles/*.json`
- `pi-configurator/src/tui.rs`
- `pi-configurator/tests/catalog_loading.rs`
- `pi-configurator/tests/fixtures/settings/*legacy*`

These rules claim the old and new `cg_*` alias owners must not coexist even though the new aliases were retired. However, they are not inert: the catalog entry plus `explicitExclusions` allow the configurator to recognize an existing project installation and label it `Remove` when applying a current profile (`manual_profile_labels_safe_project_exclusions_as_remove` in `src/tui.rs`). Removing all of these rows would remove automatic discovery/removal of the old package for consumers that have not migrated yet. This is the one confirmed user-visible behavior without a demonstrated generic replacement. Treat it as a product sunset choice, not mechanical bloat deletion.

### Behavior audit of the Plastic payload

The legacy Plastic registry has no remaining reader in the current modular package set: the exact registry key appears only in `pi-plastic/src/legacy-reference-provider.ts`, and the other current packages contain no consumer. Its four payload files also exist under `pi-plastic/references/`; two are byte-identical and two differ only by small current edits. Those current reference copies are not directly referenced by current code, prompts, agents, or the configurator catalog. Current Plastic operations are instead supplied by the `using-plastic` skill, dynamically loaded `plastic_*` tools, repository-search policy, and `vcs.plastic` workflow provider.

Therefore removing the legacy registry and compatibility payload does not remove an exercised current behavior. Apply the same reachability rule to the separate `pi-plastic/references/cg-*` copies: `pi-package-references` availability alone does not make a file current. A reference is retained only when a current package prompt, skill, agent, tool, or package-owned catalog explicitly names or resolves it. Delete unreferenced copies rather than preserving them speculatively. If behavior is later proven necessary, author or copy back only the specific reference from the original `pi-compound-game-dev` repository and connect it through a current owning package with focused coverage.

### Residual parity framing

`pi-repo-search/tests/contracts.test.mjs` includes a test named `generic per-policy directives preserve legacy generated-content parity without domain constants`. The underlying generic policy-directive behavior may still be current; the legacy conversion helper and parity framing are not.

### Parent migration artifacts

Known stale candidates include:

- `.compound-game-dev/artifact-index.json` and other generated `.compound-game-dev/` state;
- `docs/research/fixtures/pi-compound-game-dev-legacy-compatibility-map.json`;
- `docs/research/prototypes/pi-legacy-compatibility-map-spike.mjs`;
- `docs/research/prototypes/pi-cutover-dag-spike.mjs`;
- `docs/research/2026-07-25-pi-compound-game-dev-public-surface-baseline.md`;
- `docs/research/2026-07-26-pi-game-dev-phase-0-characterization-report.md`;
- `docs/research/2026-07-27-legacy-compatibility-retirement-phase-0-inventory.md`;
- `docs/research/2026-07-27-legacy-compatibility-retirement-package-set.json`;
- detailed cutover, compatibility, and persisted-state research whose only continuing value is migration reconstruction.

Historical mention alone is not grounds for deletion. The cleanup should distinguish durable rationale from reproducibility scaffolding.

## Scope

### In scope

1. Remove the overlooked `pi-plastic` legacy-reference provider, copied compatibility payload, and current-package `references/cg-*` files that have no explicit current consumer.
2. Remove obsolete `pi-configurator` catalog entries, profile conflict rules, local-source rows, UI special cases, and migration-only fixtures for `pi-compound-game-dev`.
3. Rewrite or remove legacy-parity framing in current package tests without weakening current behavior coverage.
4. Delete the workspace's generated `.compound-game-dev/` state if no active current workflow owns it, while retaining `pi-project-artifacts` behavior that ignores and never mutates legacy caches in arbitrary consumer projects.
5. Prune migration-only parent plans, research, maps, prototypes, ledgers, and superseded solution notes after checking inbound links.
6. Retain a concise durable decision record documenting package ownership, the no-legacy-vendoring rule, and where the original source repository lives.
7. Run focused package-local and parent-level negative scans and validation.

### Out of scope

- Editing or deleting source within `pi-compound-game-dev/`.
- Archiving, deleting, publishing, or changing the remote legacy repository or npm package.
- Removing unrelated uses of “legacy,” “compatibility,” “migration,” or “parity,” such as Unity document migrations, compatibility with supported APIs, fixture-based audit evals, or dry-run/apply parity.
- Redesigning current package APIs or configurator profile composition beyond removing the obsolete package and rules.
- Version bumps, releases, publication, pushes, or tracker updates.

## Safety and Classification Rules

Every candidate must be classified before deletion:

1. **Live legacy conformity machinery** — delete and replace only with current-contract coverage.
2. **Copied legacy payload or exact snapshot** — delete.
3. **One-time migration diagnostic/prototype/ledger** — delete after inbound-link reconciliation.
4. **Generated local state** — delete; add an ignore rule only if a current tool can still recreate it.
5. **Durable architectural decision** — retain or consolidate.
6. **Current behavior with stale legacy wording** — rename/rewrite, do not weaken coverage.
7. **Unrelated current compatibility or migration feature** — retain unchanged.

Stop and return to the root orchestrator when:

- a current package imports or consumes the legacy service outside the identified compatibility path;
- removing the old configurator package would invalidate a currently supported profile rather than merely delete a conflict/exclusion;
- a parent artifact is the only source for an active current contract;
- an inbound link cannot be safely redirected to a retained current source;
- unrelated working-tree changes overlap a proposed edit.

## Execution Strategy

Use one root/orchestrator session. Delegated workers must not spawn subagents, commit, push, publish, alter versions, or broaden their assigned paths. The root session owns synthesis, cross-lane scans, link reconciliation, validation, and final reporting.

Before delegation:

- call `subagent_list` and select the smallest suitable agent for each lane;
- record branch and status for every affected child repository and the parent workspace;
- do not treat the parent as a monorepo or include child repositories in a parent commit;
- note that `pi-plastic` is currently on `optional-workflow-composition`, while `pi-configurator` and `pi-repo-search` are on `main`;
- ask for a checkpoint before material scope expansion or adding review beyond the planned bounded implementation lanes.

### Parallel Wave 1 — Independent package implementation

Delegate these three path-isolated tasks in parallel:

#### Lane A — `pi-plastic` legacy provider removal

Suggested agent: `general`, ordinary implementation reasoning.

Exact scope:

- `pi-plastic/src/legacy-reference-provider.ts`
- `pi-plastic/compatibility/legacy-reference-v1/**`
- `pi-plastic/references/cg-changelog/plastic-workflow.md`
- `pi-plastic/references/cg-review/plastic-workflow.md`
- `pi-plastic/references/cg-vcs-history-analyzer/plastic-backend.md`
- `pi-plastic/references/cg-work/plastic-workflow.md`
- `pi-plastic/extensions/repository-search-provider.ts`
- directly affected `pi-plastic/tests/**`
- `pi-plastic/package.json`, README, changelog, and build/pack configuration only when directly required

Expected handoff:

- changed/deleted paths;
- explanation of retained current repository-search and optional workflow behavior;
- focused tests run and results;
- remaining exact legacy terms;
- blockers or overlapping work.

Acceptance:

- no legacy-reference registry registration or payload remains;
- no unreferenced `references/cg-*` copy remains merely because `pi-package-references` could expose it;
- repository-search provider behavior and optional workflow composition remain covered;
- no current Plastic feature is removed merely because it uses compatibility in a different sense.

#### Lane B — `pi-configurator` migration-behavior sunset analysis and cleanup

Suggested agent: `general`, ordinary implementation reasoning.

This lane must first produce a behavior table and stop for a root/user decision before deleting old-package discovery/removal behavior. Distinguish:

- obsolete alias-collision claims tied to deleted `cg_*` aliases;
- recognition of an installed old package;
- profile-driven removal of that package;
- local-source support used only to install/develop the old package;
- generic object-filter and settings-transaction behavior that merely uses the old name as a fixture.

Exact scope:

- `pi-configurator/catalog/**`
- `pi-configurator/src/**`
- directly affected `pi-configurator/tests/**`
- generated `target/` is evidence/output, not an edit target

Expected handoff:

- catalog/profile/source/UI/test changes;
- distinction between deleted migration fixtures and retained generic source-filter behavior;
- focused Rust validation results;
- remaining exact `pi-compound-game-dev` references and why any are retained.

Acceptance depends on the explicit sunset decision:

- always remove false claims that current modular packages still own conflicting `cg_*` aliases;
- if migration support is declared ended, remove old-package catalog/local-source/profile behavior and replace generic test fixtures with neutral package identities;
- if unmigrated consumers remain supported, preserve only the smallest recognition/removal mechanism, mark it as transitional migration behavior with a stated retirement condition, and remove install/development/parity scaffolding around it;
- tests prove current profile composition and any intentionally retained removal behavior rather than legacy alias parity;
- no hand edits are made to compiled `target/` output.

#### Lane C — `pi-repo-search` parity reframing

Suggested agent: `general` or `scout` followed by root implementation if the change is naming-only.

Exact scope:

- `pi-repo-search/tests/contracts.test.mjs`
- related current contract source only if required to understand the assertion

Expected handoff:

- classification of the test as current behavior versus obsolete parity;
- minimal rename/rewrite or deletion;
- focused test result;
- confirmation that generic policy-directive coverage remains.

Acceptance:

- no test uses the legacy package as an expected-output oracle;
- reusable current conformance and policy behavior remain tested.

### Parallel Wave 2 — Parent documentation and state inventory

Run after Wave 1 handoffs establish which old evidence has any remaining technical dependency. Delegate one bounded documentation lane; do not run another broad package review concurrently.

#### Lane D — Parent artifact pruning proposal and link map

Suggested agent: `scout` for read-only classification, with root applying approved deletions and link updates.

Exact scope:

- `.compound-game-dev/**`
- `docs/plans/**`
- `docs/research/**`
- `docs/solutions/**`
- parent `AGENTS.md` and ignore files only for dependency/link analysis

The subagent must not delete files. It returns:

- keep/delete/consolidate classification for each candidate;
- inbound and outbound links for every proposed deletion;
- the smallest retained decision record set;
- generated-state ownership and regeneration evidence;
- uncertain candidates requiring a user decision.

Root application rules:

- delete exact maps, prototypes, one-time package-set manifests, and phase diagnostics after links are redirected or removed;
- preserve the completed decomposition plan or replace it with a concise decision record before deleting source evidence;
- retain consumer-facing update guidance only if consumers can still legitimately migrate from the old package;
- do not edit disposable `.pi-project-artifacts` indexes manually; allow canonical artifact tooling to refresh them;
- delete `.compound-game-dev/` only after confirming no current configured workflow consumes it, then add or update an ignore rule if it can be regenerated.

### Root Synthesis and Focused Review

The root orchestrator will:

1. inspect every lane’s exact diff;
2. reject scope creep and restore unrelated changes if the affected owner confirms they were introduced by this task;
3. reconcile cross-package terminology and parent links;
4. perform one focused architecture/safety review only if the combined diff changes a current composition boundary; otherwise rely on root inspection and focused regressions;
5. not request a second broad review without a user checkpoint.

## Detailed Todo Checklist (Historical Execution Plan)

### Phase 0 — Baseline and authority

- [x] Record parent and child repository branches, statuses, and starting SHAs.
- [x] Confirm no overlapping uncommitted edits in `pi-plastic`, `pi-configurator`, or `pi-repo-search`.
- [x] Inventory all exact references to `pi-compound-game-dev`, `legacy-reference-services/v1`, `LegacyReferenceServiceV1`, `legacy-reference-provider`, `legacy-game-dev-alias-owner`, and legacy `cg_*` parity.
- [x] Classify every result using the seven cleanup categories.
- [x] Confirm `pi-compound-game-dev/` remains the sole retained historical source.
- [x] Confirm parent documentation—not child package docs—owns the cleanup plan and private migration history.

### Phase 1 — Parallel package cleanup

- [x] Delegate Lane A: remove `pi-plastic` legacy provider, compatibility payload, and unreferenced current-package `references/cg-*` copies.
- [x] Delegate Lane B: remove `pi-configurator` retired package policy and fixtures.
- [x] Delegate Lane C: reframe `pi-repo-search` current policy coverage.
- [x] Collect bounded handoffs; do not let workers delegate further.
- [x] Inspect each lane diff from its child repository root.
- [x] Resolve any overlap with pre-existing branch work before validation.

### Phase 2 — Package-local validation

- [x] Run focused `pi-plastic` tests for provider registration, optional workflow composition, and package shape.
- [x] Run the normal `pi-plastic` package test command from its manifest root.
- [x] Review `pi-plastic` `npm pack --dry-run` for copied compatibility payloads or provider files.
- [x] Run focused and normal `pi-configurator` Rust tests from its manifest root.
- [x] Confirm no generated `target/` artifacts are treated as source changes.
- [x] Run focused and normal `pi-repo-search` tests from its manifest root.
- [x] Run `git diff --check` in each affected child repository.

### Phase 3 — Documentation and generated-state pruning

- [x] Delegate Lane D read-only classification and link mapping.
- [x] Decide the minimum retained decision set.
- [x] Preserve or author a concise durable decision record before removing detailed evidence.
- [x] Delete obsolete exact compatibility maps and prototypes.
- [x] Delete one-time phase inventories, package-set ledgers, and diagnostic reports that no active workflow references.
- [x] Prune superseded cutover/migration plans whose only purpose was implementation reconstruction.
- [x] Retain consumer migration guides only if they remain operationally useful; otherwise remove them and repair links.
- [x] Confirm whether the workspace's `.compound-game-dev/` has any current owner or consumer.
- [x] Preserve the current `pi-project-artifacts` safety contract that ignores and leaves legacy consumer caches untouched.
- [x] Delete only this workspace's stale `.compound-game-dev/` state; no ignore-rule change was needed because no current workflow regenerates it.
- [x] Refresh derived project-artifact indexes through the canonical service; do not hand-edit `.pi-project-artifacts/**`.
- [x] Validate all remaining Markdown links affected by deletions or consolidation.

### Phase 4 — Cross-workspace negative checks

- [x] Scan current package runtime, tests, scripts, manifests, and public package docs for forbidden legacy machinery.
- [x] Confirm no current package imports, reads, or packs files from sibling `pi-compound-game-dev/`.
- [x] Confirm no active catalog/profile installs, develops, detects, or removes `@aefree/pi-compound-game-dev`; migration support was explicitly retired.
- [x] Confirm no `legacy-reference-services/v1` provider or payload remains outside the retained original repository and intentionally retained historical prose.
- [x] Confirm remaining “legacy,” “compatibility,” “migration,” and “parity” matches belong to unrelated current features or concise historical decisions.
- [x] Confirm package tarballs contain no deleted payload, registry, map, prototype, or migration fixture.

### Phase 5 — Completion and handoff

- [x] Summarize deleted files and approximate size reduction by category.
- [x] List retained historical artifacts and justify each one.
- [x] Record package test, pack, link, and negative-scan evidence.
- [x] Report intentional skips and unresolved user decisions.
- [x] Keep changes under `## Unreleased`; do not bump versions.
- [x] Commit only after explicit authorization; do not push, publish, archive, or mutate trackers.

### Execution evidence

- Package commits: `pi-plastic` `9f38e19`, `pi-configurator` `dac452d`, and `pi-repo-search` `e6e821e`.
- Parent cleanup commit before final checklist reconciliation: `0355a86`.
- Removed approximately 4,800 lines across package payload/provider code and about 3,100 lines of parent migration maps, prototypes, inventories, and reports; `.compound-game-dev/` was also removed.
- Retained: the unchanged `pi-compound-game-dev/` repository as the source baseline, ADR 0007 as retirement authority, the completed decomposition plan as architectural history, and consumer update guides as explicit manual migration instructions.
- Validation: package test suites, focused provider/catalog/contract tests, package dry runs, `git diff --check`, Markdown link reconciliation, refreshed artifact index, and bounded exact-term scans passed.
- Intentional skips: no release, publication, push, version bump, tracker mutation, or real consumer-project migration. No unresolved cleanup decision remains.

## Validation Commands and Evidence

Use package-native scripts discovered from each manifest rather than assuming exact commands. At minimum, collect:

```text
pi-plastic: npm test; npm pack --dry-run; git diff --check
pi-configurator: cargo test (or package-declared equivalent); git diff --check
pi-repo-search: npm test; npm pack --dry-run; git diff --check
parent: link check; bounded negative scan; git diff --check
```

Negative scans must exclude:

- the retained `pi-compound-game-dev/` source repository;
- `.git/`, `node_modules/`, build outputs, worktrees, and disposable `.pi-project-artifacts/` indexes;
- historical prose intentionally retained as a concise decision record.

A zero-result scan is not required for generic words. Exact forbidden runtime terms should reach zero in current package source/test/build roots:

```text
@aefree/pi-game-dev/legacy-reference-services/v1
LegacyReferenceServiceV1
registerPlasticLegacyReferencesV1
compatibility/legacy-reference-v1
legacy-game-dev-alias-owner
```

`pi-compound-game-dev` may remain only in the original repository, retained decision/history prose, and any still-approved consumer migration guide. It must not remain in active package catalogs, runtime code, package tests, pack manifests, or generated compatibility fixtures.

## Completion Criteria

The cleanup is complete when:

1. `pi-compound-game-dev/` is the only source-level historical baseline.
2. No current package registers, packages, or tests a legacy-reference service or copied old payload.
3. `pi-configurator` no longer enforces retired alias conflicts; old-package recognition/removal remains only if explicitly retained as supported consumer-migration behavior.
4. Current generic behavior remains covered without legacy parity framing.
5. Parent migration data is reduced to a small durable decision/history set with valid links.
6. Generated `.compound-game-dev/` state is gone or explicitly justified as current and owned.
7. Package reference directories contain only resources with an explicit current consumer; potential readability through `pi-package-references` is not sufficient retention evidence.
8. All affected package tests, pack reviews, link checks, and bounded negative scans pass.
9. No versions, releases, remotes, or trackers were changed.

## Rollback

Each child repository is independent. Before edits, retain its starting SHA. If a package cleanup breaks a current contract, revert only that child repository’s task changes and investigate the current requirement; do not restore copied legacy payloads as a shortcut.

For parent documentation deletions, rely on the parent repository history and the recorded pre-cleanup SHA. Restore a deleted artifact only when it remains an active source of truth, not merely because a stale link was easier to preserve than repair.
