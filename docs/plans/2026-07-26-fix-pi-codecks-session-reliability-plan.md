---
title: "Harden Pi Codecks Bulk and Search Reliability"
status: "done"
packages:
  - "pi-codecks"
tags:
  - "fix"
---
# Harden Pi Codecks Bulk and Search Reliability

## Purpose and Boundary

Correct the repeatable `pi-codecks` defects and capability gaps exposed while creating and reviewing the Run 116 backlog. The package should fail fast on invalid bulk records, make dry runs trustworthy, avoid repeated full-scope scans, diagnose cancellation accurately, and support common multi-card operations without forcing dozens of individual tool calls.

This plan covers the generic Codecks package. Project-specific Beta decomposition, Hero-effort expectations, Alpha/Beta policy, `scope.csv` reconciliation, and Run-planning sequence belong in the `nor-planning` project workflow and are non-goals here.

This plan does not authorize live tracker mutations, release/publish work, a version bump, or changes to the two source sessions.

## Coordination Contract

Implement this plan as the independent `pi-codecks` lane under `docs/plans/2026-07-27-july-26-27-parallel-implementation-coordination-plan.md`. The assigned agent may manage a `pi-codecks` task branch, make local commits, and fast-forward completed work into the recorded local integration branch under that plan, but may not push, release, publish, perform a cross-lane or non-fast-forward merge, or rewrite history. It may begin in parallel with the `pi-extras` session-analysis lane and the workflow-package lanes. Keep one implementation owner for `pi-codecks` because the ordered phases converge on `src/codecks-core.ts`; do not split overlapping phases among concurrent agents in the same repository.

The related analyzer plan consumes historical evidence from these defects but does not gate Codecks implementation. After both packages pass their own acceptance criteria, run one read-only integration comparison so the analyzer distinguishes historical incidents from the final current `pi-codecks` source. No live Codecks mutation is authorized by either plan.

## Evidence and Current Behavior

The two reviewed sessions made 320 Codecks calls. The original backlog session made 209 Codecks calls, including 78 searches, 39 card retrievals, 31 individual Run assignments, 11 bulk updates, and 7 bulk creates.

### Bulk input and preview defect

`pi-codecks/src/codecks-core.ts` currently declares both bulk record collections as `array(any())`:

- `codecks_card_bulk_create` at approximately `src/codecks-core.ts:6998`;
- `codecks_card_bulk_update` at approximately `src/codecks-core.ts:7093`.

An AUD-002 bulk-create payload supplied `assignee: "Sam"`, although only `assigneeId` is supported. The tool accepted and ignored the unknown field. Its dry run omitted assignee information, then apply created two cards assigned to the default user. Corrective card updates were required afterward.

The current preview reports title, deck, milestone, parent, and duplicate candidates, but not the complete normalized mutation. It therefore cannot prove that owner, effort, priority, card type, tags, Run, and other fields will be applied as intended.

### Search and request-budget failure

Observed stalls included:

- ten parallel searches with `scanLimit: 5000` waiting roughly 15 minutes before all returned `Operation aborted.`;
- eight parallel searches with `scanLimit: 10000` waiting roughly 211 seconds before aborting;
- a four-card bulk-create preview waiting roughly 364 seconds before aborting;
- an 18-card bulk update taking roughly 583 seconds.

`src/codecks-core.ts` has a shared request limiter, while bulk-create duplicate detection calls `findPotentialDuplicateCards` once per record. Parallel broad searches and per-record duplicate scans therefore multiply account scans and queue time. Cancellation is surfaced only as the generic `Operation aborted.` string.

### Identifier and presentation friction

Eight `codecks_card_get` calls passed account sequences such as `2481` as bare identifiers and failed. Retrying as `seq:2481` worked. The skill currently documents that bare numerics mean short codes and `seq:<number>` means an account sequence, but structured outputs do not consistently preserve a directly reusable typed reference.

Dry runs and agent summaries also exposed UUIDs and internal hashes when visible deck names, card short codes, and a concise human review would have been more useful.

### Bulk capability gap

Run population required 31 individual `codecks_card_update_run` calls. The current bulk-update path does not include Run assignment, parent changes, effort, priority, or tags. This makes ordinary backlog and Run operations unnecessarily long and increases partial-failure risk.

## Goals

- Reject malformed or unsupported bulk records before any API request.
- Make dry-run output a complete normalized representation of the intended mutation.
- Ensure apply uses the same normalization and validation path as preview.
- Reduce bulk duplicate detection from one broad search per record to one bounded scope scan per compatible group where possible.
- Prevent or explicitly diagnose unsafe concurrent broad-search fan-out.
- Preserve typed card identifier semantics across tool outputs and follow-up calls.
- Provide bounded bulk support for common Run, parent, effort, priority, and tag updates.
- Prefer visible names and short codes in human-facing summaries while retaining immutable IDs in structured diagnostic fields.
- Preserve current mutation authorization, one-attempt non-idempotent dispatch, and preview-before-apply policy.

## Non-Goals

- Do not encode the `nor-planning` Beta row-marker format in `pi-codecks`.
- Do not assert that Hero cards universally cannot carry effort. Codecks may permit it; project workflows decide whether Heroes are expected to carry effort.
- Do not automatically treat Alpha cards as invalid Beta evidence without an explicit scope or precondition.
- Do not add archive, delete, trash, paid-plan, Journey, or integration operations.
- Do not silently retry ambiguous mutations.
- Do not expose a generic unbounded account export.
- Do not release or publish as part of implementation.

## Design Decisions

### 1. Typed bulk records and unknown-key rejection

Define reusable TypeBox schemas for bulk create and bulk update records instead of `tool.schema.any()`.

Bulk-create records should explicitly model the fields supported by `card_create`. Bulk-update records should explicitly model the fields supported by the selected batch design. Unknown keys must produce an indexed validation error such as `cards[0].assignee is unsupported; use assigneeId` before duplicate searches or mutations begin.

Keep the public top-level tool names stable. Tightening acceptance of previously ignored fields is an intentional safety correction, not a compatibility behavior to preserve.

### 2. Shared normalization for preview and apply

Extract a side-effect-free normalization stage that:

- validates title/body/card-type semantics;
- resolves deck and milestone targets;
- resolves and validates `assigneeId`;
- resolves parent and Run targets where supported;
- normalizes effort, priority, tags, content mode, and hand placement;
- records visible names, immutable IDs, and reusable card references separately;
- returns indexed errors without dispatching mutations.

Both dry run and apply must consume this normalized representation. Apply must not reinterpret or silently default fields differently from preview.

The structured preview for every card must include all fields that can affect the resulting card. Compact text may summarize those fields, but JSON must remain complete.

### 3. Efficient duplicate detection and multi-query discovery

First optimize bulk-create duplicate detection internally:

- group records by resolved deck/milestone scope;
- fetch each compatible scope once with bounded pagination;
- index normalized titles locally;
- report `complete`, `scanned`, `scanLimit`, and per-record duplicate candidates;
- fail or mark the preview incomplete when a safe duplicate decision cannot be made.

Then evaluate a generic `codecks_card_batch_search` tool for workflows that need many marker/title/content queries against one shared scope. If added, it should accept bounded keyed queries, scan the shared scope once, return matches by key, and expose completeness. It must not embed Beta-specific reconciliation policy.

Do not implement a batch-search public tool until the internal shared-scan primitive and its request-budget tests are stable.

### 4. Concurrency and cancellation diagnostics

Add package-owned protection around read fan-out:

- serialize or cap concurrent account-scan operations at a small tested limit;
- distinguish queue wait, caller cancellation, request timeout, semantic API error, and rate-limit response;
- include elapsed time, requests attempted, queue wait, and a bounded recovery hint in structured errors;
- avoid reporting successful empty results after an incomplete or cancelled scan.

Replace generic cancellation output with stable categories such as `caller_aborted`, `rate_limit_queue_aborted`, or `request_timeout` where the cause is known. Preserve sanitized messages and never expose credentials or headers.

Update `skills/using-codecks/SKILL.md` and loader guidance to prohibit parallel full-account/high-`scanLimit` searches and recommend shared-scope batch discovery or narrow sequential searches.

### 5. Typed, reusable identifiers

For card results that expose account sequence and short code, add explicit reusable fields such as:

- `cardRef: "$52c"` when a short code is available;
- `accountSeqRef: "seq:2481"` when account sequence is exposed.

On a bare numeric card lookup that produces no short-code match, return a non-mutating diagnostic hint that `seq:<number>` is required if the input came from `accountSeq`. Do not silently reinterpret the identifier, because bare-number-as-short-code behavior is documented and may be intentional.

Resolve deck/milestone UUIDs to visible names for text and preview summaries. Retain immutable IDs in structured fields for automation.

### 6. Bounded multi-card mutation support

Prefer one typed bulk-update tool with operation-specific validation if it can preserve clear semantics. Otherwise add dedicated batch tools where endpoint behavior differs materially.

Required evaluated fields/operations:

- effort;
- priority;
- tags;
- Run assignment/removal;
- parent assignment/removal.

Every batch operation must provide:

- dry-run by default;
- indexed target resolution and before/after or current/proposed summaries;
- explicit completeness and invalid-record counts;
- `continueOnError` behavior with clear partial-apply reporting;
- no transparent retry of an ambiguous mutation;
- a bounded maximum record count.

Do not force semantically distinct parent or Run writes through `card_update` if Codecks requires different resolution or endpoint behavior; a shared preview envelope can still make separate batch tools consistent.

### 7. Human review output

Text output should answer what a user must review:

- card title and short code when existing;
- create versus update;
- owner/assignee;
- effort and priority;
- visible deck and milestone;
- parent title/short code;
- Run label/sequence;
- duplicates, warnings, and incomplete-scan state.

UUIDs, account sequences, and fingerprints remain available in structured JSON but should not dominate ordinary text output. Package tools should not introduce approval hashes merely for presentation; higher-level workflows may bind previews internally and present a concise approval summary.

## Progress Tracking

This ledger is authoritative for this plan's implementation state. Update it after each phase handoff and local integration; detailed checklist and acceptance boxes below remain the requirement-level record.

- [x] **C Phases 1-7 — Strict schema through documentation/package validation:** complete at `pi-codecks/main@328687f` from task branch `fix/session-reliability`. The reliability matrix passed: strict pre-network validation, normalized preview/apply, one shared scan across 1/4/23/100 records, bounded cancellation taxonomy, identifiers, 31-record Run batch, and partial failure behavior.
- [x] **C package completion and local integration:** complete. `main` fast-forwarded from `0a419e8` to `328687f`; task branch retained and worktree clean. `npm test`, pack validation/smoke, dry-run pack (18 files), diff check, and privacy scan passed. Live read-only target check was skipped because no explicit safe `CODECKS_TEST_DECK` target existed; no live mutation occurred.
- [x] **C/S read-only integration comparison:** complete and passed against `pi-extras/main@047b915` and `pi-codecks/main@328687f`. S preserves the historical incidents while targeted current-source verification reports all four Codecks remediation features as `current_source_confirmed` / `likely_already_fixed`; no live calls/mutations or original private JSONL reanalysis.

When implementation begins, change the active phase to `in progress` and record its assigned owner. Do not check a phase until every corresponding checklist item and required validation-matrix row passes or an explicit skipped check is recorded.

## Implementation Checklist

### Phase 1 — Lock down bulk schemas and reproduce the defect

- [ ] Add a regression fixture for a bulk-create record containing unsupported `assignee: "Sam"`.
- [ ] Assert that the fixture fails before network access and recommends `assigneeId`/`codecks_user_lookup`.
- [ ] Replace bulk-create `array(any())` with a strict typed record schema.
- [ ] Replace bulk-update `array(any())` with a strict typed record schema.
- [ ] Add indexed validation for unknown fields, missing targets, and no-op records.
- [ ] Preserve valid existing create/update record behavior.
- [ ] Add package-registration tests that inspect nested bulk schemas, not only top-level fields.

### Phase 2 — Normalize once and make dry runs trustworthy

- [ ] Extract side-effect-free create/update normalization helpers.
- [ ] Resolve visible target names and immutable IDs during preview.
- [ ] Include assignee, effort, priority, tags, card type, parent, Run, content mode, and hand state where applicable.
- [ ] Ensure dry run and apply call the same normalization code.
- [ ] Add tests proving defaults and resolved fields cannot differ between preview and apply.
- [ ] Add tests for unresolved assignees, decks, milestones, parents, and Runs.
- [ ] Verify no mutation dispatch occurs when any non-continuable normalization error exists.

### Phase 3 — Remove repeated scans

- [ ] Add a bounded shared-scope card scan/index primitive.
- [ ] Group duplicate checks by resolved scope.
- [ ] Replace one-search-per-card duplicate detection with local title matching over the shared index.
- [ ] Return scan completeness and request-budget metadata.
- [ ] Add request-count tests for 1, 4, 23, and 100-card previews.
- [ ] Add a test proving a 23-card preview does not make 23 full-scope scans.
- [ ] Decide, document, and test whether a public keyed batch-search tool is warranted.

### Phase 4 — Concurrency and error taxonomy

- [ ] Add a tested concurrency limit for account-scan operations.
- [ ] Track queue wait and elapsed operation time.
- [ ] Replace generic known-cause abort errors with stable structured categories.
- [ ] Preserve cancellation responsiveness while waiting on the rate limiter.
- [ ] Add parallel-search tests modeled on the 8- and 10-search failure clusters without using live credentials.
- [ ] Add skill and loader guidance against broad parallel search fan-out.
- [ ] Preserve semantic API-error and secret-redaction behavior.

### Phase 5 — Identifier and presentation improvements

- [ ] Add reusable typed card-reference fields to relevant structured outputs.
- [ ] Add the `seq:` suggestion for numeric not-found cases without automatic reinterpretation.
- [ ] Resolve visible deck/milestone names in previews and text output.
- [ ] Add tests that ordinary text prefers names and short codes over UUIDs.
- [ ] Preserve immutable IDs in JSON for deterministic automation.

### Phase 6 — Multi-card mutation support

- [ ] Specify whether each required operation belongs in expanded bulk update or a dedicated batch tool.
- [ ] Add dry-run/apply support for Run assignment and removal.
- [ ] Add dry-run/apply support for parent assignment and removal.
- [ ] Add supported effort, priority, and tag updates.
- [ ] Add partial-failure and `continueOnError` tests.
- [ ] Add tests showing a 31-card Run assignment can be represented by one preview and one batch apply call.
- [ ] Register new capabilities in dynamic tool loading with the smallest sufficient aliases and safety guidance.

### Phase 7 — Documentation and package validation

- [ ] Update `skills/using-codecks/SKILL.md`.
- [ ] Update `README.md` bulk/search examples and identifier guidance.
- [ ] Add an `## Unreleased` changelog entry without changing the package version.
- [ ] Run credential-free package tests.
- [ ] Run package-manifest validation.
- [ ] Run `npm pack --dry-run --json` from `pi-codecks` and inspect included files.
- [ ] Run opt-in live read-only validation only when credentials and a safe target are explicitly configured.
- [ ] Do not run live mutation tests without separate explicit authorization and a dedicated test deck.

## Validation Matrix

| Concern | Required evidence |
|---|---|
| Unknown bulk field | Strict-schema unit test; zero network calls |
| Assignee correctness | Preview/apply parity fixture using explicit `assigneeId` |
| Duplicate efficiency | Request-count test over multi-card input |
| Cancellation diagnosis | Deterministic fake-clock/abort tests with stable categories |
| Parallel search safety | Bounded concurrency test; no unbounded queued fan-out |
| Identifier semantics | Short-code, UUID, URL, bare numeric, and `seq:` fixtures |
| Bulk Run assignment | One preview/apply batch with indexed outcomes |
| Partial failure | No retry of ambiguous mutation; accurate applied/failed counts |
| User-facing output | Snapshot tests preferring titles/names/short codes |
| Compatibility | Existing unit and registration suites remain green |

## Acceptance Criteria

- [ ] `codecks_card_bulk_create` and `codecks_card_bulk_update` no longer accept arbitrary records.
- [ ] Unsupported `assignee` cannot be silently ignored.
- [ ] Dry-run JSON displays every normalized field that apply can mutate.
- [ ] Preview and apply share one normalization path.
- [ ] A multi-card duplicate preview performs bounded shared-scope scans rather than one broad scan per card.
- [ ] Incomplete or aborted scans are never reported as definitive no-match evidence.
- [ ] Known cancellation causes have distinct structured error categories and recovery guidance.
- [ ] Broad concurrent search fan-out is bounded by runtime behavior and discouraged by package guidance.
- [ ] Card results expose directly reusable short-code and account-sequence references.
- [ ] Human-facing output uses visible names and short codes by default.
- [ ] Common Run and parent changes can be previewed and applied in bounded batches.
- [ ] Credential-free tests cover all reproduced defects.
- [ ] `CHANGELOG.md` records the final user-visible behavior under `## Unreleased` without a version bump.

## Rollout and Compatibility

Implement the strict schema and preview correctness first; they address the mutation defect with the smallest surface change. Land shared-scan and cancellation work next, then add new public batch capabilities only after internal primitives and request-count tests are stable. Follow the coordination plan's package-local completion gate before the final read-only analyzer/current-source comparison.

Preserve current tool names and documented valid inputs. Callers relying on ignored unknown keys will now receive actionable validation errors. Treat that as an intentional safety correction and call it out in the changelog.

Before any release, run a package secret/sensitive-content scan and review `npm pack --dry-run`. Release preparation, SemVer selection, publication, and repository push remain separate user-authorized work.
