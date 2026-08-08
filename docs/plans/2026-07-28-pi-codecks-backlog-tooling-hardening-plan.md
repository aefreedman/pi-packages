---
title: "pi-codecks Backlog Tooling Hardening — Implementation Plan"
status: "done"
packages:
  - "pi-codecks"
tags:
  - "improvement"
---
# pi-codecks Backlog Tooling Hardening — Implementation Plan

## Status

**Closed as a superseded implementation plan.** This document is retained as historical design context and is no longer an active tracker. Unchecked boxes and incomplete gates below describe the original proposal, not current commitments.

The first slice's history was rewritten/squashed and its principal outcomes landed on `pi-codecks` `main` in `84ab9ea` (`Harden Codecks workflows and simplify bulk create`), then shipped in `v0.9.0`. Release `v0.9.1` (`d514c9d`) added cancellation, rate-limit continuation safety, bulk progress, and streamlined task guidance. The original feature-branch commits (`a2bab1c`, `4f3191c`, and `06cf43a`) are therefore historical references rather than ancestors of current `main`.

Landed outcomes include corrupt-text rejection, explicit sequential certainty states, source-labeled mutation results, structured Deck retrieval and routing, conditional package-reference registration, compact bulk-apply responses, opt-in identity verification, and later operational reliability hardening.

Two proposals were deliberately narrowed rather than completed as originally written:

- broad persisted verification became zero-read-by-default with opt-in, non-retrying identity-only verification; and
- broad assignee/display-name resolution was not adopted; callers use strict IDs obtained through user lookup.

Potential follow-up work is listed in the closure section at the end. It requires a new scoped plan or issue before implementation.

## Package context

`pi-codecks` exposes Codecks operations as Pi tools. The relevant existing public capabilities are:

- `codecks_card_search` and `codecks_card_get` for card retrieval;
- `codecks_card_bulk_create` and `codecks_card_update` for mutations;
- `codecks_deck_get` for Deck-description retrieval and `codecks_deck_update` for mutation;
- `codecks_tool_search` for lazy capability activation;
- `codecks_query` as a read-only raw fallback.

Before editing, inspect the package's tool registration, shared Codecks API client, entity-resolution helpers, result formatting, schemas/tests, `using-codecks` skill, and package-reference registration. Confirm actual filenames and test commands from the repository rather than assuming paths from this plan.

Terminology used here:

- **dry run** — validates and normalizes a mutation without writing to Codecks;
- **apply** — performs the mutation after the caller's own approval process;
- **normalized payload** — the canonical fields and resolved entity identities that would be sent remotely;
- **caller record key** — an opaque caller-provided correlation key echoed in dry-run/apply results;
- **fingerprint** — a documented deterministic hash of selected normalized fields;
- **indeterminate** — the request may have reached Codecks but the package cannot prove the remote outcome;
- **external state machine** — any caller that records operation status and resumes work; it is not a package-specific planning concept.

## Problem

A multi-card create/update evaluation exposed interface inconsistencies and avoidable verification overhead:

- bulk-create dry runs rejected one Deck UUID representation and then one assignee UUID representation, forcing retries with guessed identity forms; the session does not prove those values were valid current Codecks entity IDs, so exact reproduction is required before widening resolver behavior;
- successful creates returned useful references but not enough independently persisted data for the caller's verification needs, leading to searches plus individual `card_get` calls;
- no specialized read tool exposed a Deck and its current description, causing raw-query or package-source investigation;
- detailed search responses were much larger than exact verification and concurrency checks required;
- a title already containing Unicode replacement character `U+FFFD` reached mutation preflight without rejection; the package did not cause the upstream corruption, but it could have prevented the corrupt write;
- mutation tools did not clearly distinguish normalized requested values, dispatch-returned values, and independently persisted verification data, or provide compact correlation and resume metadata;
- capability guidance did not state identifier expectations or distinguish Deck read from Deck update clearly enough.

These are generic package issues. The solution must not encode project Row IDs, Beta milestones, planning manifests, Hero conventions, or any particular consumer repository.

## Outcome

Make `pi-codecks` a predictable execution layer for Codecks clients without promising guarantees the Codecks API cannot support. Relevant mutations reject known-corrupt text, classify uncertain outcomes safely, return clearly sourced normalized data, and expose compact exact-read capabilities without forcing raw queries or source inspection. Expand accepted identity forms only after fixtures prove that Codecks exposes and accepts those forms.

## Design decisions

1. **Evidence before resolver expansion.** Reproduce exact entity representations against mocked Codecks payloads before claiming they are supported identifiers.
2. **Dry-run/apply parity.** Dry-run and apply use the same normalization path and report the same normalization metadata unless live state changes.
3. **Source-labeled mutation responses.** Results distinguish `normalizedRequested`, `dispatchReturned`, and `persistedVerified`; locally echoed values are never labeled persisted.
4. **Unknown writes fail safely.** Potentially applied transport failures are `indeterminate`, are not retried automatically, and carry reconciliation metadata.
5. **Compact output is first-class.** Workflows can request fingerprints and exact response fields instead of complete card documents, even when internal matching still requires broader retrieval.
6. **Specialized reads precede raw query fallback.** Deck-description retrieval receives a supported structured tool.
7. **Encoding corruption fails closed.** Replacement characters and unpaired surrogates already present at the tool boundary are rejected before mutation; upstream encoding diagnosis remains outside package scope.

## Delivery decision

### First bounded slice — complete

- [x] Mutation-string validation for `U+FFFD` and unpaired surrogates.
- [x] Sequential bulk outcome semantics, including `indeterminate`, definitely-unsent records, and non-retry guidance.
- [x] Source labels for normalized request data versus dispatch-returned data, with `persistedVerified: null` and `verificationState: "not_performed"` where no read-back occurred.
- [x] `codecks_deck_get` and read-versus-update capability routing.
- [x] Public package-reference owner contract and conditional runtime registration.
- [x] Focused mocked transport, validation, routing, and registration tests.
- [x] Full `npm test` and `npm pack --dry-run --json` validation.

The reference Markdown is included in the package tarball. End-to-end `read_package_reference` availability remains conditional on a separately installed/active `@aefree/pi-package-references` runtime; that package is not currently published on npm, so installed-package retrieval is not yet proven.

### Investigate before implementation

- reproduce the exact rejected Deck and assignee identifiers and inspect their Codecks query/entity representations;
- inspect create/update dispatch response fields; and
- determine whether a bounded multi-card read-after-write can verify persisted state without recreating the per-card call amplification.

Implement only the behavior justified by those fixtures and API observations.

### Defer unless investigation establishes value

- broad user display-name or account-sequence resolution;
- a universal resolver rewrite across unrelated tools;
- automatic persisted verification when it requires one `card_get` per card or cannot establish completeness;
- strict unresolved-template validation beyond explicit opt-in;
- diagnosing or repairing upstream Windows console/code-page corruption; and
- treating a 50% total-call reduction as a release requirement.

## Implementation phases

### Phase 1 — Reproduce and classify the observed identifier failures — not completed before closure

Before changing accepted identifiers, add fixtures for the exact Deck and assignee representations observed in the failed bulk-create dry runs. Mock the Codecks query shapes and entity maps used by the current resolvers.

- Determine whether each rejected value was a valid current immutable ID, a stale or malformed ID, an account-scoped reference, or the wrong entity identity.
- Confirm that dry-run and apply already traverse the same normalization path; add a regression test to keep that parity.
- Fix resolver extraction or lookup only for representations proven valid from Codecks responses.
- Preserve rejection for stale, malformed, ambiguous, or wrong-entity identifiers.
- Return no-match versus ambiguity distinctly and document accepted forms demonstrated by tests.
- Defer display-name user resolution and user account-sequence support unless public API fixtures prove them reliable and unambiguous.

When resolution succeeds, return source metadata such as input, resolved immutable ID, visible label/reference where available, and resolution basis. Do not expose unnecessary account data.

**Gate:** exact regression fixtures explain both observed failures; every proven-valid form normalizes identically in dry-run and apply, while invalid forms remain rejected.

### Phase 2 — Reject known-corrupt text at mutation preflight — complete

Validate every title, body, Deck description, and other caller-authored mutation string for:

- Unicode replacement character `U+FFFD`;
- unpaired UTF-16 surrogate code units; and
- unresolved template placeholders only when the caller explicitly opts into strict content validation.

Return the field and UTF-16/code-point offset in the validation error. Preserve valid punctuation, composed/decomposed Unicode, em dashes, and emoji.

Do not claim the package can detect the console or file conversion that produced `U+FFFD` before the tool received the string. Tests should cover tool-boundary validation and JSON/UTF-8 request round trips, including Windows, without assigning upstream encoding repair to this package.

**Gate:** [x] A generic title containing `U+FFFD` and a string containing an unpaired surrogate fail before dispatch, while valid Unicode is preserved by mocked transport coverage. Strict unresolved-template validation remains intentionally deferred.

### Phase 3 — Classify sequential, failed, and indeterminate mutation outcomes — complete

Clarify and test existing bulk behavior:

- complete all locally knowable structural, content, and resolver validation before the first mutation request;
- if any preflight validation fails, dispatch no mutations;
- explicitly report that current bulk application is sequential and may be partially applied;
- classify definitely unsent or explicitly rejected records as `failed`;
- classify timeouts, connection loss after send, malformed success responses, and other potentially applied writes as `indeterminate`;
- never automatically retry an indeterminate mutation;
- return per-record certainty, attempt metadata safe to expose, and a stable caller correlation key for reconciliation;
- preserve mandatory dry-run/review guidance for bulk workflows.

Use `correlationKey` or `actionKey`, not `idempotencyKey`, unless the package later enforces actual idempotency.

**Gate:** [x] Preflight failures prevent all dispatches, and mocked ambiguous transport failure leaves the attempted record `indeterminate` and later records `definitely_unsent` without retry.

### Phase 4 — Add source-labeled normalized result envelopes — core contract complete; persisted verification deferred

Extend `codecks_card_bulk_create`, `codecks_card_bulk_update`, and singular `codecks_card_update` with stable structured JSON envelopes. Keep the bulk and singular contracts explicit rather than treating them as one operation.

For dry-run, return per record:

- caller correlation key;
- normalized title/body and mutation fields;
- resolved Deck, milestone, assignee, and parent identities where supported;
- canonical normalized-request fingerprint;
- duplicate-candidate summary; and
- validation warnings/errors.

For apply, separate:

- `normalizedRequested` — values derived locally and submitted;
- `dispatchReturned` — fields actually returned by Codecks mutation dispatch; and
- `persistedVerified` — fields independently read back after mutation, or `null` with an explicit verification state.

Do not call locally echoed request fields persisted. First inspect actual create/update dispatch responses. If they are insufficient, design one bounded batched read-after-write path before promising persisted fingerprints. Defer automatic persisted verification if Codecks cannot provide a bounded reliable read; callers can still use the returned identity and compact exact reads.

Include the per-record operation status from Phase 3 and response schema version. A caller correlation key is echoed but does not weaken duplicate checks or imply remote idempotency.

**Gate:** [x] Bulk create, bulk update, and singular update expose response schema version 1 plus `normalizedRequested`, `dispatchReturned`, `persistedVerified`, and `verificationState`; no echoed field is mislabeled as persisted. `persistedVerified` remains `null` because bounded read-after-write has not been justified or implemented.

### Phase 5 — Add structured Deck retrieval and package reference registration — Deck retrieval complete; reference runtime integration conditional

Add `codecks_deck_get`, initially supporting only identity forms proven by existing Deck query fixtures: immutable ID when present in fetched entities, account sequence, and exact visible title. Return:

- Deck immutable ID, account sequence/reference, and title;
- current description;
- archive/status metadata when available; and
- only bounded metadata needed to identify or safely edit the Deck.

Update `codecks_tool_search` so read intent activates `codecks_deck_get`, while edit intent activates `codecks_deck_update`. Keep `codecks_query` as a last-resort read-only fallback.

Register a public package reference for the installed package and test the actual registered package name/path used by `read_package_reference`.

**Gate:** [x] Mocked Deck retrieval, read-versus-update routing, registration contracts, and tarball inclusion pass. End-to-end public-reference retrieval was deferred because the separate package-reference runtime remains optional.

### Phase 6 — Add compact verification responses — superseded

This proposal was not carried forward. Later tooling favored direct specialized operations, compact operation results, explicit certainty/completeness metadata, and optional targeted verification over a caller-maintained search/fingerprint handshake. Reconsider it only if a concrete consumer demonstrates reconciliation overhead that existing compact search and exact retrieval cannot address.

The original proposal would have extended `codecks_card_search` with a compact verification/fingerprint response mode. The response should contain only caller-requested output fields plus:

- match and returned counts;
- completeness, pagination exhaustion, scanned count, and truncation reason;
- card short reference and immutable ID;
- a documented fingerprint over caller-selected normalized fields; and
- canonical echoed query parameters.

Exact text/body matching and body fingerprints may still require fetching content internally. The contract promises compact returned output, not necessarily narrower remote retrieval. Document fingerprint canonicalization and version it.

Keep detailed mode for human inspection. Avoid project-specific marker semantics and phrase the gate in generic exact-membership terms.

**Gate:** an archived-inclusive exact query can return compact membership and fingerprint evidence with explicit completeness guarantees, without returning complete card bodies.

### Phase 7 — Capability guidance and reference documentation — closed partially complete

Update package tool descriptions, `using-codecks` skill guidance, and registered package references.

- [ ] Document accepted identifiers per field with examples after Phase 1 establishes evidence-backed forms.
- [x] Explain normalized dry-run/apply behavior and source-labeled results.
- [x] Superseded the proposed search/fingerprint handshake with operation-first guidance and targeted verification.
- [x] Explain result certainty and indeterminate recovery.
- [x] Route Deck reads to `codecks_deck_get`.
- [ ] Prove installed-package `read_package_reference` retrieval; the owner contract and packaged reference exist, but runtime availability is unresolved.
- [x] Ensure `codecks_tool_search` distinguishes the smallest sufficient Deck read or mutation capability.

**Gate:** a fresh agent can select the correct tools and identifier forms from capability guidance alone.

### Phase 8 — Telemetry and regression tests — first-slice coverage complete; broader evaluation not completed before closure

Add package tests and lightweight operation metadata for:

- [x] Existing dry-run/apply normalization parity regression coverage.
- [ ] Exact originating identifier fixtures and evidence-backed immutable ID/title/reference inputs.
- [ ] Expanded ambiguity/no-match diagnostics where Phase 1 proves a gap.
- [x] Unicode corruption rejection and valid Unicode preservation.
- [x] First-slice normalized result source labeling and schema version coverage.
- [x] Bulk partial/indeterminate/definitely-unsent outcomes.
- [ ] Compact search completeness and fingerprints.
- [x] Deck get/update routing.
- [x] Package-reference registration contract and tarball inclusion.
- [ ] End-to-end installed package-reference retrieval.

Include tool version and response schema version in all structured envelopes. Avoid logging card content or credentials in telemetry.

Use three evaluation layers:

1. unit tests with mocked Codecks responses;
2. integration tests against mocked HTTP transport, including partial and unknown outcomes; and
3. an explicitly approved live evaluation in the account's **Test** Deck.

The live evaluation must be generic and isolated:

- resolve the exact Test Deck through the public resolver and fail on ambiguity;
- hard-block every non-Test Deck in the eval harness;
- use unique `PI-CODECKS-EVAL-<run-id>` titles/content rather than project identifiers or production tags;
- begin with one parent and one child, then test a five-parent/five-child batch only after the small eval passes;
- use dry-run before apply and require explicit human approval for each live mutation set;
- record created card references for reuse because archive/delete may be unavailable;
- do not assign production milestones, Runs, or comments;
- never mutate a Deck description during a card-operation eval; test Deck-description changes separately with explicit approval.

Compare:

- total and per-tool call counts;
- validation retries;
- follow-up searches/gets;
- response bytes and approximate tokens;
- dry-run/apply normalization parity;
- recovery behavior after a simulated unknown result;
- proof that no non-Test entity was mutated.

## Package acceptance targets

For the five-parent/five-child generic Test Deck evaluation:

- zero identifier-format retries for identity forms proven and documented by Phase 1 fixtures;
- no per-card `card_get` calls when bounded persisted verification is implemented and succeeds; otherwise report the explicit verification gap rather than counting echoed fields as proof;
- no raw Codecks query or package-source inspection for Deck retrieval;
- corrupted Unicode rejected before mutation;
- complete compact exact-search results with explicit pagination evidence;
- every bulk result classified per record as created, updated, failed, indeterminate, or definitely unsent as the final schema defines;
- no mutation outside the resolved Test Deck;
- record a package-only baseline using the same Codecks operations and report call/byte changes by capability. Treat a 50% reduction as an evaluation goal, not a release gate, because local workflow calls are outside this package's control.

## Compatibility and migration

- Preserve current human-readable text output where callers explicitly request it.
- Add response schema versions and retain existing top-level success/error fields during a deprecation period.
- Keep title/name resolution supported, but prefer immutable IDs in normalized output.
- Do not silently reinterpret numeric identifiers; report the accepted identity kind.
- Keep raw query available for genuine unsupported read gaps, not routine Deck or card verification.
- Publish migration notes for external callers and provide a compatibility fixture demonstrating old and new envelopes during the deprecation period.

## Non-goals

- Do not add project-specific approval, manifest, Row-ID, milestone, tag, hierarchy, or marker policy to `pi-codecks`.
- Do not make bulk mutation approval decisions on behalf of callers.
- Do not weaken duplicate discovery or archived-card handling.
- Do not add paid-plan or Journey behavior to the core workflow.
- Do not expose credentials, unrestricted account scans, or archive/delete operations.

## Closure and remaining follow-up candidates

This plan is done because its implementation-tracking role was superseded by the released `v0.9.0`/`v0.9.1` contracts, not because every original proposal was implemented. The current package contract and changelog are authoritative.

No high-value incomplete work remains from this plan. Compact exact-search fingerprints are superseded: their canonical search/store/requery/compare workflow would add handshaking and state management that conflicts with the later operation-first tooling direction.

Evidence-gated follow-up candidates:

- recover and classify the exact rejected Deck and assignee identifiers only if the original inputs become available or a current failure reproduces the gap; do not broaden resolution speculatively;
- prove `read_package_reference` end to end when the optional runtime is installed;
- add external-caller migration/deprecation notes if a supported consumer still depends on the detailed schema-v1 envelope; and
- run the original five-parent/five-child Test Deck evaluation only if it answers a current decision not already covered by protected live integration.

Automatic full-field persisted verification, broad identity resolution, and search-fingerprint reconciliation remain intentionally deferred or superseded. Any candidate above should be opened as new work with current acceptance criteria rather than reopening this plan.
