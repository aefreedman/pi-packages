---
title: "Simplify Pi Codecks Bulk Create for Direct Agent Workflows"
status: "done"
packages:
  - "pi-codecks"
tags:
  - "refactor"
---

# Simplify pi-codecks bulk create for direct agent workflows

## Question

How should `pi-codecks` retain the useful bulk reliability fixes from `328687f`, `a2bab1c`, and `88d41ed` without forcing ordinary direct agent workflows through full-account scans, one verification read per created card, and external-state-machine-oriented result envelopes?

## Evidence

Recent `nor-planning` backlog work exposed real generic package defects, but the deprecated project coordinator also imposed requirements that ordinary `pi-codecks` callers do not need.

Useful changes included:

- strict bulk record schemas and rejection of unsupported `assignee` fields;
- preview/apply normalization parity;
- one-attempt mutation dispatch and explicit `failed`, `indeterminate`, and `definitely_unsent` outcomes;
- reusable `cardRef` and `accountSeqRef` values;
- bounded account-scan concurrency and clearer cancellation categories;
- expanded bulk update support;
- corrupt Unicode rejection;
- source-labeled normalized and dispatch-returned values;
- structured Deck retrieval; and
- robust extraction of card identities returned by create dispatches.

Three parts became overfitted or operationally expensive:

1. `scanBulkCreateDuplicates` calls `fetchPagedCards` with `filters: {}`, scans the entire account, and only then filters by Deck/milestone in memory. Apply blocks when that scan exceeds the default 3,000-card limit. The observed account contained roughly 3,237 cards, so a four-card apply failed until the caller increased the scan limit.
2. `88d41ed` added one persisted identity query after every identifiable successful create. A 100-card apply can therefore perform 100 creates plus 100 sequential verification reads. This reversed the earlier hardening decision to defer automatic verification when it required one read per card.
3. Structured create results contain normalized request data twice, fingerprints/action keys, dispatch output, duplicate identity projections, and verification fields. Compact text output does not foreground the new `$reference`, so agents needing identities tend to request the much larger JSON result.

The current deterministic tests pass, but they encode rather than detect this overhead. In particular, the one-card reliability test expects preview scan + apply scan + persisted identity lookup.

## Desired outcome

Make bulk create efficient and understandable for direct Pi agent use:

```text
strict normalized preview
        ↓
explicit caller/user review
        ↓
bounded create apply
        ↓
dispatch-returned card identities
        ↓
caller performs only meaningful bounded read-back
```

`pi-codecks` should remain a generic execution package. It must not own project topology, external manifest state, caller approval state, or a descendant-card registry.

## Principles

- [x] Preserve strict validation and preview/apply normalization parity.
- [x] Preserve one-attempt non-idempotent writes and conservative indeterminate outcomes.
- [x] Treat dispatch-returned identities as useful facts without calling them independently persisted verification.
- [x] Make additional persisted identity verification explicit and opt-in.
- [x] Keep duplicate discovery useful without making account size an unrelated hard block.
- [x] Return compact created references by default after apply.
- [x] Keep detailed normalized/diagnostic envelopes available only when callers ask for them.
- [x] Do not introduce approval tokens, local mutation journals, workflow-provider dependencies, or project-specific markers.
- [x] Measure request count and output size using representative direct-agent scenarios.

## Decision record

### Decided

- **Duplicate policy:** normal apply should use `best_effort` when duplicate discovery is incomplete only because a bounded scan reached its limit. It must surface that incompleteness prominently, while callers that need a complete guarantee can explicitly select `required`. Cancelled, timed-out, queue-rejected, or otherwise infrastructure-failed discovery remains conservative: it does not authorize creates merely by falling back to best effort.
- **Result contract:** add an explicit `outputMode`. Keep the current response-schema-v1 detailed envelope for compatibility. If compact becomes the default structured shape, version that compact shape rather than silently changing v1 detailed consumers.
- **Compatibility diagnostics:** retain `created` in detailed compatibility output. Retain `actionKey` where it is needed for reconciliation. Keep normalized fingerprints detailed-only or internal rather than duplicating them in compact continuation results.
- **Verification:** dispatch-returned identities are the default fact. Persisted identity verification remains a narrowly useful opt-in, not the default.
- **Dependencies:** Pi-host peers are host-provided peer contracts, not independent Pi-package dependencies subscribers must install. Optional package-reference and secret integrations are not required for ordinary `pi-codecks` operation.

### Partially answered

- **Bounded duplicate discovery:** title-contains is the most reliable narrow primitive and still requires normalized exact-title and scope matching on the client. A bounded current-account probe found immutable Deck-ID filtering works now, but historical live evidence records Deck and milestone filter failures, so Deck filtering is optimization-only with fallback. Non-null milestone filtering, parent filtering, deleted-card behavior, and bounded title-set limits remain unproven.
- **Verification value:** opt-in identity verification remains appropriate for callers that specifically need to reconcile an ambiguous dispatch identity. Direct parent/structure read-back is generally the more meaningful caller-controlled follow-up.
- **Compact response duration:** detailed compatibility fields have a clear role, but the supported lifetime of `created`, `actionKey`, and fingerprint diagnostics must be set alongside the versioned compact contract.

### Remaining evidence

- Durable fixtures for Deck-filter fallback, a real non-null milestone filter, parent-scoped matching, deleted-card behavior, and maximum bounded title-set size. Current live evidence is one-account evidence and must not be generalized into a portable API guarantee.
- The final compact response schema version, documented byte budgets, and compatibility duration.
- Post-simplification measurements against the Phase 0 baseline.

## Proposed implementation plan

### Phase 0 — Establish a clean package baseline

`pi-codecks` was clean before work. After `git fetch origin --prune`, local `0d64417` and remote `dca24bd` had the same stable patch ID (`6a62d238921312b158383e27e42326a53e0b92a4`). A local safety branch, `safety/pre-rebase-main-88d41ed`, preserves the original tip `88d41ed`. `git rebase origin/main` skipped the already-applied local patch and replayed the 17 unique local commits without conflict. Reconciled `main` and the focused branch start at `a31f716`; `git merge-base --is-ancestor origin/main HEAD` succeeded and `git rev-list --left-right --count origin/main...HEAD` returned `0 17`. No remote history was overwritten and no push was attempted.

- [x] Inspect `main..origin/main` and `origin/main..main` before editing.
- [x] Integrate the remote-only patch with a reviewed non-destructive rebase; patch equivalence was verified rather than assumed.
- [x] Create and switch to `feature/direct-bulk-create-simplification` from reconciled `main`.
- [x] Add deterministic, credential-free pre-simplification characterization coverage in `tests/bulk-create-characterization.test.ts`; run it with `npm run test:characterization`.
- [x] Record current `npm test`, `npm run pack:validate`, `npm run pack:smoke`, `npm pack --dry-run --json`, `git diff --check`, and bounded sensitive-scan results from the package manifest root.
- [x] Review the complete 17-file packed inventory (129,279-byte tarball; 693,339-byte unpacked): source, public docs, skills, prompt, references, license, changelog, README, and manifest only; no tests, scripts, CI, plans, todos, or private metrics artifact.

#### Characterization baseline (before simplification)

Command: `npm run test:characterization` (credential-free mocked transport; UTF-8 byte length of the complete structured tool string).

| Cards | Preview: login | Preview: duplicate scan | Preview creates | Preview identity reads | Preview bytes | Apply: login | Apply: duplicate scan | Apply creates | Apply identity reads | Apply bytes |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 0 | 0 | 2,331 | 1 | 1 | 1 | 1 | 3,211 |
| 4 | 1 | 1 | 0 | 0 | 7,683 | 1 | 1 | 4 | 4 | 11,200 |
| 34 | 1 | 1 | 0 | 0 | 61,372 | 1 | 1 | 34 | 34 | 91,260 |
| 100 | 1 | 1 | 0 | 0 | 179,579 | 1 | 1 | 100 | 100 | 267,482 |

This locks in the current shared preview/apply duplicate scan, N create dispatches, and automatic N post-create identity reads without contacting Codecks. It intentionally characterizes the behavior Phase 3 will make opt-in.

#### Phase 0 validation evidence

- `npm run test:characterization` and `npm test`: passed.
- `npm run pack:validate`: passed (17 intentional public files).
- `npm run pack:smoke`: passed in a credential-free temporary consumer. It simulates the Pi host's TypeBox availability; it is not evidence that consumers need to install a separate Pi package.
- `npm pack --dry-run --json`: passed; complete inventory reviewed above.
- `git diff --check`: passed.
- Bounded publishable-source sensitive scan (excluding `.git`, `node_modules`, tests, and lockfile): no matching token/private-key patterns.

**Gate:** [x] The focused implementation branch has a reconciled fast-forward descendant baseline and reproducible current-behavior request/output measurements. Release-only or externally unverifiable gates remain open: trusted npm publishing configuration, GitHub environment/settings, and post-publication consumer installation have not been exercised. No version bump, tag, publish, or push occurred.

#### Post-completion review and push preflight

A Sol/medium read-only review found no concrete agent-facing or Phase 0 defect. Its two blocked confirmations were then run from the root session:

- `git status --short` in `pi-codecks` returned no worktree changes.
- `git diff --name-status a31f716..cd12b6c` contains only `README.md`, `package.json`, `tests/bulk-create-characterization.test.ts`, and `tests/package-validation.test.ts`.
- `git merge-base --is-ancestor origin/main HEAD` succeeded.
- `git rev-list --left-right --count origin/main...HEAD` returned `0 18`: the 17 reconciled baseline commits plus the focused Phase 0 commit.
- Stable patch IDs for local `0d64417` and remote `dca24bd` both resolve to `6a62d238921312b158383e27e42326a53e0b92a4`.
- The safety branch remains at `safety/pre-rebase-main-88d41ed`.
- Root-session reruns of `npm run test:characterization`, `npm test`, `npm run pack:validate`, `npm run pack:smoke`, and `git diff --check` passed after review.

**Push readiness:** [x] `feature/direct-bulk-create-simplification` at `cd12b6c` is clean and can be pushed with a normal non-force feature-branch push. Reconciled local `main` was not pushed, and pushing or publishing still requires explicit authorization.

### Phase 1 — Investigate bounded duplicate-discovery options

Phase 1 was completed as a bounded read-only investigation. It inspected source, tests, changelog/history, and current API behavior with ephemeral relation probes limited to one to five rows. No mutation, full-account scan, high-scan search, persisted response data, or integration suite was used.

#### Capability evidence

| Capability | Disposition | Evidence boundary |
| --- | --- | --- |
| Title contains | Supported narrow primitive | Existing source emits the filter and bounded current probing confirmed case-insensitive retrieval; normalized exact-title matching still occurs client-side. |
| Direct exact title | Supported but case-sensitive | Useful only with client normalization/fallback; it does not implement current case-insensitive duplicate semantics alone. |
| Bounded title array / `in` | Current query shape worked | No durable fixture, documented maximum set size, or cross-account portability evidence; do not make strict completeness depend on it. |
| Immutable Deck ID | Current live support conflicts with history | A bounded current probe filtered correctly, while `6ab6e403` records earlier live API failures. Use only as an optimization with safe fallback. |
| Immutable milestone ID | Unproven | `6ab6e403` records historical failure; no real non-null milestone was available for current semantic proof. |
| Account sequence / sequence set | Supported | Existing exact-card paths and bounded probing support this for identity reads, not general title duplicate discovery. |
| Archived cards | Supported on tested account/title and Deck paths | Archived rows were discoverable in bounded probes and an integration fixture covers `includeArchived`; milestone/archive remains unproven. |
| Accessible Private cards | Supported within credential visibility | Account/title relations found an accessible deckless card. No package can guarantee cards hidden from the credential. |
| Parent scope | Not supported by current duplicate predicate | Create payloads include `parentCardId`, but duplicate scan fields and matching omit parent. Parent-local `required` mode must remain unavailable until fixtures establish it. |
| Deleted cards | Unknown | Do not claim deleted-card coverage. |

#### Bounded request model

Let `N` be input records, `T` distinct normalized titles, `S` distinct scopes, `R` accessible account rows, `Rₛ` rows in scope `s`, `Mₜ` rows returned for title `t`, `B` a scan bound, and `P` page size. For a relation with `X` rows, returned rows are `min(X, B)`; completeness requires a terminal short page. A full page at the bound remains incomplete. The request count is `q(X,B,P) = floor(X/P) + 1` when `X < B`, including the terminal short or empty page, and `ceil(B/P)` when `X >= B`, where the bound is reached without completeness.

- **Shared account scan:** `q(R,B,P)` requests independent of `N`, but returns up to `B` unrelated rows. With the observed historical account size around 3,237, `B=3000`, and `P=500`, six requests still end incomplete.
- **Per-scope scan:** `Σ q(Rₛ,Bₛ,P)` requests and `Σ min(Rₛ,Bₛ)` rows. One shared scope can be efficient; worst-case `S=N` produces 1/4/34/100 separately paged scans and may repeat rows.
- **Per-title contains:** `Σ q(Mₜ,Bₜ,P)` requests and `Σ min(Mₜ,Bₜ)` rows. With unique titles fitting one page this is 1/4/34/100 requests; repeated titles reduce the count to `T`.
- **Bounded title batches:** approximately `ceil(T/K)` plus pagination, but `K`, case-insensitive completeness, and portability are not established.
- **Hybrid:** choose title, proven scope optimization, or account fallback under explicit request/row bounds rather than assuming one strategy always wins.

#### Selected design constraints for Phase 2

1. Implement an internal duplicate-discovery helper; do not add a public generic batch-search tool.
2. Normalize distinct titles and resolved location identities once.
3. Prefer paged title-contains queries, then apply trimmed case-insensitive exact-title and scope predicates client-side.
4. Permit Deck-ID filtering only as an optimization with fallback because current and historical evidence conflict. Do not depend on non-null milestone filtering until a durable fixture exists.
5. Prefer a reliable scope scan when many titles share a small number of proven scopes and title fan-out would exceed the request budget.
6. Fall back to a bounded accessible-account scan when narrow filtering is rejected, semantically ambiguous, reaches its bound, cannot prove required scope, or exceeds the planner request cap.
7. Define `required` over cards accessible through the credential's account card relation at scan time. Every contributing relation must terminate with a short page and return all fields needed by the duplicate predicate. Bound hits, API rejection, timeout, cancellation, queue rejection, or unknown scope fields block apply.
8. Include archived cards in the guarantee where the selected relation supports them; disclose deleted-card uncertainty and never claim coverage of inaccessible Private cards.
9. Keep parent-local `required` unavailable until parent relation and matching fixtures exist. Account-wide title completeness is not parent-local completeness.

- [x] Inspect the current card relation query capabilities and existing mocked/live-safe fixtures.
- [x] Determine current support and historical contradictions for immutable Deck ID, milestone ID, exact/contains title, bounded title sets, and account sequence filters.
- [x] Compare request counts and returned rows for full-account, per-scope, per-title, batched-title, and hybrid strategies.
- [x] Confirm archived-card and accessible-Private behavior within the tested account and record the remaining milestone/deleted/visibility limits.
- [x] Confirm that parent-scoped creates need distinct matching and cannot currently receive a parent-local strict guarantee.
- [x] Record the duplicate guarantees possible without an account export and define the credential-visible guarantee universe.
- [x] Reject a public generic batch-search tool; the justified reusable contract is an internal duplicate-discovery helper.

**Gate:** [x] A title-first hybrid with conservative full-account fallback and strict blocking semantics is supported by source, history, existing fixtures, and bounded current probes. Unproven milestone, parent, deleted-card, and title-set-limit capabilities are explicit limitations rather than hidden assumptions.

#### Implementation record for Phases 2–7

The coherent package implementation remained on `feature/direct-bulk-create-simplification`:

- `47923fa` — duplicate policies, bounded title-first discovery, opt-in identity verification, compact schema v2, compatibility mode, regression coverage, and public guidance;
- `f418f24` — final-review corrections for observable verification outcomes, accurate evidence naming, one-request verification, parent-scoped previews, aggregate fallback accounting, and aligned visibility/fallback guidance;
- `de48c77` — sequential bounded title probes plus retained semantic-rejection and per-stage request/row/queue/elapsed accounting; and
- `c5d4f2c` — deterministic guard against consumer-project or external-coordinator policy entering bulk-create surfaces.

No live mutation, version bump, tag, publish, or push occurred.

### Phase 2 — Redesign duplicate-scan policy

The package must distinguish duplicate evidence from mutation authorization. It currently creates despite duplicate candidates but refuses every create when duplicate evidence is incomplete.

- [x] Define explicit duplicate policy semantics, considering a small enum such as:
  - `required` — incomplete discovery blocks apply;
  - `best_effort` — incomplete discovery is reported prominently but does not independently block an explicitly invoked apply;
  - `skip` — no duplicate discovery, allowed only through explicit caller selection and clearly warned.
- [x] Select a safe default separately for dry-run and apply rather than silently changing both.
- [x] Preserve dry-run-first guidance for CSV/import-style operations.
- [x] Use the bounded discovery strategy established in Phase 1.
- [x] Avoid a full-account scan when all records have narrower resolvable targets and the API supports a narrower query.
- [x] When a full-account scan is unavoidable, report that fact and its estimated/requested bound before apply.
- [x] Make `duplicateLimit: 0` semantics explicit; it must either skip candidate collection or stop pretending it changes scan cost.
- [x] Return duplicate candidates, completeness, scope, scanned count, request count, and policy outcome without exposing internal planner concepts.
- [x] Preserve conservative handling of cancelled, timed-out, or queue-rejected scans.

**Gate:** [x] A known-Deck four-card apply is not unexpectedly blocked solely because unrelated account cards exceed 3,000, while callers can still select a strict completeness policy when required.

### Phase 3 — Make post-create identity verification opt-in

Preserve `extractDispatchCardIdentity` and its production response-shape handling. Remove automatic verification as the default.

- [x] Add an explicit verification option with narrow names, for example `verification: "none" | "identity"`.
- [x] Default bulk create to `verification: "none"`.
- [x] With `none`, return dispatch identity immediately and perform no follow-up card query.
- [x] With `identity`, perform at most one exact read per identifiable created card unless a proven bounded batch-read path is available.
- [x] Rename result fields so identity-only evidence cannot be mistaken for full persisted payload verification.
- [x] Report exactly which fields were independently checked.
- [x] Keep create status independent from verification status: a failed read-back must not mislabel a dispatch-confirmed create as definitely failed.
- [x] Add deterministic tests for no identity, identity found, not found, mismatched ID/account sequence, read timeout, and eventual-consistency delay.
- [x] Do not automatically retry create or verification writes/reads in a way that can duplicate cards.

**Gate:** [x] A default N-card apply performs N create dispatches and zero post-create verification reads; opt-in identity verification is accurately labeled and independently tested.

### Phase 4 — Add compact direct-agent results

Design output for the common next action: use returned card references to build hierarchy or report completion.

- [x] Ensure default text apply output includes, per record:
  - index or correlation key;
  - status/certainty;
  - new `$reference` when available;
  - immutable card ID when needed for immediate parent assignment;
  - concise error or reconciliation warning.
- [x] Add an explicit structured `outputMode: "compact" | "detailed"` or equivalent reviewed contract.
- [x] Make compact structured apply output contain only stable continuation fields, aggregate scan metadata, and bounded warnings.
- [x] Keep normalized payloads, current/proposed details, fingerprints, raw dispatch values, and diagnostic verification records in detailed mode.
- [x] Remove duplicate normalized fields from any new response schema.
- [x] Decide whether `actionKey` and normalized fingerprints remain public detailed diagnostics or become internal implementation details.
- [x] Retain `correlationKey` in compact results because it maps caller input to outcomes without implying idempotency.
- [x] Version any incompatible structured response change and document migration from response schema version 1.
- [x] Set explicit output-byte budgets for 4-, 34-, and 100-card compact responses.

**Gate:** [x] An agent can create cards, obtain every returned `$reference`, and continue hierarchy work without requesting a duplicated full normalized envelope.

### Phase 5 — Preserve valuable mutation hardening

Review the recent commit range so simplification does not accidentally regress genuine safety improvements.

- [x] Retain strict nested bulk schemas and indexed unknown-field errors.
- [x] Retain complete preflight before the first mutation request.
- [x] Retain preview/apply normalization parity.
- [x] Retain `failed`, `indeterminate`, and `definitely_unsent` distinctions.
- [x] Retain no automatic retry of ambiguous writes.
- [x] Retain reusable card-reference semantics.
- [x] Retain account-scan concurrency and cancellation diagnostics.
- [x] Retain Unicode corruption checks.
- [x] Retain expanded bulk update capabilities and structured Deck retrieval.
- [x] Retain dispatch-returned identity extraction, including protection against treating a generic outer dispatch action ID as a card ID.

**Gate:** [x] Existing reliability and mutation-safety regression tests remain green or are replaced by stricter equivalent coverage.

### Phase 6 — Regression and efficiency tests

Update tests so they enforce direct-workflow efficiency rather than coordinator requirements.

- [x] Add an account fixture larger than the default scan limit.
- [x] Test known-Deck and mixed-target duplicate discovery separately.
- [x] Test `required`, `best_effort`, and `skip` behavior if those policies are adopted.
- [x] Assert request counts for 1, 4, 34, and 100 creates with default verification disabled.
- [x] Assert opt-in identity verification adds no more than its documented read count.
- [x] Assert default text output includes created references.
- [x] Assert compact JSON does not duplicate normalized request data.
- [x] Assert compact output byte budgets.
- [x] Preserve tests for malformed records, assignee resolution, complete preflight, partial apply, indeterminate writes, cancellation, and concurrency.
- [x] Add tests proving no project marker, milestone, Hero, manifest, or external state-machine policy enters package behavior.

Suggested evaluation targets:

- [x] Four cards in one known Deck: no full-account hard block under the selected normal policy.
- [x] Thirty-four creates comparable to the completed Chapter 1 operation: 34 create dispatches, zero default verification reads, and one compact result.
- [x] One hundred creates: bounded duplicate discovery, 100 create dispatches, no hidden 100-read amplification, and bounded output size.

**Gate:** [x] Tests prove both safety invariants and removal of the identified request/context amplification.

### Phase 7 — Package guidance and migration documentation

Update public package guidance without importing consumer-project policy.

- [x] Update `README.md` with duplicate policy, verification option, and compact/detailed result examples.
- [x] Update `skills/using-codecks/SKILL.md` so agents prefer compact apply results and meaningful parent/read-back verification.
- [x] Clarify that dispatch identities are not proof of every persisted card field.
- [x] Clarify when identity verification is useful and why it is not the default.
- [x] Remove wording that implies automatic per-card persisted verification is universally desirable.
- [x] Add an `## Unreleased` changelog entry describing final user-visible behavior without changing package version.
- [x] Update `references/codecks/tool-contract.md` and any registered public reference consistently.
- [x] Document response-schema migration and retained compatibility fields.

**Gate:** [x] A fresh agent can choose duplicate and verification behavior without reading package source or assuming an external coordinator.

### Phase 8 — Validation and one final review

- [x] Run focused bulk-create and session-reliability tests.
- [x] Run full `npm test` from the `pi-codecks` package root.
- [x] Run `npm run pack:validate`.
- [x] Run `npm run pack:smoke`.
- [x] Run `npm pack --dry-run --json` and inspect public contents.
- [x] Run `git diff --check` and a bounded sensitive-information scan.
- [x] Compare post-change request/output metrics against the Phase 0 baseline.
- [x] Perform no live mutation evaluation without explicit authorization and an exact Test Deck target.
- [x] Run one final Sol review focused on API semantics, duplicate safety, request amplification, output compatibility, and misleading verification claims.
- [x] Resolve accepted P1/P2 findings and rerun validation; do not add a second broad review without a user checkpoint.

**Gate:** [x] Package checks pass, direct-workflow metrics improve, and no accepted P1/P2 review finding remains unresolved.

#### Phase 8 evidence and final review resolution

The final Sol/high review found no P1 issues and six P2 issues: hidden compact/text verification outcomes, misleading checked/mismatch evidence, retry-amplified verification reads, incomplete fallback accounting, unusable default parent-scoped previews, and inconsistent fallback/visibility guidance. All six were accepted and resolved in `f418f24`; coordinator inspection found one semantic-rejection accounting edge still incomplete, resolved in `de48c77`. The explicit project-policy regression item was then closed in `c5d4f2c`. No second broad review was added.

Final coordinator validation from the package manifest root passed:

- focused bulk-create simplification, session-reliability, characterization, and mutation-dispatch tests;
- full `npm test`;
- `npm run pack:validate` and `npm run pack:smoke`;
- `npm pack --dry-run --json`, with all 17 intentional public files reviewed;
- `git diff --check`; and
- bounded source/test sensitive scan, whose only matches were intentional redaction logic and synthetic `[REDACTED]` fixtures.

Default apply measurements after all corrections:

| Cards | Phase 0 scan requests | Final scan requests | Phase 0 creates | Final creates | Phase 0 identity reads | Final identity reads | Phase 0 bytes | Final bytes | Reduction |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 1 | 1 | 1 | 0 | 3,211 | 1,620 | 49.5% |
| 4 | 1 | 4 | 4 | 4 | 4 | 0 | 11,200 | 2,550 | 77.2% |
| 34 | 1 | 1 | 34 | 34 | 34 | 0 | 91,260 | 12,000 | 86.9% |
| 100 | 1 | 1 | 100 | 100 | 100 | 0 | 267,482 | 32,600 | 87.8% |

The four-title case intentionally spends four narrow title probes instead of one account-wide scan; it removes unrelated-account hard blocking under normal apply while remaining within the 4,200-byte compact budget. Opt-in `verification=identity` remains bounded to one non-retrying exact HTTP request per identifiable create.

**Completion status:** [x] Phases 0–8 and all acceptance criteria are complete on the local feature branch. Release-only external checks and any push, release, or publication remain separately authorized work.

## Acceptance criteria

- [x] Bulk create no longer performs one automatic persisted query per created card by default.
- [x] Dispatch-returned UUID/account-sequence identities remain available.
- [x] Identity-only verification is explicit, opt-in, and accurately named.
- [x] A known-target bulk apply is not unconditionally blocked by unrelated account size under the selected normal duplicate policy.
- [x] Callers can still request strict complete duplicate evidence.
- [x] Default apply output includes created `$references` compactly.
- [x] Compact structured output contains no duplicated normalized payload.
- [x] Detailed diagnostic output remains available for callers that genuinely need it.
- [x] Strict validation, normalization parity, partial/indeterminate outcomes, and no-retry guarantees remain intact.
- [x] Tests cover accounts over 3,000 cards and 1/4/34/100-card request amplification.
- [x] No project-specific planning or external workflow state enters `pi-codecks`.

## Non-goals

- Do not weaken validation to accommodate malformed bulk input.
- Do not silently retry ambiguous creates.
- Do not add project Row IDs, slot markers, Hero rules, milestones, or anchor semantics.
- Do not make `pi-codecks` own caller approval or transaction state.
- Do not add a generic account export.
- Do not require a live mutation test for implementation completion.
- Do not push, publish, release, or bump package version without separate authorization.

## Decision follow-up

The implemented contract follows the recorded decisions. Remaining limitations are explicit rather than incomplete plan work: non-null milestone filtering and parent-local strict duplicate guarantees remain unavailable without durable evidence; deleted and credential-inaccessible cards remain outside the guarantee universe. Any future change to those boundaries requires new API evidence and compatibility review.
