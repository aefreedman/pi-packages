---
title: "Unify Unity Test Execution and Adopt Current CLI/Pipeline Capabilities"
status: "done"
packages:
  - "pi-unity"
tags:
  - "feature"
  - "unity"
  - "testing"
---
# Unify Unity Test Execution and Adopt Current CLI/Pipeline Capabilities

## Purpose

Replace `pi-unity`'s mechanism-oriented test surfaces with one intent-oriented `unity_run_tests` tool.

Today agents must choose among:

- `unity_pipeline_run_tests`;
- `unity_run_test_batch`;
- direct guidance to run `unity test`;
- the generic `unity_launch_batchmode` escape hatch.

That grouping reflects the order in which capabilities were added rather than the user's intent. It also embeds an incorrect assumption that connected Pipeline tests cannot produce artifacts.

The target design exposes one public test workflow and keeps execution mechanisms internal:

1. **Connected** — reuse an already-open exact-copy Editor through `com.unity.pipeline`.
2. **Isolated** — start a separate headless Editor, preferably through `unity test`.
3. **Raw batchmode** — retain `unity_launch_batchmode` only as a low-level non-test escape hatch.

The package chooses or validates the mechanism before dispatch, preserves exact-copy and lifecycle safety, and never silently switches after an uncertain operation.

Implementation will use subagents in bounded isolated worktrees. The coordinating agent owns this plan, integration decisions, checklist updates, and final validation.

## Authorization and Repository State

- Workspace plan: `docs/plans/2026-08-26-feature-unity-cli-test-handling-plan.md`.
- Implementation repository: `pi-unity/`.
- Prepared task branch: `feature/unity-cli-test-handling`.
- This plan is ready for implementation but does not authorize a version bump, push, release, publication, or changes outside `pi-unity` except coordinator-owned plan tracking.
- Live Unity launches or test runs remain separately authorized operations; deterministic package tests do not require a live project.

## Verified Baseline

Verified on 2026-08-26.

### Unity CLI

- Installed CLI: `1.0.0-beta.6`.
- Latest beta reported by `unity upgrade --check --channel beta`: `1.0.0-beta.6`.
- `unity test` supports:
  - EditMode/PlayMode selection;
  - one test filter;
  - NUnit and JUnit reports;
  - deterministic sharding from an NUnit inventory;
  - selective retries with flaky-test metadata;
  - rerunning failures from a previous report;
  - coverage collection;
  - editor/version/path and timeout controls.
- Stable failure distinctions include:
  - exit `8` / `TESTS_FAILED` for a completed run with failing tests;
  - exit `6` / `TEST_RUN_ERROR` for a run without a test verdict;
  - `TEST_TIMED_OUT` for timeout.
- Empty shards and reruns with no prior failures can succeed without launching an Editor.
- Retry runs preserve the original failing report, create per-attempt reports, and create a retries JSON sidecar.
- Headless Editors started by `unity test` are now visible to `unity status`, `unity pipeline list`, and related discovery.

### Pipeline 0.5

Verified from the public `com.unity.pipeline@0.5.0-exp.1` package source.

`run_tests` supports:

- mode: editor, playmode, or all;
- filter text;
- filter type: test name, assembly, or category;
- explicit-test inclusion;
- synchronous or asynchronous execution;
- command timeout.

Connected execution produces complete structured result evidence:

- summary counts;
- full per-test names;
- status;
- duration;
- failure message;
- stack trace;
- mode and applied filter;
- execution timestamp.

Asynchronous results are written to `Temp/pipeline_test_status.json` and returned through `test_status`. This file is an ephemeral Pipeline status artifact: it is replaced or removed by later runs and should not be treated as durable package output.

Pipeline 0.5 also provides detached jobs retained for one hour / the latest 100 jobs, but jobs do not survive domain reload. They cannot replace the existing async/status flow for PlayMode tests.

Pipeline does not currently accept an NUnit/JUnit output path. That is a report-format limitation, not absence of test-result artifacts. `pi-unity` can persist the complete connected result without returning every passing record to model context.

### Current pi-unity

- `unity_pipeline_run_tests` owns connected testing and intentionally discards passing records.
- `unity_run_test_batch` owns generated NUnit/log paths but routes its Unity CLI backend through `unity run ... -- -runTests`, not `unity test`.
- `unity_launch_batchmode` can also run raw `-runTests` arguments.
- Skills and tool prompts ask agents to understand and select among these mechanisms.
- Documentation says standalone `unity test` is preferred while the typed test tool does not use it.
- Connected artifact limitations are overstated in `README.md`, tool prompts, and `skills/unity-pipeline-workflows/SKILL.md`.

## Design Principles

1. **One intent, one public tool.** Running Unity tests is one user intent even when execution backends differ.
2. **Mechanisms stay internal.** Pipeline commands, `unity test`, and direct Editor flags are implementation details surfaced only in diagnostics.
3. **Artifact handling is route-independent.** Every successful test execution can produce a durable normalized artifact; backend-native reports may also be retained.
4. **Compact model output is not artifact deletion.** Passing records can be omitted from tool content while being persisted safely on disk.
5. **Capability-driven routing.** Route by project state and requested features, not by outdated assumptions about Pipeline.
6. **No uncertain fallback.** Once dispatch may have happened, timeout/malformed output never triggers another backend automatically.
7. **No hidden lifecycle mutation.** An already-open Editor is not closed merely because an isolated backend supports more options.
8. **Strict evidence.** Exit 0 alone is never a passing test verdict.

## Target Public Surface

### Add `unity_run_tests`

Proposed contract:

```ts
{
  path?: string;
  testPlatform: "EditMode" | "PlayMode";

  testFilters?: string[];
  testCategories?: string[];

  execution?: "auto" | "connected" | "isolated";
  isolatedLauncher?: "auto" | "unity-cli" | "editor-executable";

  retries?: number;
  rerunFailed?: boolean;
  shard?: string;
  shardInventoryPath?: string;

  reportFormats?: Array<"json" | "nunit" | "junit">;
  coverage?: boolean;
  coverageOptions?: string;

  useGraphics?: boolean;
  timeoutSeconds?: number;
  closeBlockingUnityProcess?: boolean;
}
```

Defaults:

- `execution: "auto"`;
- `isolatedLauncher: "auto"`;
- `retries: 0`;
- `rerunFailed: false`;
- `reportFormats: ["json"]` for connected execution and `["json", "nunit"]` for isolated execution;
- `coverage: false`;
- `useGraphics: false`.

The final schema may use singular enums instead of arrays if TypeBox/tool ergonomics are materially clearer, but the observable capability matrix and artifact guarantees must remain the same.

### Remove ordinary test routing from old surfaces

- Remove `unity_pipeline_run_tests` from the registered public tool set.
- Remove `unity_run_test_batch` from the registered public tool set.
- Do not present the removed names as normal compatibility aliases because visible aliases preserve the same agent confusion.
- Record both removals and the replacement in `CHANGELOG.md` under `## Unreleased`.
- Update package tests that freeze registration names.
- Retain internal connected and isolated executors as implementation modules; only public grouping changes.

Because `pi-unity` is pre-1.0, this plan accepts the breaking tool-name cleanup in the same unreleased feature slice. If implementation discovers a real external compatibility contract requiring aliases, stop for a decision rather than keeping visible aliases by default.

### Keep `unity_launch_batchmode`

Keep the generic tool for explicit non-test headless Editor work. Its prompt guidance must state:

- do not use it for ordinary Unity Test Framework runs;
- use `unity_run_tests` instead;
- raw test flags are an unsupported escape hatch, not a parallel recommended workflow.

### Keep `unity_inspect_artifacts`

Retain artifact inspection as a separate read-only intent. Extend it to understand the normalized connected JSON artifact and generated report paths where useful.

## Capability Matrix

| Capability | Connected Pipeline 0.5 | Isolated `unity test` | Direct Editor fallback |
| --- | --- | --- | --- |
| EditMode | Yes | Yes | Yes |
| PlayMode | Yes, async/status | Yes | Yes |
| One test-name filter | Yes | Yes | Yes |
| Multiple test-name selectors | Not one native call | CLI/Editor filter expression | Yes through normalized Editor filter |
| One category filter | Yes | Editor passthrough/CLI support to verify | Yes |
| Multiple categories or mixed selectors | Not one native call | Isolated only unless verified otherwise | Yes through Editor flags |
| Assembly filter | Yes | Not in initial public contract | Not in initial public contract |
| Include explicit | Yes | Backend parity not yet established | Backend parity not yet established |
| Durable normalized JSON | pi-unity writes it | pi-unity writes it | pi-unity writes it |
| NUnit | pi-unity conversion, labeled generated | Native CLI/UTF report | Native UTF report |
| JUnit | pi-unity conversion or verified adapter | Native CLI conversion | pi-unity conversion if requested |
| Retries/flaky metadata | Not native | Yes | No |
| Rerun previous failures | Not native | Yes | No |
| Sharding | Not native | Yes | No |
| Coverage | Not native | Yes | Editor flags only if separately validated |
| Reuse open Editor | Yes | No | No |
| CI/process isolation | No | Yes | Yes |

Do not implement orchestration that runs one connected command per test merely to emulate sharding or multiple selectors. Unsupported connected selections should remain isolated features until Pipeline gains a suitable contract.

## Routing Rules

### `execution: "auto"`

1. Resolve one canonical project copy.
2. Inspect exact-copy process, lockfile, Unity CLI, and Pipeline state before dispatch.
3. If a reachable Pipeline Editor is open and the request fits the connected capability matrix, use connected execution.
4. If a reachable Pipeline Editor is open but the request requires isolation, reject before dispatch and explain which requested features require isolation. Do not close the Editor automatically.
5. If an Editor is open without reachable Pipeline, reject rather than starting a second process for the same project.
6. If the project is closed, use isolated execution.
7. Prefer `unity test` for isolated execution. Use direct Editor batchmode only for the compatible basic subset when Unity CLI is unavailable or explicitly bypassed.
8. If CLI-only options were requested and Unity CLI is unavailable, reject rather than silently dropping them.

### `execution: "connected"`

- Require an already-open exact-copy reachable Pipeline instance and all advertised commands needed by the selected workflow.
- Reject unsupported selection/retry/shard/coverage options before dispatch.
- Never launch or close Unity.

### `execution: "isolated"`

- Require the exact project to be closed unless the existing guarded-close contract was explicitly requested and enabled.
- Prefer `unity test` under `isolatedLauncher: "auto"`.
- Direct Editor fallback supports only the validated subset.
- Never close a reachable Pipeline Editor merely as an automatic routing optimization.

### After dispatch

- No backend fallback after dispatch, timeout, cancellation, malformed output, missing artifacts, or uncertain result ownership.
- Inspect exact current-run evidence once and report uncertainty.

## Artifact Contract

### Guaranteed normalized JSON

Every completed run with recoverable result evidence writes a collision-safe artifact under:

```text
<Project>/Logs/pi-unity-tests-<mode>-<timestamp>-<token>.json
```

The normalized schema must be versioned and contain only test evidence:

```ts
{
  schemaVersion: 1;
  source: "pipeline" | "unity-cli" | "editor-executable";
  projectRelativeId?: string;
  platform: "EditMode" | "PlayMode";
  selection: { testFilters: string[]; testCategories: string[] };
  startedAt?: string;
  completedAt?: string;
  durationSeconds?: number;
  outcome: NormalizedUnityTestOutcome;
  summary: { total?: number; passed?: number; failed?: number; skipped?: number; inconclusive?: number };
  tests: Array<{ name: string; status: string; durationSeconds?: number; message?: string; stackTrace?: string; attempts?: number }>;
  flakyTests?: Array<{ name: string; attempts: number }>;
  backendArtifacts?: Record<string, string>;
}
```

Requirements:

- use project-relative artifact references inside the JSON where practical;
- do not include editor install paths, hostnames, usernames, environment dumps, tokens, or raw command lines;
- bound individual messages/stacks and total artifact size;
- preserve complete passing test names only in the artifact, never routine model-visible content;
- write atomically through a temporary sibling and rename;
- never overwrite a previous run artifact.

A transport failure before any test evidence exists may produce only a concise tool error and log path; do not fabricate an empty result artifact.

### Pipeline source handling

- Read the terminal structured response returned by `run_tests`/`test_status`.
- Persist it immediately into the normalized artifact before another run can replace `Temp/pipeline_test_status.json`.
- Do not treat the Temp status file as the durable deliverable.
- Continue using async/status for PlayMode because detached Pipeline jobs do not survive domain reload.
- Do not return all passing records through tool content/details.

### Isolated source handling

- Preserve native NUnit/JUnit/retry/shard/coverage artifacts created by `unity test`.
- Parse the effective report for the current operation, including shard, rerun, and retry suffixes.
- Convert the effective result into the same normalized JSON schema.
- Preserve direct Editor NUnit/log handling for the fallback subset.

### XML conversion

Connected Pipeline results are flat compared with Unity's native NUnit tree. Any generated XML must:

- be explicitly labeled as generated by pi-unity;
- use a documented, deterministic NUnit3/JUnit-compatible shape;
- never be described as Unity-native XML;
- have parser/consumer fixtures proving it is well formed and preserves counts, names, durations, failures, messages, and stacks;
- stop at normalized JSON only if valid compatible XML cannot be produced without inventing semantics.

Failure to support optional connected XML does not invalidate durable connected JSON artifacts. It must be surfaced as a format capability limitation, not as “Pipeline produces no artifacts.”

## Normalized Outcome Model

```text
passed
passed_with_flakes
tests_failed
empty_selection
run_error
timed_out
cancelled
uncertain
```

Evidence rules:

- `passed`: well-formed terminal evidence, known positive executed count, zero failures, and successful transport.
- `passed_with_flakes`: retry metadata proves every initially failing test later executed and passed; include bounded flaky names in content and full bounded records in the artifact.
- `tests_failed`: terminal evidence reports remaining failed tests or CLI returns `TESTS_FAILED` / exit 8.
- `empty_selection`: structured evidence proves an empty shard or rerun with no previous failures intentionally skipped execution. This is successful inactivity, not a passing test run.
- `run_error`: compile/license/crash failure, `TEST_RUN_ERROR` / exit 6, or a definitive backend failure without a test verdict.
- `timed_out`: CLI `TEST_TIMED_OUT`, connected deadline, or package process timeout. Connected timeout remains potentially running.
- `cancelled`: caller cancellation or explicit supported cancellation reached a known terminal cancellation state.
- `uncertain`: conflicting, malformed, displaced, missing, or unattributable terminal evidence.

Process exit 0, outer transport success, and artifact existence are not sufficient by themselves.

## Internal Architecture

### `src/unity-tests.ts`

Add a backend-neutral orchestration module that owns:

- public request normalization;
- capability requirements;
- routing decision types;
- normalized outcomes and result schema;
- compact summary generation;
- artifact serialization/redaction/bounds;
- shared evidence precedence.

It must not launch Unity directly.

### Connected executor

Refactor existing connected logic in `src/unity-pipeline.ts` behind the shared contract:

- keep exact-copy discovery and advertised-command checks;
- retain Play Mode exit verification and async status polling;
- add category selection where the one-filter Pipeline contract supports it;
- return the complete bounded normalized result to the artifact writer;
- keep model output compact;
- preserve pre-existing/displaced-run safeguards;
- keep Pipeline 0.4 compatibility only where existing tests require it, while enabling 0.5 evidence fields deliberately.

### Isolated executor

Refactor `src/unity-test-batch.ts`, `src/unity-cli.ts`, and guarded launch wiring:

- add `createUnityCliTestCommand`;
- keep `createUnityCliRunCommand` for generic batchmode only;
- map test selections and CLI options without a shell;
- retain generated absolute logs/report paths;
- parse structured CLI output and stable error codes;
- resolve shard/rerun/retry-derived artifacts;
- preserve direct Editor fallback for the compatible subset.

### Registration layer

`index.ts` should:

- register `unity_run_tests` once;
- remove the two old test registrations;
- delegate orchestration rather than own backend logic;
- retain concise tool prompts and rendering;
- return artifact paths and compact summaries;
- avoid storing complete passing records in tool details.

## Subagent Implementation Strategy

The coordinating agent owns:

- this plan and every checklist transition;
- contract decisions and scope control;
- the canonical `feature/unity-cli-test-handling` branch;
- integration of child changes;
- conflict resolution;
- final documentation, changelog, validation, and delivery summary.

Subagents must not edit this workspace plan. They work only in isolated `pi-unity` worktrees and return changed files, tests run, validation evidence, and residual risks.

Use one top-level async subagent workflow when implementation begins. Inside that workflow, run bounded lanes; do not launch additional top-level subagent calls for the same implementation.

### Lane A — Shared contract and fixtures

Sequential prerequisite owned by one implementation subagent:

- add `src/unity-tests.ts` shared request/result/artifact types;
- add pure normalization, routing-requirement, outcome, and artifact serialization helpers;
- add deterministic tests and sanitized fixtures;
- avoid `index.ts`, README, skills, and changelog.

Coordinator integrates Lane A and freezes the internal contract before parallel backend work.

### Lane B — Connected backend

May run in parallel with Lane C after Lane A integration:

- adapt `src/unity-pipeline.ts` to the shared result contract;
- persist complete connected evidence through the shared artifact writer;
- add one category-filter path if supported by the frozen public schema;
- retain async PlayMode/status behavior and existing safeguards;
- update connected-focused tests only;
- avoid `index.ts`, isolated modules, README, skills, and changelog.

### Lane C — Isolated backend

May run in parallel with Lane B after Lane A integration:

- add `createUnityCliTestCommand`;
- refactor isolated plan/artifact handling;
- add retries, rerun-failed, sharding, report, coverage, and error-code parsing;
- retain direct Editor fallback compatibility;
- update isolated/CLI-focused tests only;
- avoid `index.ts`, connected modules, README, skills, and changelog.

### Lane D — Public integration

Run only after coordinator integrates and validates Lanes B and C. One implementation subagent may:

- register `unity_run_tests`;
- remove old public test tools;
- wire routing/rendering/tool details;
- update registration and package-validation tests;
- avoid README, skills, changelog, and this plan.

### Coordinator-owned closure

The coordinating agent:

- updates README, skills, prompt guidance, and `CHANGELOG.md`;
- runs focused and complete validation;
- updates this plan only from verified evidence;
- requests at most one read-only specialist review;
- resolves accepted findings and reruns affected validation.

Do not run two writers against the same worktree. Parallel lanes must use separate managed worktrees and non-overlapping ownership.

## Plan Tracking Protocol

- Only the coordinating agent changes checklist boxes or plan status.
- Mark an item complete only after its changed files are integrated into the canonical task branch and the listed focused validation passes there.
- Child attestations alone do not complete plan items.
- After each integrated lane, record a short dated implementation note under **Implementation Log** with commit or integrated revision, tests, and residual risks.
- If a lane changes the frozen public/internal contract, pause dependent lanes and update the plan before continuing.
- Do not add implementation discoveries directly to scope; classify them as required correctness, deferred improvement, or stop-condition decision.
- Keep version/release/push work out of the plan checklist unless separately authorized.

## Implementation Checklist

### Phase 0 — Freeze contracts

- [x] Confirm clean `pi-unity` task branch baseline.
- [x] Freeze public `unity_run_tests` schema and defaults.
- [x] Freeze connected/isolated capability matrix.
- [x] Freeze normalized outcome precedence.
- [x] Freeze normalized JSON schema, redaction, and size bounds.
- [x] Freeze generated artifact naming on Windows and POSIX.
- [x] Add sanitized Pipeline 0.4/0.5 and Unity CLI beta.6 fixtures.

### Phase 1 — Shared orchestration core

- [x] Add backend-neutral request/result/artifact types.
- [x] Add selection and option normalization.
- [x] Add route requirement classification.
- [x] Add normalized result validation.
- [x] Add atomic normalized JSON artifact writing.
- [x] Add compact success/failure/flaky/empty summaries.
- [x] Pass focused shared-core tests on the canonical branch.

### Phase 2 — Connected backend

- [x] Adapt connected execution to the shared contract.
- [x] Preserve exact-copy, command-advertisement, lifecycle, and displaced-run checks.
- [x] Preserve async PlayMode/status handling.
- [x] Capture complete Pipeline result evidence before ephemeral status replacement.
- [x] Persist durable normalized connected JSON.
- [x] Keep passing records out of model-visible content/details.
- [x] Add supported category filtering or explicitly defer it if the public schema cannot represent it cleanly.
- [x] Pass focused connected tests on the canonical branch.

### Phase 3 — Isolated backend

- [x] Add `createUnityCliTestCommand`.
- [x] Route typed isolated tests through `unity test`.
- [x] Keep generic batchmode on `unity run` / direct Editor.
- [x] Preserve direct Editor fallback for the validated basic subset.
- [x] Add retries and flaky reconciliation.
- [x] Add rerun-failed handling.
- [x] Add deterministic sharding and inventory handling.
- [x] Add NUnit/JUnit report handling.
- [x] Add coverage controls.
- [x] Parse stable CLI test error codes.
- [x] Resolve effective shard/rerun/retry artifact paths.
- [x] Produce normalized JSON from isolated evidence.
- [x] Pass focused isolated tests on the canonical branch.

### Phase 4 — Unified public tool

- [x] Register `unity_run_tests`.
- [x] Implement auto/connected/isolated pre-dispatch routing.
- [x] Reject feature/backend conflicts before dispatch.
- [x] Remove `unity_pipeline_run_tests` registration.
- [x] Remove `unity_run_test_batch` registration.
- [x] Keep `unity_launch_batchmode` as a non-test escape hatch.
- [x] Update tool rendering and compact details.
- [x] Extend artifact inspection for normalized JSON where useful.
- [x] Pass registration, rendering, and package-validation tests.

### Phase 5 — Guidance and migration

- [x] Update README around one test intent and internal mechanisms.
- [x] Replace separate Pipeline/batch test routing in skills with `unity_run_tests`.
- [x] Remove guidance telling agents to invoke `unity test` directly.
- [x] Describe `unity test` as the preferred isolated backend.
- [x] Correct connected artifact wording.
- [x] Document normalized JSON and backend-native reports.
- [x] Record added/changed/removed behavior under `CHANGELOG.md` `## Unreleased`.
- [x] Keep package version unchanged.

### Phase 6 — Validation and review

- [x] Run all focused shared/connected/isolated/registration tests.
- [x] Run complete `npm test` from `pi-unity/`.
- [x] Run `npm pack --dry-run --json` and inspect included files.
- [x] Scan changed source, tests, fixtures, README, skills, changelog, lockfiles, and tarball contents for secrets and machine-specific paths.
- [x] Verify no complete passing-test lists enter routine tool content/details.
- [x] Verify normalized artifacts preserve bounded complete evidence.
- [x] Perform at most one justified read-only specialist review.
- [x] Resolve accepted findings and rerun affected validation.
- [x] Update plan status to `done` only after all required acceptance criteria pass.

## Required Test Matrix

| Scenario | Required behavior |
| --- | --- |
| Closed project, basic EditMode | Auto selects isolated `unity test` |
| Open reachable Pipeline, basic EditMode | Auto selects connected |
| Open reachable Pipeline, PlayMode | Connected async/status path |
| Open Pipeline plus shard/retries/coverage | Reject before dispatch; explain isolation requirement |
| Open Editor without reachable Pipeline | Reject second-process launch |
| Explicit connected on closed project | Reject without launch |
| Explicit isolated on busy project | Reject unless guarded close explicitly enabled |
| CLI unavailable, basic isolated request | Direct Editor fallback |
| CLI unavailable, CLI-only feature | Reject without dropping feature |
| Connected pass | Positive count, compact pass, durable normalized JSON |
| Connected failure | Bounded visible failures, complete bounded JSON evidence |
| Connected zero tests | Non-passing unless intentional selection semantics prove otherwise |
| Connected timeout | Uncertain/potentially running; no fallback |
| Pipeline status replaced/displaced | Uncertain; do not claim another run |
| Isolated pass | Native report plus normalized JSON |
| Test assertion failure | `tests_failed`, not infrastructure error |
| Compile/license/crash failure | `run_error`, not failed assertions |
| CLI timeout | `timed_out`, no relaunch |
| Retry eventually passes | `passed_with_flakes`; original failure retained |
| Retry no-match/crash/timeout | Original failure remains failing |
| Rerun with failures | Effective rerun report inspected |
| Rerun with no prior failures | `empty_selection`; no Editor required |
| Shard with assigned tests | Suffixed artifacts resolved |
| Empty shard | `empty_selection`, not ordinary pass/failure |
| Shard plus rerun | Rejected before launch |
| Generated connected XML | Labeled pi-unity-generated and schema-valid |
| Cancellation | No route switching or automatic relaunch |
| Headless process discovery | One exact-copy process after deduplication |
| Generic batchmode call | Behavior unchanged for non-test work |

## Acceptance Criteria

- [x] Agents have one registered ordinary test tool: `unity_run_tests`.
- [x] Connected and isolated execution are internal backends, not separate agent workflows.
- [x] `unity_pipeline_run_tests` and `unity_run_test_batch` are removed from registration and guidance.
- [x] `unity_launch_batchmode` remains available but is not recommended for ordinary tests.
- [x] Auto routing is deterministic, capability-driven, and occurs before dispatch.
- [x] No uncertain operation triggers backend fallback.
- [x] Connected Pipeline tests produce durable normalized artifacts from their complete structured results.
- [x] Isolated tests use `unity test` when available and retain native reports.
- [x] Direct Editor fallback preserves the validated basic subset without pretending to support CLI-only options.
- [x] Actual passes require well-formed positive-count evidence and zero remaining failures.
- [x] Flaky and empty-selection outcomes are explicit.
- [x] Test failures, run errors, timeouts, cancellation, and uncertainty remain distinguishable.
- [x] Passing records are absent from routine model content/details but present within bounded durable artifacts.
- [x] Exact-copy process, lockfile, lifecycle, graphics, timeout, cancellation, and guarded-close safety remains intact.
- [x] README, skills, tool prompts, implementation, and changelog describe the same model.
- [x] Focused tests and complete `npm test` pass.
- [x] Dry-run package and changed files pass secret/privacy review.
- [x] Package version is unchanged.

## Deferred Work

- Connected emulation of sharding, retries, or multiple arbitrary test names.
- Cross-shard report merging.
- Coverage merging.
- Assembly-filter public API unless a concrete user need appears.
- Detached Pipeline jobs for PlayMode testing while jobs do not survive domain reload.
- Live-project smoke tests without separate authorization.
- Releases, publication, pushes, or version changes.

## Risks and Stop Conditions

### Unified routing could hide lifecycle choices

Mitigation: expose `execution`, report the selected mechanism, and reject conflicts before dispatch. Never close an Editor merely to optimize routing.

### Connected result persistence could leak excessive data

Mitigation: bounded versioned schema, redaction, atomic writes, no raw envelopes, and passing records kept out of model context.

### Generated XML could imply Unity-native fidelity

Mitigation: label generated reports, validate a documented compatible schema, and retain normalized JSON as the authoritative connected artifact.

### Retry success conflicts with the original NUnit report

Mitigation: require retry sidecar and per-attempt reconciliation. Exit 0 never overrides failed XML by itself.

### Pipeline 0.4 and 0.5 behavior differ

Mitigation: version-labeled fixtures and explicit capability checks. Unknown response shapes remain non-passing.

### Parallel implementation creates contract drift

Mitigation: integrate/freeze Lane A first; parallel backend lanes do not edit shared registration/docs; coordinator owns integration and plan changes.

Stop and request a decision if:

- a visible compatibility alias is required for a real external contract;
- Pipeline result evidence cannot be persisted without raw sensitive envelopes;
- generated connected XML cannot meet a clearly documented compatible schema;
- routing would require automatic closure of a reachable Editor;
- implementation requires distributed locking or unsupported Pipeline changes;
- a backend cannot honor the frozen public contract without silently dropping options;
- scope expands outside `pi-unity`, into live project mutation, or into release/version work.

## Implementation Log

Coordinator-owned. Add entries only after changes are integrated and validated on `feature/unity-cli-test-handling`.

- 2026-08-26 — Integrated shared contract commit `8710a6c`; added normalized request/result/outcome/artifact helpers and sanitized Pipeline/CLI fixtures. Focused and complete package tests passed after integration.
- 2026-08-26 — Integrated unified public/backend commit `228a356`; registered `unity_run_tests`, removed legacy registrations, added capability-driven routing and CLI test command construction, and updated package guidance.
- 2026-08-26 — Integrated review-fix commit `7433658`; preserved complete bounded connected evidence in durable artifacts, added Pipeline category dispatch, blocked uncertain discovery, retained isolated XML evidence, and expanded deterministic tests. Full `npm test`, `npm pack --dry-run --json`, and diff checks passed.
- 2026-08-26 — Live validation against `C:\Development\OnTheMarch\nor\ws2\nor-unity` found Unity CLI beta.6 contract drift in the initial builder. Integrated `27ac335`, replacing invalid `--platform`/`--results`/`--junit-results` options with verified `--mode`/`--output`/`--report-format`/`--junit-output` arguments and forwarding headless/category/log Editor arguments after `--`. Full `npm test` passed. A connected EditMode Pipeline run completed with structured evidence (2,180 total, 2,144 passed, 35 failed, 1 skipped), confirming the Pipeline 0.5 terminal result shape; failures were project-test outcomes, not transport failure.
- 2026-08-26 — After the Editor closed, isolated beta.6 validation covered a positive-count NUnit/JUnit pass, exit 8 / `TESTS_FAILED`, retry attempt XML plus `.retries.json`, failing and empty `--rerun-failed` behavior, and deterministic shard artifact naming. Integrated `59f3ced` to reconcile retry sidecars, resolve `.rerun.xml` and `.shard-N-of-M.xml` as effective reports, reject shard-plus-rerun before launch, and avoid claiming reports for intentional empty selections. Coverage launch was intentionally omitted because this project does not declare the Code Coverage package; command construction remains deterministically tested. Final `npm test`, `npm pack --dry-run --json`, diff, and privacy checks passed.

