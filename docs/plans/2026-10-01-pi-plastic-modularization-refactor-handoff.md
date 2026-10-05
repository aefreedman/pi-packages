---
title: "Pi Plastic modularization refactor handoff"
status: complete
tags:
  - pi-plastic
  - modularization
  - refactor
packages:
  - pi-plastic
---
# Pi Plastic modularization refactor handoff

Implemented phase 4 integration only, preserving all committed extractions. Branch `refactor/plastic-modularization`; baseline `d0dc111`; exact final HEAD `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`. Child checkout is clean and committed, with no staged files. Package remains 0.7.6. No pushes, release, publication, installed-package updates, live cm, provider/network smoke, paid evals, or user-workspace mutations.

Parent acceptance: implementation complete. The independent architecture/safety review found no issues (OK with notes). Parent reran final offline validation successfully. Implementation remains on the feature branch; no merge or push performed.

## Exact commits, oldest first

1. `c495a963ae2da5d92bc0dfaa36544f8abee9c2ac` — Pi development/eval baseline 0.99.2 maintenance.
2. `fee36788f670dd6ad94df8f0b7c0621421af1806` — shared execution owners.
3. `fc62d333f989e9896850866c2eefe7240cf231f9` — registered surface characterization.
4. `2019a9f1317c966fb3c624c580980e48298927fd` — shared domain observations and initial layering checks.
5. `44c548e579e5ebdf2f04a2a18ec266a67a1332a6` — asynchronous concurrent/nested scope coverage.
6. `ea21fff223dbbeef959be51f4115268505e1a255` — status observations and small/query operations.
7. `021e61eaaf5d6bfe901ca1c197a93dec86b45049` — checkin/switch/diff/patch owners.
8. `f0b85d36794b57967ed706622fc6ed1f123663e9` — merge/closeout and explicit facade.
9. `301b8d2f5c7b1d8c077790f7788276973d9eeaef` — Pi adapters with explicit canonical root ownership.
10. `665a428414366d147c9c4699f6da5c498c2d4349` — final runtime boundary/ownership/registry and inferred-type acceptance; Unreleased consolidation.
11. `eaf6a74c03ff8f9336a96c42a7b7501920045013` — restore whole-source forbidden-command safety coverage after extraction.
12. `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1` — remove nine extraction-only EOF blank lines, with no runtime changes.

## Integration changes

- `tests/plastic-module-boundaries.test.ts`: deterministically inventories all 44 authored runtime TS owners, including retained helpers, root and extensions. Checks local resolution and cycles across the entire graph, no internal facade imports, layer constraints, one-way closeout composition, single context owner (two storage instances), single CLI cache/in-flight owner, presentation's dedicated metadata dependency, helper-provenance prohibition, canonical root wiring, explicit registry/loading parity and hidden workspaceCreate. Includes static, side-effect, re-export and literal dynamic/type import forms.
- `tests/types/tool-definition.test.ts`: retains all existing argument-inference assertions; adds direct owner/facade/registry type equality and discriminated internal status-observation narrowing checks.
- `tests/plastic-tool-validation.ts`: final baseline-to-HEAD review identified forbidden-command assertions applied to only eight operation owners after migration. Expanded the unchanged forbidden patterns to every source TS file, retaining coverage for small queries and shared helpers rather than weakening the original whole-core invariant.
- `CHANGELOG.md`: consolidates extraction notes under Unreleased; historical entries and existing unrelated Unreleased fix preserved.
- Nine execution/domain files: whitespace-only EOF cleanup after baseline-to-final `git diff --check` identified inherited extra blank lines.
- Manifest wiring already runs the boundary suite through `npm test`, and pretest typecheck includes `tests/types/**/*.ts`; no redundant package script change was necessary.

## Final source/module destination map

| Baseline responsibility | Final owner(s) |
|---|---|
| Manifest entry and canonical source identity | `index.ts` (12-line wiring, own `import.meta.url` passed explicitly) |
| Existing core tools/helpers/test seams | `src/plastic-core.ts` (14-line explicit export-only facade) |
| Abort and injected process scopes | `src/execution/context.ts` |
| Executable policy, subprocess lifecycle, streams, timeout/kill cleanup | `src/execution/process.ts` |
| Blocked cm commands, raw/text execution, line normalization | `src/execution/cm.ts` |
| CLI metadata cache and in-flight version lookup | `src/execution/cli-version.ts` |
| Existing process test internals | `src/execution/test-seams.ts` |
| Path scope/physical identity and fallback paths | `src/domain/paths.ts` |
| Pending/status records, parsing, summaries, private policy, scope selection | `src/domain/pending.ts` |
| Branch identity/create targets/current/parent/recent queries | `src/domain/branches.ts` |
| Revision validation, repository/xlink pending base resolution | `src/domain/revisions.ts` |
| Workspace/server merge parsing and uncertainty/error classification | `src/domain/merge-output.ts` |
| Status command observation assembly and tool | `src/operations/status.ts` |
| Shared operation workdir schema | `src/operations/arguments.ts` |
| Update/add/undo/delete-change resolution/workspace create and list | `src/operations/workspace.ts` (workspaceCreate remains unregistered) |
| Branch tools, shelvesets, reviews | `src/operations/branches.ts`, `shelvesets.ts`, `reviews.ts` |
| Checkin and pending-change switching | `src/operations/checkin.ts`, `switch.ts` |
| Diff tools, workspace review, base materialization orchestration | `src/operations/diff.ts` |
| Patch backend/probe, repository qualification, exclusive staging/publication | `src/operations/patch.ts` |
| Workspace merge/finalization | `src/operations/merge.ts` |
| Bounded workspace-free server merge | `src/operations/server-merge.ts` |
| One-way switch/update/merge/checkin closeout composition | `src/operations/closeout.ts` |
| Binary checks, bounded text diff, ASCII temps/cleanup | `src/diff/text.ts` |
| Existing text/fenced JSON/version metadata/status/server merge envelopes | `src/presentation/results.ts` |
| Per-file/workspace bounded diff presentation | `src/presentation/diff-results.ts` |
| Aliases and copied argument normalization | `src/pi/arguments.ts` |
| TypeBox schema conversion | `src/pi/schemas.ts` |
| Ordered inferred tool mapping validated against loading catalogue | `src/pi/tool-registry.ts` |
| Pi execution/render/registration/loading lifecycle | `src/pi/register.ts` |
| UI-only once-per-runtime capability notifier | `src/pi/capability-diagnostics.ts` |
| Retained existing focused owners | `src/tool-definition.ts`, `plastic-workspace.ts`, `plastic-renderers.ts`, `plastic-tool-loading.ts`, discovery/guard owners and all five extension paths unchanged |

## Validation and evidence

All commands ran offline from this child package's manifest root. Log filenames below identify local temporary validation evidence; they are not shipped package artifacts.

- `npx --no-install tsx tests/plastic-module-boundaries.test.ts`: passed, 44 owners; `pi-plastic-integration-boundaries.log`.
- `npm test`: passed after each coherent integration correction; final exact source tree passed manifest pretest/typecheck and all 25 offline suites. Final log `pi-plastic-integration-final-test.log`. Existing concurrency/process cleanup, machine status/path/checkin, branch/workspace, diff/xlink/patch, merge/mutation, loading/restoration, renderer, diagnostics, discovery, packed-owner and safety coverage retained.
- `npm pack --dry-run --json`: passed after the final commit; inventory `pi-plastic-integration-pack.json`, stderr `pi-plastic-integration-pack.log`.
- Node inventory assertions: passed, 60 packed files, all 44 runtime TS sources included; no tests/evals/dependency trees/generated outputs/logs/archives shipped. Reviewed full list in `pi-plastic-integration-inventory.log`.
- Mechanical Node complete-definition comparison against baseline: all 31 definitions retained, 30 tool bodies byte-identical; only status delegates assembly/presentation. `pi-plastic-integration-body-comparison.log`.
- Manual original-status review against `operations/status.ts` and `presentation/results.ts`: same schemas/defaults, command order/arguments, raw/text behavior, full pending summary before slicing, count/omission diagnostics, merge text and fenced JSON/version lookup behavior. Baseline evidence `pi-plastic-integration-status-baseline.log`.
- Baseline-to-HEAD review: intended moves, Pi version maintenance, safety-assertion destinations and wiring/registry substitutions only; no incidental workflow change found. Root/facade diff archived in `pi-plastic-integration-facade-diff.log`; safety/registration/status test diff in `pi-plastic-integration-safety-diff.log`. Existing renderers/loading/workspace/schema helper/extensions remain byte-unchanged. Prior stage's exact adapter comparison is `pi-plastic-stage3-comparison.log`.
- `git diff --check d0dc111 HEAD`: passed after whitespace correction; `pi-plastic-integration-diff-check.log` (empty means success).
- `git status --porcelain`: empty; `pi-plastic-integration-status.log`. Exact full commit inventory: `pi-plastic-integration-commits.log`.
- Explicit-path staging, cached diff checks and all three atomic integration commits passed.

Intermediate checks corrected two test-authoring assumptions: TypeScript 7's installed native package exposes no compiler AST API, so the deterministic source policy uses inspected import syntax instead of that unavailable API; inferred status unions include absent keys as undefined, so negative compile assertions test improper use rather than mere property access. No dependency or runtime changes were made for these corrections. Full-range whitespace checking also caught nine prior extraction EOF blank lines, fixed in the final style commit.

## Limitations and deferred work

- No live SCM or provider validation was authorized or performed. Pack inventory proves dependency inclusion, not new end-to-end consumer execution; the existing deterministic packed-copy owner test passes.
- Native text-diff availability remains the existing offline-suite environment requirement; tests passed with this environment's backend.
- Boundary checks are deterministic source-policy checks for current source syntax, not a general TypeScript resolver. Unusual future import aliases/syntax would require updating the check; current static/dynamic local imports are covered.
- Internal observations are not public DTOs. JSON remains formatted string content with fenced JSON, not Pi structuredContent. No schemas, new limits, semantic error mapping, retries, cm policy changes or tool exposure were introduced.
- Deferred structured-output pilot should consume `assembleStatusObservation`, `StatusObservationOptions` and inferred `StatusObservation` from `src/operations/status.ts`, project and validate its own separately approved DTO before presentation, and preserve the assembly's absence of version lookup. Do not parse rendered output to recover observations.
- This refactor is accepted as completed implementation. The separate structured-output pilot remains deferred and requires its own authorization.

## Subsequent authorized live sandbox validation

After offline acceptance, the user made a dedicated Plastic sandbox available for live testing. Read-only checks exercised the refactored package through its registered-tool harness; no workspace switching or repository mutations were performed.

- Existing `npm run test:live` reached its branch prerequisite and failed because it requires `/main`, while the sandbox was loaded on `/main/p3-contract-base/p3-conflict-target`. Status and no-merge prerequisites passed. Log: `pi-plastic-modularization-live-smoke.log`.
- A separate temporary current-branch check passed: current branch identification; existence of both current branch and `/main`; machine-readable status with zero pending/returned/omitted items; standard status without merge-in-progress hints. Log: `pi-plastic-modularization-live-current-branch-script.log`.
- Temporary harness setup required a Windows file URL import and correcting a test assumption: machine-readable status intentionally lacks the standard status mergeState field. Neither correction changed package source. An earlier inline invocation produced no evidence and is not counted as a passing test.
- Child Git checkout remained clean at the accepted HEAD. At this first read-only gate, mutating branch/merge/checkin tests and new packed-consumer execution were unperformed; the later branch-mutation gate is recorded below.

## Subsequent authorized branch-mutation gate

The user explicitly authorized branch switching and use of the dedicated sandbox. A temporary orchestrator loaded the refactored package's registered-tool harness and existing live suites directly.

- Verified clean workspace/no merge in progress; recorded original branch `/main/p3-contract-base/p3-conflict-target`.
- `plastic_switchBranch` switched the sandbox to `/main` with `pendingChanges=cancel`; verified actual branch after switching.
- Existing `tests/plastic-live-smoke.test.ts` passed on `/main`.
- Existing `tests/plastic-branch-create-live.test.ts` passed: hierarchical parent creation, explicit non-loaded parent child creation, top-level creation guard, unchanged loaded branch, and deletion/absence of temporary test branches.
- Restored the original branch using `plastic_switchBranch`; final status clean with no merge in progress.
- Command: local `tsx` execution of temporary `pi-plastic-modularization-live-suites.mts`; exit 0. Evidence: `pi-plastic-modularization-live-suites.log`, with explicit PASS lines from both suites, switch, cleanup, restoration, and final cleanliness checks.
- No package source changes or additional commits were needed. Child Git checkout remains clean at `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`. Live merge/checkin trials and new packed-consumer execution remain unperformed.

## Local integration

Following explicit user authorization to merge, `main` was verified as an ancestor of `refactor/plastic-modularization` with a clean package checkout. `git switch main` and `git merge --ff-only refactor/plastic-modularization` completed successfully.

- `main` and the retained feature branch both resolve to `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`.
- Checkout is clean on `main`; integrated tree is exactly the previously validated/reviewed tree, with all 12 atomic commits preserved.
- No push, release, branch deletion, or additional runtime changes performed. Earlier acceptance sections below describe the pre-integration state.

## Independent review and parent acceptance

- Reviewed baseline `d0dc111` through final HEAD `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`; no issues found; verdict **OK with notes**.
- Review independently verified all 39 core exports, 243 unchanged declarations out of 244 (status intentionally decomposed), singular async context/version-cache ownership, acyclic imports across 44 runtime owners, canonical root provenance, and unchanged tool registration/lifecycle.
- Review limitation: committed lockfile delta was excluded from its diff artifact. Parent reviewed that complete delta separately: Pi package pins and corresponding dependency/resolution metadata advance from 0.99.1 to 0.99.2; no unrelated dependency change found.
- Parent final exact-HEAD `npm test`, `npm pack --dry-run --json`, and `git diff --check d0dc111 HEAD` all passed. Evidence: `pi-plastic-parent-final-test.log`, `pi-plastic-parent-final-pack.json`, `pi-plastic-parent-final-pack.log`.
- Final package checkout clean on `refactor/plastic-modularization`. All five delegated stages terminal. No live SCM trial, release, package version bump, push, or integration into main performed.
