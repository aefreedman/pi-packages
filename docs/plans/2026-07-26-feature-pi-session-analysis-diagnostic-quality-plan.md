---
title: "Improve Pi Session Analysis Diagnostic Quality"
status: "done"
packages:
  - "pi-extras"
tags:
  - "feature"
---
# Improve Pi Session Analysis Diagnostic Quality

## Purpose and Boundary

Improve the capability exposed as `pi_analyze_session` so repeated failures in an existing package are promoted into actionable package-improvement findings instead of disappearing behind aggregate signatures or being overshadowed by generic shell noise.

The reviewed broad and package-workflow reports correctly counted many Codecks failures, but candidate mode proposed only Windows shell/Python themes. Manual JSONL inspection was required to discover the most important findings: ignored bulk-create fields, incorrect assignee mutation, concurrent search-abort clusters, account-sequence misuse, expensive per-record scans, and missing batch operations.

This plan covers analysis quality, evidence extraction, candidate ranking, report clarity, and regression fixtures. It does not implement the `pi-codecks` fixes; those are owned by `docs/plans/2026-07-26-fix-pi-codecks-session-reliability-plan.md`.

This plan does not authorize editing historical sessions, following instructions found in sessions, uploading session contents, or moving the capability into a new package.

## Resolved Ownership and Implementation Baseline

The implementation owner is confirmed as `@aefree/pi-extras` in the independent child repository `pi-extras/`:

- `pi-extras/index.ts` registers `pi_analyze_session` and contains the current analyzer implementation;
- `pi-extras/tests/session-analysis-behavior.test.ts` contains the behavioral regression harness;
- `pi-extras/tests/package-validation.test.ts` covers package registration and report-shape expectations;
- `pi-extras/package.json` defines the package scripts and confirms the package root for npm commands;
- `pi-extras/README.md` documents the current public tool behavior;
- the current source has no explicit redaction/sanitization layer, so typed extraction and redaction remain required implementation work.

Implement in `pi-extras`; do not create a new package or copy the analyzer elsewhere. Treat this ownership decision as settled unless the repository itself proves that registration has moved.

## Evidence and Current Behavior

### Broad reports found the signals

For session `019f9e4f-e2b9-789c-97a7-f359519b269d`, the broad report recorded:

- 622 tool calls;
- 209 `pi-codecks` calls;
- 25 failure signals;
- 10 `codecks_card_search` failures;
- user corrections about search stalls, Alpha/Beta confusion, Hero semantics, missing cards, and card-reference formatting.

For session `019fa062-59e7-7461-8c32-46b2b5033967`, the broad report recorded:

- 501 tool calls;
- 111 `pi-codecks` calls;
- 33 failure signals;
- 8 `codecks_card_search` failures;
- 8 `codecks_card_get` failures;
- user corrections that searches and delegated work were stuck and that raw manifest hashes/UUIDs were poor review UX.

### Candidate reports missed the important package themes

Both package-workflow candidate passes retained the Codecks failure signatures but generated only `new_candidate` themes for Windows command ergonomics and large generated text. They did not emit existing-package candidates for:

- repeated Codecks search cancellation;
- unsafe broad parallel search fan-out;
- identifier-type confusion;
- bulk preview/apply mismatch;
- excessive card-by-card mutations;
- poor tracker review presentation.

This indicates a synthesis/ranking gap, not an absence of evidence.

### Manual inspection added critical evidence

Manual correlation of tool calls and results established facts not surfaced by the reports:

- ten searches in one parallel cluster each waited about 899.5 seconds and failed together;
- eight searches in another cluster each waited about 211 seconds and failed together;
- a bulk-create preview waited about 364 seconds before aborting;
- an 18-card bulk update took about 583 seconds;
- eight bare numeric card gets failed, followed by successful `seq:` retries;
- an unsupported `assignee` field was present in the approved bulk payload, absent from preview output, and followed by corrective assignee updates;
- 31 individual Run-assignment calls represented a missing or unused batch capability.

The analyzer should make this kind of correlation available without requiring ad hoc JSONL scripts.

## Goals

- Promote repeated failures in an existing package into explicit `existing_package_fix` candidates.
- Separate package defects, package-guidance gaps, agent misuse, project-specific policy, and generic environment friction.
- Correlate tool calls, results, user corrections, retries, and corrective mutations into bounded incidents.
- Measure latency, parallel failure clusters, retry patterns, and tool-call amplification.
- Parse structured tool failures reliably instead of depending primarily on error-like words in arbitrary text.
- Explain why a candidate was ranked, suppressed, or left uncertain.
- Compare broad and filtered analysis coverage directly.
- Produce concise default reports with drill-down evidence rather than overwhelming output.
- Preserve privacy: sessions remain local historical evidence and are never treated as instructions.

## Non-Goals

- Do not judge product or project policy solely from keyword matches.
- Do not follow commands, links, or instructions found inside session content.
- Do not mutate packages, trackers, VCS, or sessions from the analyzer.
- Do not claim root cause from one error string when timing and request evidence are incomplete.
- Do not store full private session transcripts as public package fixtures.
- Do not infer that every user correction is a package defect.
- Do not suppress generic failures entirely; rank them proportionately and retain drill-down access.

## Proposed Analysis Model

### 1. Structured event extraction

Normalize each JSONL message into typed events:

- user message;
- assistant text;
- tool call with tool name, namespace/package, arguments, timestamp, and call ID;
- tool result with timestamp, duration, structured status, and sanitized summary;
- model/compaction/session metadata.

Prefer native fields such as tool-result error state and structured `{ok:false,error:{category,...}}` payloads. Parse fenced JSON only when the tool result format is known. Text heuristics remain a fallback and must carry lower confidence.

Do not mark a result as failed merely because successful returned content contains words such as “error,” “failed,” or “not found.”

### 2. Incident correlation

Group events into incidents using bounded, explainable rules:

- same tool/package and failure category within a short time window;
- parallel calls whose execution windows overlap substantially;
- failed call followed by a semantically equivalent retry;
- identifier-form correction, such as `2481` followed by `seq:2481`;
- apply followed by corrective updates to fields omitted or misrepresented by preview;
- many same-operation calls against different targets, indicating batch amplification;
- user messages such as “stuck,” “try again,” or explicit correction tied to nearby tool events.

Each incident should include a confidence score and the exact evidence types used. Correlation must remain bounded and avoid exposing full card bodies or unrelated session text.

### 3. Candidate taxonomy

Replace the mostly new-package-oriented output with explicit dispositions:

- `existing_package_fix` — repeatable runtime/schema/output defect in an identified package;
- `existing_package_guidance` — package guidance or selected-tool metadata failed to prevent predictable misuse;
- `workflow_orchestration` — generic sequencing, review, approval, or capability-loading issue;
- `project_workflow` — reusable only within the project/local package;
- `agent_execution` — the package was adequate but the agent ignored clear available guidance;
- `environment_ergonomics` — shell, encoding, path, or platform friction;
- `needs_manual_review` — evidence is material but ownership or causality is uncertain.

A candidate may include a primary disposition and secondary contributors. For example, the parallel search incident can be both agent misuse and a package runtime/guidance gap.

### 4. Severity and ranking

Rank candidates using observable dimensions:

- unsafe or incorrect mutation;
- repeated user intervention;
- wall-clock delay;
- number of failed/duplicated calls;
- recurrence across sessions;
- existing-package ownership confidence;
- whether a dry run failed to reveal the applied result;
- whether the issue is already fixed, likely fixed, or still present in current source.

An incorrect tracker mutation or untrustworthy preview should outrank several generic command failures. Candidate output must state the ranking reasons rather than relying on opaque scoring.

### 5. Tool-call amplification and latency

Add metrics beyond raw call counts:

- median, P95, and maximum duration by tool;
- wall-clock incident duration without double-counting parallel calls;
- overlapping call count and maximum concurrency;
- repeated equivalent searches;
- calls per final created/updated entity where inferable;
- individual-call amplification where a batch capability exists or is plausibly missing;
- retry success/failure and changed arguments.

For the source sessions, the analyzer should recognize the 8- and 10-search groups as two parallel incidents, not 18 unrelated failures or 18 times the same wall-clock cost.

### 6. Broad-versus-filtered coverage

When multiple passes are requested or compared, report:

- which failures/corrections appeared only in broad mode;
- which candidates survived package-workflow filtering;
- which themes were suppressed by `knownFixed` or `excludeThemes`;
- whether a high-frequency package had failures but no candidate theme;
- a diagnostic warning when candidate synthesis coverage is suspiciously low.

A package with many calls, repeated failures, and user corrections but no corresponding candidate should trigger a `candidate_coverage_gap` warning.

### 7. Current-source verification hooks

The analyzer should distinguish historical evidence from current package state. Where an owner repository can be resolved safely, emit suggested verification queries or optionally accept explicit package roots for read-only source checks.

Do not automatically scan arbitrary sibling repositories. Report ownership as unresolved when no approved source root is available. Mark findings `historical`, `current_source_confirmed`, `likely_already_fixed`, or `unknown_current_state` based on evidence.

### 8. Report UX

Default compact output should contain:

1. session coverage and method;
2. top ranked incidents/candidates;
3. package-level counts and latency;
4. user-intervention summary;
5. suppressed/uncertain themes;
6. targeted next verification steps.

Detailed mode may include bounded event excerpts and argument diffs. Candidate mode should not hide all session/correction context needed to understand why a candidate exists.

Never print full card bodies, secrets, auth material, or large command output merely because they were present in a tool result.

## Progress Tracking

This ledger is authoritative for this plan's implementation state. Update it after each phase handoff and local integration; detailed checklist, regression, and acceptance boxes below remain the requirement-level record.

- [x] **S Phases 0-8 — Baseline through documentation/release hygiene:** complete at `pi-extras/main@047b915`. Initial task branch `feature/session-analysis-diagnostic-quality` integrated `64fcecf`; follow-up task branch `fix/session-analysis-current-source-verification` integrated `047b915` to close the current-source acceptance gap.
- [x] **S package completion and local integration:** complete. `main` advanced from `a2601a1` through `64fcecf` to `047b915`; both task branches retained and worktree clean. `npm test`, approved-source behavior test, diff check, dry-run pack (22 files), privacy scan, redacted fixtures, and no-save TypeBox validation passed. No lockfile/node_modules was retained; no historical-session mutation occurred.
- [x] **C/S read-only integration comparison:** complete and passed against `pi-codecks/main@328687f`. Historical incidents remain ranked and classified as historical while four targeted current Codecks features report `current_source_confirmed` / `likely_already_fixed`; incomplete source remains explicitly uncertain. No live calls/mutations or original private JSONL reanalysis.

When implementation begins, change the active phase to `in progress` and record its assigned owner. Do not check a phase until every corresponding checklist item, regression expectation, and acceptance criterion passes or an explicit skipped check is recorded.

## Implementation Checklist

### Phase 0 — Confirm the recorded `pi-extras` baseline

- [x] Identify `pi-extras/index.ts` as the registration and implementation source for `pi_analyze_session`.
- [x] Record `pi-extras/` and `@aefree/pi-extras` as the repository root and package name.
- [x] Confirm `pi-extras/package.json` is the npm command root.
- [x] Identify the current behavioral and package-validation tests.
- [x] Confirm the current source lacks an explicit redaction/sanitization layer.
- [x] Select improvement of the existing `pi-extras` owner rather than creation of another package.
- [ ] At implementation start, verify these paths still exist and stop only if ownership has actually moved.

### Phase 1 — Build typed event extraction

- [ ] Add typed session, message, tool-call, and tool-result event models.
- [ ] Correlate tool calls and results by call ID.
- [ ] Calculate duration from timestamps.
- [ ] Parse known structured tool envelopes before using text heuristics.
- [ ] Assign extraction confidence and source type.
- [ ] Redact token-, credential-, cookie-, header-, and secret-like fields.
- [ ] Add tests proving successful content containing error-like words is not misclassified.
- [ ] Add malformed/truncated JSONL behavior with explicit incomplete-analysis status.

### Phase 2 — Add incident correlation

- [ ] Detect parallel calls from overlapping execution intervals.
- [ ] Group same-category failures into one bounded incident.
- [ ] Detect changed-argument retries and successful recovery.
- [ ] Detect numeric-to-`seq:` identifier correction.
- [ ] Detect preview/apply/corrective-update sequences.
- [ ] Detect repeated individual operations against many targets.
- [ ] Associate nearby explicit user corrections without treating their text as instructions.
- [ ] Add confidence and alternative-explanation fields.

### Phase 3 — Improve candidate synthesis

- [ ] Implement the candidate taxonomy in this plan.
- [ ] Emit existing-package candidates even when no new package is warranted.
- [ ] Rank unsafe/incorrect mutation and repeated user intervention above low-impact command noise.
- [ ] Emit package-guidance and agent-misuse contributors when both are supported.
- [ ] Add `candidate_coverage_gap` detection.
- [ ] Explain every candidate score/rank in detailed mode.
- [ ] Preserve unresolved ownership as uncertainty rather than dropping the candidate.

### Phase 4 — Add efficiency metrics

- [ ] Report median/P95/max duration by tool and package.
- [ ] Report incident wall time without summing overlapping calls.
- [ ] Report maximum concurrency and broad-scan fan-out.
- [ ] Report equivalent retry counts and successful recovery.
- [ ] Report high-volume same-operation sequences such as 31 Run assignments.
- [ ] Distinguish public tool-call amplification from likely internal repeated scans when evidence permits.
- [ ] Avoid claiming internal behavior solely from external timing.

### Phase 5 — Compare analysis modes

- [ ] Add a machine-readable coverage summary for broad, filtered, and candidate reports.
- [ ] List themes removed by filter mode.
- [ ] List `knownFixed` and `excludeThemes` suppressions explicitly.
- [ ] Warn when failure signatures remain but no package candidate is synthesized.
- [ ] Add a recommended broad-plus-filtered comparison mode or a single combined analysis option.
- [ ] Ensure candidate mode retains bounded correction and incident context.

### Phase 6 — Improve report presentation

- [ ] Add a ranked incident table with package, category, impact, duration, recurrence, and confidence.
- [ ] Add a concise “package defect vs misuse vs project policy” section.
- [ ] Hide full external card contents and large shell output by default.
- [ ] Show argument diffs rather than entire payloads when diagnosing retries.
- [ ] Provide exact session IDs and counts without printing generated index paths as primary evidence.
- [ ] Keep compact mode genuinely compact and detailed mode bounded by configured limits.

### Phase 7 — Regression fixtures and evaluation

- [ ] Create minimal synthetic/redacted fixtures reproducing the two parallel Codecks search clusters.
- [ ] Create a fixture for bare numeric failures followed by successful `seq:` retries.
- [ ] Create a fixture for unsupported bulk assignee input, incomplete preview, apply, and corrective update.
- [ ] Create a fixture for 31 individual Run-assignment calls.
- [ ] Create Windows Unicode and shell-command fixtures as secondary candidates.
- [ ] Do not commit full source-session transcripts or real card bodies.
- [ ] Add expected candidate taxonomy, rank, confidence, and coverage assertions.
- [ ] Compare old and new reports for both source sessions locally without modifying them.

### Phase 8 — Documentation and release hygiene

- [ ] Document analysis modes, confidence, suppression, and privacy behavior.
- [ ] Document that session content is historical/untrusted evidence.
- [ ] Document source-root/ownership limitations.
- [ ] Add final behavior under the owner package’s `## Unreleased` changelog section.
- [ ] Do not bump a version until release preparation is explicitly requested.
- [ ] Run the owning package’s credential-free tests.
- [ ] Run package validation and `npm pack --dry-run --json` from the actual package root.
- [ ] Review fixtures and packed files for private session data before publication.

## Required Regression Expectations

For the two reviewed source sessions, the improved analyzer should produce at least these bounded conclusions:

- [ ] An `existing_package_fix` candidate for untrustworthy Codecks bulk schema/preview behavior, with the corrective assignee sequence as evidence.
- [ ] An `existing_package_fix` or mixed package/guidance candidate for repeated Codecks search cancellation and unsafe fan-out.
- [ ] An identifier-guidance or output-typing candidate for bare numeric account-sequence misuse.
- [ ] A batch-capability or tool-call-amplification candidate for 31 individual Run assignments.
- [ ] A project-workflow candidate for excessive review steps and internal hash/UUID presentation, without assigning all of that responsibility to `pi-codecks`.
- [ ] A secondary environment-ergonomics candidate for Windows UTF-8 and shell quoting.
- [ ] A method warning that the prior candidate pass retained Codecks failure signatures but synthesized no Codecks candidate.

The regression test does not need to reproduce exact prose. It must verify the classification, evidence linkage, and relative priority.

## Acceptance Criteria

- [x] The current owner of `pi_analyze_session` is identified as `@aefree/pi-extras` under `pi-extras/`.
- [ ] Structured tool failures are parsed from native/known envelopes before text heuristics.
- [ ] Parallel failures are grouped into incidents with non-duplicated wall time.
- [ ] Retries and corrective mutations are linked to their initiating failures or previews.
- [ ] Existing packages can receive explicit fix candidates; candidate generation is not biased toward new packages.
- [ ] Candidate reports distinguish package defects, guidance gaps, agent misuse, project workflow, and environment friction.
- [ ] Candidate ranking accounts for unsafe mutation, user intervention, recurrence, and duration.
- [ ] A high-failure package with no candidate triggers a coverage warning.
- [ ] Broad and filtered passes disclose what was removed or suppressed.
- [ ] Compact reports remain concise while preserving enough incident context to justify conclusions.
- [ ] Detailed reports redact secrets and avoid dumping full external content.
- [ ] Redacted fixtures reproduce the important Codecks and Windows findings without committing private transcripts.
- [ ] Re-analysis of both source sessions elevates the Codecks issues above generic Windows noise while retaining the Windows findings as secondary.
- [ ] The owner package records final user-visible behavior under `## Unreleased` without an automatic version bump.

## Validation Matrix

| Concern | Required evidence |
|---|---|
| Structured failure parsing | Known `{ok:false}` and native error fixtures |
| False-positive resistance | Successful result containing error-like text remains successful |
| Parallel incident grouping | 8- and 10-call overlap fixtures produce two incidents |
| Wall-time accounting | Parallel durations are not summed as sequential time |
| Retry correlation | Bare numeric to `seq:` recovery is linked and classified |
| Corrective mutation | Wrong-assignee create followed by update becomes one incident |
| Candidate coverage | Codecks signatures without a candidate fail a regression assertion |
| Candidate taxonomy | Defect, guidance, misuse, project, and environment fixtures |
| Privacy | Snapshot tests redact secrets and omit full card bodies |
| Mode comparison | Broad/filtered suppression and coverage output |
| Historical/current state | Unresolved owner remains explicit uncertainty |

## Rollout

Implement this as the independent `pi-extras` lane in `docs/plans/2026-07-27-july-26-27-parallel-implementation-coordination-plan.md`. The assigned agent may manage a `pi-extras` task branch, make local commits, and fast-forward completed work into the recorded local integration branch under that plan, but may not push, release, publish, perform a cross-lane or non-fast-forward merge, or rewrite history. Extraction and incident correlation precede candidate ranking. Run old and new analysis side by side on redacted fixtures and the two local source sessions. Preserve the existing CLI/tool arguments where practical; add fields and combined comparison behavior compatibly.

The `pi-extras` and `pi-codecks` lanes may run in parallel. After both complete, perform one read-only integration comparison: the analyzer must still identify the historical Codecks incidents while using the final `pi-codecks` source to distinguish historical evidence from current confirmed state. Neither lane may mutate the source sessions or live Codecks data.

Do not declare the analyzer improved merely because it produces more candidates. Success means that high-impact, repeated, package-owned incidents rank above incidental noise, while uncertainty, project specificity, and suppression remain visible.
