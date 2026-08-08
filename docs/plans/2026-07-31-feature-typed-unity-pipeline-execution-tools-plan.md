---
title: "Ship MVP Typed Unity Pipeline Compile and Test Tools"
status: "done"
packages:
  - "pi-unity"
tags:
  - "feature"
---
# Ship MVP Typed Unity Pipeline Compile and Test Tools

## Purpose

Deliver the smallest high-value `pi-unity` improvement that removes agent-authored wait loops and large raw Pipeline results from ordinary connected compile and focused-test workflows.

The MVP adds two public tools:

```text
unity_pipeline_recompile
unity_pipeline_run_tests
```

Each tool performs one complete connected operation against an already-open exact-copy Unity Editor: preflight, dispatch, bounded internal polling, nested result parsing, and a compact final summary. Agents should need one model-visible tool call instead of repeatedly invoking Unity CLI status commands through `bash`.

This plan intentionally defers broader hardening, richer correlation across multiple agents, advanced rendering, diagnostic artifact retention, extended filters, and raw-fallback interception to `docs/plans/2026-07-31-feature-unity-pipeline-tooling-hardening-plan.md`.

This plan authorizes only the plan artifact. It does not authorize implementation, live Unity mutation, VCS changes, publication, release, or version changes.

## Why This MVP

A review of 17 recent Pi session files under `<Unity-project-workspace>`, deduplicating forked tool calls, found:

| Metric | Observed value |
| --- | ---: |
| Raw Unity CLI calls through `bash` | 337 |
| Separate manual status-poll turns | 136 |
| Polling wall time | 33.3 minutes |
| Polling output retained in tool results | 312,220 characters |

The most expensive failure was not a Unity failure. A shell polling loop received a completed result with 21 passing tests but failed to recognize `status: completed` inside stringified nested JSON. It printed the complete result repeatedly, produced 50,522 characters, and exited 124.

Other sessions embedded Python or shell backoff loops and retained complete successful test lists. One 33-test passing result occupied 10,227 characters even though the useful conclusion was only the aggregate pass count and duration.

Current guidance correctly routes agents to connected Pipeline, but `pi-unity/skills/unity-pipeline-workflows/SKILL.md` explicitly falls back to raw CLI until typed tools exist. The MVP closes that capability gap.

## Goals

- Replace supported connected compile and focused-test shell loops with one typed tool call.
- Keep the already-open exact-copy Editor open.
- Verify the required Pipeline commands are advertised before dispatch.
- Parse the observed outer and nested/stringified Unity CLI response forms.
- Poll internally with a fixed deadline and bounded backoff.
- Show concise transient progress updates.
- Return aggregate success output rather than complete passing-test records.
- Return bounded compiler or failed-test diagnostics.
- Require a known positive executed-test count before reporting a test pass.
- Fail clearly on malformed evidence, timeout, changed exact-copy identity, or uncertain operation state.
- Update connected-workflow guidance so agents prefer the new tools.
- Preserve isolated/report-producing `unity_run_test_batch` as a separate route.

## Non-Goals

- Do not expose arbitrary Pipeline commands or unrestricted `eval`.
- Do not launch, close, pause, save, or restart Unity. Connected tests may exit Play Mode through advertised `editor_stop` when needed and must verify Edit Mode before dispatch.
- Do not automatically cancel, retry, or switch to batchmode after an uncertain connected operation.
- Do not guarantee NUnit XML or log artifacts from connected tests.
- Do not support multiple filters, category arrays, broad test discovery, or multiple platforms in one call.
- Do not implement comprehensive cross-agent run ownership or distributed locking.
- Do not impose a one-agent restriction: Pipeline supports multiple connected clients.
- Do not intercept arbitrary built-in `bash` results.
- Do not redesign `unity_project_status` output in this MVP.
- Do not retain raw successful Pipeline payloads in tool-result details.
- Do not add package dynamic loading, release changes, or version bumps.

## Public Tool Contract

### `unity_pipeline_recompile`

Proposed parameters:

```ts
{
  path?: string;
  timeoutSeconds?: number;
}
```

Required behavior:

1. Resolve one exact Unity project copy through existing `pi-unity` project resolution.
2. Confirm a running exact-copy Editor and reachable Pipeline instance.
3. Require advertised `editor_status`, `recompile`, and `recompile_status` commands.
4. Inspect Editor state and proceed according to Unity's configured Script Changes While Playing behavior without preemptively sending `editor_stop`.
5. Dispatch `recompile` once.
6. Return immediately for a well-formed `up_to_date` response.
7. Otherwise poll `recompile_status` internally until `completed`, `up_to_date`, failure, timeout, cancellation, or uncertainty.
8. Report success only when nested semantic fields do not indicate compilation failure.
9. Deduplicate and bound compiler diagnostics on failure.

Successful output should resemble:

```text
Unity recompile completed for ws2/nor-unity in 18.4s; 0 compiler errors.
```

or:

```text
Unity scripts are up to date for ws2/nor-unity; no compilation was triggered.
```

### `unity_pipeline_run_tests`

Proposed parameters:

```ts
{
  path?: string;
  testPlatform: "EditMode" | "PlayMode";
  testFilter?: string;
  timeoutSeconds?: number;
}
```

The MVP supports one optional test-name filter. More complex selections remain with `unity_run_test_batch`.

Required behavior:

1. Resolve one exact Unity project copy.
2. Confirm a running exact-copy Editor and reachable Pipeline instance.
3. Require advertised `editor_status`, `run_tests`, and `test_status` commands.
4. Inspect Editor state and, when needed, exit Play Mode through advertised `editor_stop`, then verify Edit Mode before dispatch.
5. Check `test_status` before dispatch. If an existing run is reported active and cannot be attributed safely, stop rather than replacing or claiming it.
6. Dispatch one asynchronous connected test run.
7. Treat initiation with `Total: 0` and `result: running` as nonterminal.
8. Poll `test_status` internally until terminal status, timeout, cancellation, or uncertainty.
9. Report passing evidence only when the terminal result is well formed, has a known total greater than zero, and reports zero failures.
10. Include only failed/inconclusive test names, concise messages, and bounded stack excerpts on failure.

Successful output should resemble:

```text
Unity EditMode tests passed for ws1/nor-unity: 33 executed, 33 passed, 0 failed in 2.79s.
```

### Multiple connected agents

Pipeline permits multiple connected agents. Another client connection is not a project lock and must not block either MVP tool by itself.

The MVP takes a conservative operation-level approach:

- detect a pre-existing active test before starting another test;
- capture any mode, filter, status path, or run identifier returned by dispatch;
- validate those fields during polling when available;
- stop as uncertain if a competing operation clearly displaces or changes the observed state;
- do not claim comprehensive distributed coordination.

Deeper multi-agent characterization and correlation belongs to the follow-up plan.

### Error signaling

- Return normally only for passing/up-to-date outcomes.
- Throw concise errors for terminal compile/test failures, malformed terminal evidence, zero/unknown test totals, timeout, cancellation, failed lifecycle transitions, changed identity, or uncertain attribution.
- Distinguish `not started`, `known failed`, and `possibly still running` in error text.
- Do not return unsupported `isError` fields.
- Do not place unbounded raw output in content, details, or thrown errors.

## MVP Internal Design

### Add `src/unity-pipeline.ts`

Create one focused module that owns:

- typed compile/test request and normalized result types;
- command argument construction for `editor_status`, `recompile`, `recompile_status`, `run_tests`, and `test_status`;
- outer Unity CLI envelope parsing;
- parsing `data.result` when it is an object or JSON-encoded string;
- normalized compile/test status classification;
- bounded polling with an absolute deadline;
- aggregate test-count extraction;
- compiler-diagnostic and failed-test extraction;
- compact summary formatting.

Reuse the existing injectable `UnityCliExecutor` style from `src/unity-cli.ts`. Do not execute generated shell programs.

### Supported normalized states

The MVP only needs explicit states required by current workflows:

```text
compile: up_to_date | triggered | compiling | completed | failed | uncertain
tests: starting | running | completed | failed | cancelled | uncertain
```

The parser must handle:

- object-valued and stringified `data.result`;
- `Summary.Total` in initiation responses;
- `summary.total` in terminal status responses;
- outer `success: true` with inner `failed: true`;
- complete test result arrays without retaining passing records;
- compiler-error arrays with repeated diagnostics.

Process exit code and outer `success: true` are transport evidence only.

### Polling behavior

Use one package-owned helper with:

- an absolute deadline established before dispatch;
- bounded backoff, initially 1, 2, 3, 5, then 8-second capped intervals;
- no deadline extension after repeated `running`/`compiling` responses;
- `AbortSignal` propagation through execution and delays;
- brief `onUpdate` messages with state and elapsed time;
- no raw payload in progress updates;
- bounded rediscovery of the same canonical project after a temporary domain-reload disconnect;
- immediate uncertainty on a different canonical path or changed known PID.

Freeze exact defaults and maximums in tests. Suggested defaults are 180 seconds for compile and 600 seconds for focused tests, with a maximum of 3,600 seconds.

### Bounded results

Successful tool-result content should be one or two lines. Details may retain only:

- canonical project root;
- operation/platform/filter;
- normalized terminal state;
- elapsed time;
- aggregate counts;
- whether compilation was triggered.

Do not retain passing test records. On failure, keep a bounded list of unique compiler diagnostics or failed/inconclusive tests. Advanced diagnostic files and richer expansion belong to the follow-up plan.

## Implementation Checklist

### Phase 0 — Freeze MVP fixtures and constants

- [x] Reconfirm `pi-unity/` ownership and clean baseline.
- [x] Create sanitized minimal fixtures for observed object and stringified result shapes.
- [x] Freeze normalized states and terminal rules.
- [x] Freeze timeout defaults, maximums, backoff, and diagnostic-count bounds.
- [x] Confirm `testFilter` is test-name-only in MVP.
- [x] Record which dispatch fields can provide basic test correlation.

### Phase 1 — Implement parsing and compact summaries

- [x] Add `src/unity-pipeline.ts`.
- [x] Parse outer CLI envelopes.
- [x] Parse nested object/string results.
- [x] Normalize compile initiation/status responses.
- [x] Normalize test initiation/status responses.
- [x] Extract aggregate test counts without retaining passing records.
- [x] Deduplicate compiler diagnostics.
- [x] Bound failed/inconclusive test records and stack excerpts.
- [x] Add compact success/failure formatters.

Focused regression requirements:

- [x] A completed 21-test passing payload is terminal immediately.
- [x] A 33-test passing payload formats to aggregates without test names.
- [x] `Total: 0` plus `running` is nonterminal.
- [x] Terminal zero/unknown total is non-passing.
- [x] Outer success plus inner compile failure is failing.
- [x] Malformed nested JSON is never success.

### Phase 2 — Implement dispatch and internal polling

- [x] Add argument-array command builders and injectable execution.
- [x] Add exact-copy Pipeline and advertised-command preflight.
- [x] Add lifecycle inspection with permissive Play Mode handling and verified test-driven exit.
- [x] Add pre-existing-test detection.
- [x] Add absolute-deadline polling and abort-aware delays.
- [x] Add same-copy rediscovery for temporary domain-reload disconnects.
- [x] Stop on changed canonical path or changed known PID.
- [x] Emit compact progress updates.
- [x] Ensure timeout does not cancel, retry, launch, close, or switch routes.

### Phase 3 — Register both public tools

- [x] Add strict TypeBox schemas in `index.ts`.
- [x] Wire existing project candidate resolution.
- [x] Wire `onUpdate` progress.
- [x] Return compact success content/details.
- [x] Throw compact bounded errors for non-passing outcomes.
- [x] Add concise prompt snippets and guidelines naming each tool.
- [x] Add registration and package-validation assertions.
- [x] Use existing generic Unity tool rendering unless a minimal tool-specific adjustment is required for progress clarity.

### Phase 4 — Update routing guidance

- [x] Update `skills/unity-pipeline-workflows/SKILL.md` to prefer typed tools.
- [x] Remove wording that typed connected tools are unavailable.
- [x] Keep raw CLI only as bounded unsupported-workflow troubleshooting guidance, if still necessary.
- [x] Update `README.md` tool inventory and routing notes.
- [x] Preserve `unity_run_test_batch` for closed projects, isolation, complex filters, or required XML/log evidence.
- [x] Document timeout uncertainty and no implicit cancellation.
- [x] Add user-visible behavior under `CHANGELOG.md` `## Unreleased`.
- [x] Do not bump the package version.

### Phase 5 — Validate the package

- [x] Run focused parser, polling, and registration tests from `pi-unity/`.
- [x] Run complete `npm test` from `pi-unity/`.
- [x] Run `npm pack --dry-run --json` and review included files.
- [x] Scan changed source, fixtures, docs, tests, and tarball contents for secrets and private session material.
- [x] Verify one compile and one focused test require one model-visible tool call each in the synthetic harness.
- [x] Verify successful final content stays within the frozen compact bound.
- [x] Verify passing test records do not appear in content or details.
- [x] Keep live exact-copy smoke optional and authorization-gated; deterministic tests and post-release session evidence were sufficient for completion.

## Required MVP Fixtures

1. Immediate `up_to_date` compile.
2. Triggered/compiling/completed compile.
3. Outer-success/inner-failed compile with duplicate diagnostics.
4. Temporary same-copy disconnect followed by recovery.
5. Changed known PID during polling.
6. Async test initiation with zero/running.
7. Stringified running test status.
8. Stringified completed 21-test pass.
9. Completed 33-test pass with large passing-record array.
10. Two-test failure with messages and stacks.
11. Terminal zero/unknown total.
12. Malformed nested JSON.
13. Timeout while status remains nonterminal.
14. Abort during execution or delay.
15. Pre-existing active test detected before dispatch.
16. Competing status becomes clearly inconsistent with the initiated mode/filter.

## Acceptance Criteria

- [x] Both public tools are registered.
- [x] Each supported connected operation completes through one model-visible tool call.
- [x] Required commands are advertised before dispatch.
- [x] Polling is internal, bounded, and abort-aware.
- [x] Observed nested/stringified payloads parse deterministically.
- [x] Outer transport success cannot override nested semantic failure.
- [x] Test pass requires a known positive total and zero failures.
- [x] Starting-zero/running remains nonterminal.
- [x] Successful output contains aggregate results only.
- [x] Failure output is bounded and useful.
- [x] Another connected client is not treated as a project lock.
- [x] A clearly pre-existing or displaced test run is not claimed as the current operation.
- [x] Timeout is reported as uncertain and does not trigger cancellation, retry, launch, or route switching.
- [x] Skill and README guidance prefer the typed tools and no longer require manual wait loops.
- [x] Existing status, planning, batchmode, artifact, migration, and launch tools retain their behavior.
- [x] Focused tests, full tests, secret review, and dry-run pack review pass.
- [x] Changelog uses `## Unreleased`; package version is unchanged.

## Risks and Stop Conditions

### Nested payload variation

Normalize only observed/documented shapes. Stop rather than infer success from malformed or unknown terminal content.

### Test status may be shared across agents

The MVP detects pre-existing and clearly displaced work but does not promise distributed ownership. Stop as uncertain when the result cannot be tied safely to the initiating call. Do not add a blanket project lock.

### Domain reload temporarily removes Pipeline

Retry discovery only for the same canonical copy and within the original deadline. Stop on changed known identity.

### Timeout may leave Unity work running

Use explicit `possibly still running` wording. Do not auto-cancel or start another route.

Stop implementation and request a decision if the MVP would require:

- Editor launch, close, save, restart, or lifecycle mutation beyond verified Play Mode exit for connected tests and Unity's configured recompilation policy;
- unrestricted Pipeline dispatch;
- silent batchmode fallback;
- distributed locking or comprehensive multi-agent ownership;
- materially incompatible Pipeline-version branches;
- ownership changes outside `pi-unity`.

After acceptance, keep changes unreleased. Commit, push, release, version changes, and publication require separate authorization.
