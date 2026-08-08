---
title: "Coordinate July 26-27 Package Implementation"
status: "done"
packages: []
tags:
  - "standard"
---
# Coordinate July 26-27 Package Implementation

## Purpose

Coordinate implementation of the four ready July 26-27 plans without making implementation agents rediscover ownership, reconcile conflicting workflow architectures, or edit the same child repository concurrently. The participating source plans have been updated to encode the decisions in this plan. Those complete source plans—not the wave summaries below—are the implementation instructions and acceptance contracts.

This plan is an orchestration document. It does not replace the acceptance criteria in the participating plans. It authorizes assigned agents to create task branches, make local commits, and safely integrate their completed lane back into the recorded local integration branch in the one repository they own. It does not authorize pushes, releases, publication, version bumps, live Codecks mutations, or changes to historical sessions.

## Scope and Explicit Exclusions

Implement:

1. `docs/plans/2026-07-27-fix-intentional-workflow-trigger-boundary-plan.md`;
2. `docs/plans/2026-07-26-bounded-review-and-validation-workflow-plan.md`;
3. `docs/plans/2026-07-26-fix-pi-codecks-session-reliability-plan.md`;
4. `docs/plans/2026-07-26-feature-pi-session-analysis-diagnostic-quality-plan.md`.

Do not implement the distribution/release cutover plan at `docs/plans/2026-07-26-pi-game-dev-post-implementation-release-cutover-and-migration-plan.md`. Do not reopen the completed Rust configurator feature plan. The `pi-configurator` work below is limited to catalog cleanup required by the trigger-boundary correction; it is not implementation of the completed configurator feature plan.

## Authoritative Plan Execution Rule

The wave and lane text in this coordination plan defines only scheduling, repository ownership, dependencies, and cross-lane gates. It is not a shortened implementation checklist and must never be used instead of the complete source plans.

Before editing, every lane agent must read each authoritative plan assigned below in full, including its purpose, boundaries, design decisions, complete implementation checklist, validation matrix, acceptance criteria, rollout constraints, and references. The agent must execute all applicable requirements from those plans even when a requirement is not repeated in a wave summary. If a wave summary and a source plan appear inconsistent, stop and ask the coordinator to reconcile the documents; do not silently prefer the summary.

| Lane | Complete authoritative plan requirements |
|---|---|
| W1 `pi-workflow` | Read both `docs/plans/2026-07-27-fix-intentional-workflow-trigger-boundary-plan.md` and `docs/plans/2026-07-26-bounded-review-and-validation-workflow-plan.md` in full; execute all `pi-workflow`-applicable phases and acceptance criteria as one rewrite. |
| W2 `pi-game-dev` | Read `docs/plans/2026-07-27-fix-intentional-workflow-trigger-boundary-plan.md` in full; execute every `pi-game-dev`-applicable requirement, test, documentation update, and acceptance criterion. |
| C `pi-codecks` | Read `docs/plans/2026-07-26-fix-pi-codecks-session-reliability-plan.md` in full; execute its complete ordered checklist and validation matrix. |
| S `pi-extras` | Read `docs/plans/2026-07-26-feature-pi-session-analysis-diagnostic-quality-plan.md` in full; execute its complete ordered checklist and validation matrix. |
| W3 `pi-subagents` | Read both workflow plans in full; execute every `pi-subagents`-applicable requirement from the bounded-review plan and trigger-boundary supporting-surface phase. |
| W4 `pi-agents` | Read both workflow plans in full; execute every `pi-agents`-applicable requirement from the bounded-review plan and trigger-boundary supporting-surface phase. |
| W5 `pi-configurator` | Read the trigger-boundary plan in full; execute every `pi-configurator`-applicable catalog, generated-source, test, documentation, and acceptance requirement. |
| P parent | Read the bounded-review plan and this coordination plan in full; execute the complete parent `AGENTS.md` phase and preserve all existing parent constraints. |

Completion is judged against the authoritative source-plan checklists and acceptance criteria, not against whether the shorter wave description was performed.

## Settled Coordination Decisions

- `pi-workflow` prompts, not a workflow skill, own complete workflow activation.
- The bounded-review policy must be incorporated during the prompt-owned `pi-workflow` rewrite. Do not first implement it under `skills/workflow-orchestration/` and then move it.
- The implementation owner of `pi_analyze_session` is `@aefree/pi-extras` in `pi-extras/index.ts`; its package root is `pi-extras/`.
- `pi-codecks` and `pi-extras` are independent implementation lanes. Their final validation meets at a read-only historical/current-state comparison; neither lane waits for the other to begin.
- Each child package is an independent Git repository. One agent owns a child repository at a time unless a later coordinator explicitly establishes disjoint worktrees and file ownership.
- The parent workspace owns only this coordination plan, participating plan maintenance, and the final concise `AGENTS.md` policy. Child repositories must not be staged or committed through the parent.

## Dependency Graph

```text
Workflow contract and prompt-owned rewrite (pi-workflow)
├── bounded delegation alignment (pi-subagents)
├── delivery-aware reviewer alignment (pi-agents)
└── final workflow inventory ─┬─ game-dev removal inventory (pi-game-dev)
                             └─ configurator catalog cleanup (pi-configurator)

Codecks reliability (pi-codecks) ───────────────┐
                                                ├─ final analyzer/current-source comparison
Session diagnostic quality (pi-extras) ─────────┘

All package lanes ── final parent AGENTS.md rule ── integrated validation
```

The `pi-game-dev` removal work can begin in parallel with `pi-workflow`, but `pi-configurator` catalog cleanup must use the final validated resource inventories from both packages.

## Agent and Repository Ownership

| Lane | Repository owner | Source plan responsibility | May begin |
|---|---|---|---|
| W1 | `pi-workflow/` | Trigger-boundary Phases 1-3 plus bounded-review Phase A in one rewrite | Immediately |
| W2 | `pi-game-dev/` | Remove duplicate prompts/skill and update compatibility surfaces | Immediately |
| C | `pi-codecks/` | All Codecks reliability phases | Immediately |
| S | `pi-extras/` | All session-analysis diagnostic phases | Immediately |
| W3 | `pi-subagents/` | Bounded delegation and non-activation policy | After the W1 contract is stable |
| W4 | `pi-agents/` | Delivery-aware bounded reviewer output | After the W1 contract is stable |
| W5 | `pi-configurator/` | Catalog cleanup only | After W1 and W2 inventories are stable |
| P | Parent workspace | Concise `AGENTS.md` rule and integrated evidence | After package behavior is authoritative |

An agent must not edit another lane's repository. Cross-lane findings are reported to the coordinator as exact paths and required contract changes rather than being fixed opportunistically.

## Branch, Integration, and Commit Authorization

Assigned agents may manage a task branch and local integration lifecycle in their exact repository owner from the table above. This includes creating and switching branches, making local commits, fast-forwarding the completed task branch into the recorded local integration branch, and deleting their own task branch only after successful integration. This includes the parent-lane agent when it is assigned the parent documentation and `AGENTS.md` work.

Before editing, each agent must:

1. inspect the repository's current branch, status, applicable instructions, and local branch topology;
2. record an explicit integration branch and its exact starting commit; use the repository's established local base branch rather than assuming it is `main`;
3. preserve unrelated pre-existing changes and stop if they overlap assigned files or prevent safe branch switching;
4. create the task branch from the recorded integration-branch commit inside the assigned repository only.

During implementation, each agent must:

1. keep commits scoped to that repository and the assigned plan phases;
2. run required package-local validation before the completion commit, while allowing coherent intermediate commits when useful;
3. never amend another agent's commits, rebase or rewrite shared history, force-update a branch, push, publish, release, or bump a version under this authorization.

After the lane's authoritative completion gate passes, the same repository owner is authorized and expected to integrate locally:

1. require a clean task-branch worktree and verify the completion commit and evidence;
2. verify the recorded integration branch still points to its recorded starting commit; if it moved, stop for coordinator reconciliation rather than rebasing or improvising a merge;
3. switch to the recorded integration branch and merge the task branch with fast-forward-only semantics;
4. verify the completion commit is reachable from the integration branch and that the repository is clean on that branch;
5. record the integration branch and resulting commit in the status ledger;
6. optionally delete only the now-merged local task branch after reachability is verified.

A non-fast-forward merge, merge conflict, dirty integration branch, moved integration branch, failed completion gate, or unrelated overlapping change blocks automatic integration and must be reported. Agents may not merge another lane's branch, integrate across repository boundaries, or stage a child package as parent-repository content or as a gitlink. Local fast-forward integration does not authorize a remote push.

## Execution Status Ledger

This ledger is the coordination source of truth for implementation and local integration state. Update it after every lane handoff and integration. A checked box means the lane has satisfied all applicable requirements and acceptance criteria in its complete authoritative source plan, completed its package-local gate, and supplied the evidence recorded here; the explicit state separately records whether its completion commit has been integrated into the recorded local integration branch. An unchecked box may be `not started`, `in progress`, or `blocked`; always update the explicit state rather than inferring progress from the checkbox alone.

- [x] **W0 — Coordinator baseline** — **State:** complete. Repository branches, exact starting commits, worktree state, and package-root manifests are recorded below. The parent has known planning-document changes plus a pre-existing excluded-plan modification; child lane agents must not touch or stage parent state.
- [x] **W1 — `pi-workflow` combined workflow-core rewrite** — **State:** complete and locally integrated. Task branch: `fix/prompt-owned-bounded-workflows`; completion commit: `044ccef` (`fix: restore prompt-owned bounded workflows`); integration branch: `main`, fast-forwarded from starting commit `ca00c3c` to `044ccef`; task branch retained for provenance. Evidence: 47/47 package tests passed; focused prompt-contract and activation-routing tests passed; live Pi checks confirmed direct and unmistakable named requests expand canonical prompts while discussion/similarity cases do not; `npm pack --dry-run --json` contained 11 prompts, 26 references, and zero skills; secret scan and `git diff --check` passed. Specialist review found two must-fix contract gaps, both remediated and directly verified. No push, release, publication, or version bump occurred. **Dependency result:** the stable W1 contract unlocks W3 and W4; W5 still waits for W2's validated inventory.
- [ ] **W2 — `pi-game-dev` duplicate workflow-surface removal** — **State:** blocked; clean task branch `fix/remove-duplicate-workflow-surfaces` ends at `7c3524b` (following `0be92ab`) and is not integrated. The stale `plastic_workspaceCreate` inventory expectation was removed in `7c3524b`; its focused packed-install test passes. Full `npm test` now has one external blocker only: frozen `pi-unity@7759c2e` Git blob is LF `d1c0…`, but its clean Windows worktree materializes CRLF `d91a…`, causing the raw-byte frozen-artifact verifier to fail. Do not rewrite W2 fixtures/hashes or frozen bytes to mask it; an externally owned `pi-unity` artifact/EOL remediation is required. Focused structural tests, dry-run pack (41 files; no prompts/skills), diff check, and secret scan passed. Final implementation inventory publishes only extensions.
- [x] **C — `pi-codecks` session reliability** — **State:** complete and locally integrated. Task branch: `fix/session-reliability`; completion/integration commit: `328687f`; integration branch `main` fast-forwarded from `0a419e8`; task branch retained and worktree clean. All reliability matrix rows, `npm test`, pack validation/smoke, dry-run pack (18 intentional files), diff check, and privacy scan passed. One live read-only target check skipped: no explicit safe `CODECKS_TEST_DECK` target. No live mutations, push, release, publication, or version bump.
- [x] **S — `pi-extras` session-analysis diagnostic quality** — **State:** complete and locally integrated. Initial task branch `feature/session-analysis-diagnostic-quality` integrated `64fcecf`; remediation branch `fix/session-analysis-current-source-verification` integrated `047b915` into `main`. Targeted approved-source verification now reports `current_source_confirmed` / `likely_already_fixed` or explicit uncertainty without source-path/content leakage. `npm test`, approved-source behavior test, diff check, dry-run pack (22 files), and privacy scan passed; no-save TypeBox validation left no dependency artifacts. No historical-session mutation, push, release, publication, or version bump.
- [x] **W3 — `pi-subagents` bounded delegation alignment** — **State:** complete and locally integrated. Task branch: `fix/bounded-nonactivating-delegation`; completion/integration commit: `af1ac3b`; integration branch `main` fast-forwarded from `b9ec46a`; worktree clean. Updated non-activation/default-budget guidance, tests, README, and unreleased changelog. `npm test` (8 scripts), dry-run pack (25 files), diff check, and sensitive-content review passed. No blocker.
- [x] **W4 — `pi-agents` delivery-aware reviewer alignment** — **State:** complete and locally integrated. Task branch: `fix/delivery-aware-reviewers`; completion/integration commit: `ab4ed07`; integration branch `main` fast-forwarded from `5e28a15`; worktree clean. Added delivery policy, updated eight reviewer definitions/routing, deterministic scenarios/tests, README, and unreleased changelog. `npm test` (6/6), dry-run pack (29 files), diff check, and sensitive-content scan passed. Live-model reviewer evaluation skipped because no package-local runtime harness exists; no lint/build script exists. No blocker.
- [x] **W5 — `pi-configurator` catalog reconciliation** — **State:** complete and locally integrated at `main@9952f93` from `fix/reconcile-workflow-catalog`. Removed obsolete workflow/game-dev catalog resources, retained canonical `pi-workflow` prompts/tool and compatibility surfaces, and added inventory regression coverage. Full `cargo test --all-targets --all-features`, clippy, and diff checks passed; no push/version/release.
- [x] **P — Parent `AGENTS.md` guidance** — **State:** complete and locally integrated at parent `main@83bd3d4` from `docs/add-parent-bounded-delivery`. Added concise bounded-delivery, checkpoint, manifest-root, and local-integration guidance without changing existing package safety/release/documentation rules.
- [x] **I-C/S — Codecks/analyzer cross-lane comparison** — **State:** complete and passed. Read-only comparison against `pi-extras@047b915` and `pi-codecks@328687f` preserved the historical ranking (bulk schema/preview; search cancellation/fan-out; batch amplification; account-sequence typing; Windows/shell secondary) while S's targeted approved-source verification reported all four Codecks remediation features `current_source_confirmed` / `likely_already_fixed`. Redaction tests omit card bodies, secret/bearer values, and approved-source paths. No live calls/mutations or original private JSONL reanalysis; feature-marker confirmation establishes targeted remediation presence, not proof every historical runtime path is impossible.
- [x] **I-Workflow — Workflow cross-package integration** — **State:** complete. Final checks confirmed W1 canonical activation prompts/no skill, W2 no active game-dev generic prompts/skill, W3 non-activating bounded delegation, W4 delivery dispositions, W5 catalog alignment, and parent guidance. Post-fix `pi-game-dev` `npm test` passed 19/19; `pi-configurator` full Cargo tests passed. Frozen compatibility EOL remediation is integrated in `pi-unity@3eb703a`, `pi-codecks@841e354`, and `pi-agents@f751cfa`.
- [x] **Final coordination report** — **State:** complete. All required lanes and integration gates passed; excluded distribution/release/push/publication work remains excluded.

### Recorded W0 baselines

| Scope | Integration baseline | Worktree | Command root manifest | Readiness note |
|---|---|---|---|---|
| Parent coordination workspace | `main@0100f73` | Known modified source plans, untracked coordination plan, and pre-existing excluded distribution-plan modification | none; coordination root | Preserve exact parent state; child agents must not stage here. |
| W1 `pi-workflow/` | `main@044ccef` | clean | `package.json` | Complete and integrated; task branch retained. |
| W2 `pi-game-dev/` | `main@919df9e` | clean | `package.json` | Ready. |
| C `pi-codecks/` | `main@0a419e8` | clean | `package.json` | Ready. |
| S `pi-extras/` | `main@a2601a1` | clean | `package.json` | Ready. |
| W3 `pi-subagents/` | `main@b9ec46a` | clean | `package.json` | Ready after W1; prerequisite satisfied. |
| W4 `pi-agents/` | `main@5e28a15` | clean | `package.json` | Ready after W1; prerequisite satisfied. |
| W5 `pi-configurator/` | `main@ce85379` | clean | `Cargo.toml` | Repository-ready but dependency-blocked on W2 inventory. |

When a lane starts, set its state to `in progress` and add the assigned owner or agent identifier. If it stops, set `blocked` and record the exact unmet dependency or failure. Do not check a lane merely because its wave summary was performed; authoritative source-plan completion remains required.

## Execution Waves

The descriptions in this section are sequencing summaries only. They identify when work starts and how lanes interact; they do not narrow, replace, or restate the authoritative source-plan implementation requirements above.

### Wave 0 — Coordinator baseline

Before delegation:

1. Record `git status --short --branch`, local branch topology, the intended integration branch, and its exact starting commit separately for every participating child repository and the parent.
2. Confirm each child package command is run from the package root containing its actual manifest: `package.json` for npm packages or `Cargo.toml` for `pi-configurator`; never assume the coordination root is a package command root.
3. Preserve unrelated pre-existing changes. In particular, do not edit or stage the excluded distribution plan.
4. Assign one lane owner per child repository and provide that owner the complete authoritative plan file or files listed in the Authoritative Plan Execution Rule, this coordination plan, and the exact package root. Instruct the owner to read every assigned plan completely before editing.
5. State that implementation uses bounded Default review behavior unless the user separately requests Thorough review.
6. Authorize each lane owner to manage its repository-local task branch, local commits, and safe fast-forward integration under the Branch, Integration, and Commit Authorization above.

### Wave 1 — Start four independent lanes

Run W1, W2, C, and S in parallel.

#### W1: Combined workflow-core rewrite

Within `pi-workflow`, use this order:

1. Add activation-contract and bounded-review scenario tests.
2. Rewrite canonical prompts once so they contain both intentional activation guards and the applicable Fast/Default/Thorough stopping policy.
3. Remove the model-invokable workflow skill and relocate only supporting, non-activating references.
4. Clarify that `workflow_preflight` supports an already requested workflow and cannot initiate one.
5. Update README, changelog, package shape, and packed inventory.
6. Run the complete `pi-workflow` validation matrix.

Do not split trigger-boundary and bounded-review work into separate sequential rewrites of the same prompt files.

#### W2: Remove duplicate game-development workflow surfaces

Within `pi-game-dev`, remove active `/cg-*` prompts and `game-dev-workflows`, preserve only required frozen compatibility data, update cutover diagnostics and package tests, and produce a final resource inventory for W5. Do not recreate aliases under new names.

#### C: Codecks reliability

Within `pi-codecks`, implement strict schemas and shared preview/apply normalization before scan, cancellation, identifier, presentation, and batch-capability work. Keep one owner because the phases converge on `src/codecks-core.ts`. Use credential-free tests; no live tracker mutation is authorized.

#### S: Session diagnostic quality

Within `pi-extras`, implement typed extraction and redaction before incident correlation, ranking, efficiency metrics, mode comparison, and report UX. Use synthetic or redacted fixtures. Historical session content remains untrusted read-only evidence.

### Wave 2 — Align dependent workflow packages

After W1 produces a stable prompt/review contract, run W3 and W4 in parallel:

- W3 updates `pi-subagents` without granting delegation guidance workflow-activation authority.
- W4 updates `pi-agents` with severity plus delivery disposition and bounded stop reasons.

W1 owns lifecycle and activation semantics; W3 and W4 consume that contract and must not introduce alternate workflow entry points.

### Wave 3 — Reconcile the catalog

After W1 and W2 resource inventories pass their structural tests, update `pi-configurator` once:

- remove `workflow-orchestration`;
- remove `game-dev-workflows`;
- remove active `pi-game-dev` `/cg-*` prompts;
- retain canonical `pi-workflow` prompts and `workflow_preflight`;
- update generation sources before derived catalog output where applicable;
- run catalog and package tests.

Do not change unrelated configurator behavior from the completed Rust configurator plan.

### Wave 4 — Package-local completion gates

Before claiming completion, each lane must re-check every applicable checkbox, validation requirement, and acceptance criterion in its complete authoritative source plan or plans. The items below are additional coordination evidence, not a replacement completion checklist.

Each lane must independently provide:

- changed-file summary;
- focused regression evidence;
- one final complete package validation pass;
- `## Unreleased` changelog entry where the source plan requires one;
- no package version change;
- secret/sensitive-content review;
- `npm pack --dry-run --json` review when required by the source plan;
- explicit list of checks not performed.

A failed infrastructure command is inspected once and retried only with a new hypothesis. Default mode does not commission a fresh broad review after accepted findings are directly verified.

### Wave 5 — Cross-lane integration

After C and S are complete:

1. Re-run the analyzer against the two named local source sessions without modifying them.
2. Verify the required historical Codecks incidents are still detected and ranked above generic environment noise.
3. Classify current state using the completed `pi-codecks` source rather than treating historical defects as automatically current.
4. Verify redaction prevents full card bodies, credentials, and unrelated session text from entering fixtures or reports.

After W1-W5 are complete:

1. Verify installed resource inventories expose only canonical prompt-owned workflows.
2. Verify ordinary prose, quotations, examples, and explanation requests do not activate packaged workflows.
3. Verify explicit prompt invocation does activate the intended workflow.
4. Verify Default review performs at most one justified specialist review and no recursive broad re-review.
5. Verify `pi-game-dev` contributes no generic workflow prompts or broad workflow skill.
6. Verify the configurator catalog matches the validated package inventories.

### Wave 6 — Parent guidance and completion report

Update the parent `AGENTS.md` only after package behavior is authoritative. Add a concise bounded-delivery and scope-expansion checkpoint rule without duplicating package policy. Preserve all existing repository, release, documentation-placement, and package-safety instructions.

The coordinator then reports completed lanes, task branches, integration branches, resulting commit hashes, package-local validation, cross-package evidence, deferred follow-ups, and excluded work. Do not claim the distribution plan, release preparation, pushes, or publication were completed.

## Delegation Brief Template

Each implementation agent should receive:

- **Repository:** one exact child package root.
- **Plans:** the complete authoritative plan file or files from the lane mapping above. The brief must explicitly instruct the agent to read them in full and treat wave text as scheduling context only, never as the implementation checklist.
- **Coordination constraints:** this plan's lane, prerequisites, forbidden repositories, and completion gate.
- **Mutation boundary:** workspace edits, repository-local task-branch management, local commits, and verified fast-forward-only integration into the recorded local integration branch are authorized; pushes, releases, publication, version bumps, live tracker mutation, history rewriting, and cross-repository VCS operations are not.
- **Validation:** every applicable source-plan validation requirement, plus focused checks during implementation and one final package pass.
- **Stop rule:** report cross-repository needs to the coordinator; do not edit another lane.
- **Output:** changed files, behavior implemented, tests run, pack result where applicable, unresolved risks, and checks skipped.

## Merge and Conflict Policy

- Do not run two agents in the same child repository concurrently by default.
- Do not have a later lane rewrite files owned by an earlier lane merely to restyle them.
- If W3 or W4 finds the W1 contract insufficient, stop and return a concrete contract gap; W1 decides the lifecycle wording.
- If W5 detects inventory disagreement, package manifests and passing package-shape tests are authoritative over stale catalog assumptions.
- If S detects a current Codecks concern outside C's acceptance criteria, record it as a follow-up rather than silently expanding C.
- Preserve unrelated working-tree changes and never stage across repository boundaries.

## Acceptance Criteria

- All four participating plans have explicit owners, ordering, and cross-plan dependencies.
- Every wave and delegation brief identifies the complete authoritative source plan or plans; wave summaries cannot substitute for their checklists, validation matrices, or acceptance criteria.
- No implementation agent needs to decide whether bounded review belongs in the soon-to-be-deleted workflow skill.
- `pi_analyze_session` ownership is resolved to `pi-extras/` before implementation.
- `pi-workflow`, `pi-codecks`, `pi-extras`, and `pi-game-dev` can begin as independent lanes.
- `pi-subagents` and `pi-agents` begin only after the workflow contract stabilizes.
- `pi-configurator` is updated once against final validated resource inventories.
- No child repository has concurrent uncoordinated owners.
- Package-local tests and manifest-appropriate pack/build checks run from the actual child package roots (`package.json` or `Cargo.toml` as applicable).
- Final integration validates both workflow activation boundaries and Codecks/analyzer behavior.
- The distribution plan and completed Rust configurator plan remain outside implementation scope.
- Agents may manage repository-local task branches and local commits only in their assigned repository, then fast-forward completed work into the recorded local integration branch and report both branch names and resulting commit hashes.
- No push, non-fast-forward merge, cross-lane merge, release, publication, version bump, live tracker mutation, historical-session mutation, or history rewrite occurs without separate authorization.
