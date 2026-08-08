---
title: "Harden and Extend Typed Unity Pipeline Tooling"
status: "done"
packages:
  - "pi-unity"
tags:
  - "feature"
---
# Harden and Extend Typed Unity Pipeline Tooling

## Purpose

Build on the MVP typed connected compile/test tools and the first evidence-driven hardening pass after they proved that one-call dispatch, internal polling, nested result parsing, and compact summaries solve the primary session-quality problem.

The MVP landed in `eef35e8`; the first follow-up landed in `dd78b17`. That follow-up already corrected observed Pipeline `0.4.0-exp.1` test-status compatibility, Play Mode compilation-policy handling, session-scoped lifecycle control, semantic connected-result validation, and the connected `unity_pipeline_eval` / `unity_pipeline_inspect` surfaces.

This plan records the delivered evidence-driven hardening slices and closes the remaining unselected candidates as deferred. Those candidates may be reopened only when new evidence justifies them:

- stronger operation attribution when multiple agents use one Pipeline Editor;
- additional Pipeline-version and response-shape compatibility justified by concrete evidence;
- richer exact-copy reconnect and interference diagnostics;
- improved TUI rendering and optional diagnostic artifact retention;
- more capable connected test selection where Pipeline contracts support it;
- compact status ergonomics.

Do not begin another implementation slice until the actual remaining friction is re-measured. Further follow-up must respond to observed gaps rather than automatically implementing every candidate below.

This plan does not authorize implementation, live Unity mutation, VCS changes, release, publication, or version changes.

## Prerequisite and Entry Gate

Prerequisite:

`docs/plans/2026-07-31-feature-typed-unity-pipeline-execution-tools-plan.md`

Before implementation:

- [x] Confirm both MVP tools are registered and preferred by current guidance.
- [x] Confirm focused and complete `pi-unity` tests pass.
- [x] Confirm successful connected results no longer retain passing-test lists.
- [x] Use real NOR evidence and deterministic synthetic fixtures to select and complete the first compatibility/lifecycle hardening slice.
- [x] Quantitatively measure several post-hardening workflows after reloading the updated extension.
- [x] Record remaining tool-call count, output size, timeout, reconnect, and attribution failures.
- [x] Select only additional follow-up slices justified by that evidence; none currently meet the implementation gate.

Current validated baseline from `dd78b17`:

- Pipeline `no_tests`, `idle`, `not_started`, and `not_running` normalize as inactive, including stringified `0.4.0-exp.1` payloads.
- Observed `FilterApplied` and status-path fields are retained for test correlation, while robust multi-client ownership remains unproven.
- Recompile does not preemptively call `editor_stop`; it distinguishes known continue, stop-and-recompile, defer, and unavailable Unity compilation-policy states.
- Test-driven Play Mode exit is allowed by default, remains verified, and can be restricted per Pi session.
- Connected eval accepts bounded arbitrary Roslyn C#, revalidates exact-copy identity and advertised `eval`, and rejects outer, nested, stringified, Roslyn-diagnostic, or malformed semantic failures.
- `unity_pipeline_eval` owns C# eval; `unity_pipeline_inspect` owns package-provided purpose-built inspection commands. The obsolete `unity_plan_inspect` eval shape is not retained.

If the MVP plus the first hardening pass removes the practical friction and no recurring gap remains, defer the remaining work rather than expanding the package for completeness.

## Closure Review — 2026-08-08

A seven-day Pi session review covered 59 sessions and 919 typed connected operations: 612 focused-test calls and 307 recompiles. The public tools completed each operation in one model-visible call; no raw Pipeline polling fallback was observed outside commands used to perform this review.

Successful result text remained compact:

- recompiles: 271 successes, 102-character median, 107-character p95, 265-character maximum;
- focused tests: 468 successes, 118-character median, 120-character p95, 194-character maximum.

The 180 tool errors were predominantly correct project-result reporting rather than package failures: 133 test failures and 29 compiler failures. Other observed outcomes were four pre-existing active-test guards, two Play Mode lifecycle guards, two unreachable-Pipeline starts, four recompiles blocked by failed `editor_status`, and six test outcomes with conservative missing-evidence, failed-preflight, or aborted-operation reporting. No timeout/deadline, reconnect, displaced-status, or correlation-specific error was observed in the sampled result text.

The review does not prove robust same-mode/same-filter multi-client attribution. Pipeline responses without stable run identity remain fundamentally unattributable. The highest-value future characterization is a synthetic displaced-status fixture with missing correlation fields, followed by a bounded multi-client smoke test only if separately authorized. This is a documented investigation trigger, not an active implementation requirement.

All other candidate workstreams remain deferred because the measured sessions did not justify their complexity, privacy cost, or overlap with existing batchmode and typed eval/inspection routes. The released `0.9.0`, `0.9.1`, and prepared `0.9.2` changelog state supersedes the earlier `## Unreleased` assumptions in this plan.

## Goals

- Make concurrent multi-agent interaction observable and safely attributable where Pipeline exposes enough identity.
- Avoid claiming another agent's compile/test result when shared status changes.
- Support additional known Pipeline response variants without weakening the semantic validation already added for connected dispatch results.
- Improve reconnect diagnostics across domain reload and Pipeline startup transitions.
- Keep normal success output compact while making failure diagnosis easier.
- Improve progress rendering without adding persistent model-context messages.
- Reduce redundant `unity_project_status` and raw CLI output when supported by evidence.
- Extend connected test selection only when it remains deterministic and smaller than batchmode routing.
- Add behavioral evidence that typed tools reduce turns, output, and parsing failures in actual agent workflows.

## Non-Goals

- Do not impose a one-agent or one-client Unity restriction.
- Do not create a project-wide lock merely to conceal shared-state ambiguity.
- Do not misrepresent `unity_pipeline_eval` as statically read-only, use it to bypass user intent, or prefer it over a typed tool that provides stronger lifecycle, polling, validation, or recovery semantics.
- Do not close, save, or restart the Editor. Connected tests may exit Play Mode through advertised `editor_stop` and must verify Edit Mode; recompile must not preempt Unity's configured Script Changes While Playing policy.
- Do not silently switch from connected execution to batchmode.
- Do not guarantee that Pipeline collector cancellation stops the underlying Unity Test Framework job.
- Do not replace artifact-producing `unity_run_test_batch` with increasingly complex connected selection.
- Do not implement every candidate phase unless post-MVP evidence justifies it.
- Do not bump versions before explicit release preparation.

## Candidate Workstreams

### 1. Multi-agent operation attribution

Pipeline supports several connected clients. Compile and test status may still represent shared Editor state rather than one caller-owned operation.

Characterize the installed and supported Pipeline versions for correlation fields such as:

- run or request IDs;
- status file/path;
- operation timestamps;
- test mode and filter;
- process/Editor generation;
- command execution IDs;
- terminal result metadata.

Then strengthen the typed tools to:

- capture all stable correlation fields returned at dispatch;
- compare them during every status poll;
- detect pre-existing, replaced, or overlapping test runs;
- distinguish harmless concurrent reads from interfering state changes;
- report `interfered` separately from transport failure and timeout;
- identify which facts are known and which remain unattributable;
- avoid false claims of exclusive ownership.

If Pipeline does not expose sufficient correlation, document the limitation and preserve conservative uncertainty rather than building unreliable inferred ownership.

### 2. Versioned response compatibility

The first evidence-driven slice is complete for observed Pipeline `0.4.0-exp.1` behavior: object/stringified envelopes, `no_tests` and related inactive states, `FilterApplied` correlation, bounded unknown-status reporting, and semantic failure envelopes now have deterministic regressions.

Expand the parser further only for new concrete supported variants discovered after that baseline:

- field casing and naming changes;
- object versus stringified result changes;
- compile diagnostic formats;
- test summary/result formats;
- additional terminal states;
- Pipeline version metadata needed to select a parser contract.

Prefer version-labeled adapters or explicit normalization tables over loose keyword heuristics. Unknown variants remain non-passing.

### 3. Reconnect and identity diagnostics

Improve domain-reload behavior beyond the MVP baseline:

- record a bounded state-transition timeline;
- distinguish CLI unavailable, Pipeline unavailable, Pipeline restarting, and command catalog unavailable;
- preserve the canonical project path across reconnect;
- compare Editor/Pipeline process generation and command inventory;
- explain whether polling stopped because of changed PID, unknown PID, changed project, unadvertised command, or deadline;
- keep all reconnect attempts within the original operation deadline.

Do not turn reconnect logic into automatic Editor launch or restart behavior.

### 4. Richer progress and result rendering

The MVP already emitted transient `onUpdate` progress and compact settled results. The first QoL slice now adds styled partial rows, operation-specific settled summaries, bounded collapsed eval/inspection evidence, informative call previews, expansion hints, and component reuse without changing model-visible result content. Further rendering work remains evidence-gated.

Candidate compact states:

```text
Checking Pipeline…
Compiling… 14s
Pipeline reconnecting after domain reload… 22s
EditMode tests running… 41s
✓ 33/33 passed in 2.79s
```

Requirements:

- use `onUpdate` partial results for transient progress;
- keep settled default rows compact;
- show bounded diagnostics only when expanded;
- never render complete passing-test lists by default;
- ensure JSON/RPC/print modes receive useful text without relying on TUI-only behavior.

### 5. Diagnostic artifact retention

For malformed or oversized failures, consider writing a diagnostic record outside authoritative Unity assets/docs, preferably under an OS-temporary package-owned directory.

The diagnostic contract should define:

- when a file is written;
- maximum retained bytes;
- credential and sensitive-argument redaction;
- project-path handling;
- cleanup/retention policy;
- whether raw output is ever safe to retain;
- concise session-facing path and byte-count reporting.

Do not write files for routine successful operations. Do not put unbounded raw output in tool-result `details` as a substitute.

### 6. Connected test selection extensions

Evaluate only selections advertised and handled reliably by Pipeline:

- category filters;
- regex test-name filters;
- bounded multiple test names;
- explicit filter-type enum;
- optional list/preview of the normalized selection.

Keep `unity_run_test_batch` as the route for:

- multiple platforms;
- unsupported combined filters;
- CI/isolation;
- NUnit XML/log artifacts;
- graphics-dependent PlayMode tests;
- selections that cannot be represented deterministically through connected Pipeline.

### 7. Compact status ergonomics

Post-MVP sessions may still call `unity_project_status` frequently. Measure whether its current detailed output is necessary once typed tools own preflight.

Potential compatible improvements:

- add `verbosity: "compact" | "full"`;
- return compact connected capability summaries by default only if compatibility review allows;
- group advertised commands into supported operation capabilities;
- retain complete bounded command inventory in full/expanded output;
- avoid repeating process and lockfile details when the user only asks whether connected compile/tests are available.

Do not weaken launch-safety diagnostics used by GUI or batchmode workflows.

### 8. Connected escape-hatch ergonomics

`unity_pipeline_eval` now provides the bounded exact-copy connected escape hatch, while `unity_pipeline_inspect` provides advertised package-owned inspection commands. Treat a separate raw CLI summarizer as deferred unless post-hardening evidence demonstrates a command that neither surface can represent safely and usefully.

If such evidence appears, prefer extending a package-owned typed surface over intercepting shell output. Do not broadly rewrite arbitrary `bash` output, add a competing generic dispatch tool, or weaken semantic result validation.

### 9. Guarded test cancellation investigation

Characterize current project/package-owned `cancel_unity_test_runs` behavior separately from collector-only cancellation.

A future cancellation tool is acceptable only if it can:

- confirm exact-copy identity;
- inspect active Unity test-job count before mutation;
- require explicit cancellation intent;
- distinguish collector detachment from underlying job termination;
- prove terminal active-run count or report uncertainty;
- avoid automatic invocation on ordinary timeout.

This is an investigation candidate, not an assumed deliverable.

## Phased Implementation

### Phase 0 — Re-measure after MVP

- [x] Analyze the first post-MVP NOR evidence and isolate deterministic `no_tests`/response-shape and Play Mode policy gaps.
- [x] Implement and regression-test only that justified first hardening slice.
- [x] Reload the updated extension and analyze additional post-hardening connected compile/test sessions.
- [x] Compare model-visible turns with the pre-MVP 136-poll baseline; each typed operation remained one public call.
- [x] Compare successful output size with the pre-MVP 312,220-character polling baseline; observed successful outputs remained at or below 265 characters.
- [x] Count timeouts, reconnect failures, attribution uncertainty, and raw CLI fallback.
- [x] Identify which remaining candidate workstreams have repeated evidence; none did.
- [x] Mark unsupported/unneeded workstreams deferred before further implementation.

### Phase 1 — Characterize multi-agent and version behavior

Deferred pending evidence from an actual attribution failure or a separately authorized characterization task.

- [ ] Build synthetic fixtures for competing clients and displaced shared status.
- [ ] Inspect Pipeline schemas/version metadata without mutating a live project.
- [ ] If separately authorized, run bounded multi-client smoke scenarios against one exact fixture.
- [ ] Record available correlation fields by supported Pipeline version.
- [ ] Define `interfered`, `unattributable`, `reconnecting`, and other additional states only when evidence supports them.
- [ ] Decide whether robust attribution is possible without distributed locking.

### Phase 2 — Implement selected correctness hardening

Additional unchecked items are deferred because Phase 0 selected no further implementation slice.

- [x] Add the observed `0.4.0-exp.1` inactive-state, stringified-envelope, unknown-status, and filter/status-path normalization justified by real evidence.
- [ ] Add any further version adapters justified by Phase 1.
- [ ] Add stronger dispatch/status correlation where supported.
- [ ] Add explicit interference classification.
- [ ] Improve reconnect state diagnostics.
- [x] Preserve fixed deadlines and exact-copy identity for the delivered hardening slice.
- [ ] Preserve them for every additional state.
- [x] Add deterministic regressions for the delivered compatibility and Play Mode policy states.
- [ ] Add deterministic regressions for every additional state.

### Phase 3 — Implement selected QoL improvements

No additional QoL candidate was selected; unchecked items are explicitly deferred. Choose only measured needs:

- [x] Add bounded richer partial-progress, call-preview, and settled renderers without changing execution content.
- [ ] Add bounded diagnostic artifact retention.
- [ ] Extend connected test filters.
- [ ] Add compact status mode.
- [ ] Extend a typed connected surface only if evidence shows `unity_pipeline_eval` and `unity_pipeline_inspect` are insufficient; keep a raw-fallback summarizer deferred by default.
- [ ] Investigate or add guarded explicit test cancellation.

Every selected item requires its own focused tests and documentation. Leave unchecked non-selected items explicitly deferred rather than treating them as incomplete MVP work.

### Phase 4 — Documentation and guidance

- [x] Update README and connected-workflow skills for the delivered first follow-up.
- [ ] Document multi-agent capabilities and attribution limitations if attribution work is selected.
- [x] Document the observed `0.4.0-exp.1` compatibility baseline.
- [ ] Document any additional version-dependent support.
- [ ] Document diagnostic retention and cleanup if added.
- [x] Preserve batchmode/connected routing boundaries.
- [x] Record delivered behavior in the `0.9.0`, `0.9.1`, and prepared `0.9.2` changelog sections.
- [x] Keep versions unchanged until separately authorized release preparation; `0.9.2` was prepared only after that authorization.

### Phase 5 — Validation and bounded review

- [x] Run focused tests for the delivered first hardening slice.
- [x] Run complete `npm test` from `pi-unity/`.
- [x] Run secret/privacy review over changed fixtures and package content.
- [x] Run `npm pack --dry-run --json` and inspect the tarball.
- [x] Compare post-hardening turns, output, latency, and error rate against MVP and pre-MVP baselines.
- [x] Perform one justified read-only specialist review for the delivered slice.
- [x] Resolve accepted findings and rerun validation.
- [ ] Ask for a checkpoint before a second broad review or material scope expansion.

## Validation Matrix

| Concern | Required evidence |
| --- | --- |
| Multi-client support | Other connected clients do not cause blanket rejection |
| Attribution | Dispatch/status correlation or explicit uncertainty fixtures |
| Interference | Pre-existing and displaced operation scenarios |
| Version compatibility | Observed `0.4.0-exp.1` fixtures plus version-labeled fixtures for any additional variants |
| Connected semantic validation | Outer, nested, stringified nested, Roslyn-diagnostic, malformed, and bounded-success evidence |
| Play Mode compilation policy | Continue, stop-and-recompile, defer, unavailable-policy, and per-session authorization cases |
| Reconnect diagnostics | Bounded transition and changed-identity cases |
| Context efficiency | Success remains aggregate and compact |
| Expanded diagnostics | Bounded failures only; no passing-test dump |
| TUI/RPC compatibility | Partial/final rendering across supported modes |
| Diagnostic privacy | Redaction, size, location, and cleanup tests |
| Filter extensions | Deterministic normalized selection tests |
| Status ergonomics | Compact/full compatibility tests |
| Cancellation | Exact-copy, explicit intent, and active-run proof if implemented |
| Package safety | Full tests, secret review, and dry-run pack |

## Acceptance Criteria

Apply only criteria for workstreams selected after Phase 0.

- [ ] Multiple connected clients remain supported without a claimed Unity-side exclusivity rule.
- [ ] Results are attributed through stable fields where available.
- [ ] Unattributable competing operations are reported explicitly rather than claimed as current-tool results.
- [x] Delivered observed `0.4.0-exp.1` response variants and Play Mode policy states have deterministic fixtures.
- [ ] Any additional response variants have versioned deterministic fixtures.
- [ ] Reconnect failures explain the exact uncertainty without changing routes.
- [x] Successful output remains compact and excludes passing-test records.
- [x] Expanded failure diagnostics remain bounded.
- [x] Added progress rendering uses partial tool updates and does not create persistent poll messages.
- [ ] Any diagnostic artifact has tested redaction, bounds, location, and cleanup behavior.
- [ ] Any added test-filter capability remains smaller and clearer than batchmode routing.
- [ ] Any compact status change preserves launch-safety information in full diagnostics.
- [x] Connected eval and purpose-built inspection have separate bounded typed surfaces with semantic failure validation.
- [ ] Any future raw fallback remains narrow, evidence-driven, and secondary to typed tools.
- [ ] Any cancellation capability is explicit and proves underlying active-run state or reports uncertainty.
- [x] Post-hardening measurements improve or preserve MVP turns, context, and correctness.
- [x] Package tests, privacy review, and dry-run pack review pass for the delivered slice.
- [x] Released changelog sections and package version reflect separately authorized release preparation.

## Risks and Stop Conditions

### Scope regrows into a second large implementation

Mitigation: Phase 0 selects only repeated post-MVP gaps. Unselected candidate workstreams remain deferred.

### Pipeline lacks stable run identity

Mitigation: report interference/uncertainty; do not infer ownership from timing alone and do not add a project-wide lock as false certainty.

### Diagnostic retention creates privacy risk

Mitigation: omit it unless bounded redaction and cleanup can be tested reliably. Never retain raw successful payloads by default.

### Connected tests absorb batchmode responsibilities

Mitigation: preserve clear routing for artifact production, complex filters, isolation, graphics, and CI.

Stop and request a decision if:

- robust attribution requires unsupported Pipeline changes;
- a candidate workstream has no repeated post-MVP evidence;
- added complexity increases ordinary tool output or model turns;
- behavior would require Editor lifecycle mutation beyond verified Play Mode exit for connected tests or Unity's own configured compilation policy, or would silently switch routes;
- diagnostic retention cannot meet privacy and cleanup requirements;
- scope expands beyond `pi-unity` ownership.

Any future commit, push, release, publication, or version change remains separately authorized.
