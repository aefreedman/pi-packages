---
title: "Harden pi-codecks Bulk Create and Rate-Queue Reliability"
status: "pending"
packages:
  - "pi-codecks"
tags:
  - "fix"
---

# Harden pi-codecks Bulk Create and Rate-Queue Reliability

## Status

Ready for implementation. All product and architecture decisions are resolved. Package work will occur on `pi-codecks` branch `feature/bulk-create-rate-limit-simplification`, created from `main` at published tag `v0.10.0` (`4118b20`).

## Context

The original investigation used a detached `v0.9.1` worktree and Pi sessions `019fec97-4f61-7171-b80c-f770481b0455` and `019fecb1-174e-79b7-afbd-3bdb027fbd4f`. After release, the findings were rechecked against `v0.10.0` on the main `pi-codecks` repository.

Observed behavior:

- A nine-record bulk-create preview exceeded the four-logical-title-probe budget and switched to a 3,000-card account fallback scan. The scan used six requests and remained incomplete.
- The approved nine-card root creation then succeeded under `duplicatePolicy=best_effort`.
- A later child-card bulk create stopped after seven processed records while waiting 77.6 seconds in the request-rate queue.
- Subsequent reads in the same extension process remained blocked. A read in a new Pi session waited 33.6 minutes before cancellation, consistent with extension-process global cooldown state surviving session boundaries.
- Bulk progress provides stage snapshots, but no heartbeat or durable diagnostic is produced while a request is waiting in the rate gate.

Published `0.10.0` adds environment, built-in 1Password, and external-helper credential-provider architecture, but it does not change the duplicate-discovery threshold, cooldown policy, queue architecture, or bulk-progress cadence described here. The provider boundary makes account/origin scoping more important: authenticated configuration is now resolved per top-level operation, while request timestamps and `serverCooldownUntil` remain shared module-global state.

## Problem statement

Three related design problems make bulk creation expensive and operationally opaque:

1. Bulk create performs package-enforced duplicate discovery even though duplicate prevention is not a package safety requirement. Its four-title threshold and account fallback couple a write tool to an expensive, use-case-specific search policy.
2. The extension-process rate gate can hold all Codecks operations behind a long server-directed cooldown without exposing the cause, deadline, owner, or remaining wait. Published code accepts `Retry-After` from every response and stores an unbounded module-global deadline.
3. Bulk-create progress does not update while a request waits in the rate gate, so a normal short pacing delay and a stalled call look identical in the TUI.

These problems amplify each other: broad duplicate scans consume requests, optional post-create identity reads consume additional requests, and any resulting cooldown becomes invisible to all later operations.

## Goals

- Keep bulk create focused on validating, pacing, dispatching, and reporting the requested writes; leave optional likely-match discovery to the search tool and caller.
- Remove hidden cosmetic/enrichment reads from bulk and single-card creation; trust successful dispatch responses and return what Codecks supplied.
- Prevent malformed, inappropriate, or extreme cooldown headers from silently wedging the extension process.
- Make rate-gate waits observable without changing final tool result contracts unnecessarily.
- Preserve safe partial-application semantics: never replay an indeterminate or successfully created card.
- Keep cancellation prompt and ensure untouched records remain definitely unsent.
- Add deterministic tests for the failure patterns represented by the two sessions.

## Non-goals

- Circumventing Codecks server rate limits.
- Automatically retrying non-idempotent card creation after ambiguous failures.
- Claiming global duplicate absence when credential visibility or bounded scans cannot prove it.
- Adding a general background job system unless the status design demonstrates that one is necessary.
- Researching or implementing the Codecks web application's unified search grammar; that belongs in a follow-up update.
- Changing package version or publishing as part of implementation.

## Architecture and design decisions

### 1. Decision: remove duplicate discovery from bulk create

Simplicity is the governing requirement. Exact-title duplicate detection is not a `pi-codecks` safety invariant, and project-specific marker detection does not belong in the generic package. Bulk create should not enforce either strategy.

Change `codecks_card_bulk_create` so it:

- validates and normalizes every requested record before dispatch;
- provides a dry-run preview of exactly what would be written;
- paces physical requests within the known Codecks rate limit;
- reports created, failed, indeterminate, and definitely-unsent records; and
- performs no implicit title probes or account scan.

Remove `duplicatePolicy`, `duplicateLimit`, `duplicateScanLimit`, duplicate candidates, duplicate completeness, the four-title budget, parent-local duplicate restrictions, and account fallback from the bulk-create contract. Remove legacy inputs and result fields immediately; strict schema validation should reject removed inputs clearly. Do not add deprecated no-ops, aliases, or compatibility machinery because this workspace is the package's only consumer.

Likely-match checks belong to `codecks_card_search` and remain optional caller-controlled reads. A caller that cares about duplicates can search by title/content and useful filters before approving the bulk create. The caller decides what constitutes a meaningful match; bulk create does not reinterpret search results as a block.

The Codecks web application already exposes a unified search grammar for content/title, Deck, milestone, owner, tags, workflow state, effort, priority, Run, Hero/sub-card state, locking, and negation. Investigating whether `codecks_card_search` can wrap that native capability is useful but deferred to a separate follow-up plan and update.

This plan does not research, redesign, or expand card search. It only preserves the existing search tool as the optional caller-controlled place for likely-match checks. Removing implicit duplicate discovery from bulk create does not depend on search changes.

### 2. Decision: use one simple observable rolling-window gate

The package owns request pacing because it is the component making physical Codecks requests. Agents should submit the intended operation once; they should not count cards, split batches, invent delays, or use a four-card pacing convention to approximate the API limit.

Document the Codecks API limit as 40 requests per five-second window and keep the transport-level limiter aligned with it. Whether the server implements a rolling or fixed window does not need to affect this design: the package uses a conservative local five-second window and should never need to wait much longer than five seconds before another attempt. The limiter counts each physical HTTP request when it is attempted, regardless of which public tool or bulk-operation stage produced it. Bulk create does not need to predict its complete request count before starting; normalization reads and dispatches pass through the same gate as they occur.

Keep the mechanism small:

- retain an in-memory rolling timestamp window at the shared request transport;
- before each request, proceed immediately when capacity exists or wait until the oldest relevant timestamp expires;
- when waiting, emit TUI progress immediately and refresh it once per second with the reason, elapsed wait, and approximate remaining wait;
- treat a genuine `429 Retry-After` response as a server-directed cooldown of at most five seconds and expose the same waiting information;
- do not accept `Retry-After` from successful or unrelated responses as a global cooldown;
- reject a malformed or longer-than-five-second `Retry-After` value with a structured error instead of silently sleeping;
- keep waits cancellable; and
- clear expired timestamps and cooldown state naturally without persistence or manual recovery.

A normal local rolling-window wait should finish and dispatch without becoming a tool failure. A server `429`, malformed/excessive cooldown, cancellation, or request failure must return the correct structured category and enough sanitized timing/request evidence for the agent to explain what happened. For non-idempotent bulk creation, preserve successful and indeterminate outcomes and mark untouched records definitely unsent. Recovery remains simple: after the short window passes, the agent can make another request using only continuation-safe records.

This replaces heuristic card-count pacing. The package counts actual HTTP requests; the agent expresses work.

### 3. Decision: keep a gate; do not build a scheduler or queue service

The pre-hardening tools worked adequately without operation scheduling. The missing behavior was narrow: agents could cause more than 40 physical requests in five seconds, and the package neither paced those requests nor explained a server rate-limit response. That does not justify queue identities, fairness policy, reservations, persistent status, or a background scheduling service.

Use one small in-memory gate in the shared HTTP transport:

1. Remove timestamps older than five seconds.
2. If fewer than 40 attempts remain in the current local window, record the new attempt and send it.
3. Otherwise calculate when the oldest relevant timestamp expires, wait only that long, and recheck.
4. While waiting, publish immediate TUI feedback and update it once per second.
5. Keep the wait cancellable and bounded by the five-second window.

Every physical request re-enters this gate. Public tools and bulk operations do not reserve capacity or manage their own pacing. Concurrent callers may wake and recheck the same gate; no explicit FIFO promise is needed as long as the 40-per-five-second bound is maintained and cancellation cannot leak state.

On a genuine `429`, return an accurate structured `rate_limited` outcome for the request that failed, including sanitized `Retry-After`, attempted-request count, and recovery guidance. Record only a validated cooldown of at most five seconds so a subsequent request waits visibly if necessary. Do not silently keep the failed call alive until the user aborts, and do not retry a non-idempotent mutation.

All state is process-local and disposable. Extension reload clears it. No state needs to survive sessions, forks, or process restarts. If a future demonstrated workload needs fairness, that should be a separate change backed by evidence rather than part of this fix.

### 4. Decision: transient TUI feedback and accurate final results are sufficient

Do not add an operation-status tool, durable log, ring buffer, retained operation history, or cross-session inspection. The user can inspect Codecks itself when they need to see remote card state. `pi-codecks` only needs to explain its own current local wait and the outcome it directly observed.

While a tool call is waiting at the local rate gate, show one concise TUI update immediately and refresh it once per second. The message needs only:

- that Codecks request pacing is active;
- elapsed wait;
- approximate remaining wait, bounded by the five-second window; and
- current bulk record progress when applicable.

When the call finishes or fails, return the existing operation result plus the correct structured category and bounded request/wait timing. A genuine `429` must be labeled `rate_limited`, not collapsed into a generic API error or left running silently. Bulk-create results must continue to distinguish created, failed, indeterminate, and definitely-unsent records.

No package diagnostic needs to reconstruct what happened remotely after the call. Returned Codecks identities and the Codecks UI are the source for remote-state inspection.

### 5. Decision: use the same bounded gate behavior for every operation

No operation-class wait policy is needed. Reads, scans, and mutations all use the same transport gate before each physical request.

- A local capacity wait lasts only until the next slot in the five-second window and remains visible and cancellable.
- The gate rechecks after waking rather than assuming capacity.
- A genuine `429` returns promptly as `rate_limited`; the failed call does not remain alive waiting for an agent-specific budget.
- A subsequent call may wait visibly for the validated remainder of the server cooldown, capped at five seconds.
- Callers do not configure longer waits or per-tool budgets.
- Existing network request timeouts remain separate from rate pacing and are outside this decision.

For bulk mutations, waiting occurs before the next dispatch and therefore does not make that untouched record ambiguous. Existing partial-result rules still preserve prior successes, distinguish indeterminate requests, and mark records that received no request definitely unsent.

### 6. Decision: remove post-create identity verification

`verification=identity` is an optional bulk-create mode that performs an additional exact card read after every successful create response. It checks that the dispatch-returned card identity can be read back, but it does not make creation idempotent, verify the complete card content, or change whether the create request succeeded. In the observed operation it approximately doubled request usage.

Remove this option and its per-record verification fields. A successful Codecks create response and its returned card ID/reference are sufficient package evidence. If the dispatch result is ambiguous, preserve the existing `indeterminate` outcome rather than trying to resolve it with an automatic read. If a user or agent wants to inspect created cards, it can use the returned references with `codecks_card_get` or look in Codecks.

Do not replace per-card verification with batching, deferred verification, or another automatic reconciliation system.

### 7. Decision: simplify the remaining create contract

Use one bulk-create result contract rather than separate detailed schema-v1 and compact schema-v2 projections. Remove `outputMode`, `responseSchemaVersion`, response-size budgeting, and the duplicated compatibility representations that existed to carry duplicate and verification machinery.

For a dry-run, return each normalized requested record. For apply, return each record's index, optional caller `correlationKey`, status, certainty, dispatch-returned card identity/reference, and bounded error/recovery data when applicable.

Keep `correlationKey`. It is useful for mapping results back to caller-owned table, spreadsheet, CSV, or import rows. Echo it unchanged and continue to state that it is not an idempotency key.

Remove bulk-create payload fingerprints and `actionKey`. Codecks does not know these values, and they do not prove whether a request was applied. Also remove the `created` compatibility alias, raw `dispatchReturned` payload copy, `persistedVerified`, verification fields, duplicate metadata/warnings, and duplicate-specific reconciliation wording.

Remove `continueOnError`. Bulk create validates every record before dispatch, applies sequentially, and stops on the first dispatch failure. Preserve earlier successes, classify an ambiguous attempted request as `indeterminate`, and mark every untouched record `definitely_unsent`.

Normalization should resolve only values needed to construct a valid dispatch payload and useful dry-run review. Share repeated Deck, milestone, assignee, and parent resolutions within one bulk operation. Do not make extra reads solely to add display-name, title, reference, or other cosmetic enrichment when the required ID/value is already known.

Apply the same dispatch-trust boundary to single-card `card_create`: remove title-search fallback and post-create metadata reads. Return the identity and metadata supplied by the successful create response. If Codecks does not return a reusable identity, report it as unavailable rather than searching to infer one. Explicit follow-up inspection remains available through `codecks_card_get` or the Codecks UI.

## Implementation execution contract

### Repository and branch

- Implementation repository: `pi-codecks/`
- Base: `main` at `v0.10.0` (`4118b20`)
- Feature branch: `feature/bulk-create-rate-limit-simplification`
- Keep package version `0.10.0`; record work only under `CHANGELOG.md` → `Unreleased`.
- Do not push, publish, release, bump version, or integrate into `main` without a later user checkpoint.

### Subagent workflow

Use subagents, but keep one implementation writer because the transport gate, create implementations, registrations, rendering, tests, and guidance are tightly coupled.

1. The parent confirms the feature branch is clean and delegates one implementation worker with the complete decisions in this plan.
2. The worker edits directly on the feature branch, runs focused tests while iterating, then runs the required package validation commands. It may make focused commits on the feature branch and must report changed files, commands, validation output, and residual risks.
3. After the writer finishes, run one fresh-context read-only reviewer against the feature-branch diff. The reviewer checks simplification, request pacing correctness, mutation certainty, schema/docs alignment, and unnecessary retained machinery; it does not edit.
4. The parent applies any accepted corrections as the sole follow-up writer, reruns affected tests, and summarizes the final branch state.
5. Ask for a user checkpoint before fast-forwarding `main`, pushing, releasing, publishing, adding another specialist, or materially expanding scope.

Do not run parallel writers in `pi-codecks`. Do not use separate worktrees for implementation unless the user changes the branch strategy; the owned feature branch is the single mutation lane.

### Primary implementation surfaces

The writer should inspect and update at least:

- `src/codecks-core.ts` — shared rate gate, progress propagation, single create, bulk create, outcomes, removed helpers;
- `index.ts` — public schemas, argument aliases, call/progress rendering, prompt guidance;
- `src/codecks-tool-loading.ts` — deferred capability guidance;
- `tests/bulk-create-progress-reliability.test.ts` — rolling-window pacing, one-second TUI updates, `429`, cancellation, partial outcomes;
- `tests/bulk-create-simplification.test.ts` — replace duplicate/verification coverage with the simplified contract;
- `tests/bulk-create-characterization.test.ts` — replace old scan/verification/byte budgets with physical-request characterization or remove the dedicated suite if no distinct value remains;
- `tests/session-reliability.test.ts`, `tests/resolvable-tool-registration.test.ts`, `tests/tool-rendering.test.ts`, `tests/cdx-tool-updates.test.ts`, and `tests/package-validation.test.ts` — public contract and regression alignment;
- `README.md`, `references/codecks/tool-contract.md`, `skills/using-codecks/references/bulk-operations.md`, relevant eval guidance, and `CHANGELOG.md` — simplified behavior and documented 40-request/five-second limit.

Search the repository for every removed input, result field, duplicate/verification phrase, and old pacing instruction before declaring cleanup complete.

## Implementation sequence

### Phase 1: Characterize and instrument

- Add deterministic regression fixtures derived from the two sessions without copying card content or credentials.
- Add a test where a successful response contains `Retry-After` and verify that it cannot establish a cooldown unless explicitly supported by policy.
- Add tests for large numeric values, future HTTP dates, malformed values, clock skew, and cooldown cancellation.
- Add only the minimal injectable clock/progress hooks needed to test rate-gate timing and TUI updates deterministically.
- Characterize bulk-create and single-create request counts after removing duplicate discovery, post-create verification, title-search fallback, and cosmetic enrichment reads: required normalization lookups and dispatches only.

Exit criterion: tests reproduce the invisible long-wait and strategy-cliff risks before behavioral changes are introduced.

### Phase 2: Harden cooldown semantics

- Document the API's rolling-window limit and the package's matching transport defaults.
- Restrict server cooldown observation to genuine rate-limit responses.
- Validate and cap accepted cooldown values.
- Emit immediate and periodically refreshed TUI feedback during local-window and server-cooldown waits.
- Return distinct structured categories for caller cancellation, server rate limiting, malformed/excessive cooldown, and request failure.
- Preserve sanitized timing and request metadata through `card_get`, searches, bulk create, and other public tool wrappers instead of collapsing it to generic `api_error`.

Exit criterion: no response can create an unbounded invisible wait, and all blocked operations receive actionable structured diagnostics.

### Phase 3: Keep the transport gate observable

- Retain one process-local rolling-window gate in the shared HTTP transport.
- Remove scheduler, explicit waiter-queue, fairness, reservation, and persistence requirements.
- Add immediate and once-per-second TUI updates during local-window waits.
- Return genuine `429` responses promptly with accurate structured rate-limit evidence instead of silently waiting.
- Verify concurrent callers recheck the gate, preserve the 40-per-five-second bound, and cancel without leaked timers or state.

Exit criterion: requests are paced without agent heuristics, local waits remain at most about five seconds and visibly count down, and server rate-limit failures return promptly with correct recovery evidence.

### Phase 4: Remove bulk duplicate discovery

- Delete bulk-create title probes, broad account fallback, duplicate policies, duplicate metadata, and parent-local duplicate restrictions.
- Keep dry-run focused on normalized write intent and expected mutation request count.
- Update guidance so optional likely-match review uses the existing `codecks_card_search` before approval.
- Record native Codecks web-search integration as deferred follow-up work without expanding this implementation.

Exit criterion: bulk create performs no implicit search and no native-search redesign has entered this plan's scope.

### Phase 5: Simplify create inputs, results, and hidden reads

- Remove bulk-create `verification`, `outputMode`, and `continueOnError` inputs.
- Remove dual response schemas, fingerprints, `actionKey`, compatibility aliases, raw dispatch copies, verification fields, and obsolete response-size budgets.
- Keep optional caller `correlationKey` for mapping table/spreadsheet/import rows to results.
- Stop bulk apply on the first dispatch failure and retain accurate prior/attempted/untouched outcomes.
- Share required repeated normalization resolutions and remove cosmetic enrichment reads.
- Remove single-card create's title-search fallback and post-create metadata read.
- Trust successful dispatch responses, retain returned card IDs/references, and preserve `indeterminate` for ambiguous dispatch outcomes without automatic reconciliation reads.
- Update guidance to use explicit `codecks_card_get` only when a caller actually needs follow-up inspection.

Exit criterion: bulk and single-card creation perform no automatic post-create reads, and bulk create exposes one small result contract.

### Phase 6: Validate and document

- Run credential-free unit, rendering, schema-lifecycle, package, and tarball validation.
- Run bounded local live validation against the Codecks Deck named `Test` after credential-free validation passes. Use unique test markers, keep mutations limited to create behavior needed by this plan, and report any cards left behind. Do not intentionally trigger a live rate limit; validate pacing and `429` handling deterministically.
- Update README, `using-codecks` bulk guidance, public tool contract, and `CHANGELOG.md` under `Unreleased`.
- Document and test the deliberate simplified bulk-create schema revision; backward compatibility is not required.

## Test matrix

At minimum, cover:

- 1, 4, 5, 9, 34, and 100-card bulk creates with no duplicate-search requests;
- repeated normalized titles and same title in different Deck/milestone scopes without package-enforced duplicate rejection;
- clear schema rejection for removed duplicate-discovery, verification, output-mode, and continue-on-error inputs;
- optional preflight searches remaining separate from bulk-create execution;
- `correlationKey` round-tripping unchanged for table, spreadsheet, CSV, and import row mapping;
- first dispatch failure stopping later creates and marking untouched records definitely unsent;
- `Retry-After` on 200, 429, 503, and unrelated failures;
- integer, HTTP-date, malformed, negative-equivalent, overflow, and excessively long cooldown values;
- cancellation before enqueue, while queued, during cooldown, during fetch, and after a successful non-idempotent dispatch;
- concurrent narrow read, broad scan, and bulk mutation fairness;
- immediate and once-per-second TUI progress during a bounded rate-gate wait;
- extension reload clearing in-memory state;
- one simplified bulk result contract without schema-version or output-mode branches;
- partial creates with created, indeterminate, failed, and definitely-unsent records;
- successful bulk and single create responses returning supplied reusable identities without automatic follow-up reads;
- successful create responses without identities reporting them unavailable without title search;
- ambiguous create responses remaining indeterminate;

## Acceptance criteria

Implementation is complete only when:

- bulk create performs no implicit duplicate search or account scan;
- bulk create performs no automatic post-create read;
- single create performs no title-search fallback or automatic post-create metadata read;
- removed inputs are absent from public schemas and rejected by strict validation;
- bulk create uses one result contract and retains `correlationKey` unchanged;
- apply validates the full batch, dispatches sequentially, stops at the first dispatch failure, preserves prior successes, classifies ambiguous attempts as indeterminate, and marks untouched records definitely unsent;
- every physical Codecks HTTP request passes through the shared 40-requests-per-five-seconds gate;
- local gate waits show immediate TUI feedback and update once per second;
- only a genuine `429` can establish a validated server cooldown, automatic cooldown never exceeds five seconds, and the failed request returns promptly as `rate_limited`;
- cancellation remains prompt and cannot leak timers or pacing state;
- no scheduler, waiter queue, persistent status, log, ring buffer, compatibility shim, or native-search redesign is introduced;
- source, registration, rendering, tests, skills, references, README, and `Unreleased` changelog agree.

### Required validation

Run from `pi-codecks/`:

```bash
npm ci
npm run typecheck
npm test
npm run pack:validate
npm run pack:smoke
npm run pack:dry-run
```

Focused tests should be run during implementation before the full suite. After those credential-free checks pass, local live validation is authorized only against the Codecks Deck named `Test`. Use the existing `npm run test:integration` harness with its test-deck configuration where it covers the changed behavior; add only a bounded focused local check if necessary. Do not target production Decks, intentionally force `429`, fan out requests, or leave unreported test cards.

The final report must include the feature branch name, commits if any, changed-file summary, validation commands/results, whether local `Test` Deck validation ran or was blocked by configuration, any created card references left behind, removed public fields, and residual risks. A passing test suite is not sufficient if repository search still finds stale public duplicate, verification, dual-schema, or agent-managed pacing guidance.

## Security and privacy constraints

- Never log tokens, authorization headers, complete request payloads, card bodies, or unsanitized API error bodies.
- Live validation must use the existing explicitly selected disposable test deck and protected credential workflow.
- Session-derived fixtures must preserve timing and state transitions only, not production card content.

## Design decisions complete

The architecture questions in this plan are resolved. Implementation may remove duplicate-discovery, verification, output-mode, continue-on-error, dual-schema, fingerprint/action-key, compatibility-result, and hidden post-create lookup behavior without a compatibility layer. Keep `correlationKey` as the caller-owned row-mapping field. The package schema, tests, guidance, README, tool contract, and `CHANGELOG.md` must move to the simplified contract together.
