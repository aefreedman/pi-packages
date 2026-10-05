---
title: "Improve pi-codecks queries and evaluate the Codecks SDK"
status: "draft"
packages:
  - "pi-codecks"
tags:
  - "api"
  - "sdk"
---
# Improve pi-codecks queries and evaluate the Codecks SDK

## Goal and boundary

Use the documented Codecks query contract to improve scoped-search accuracy, reduce response size and request volume, validate query construction, and assess a bounded adoption of the official read SDK.

The companion [credentials/authentication plan](2026-09-28-pi-codecks-api-token-migration-plan.md) owns token handling, 1Password profiles, principal identity, actor semantics, permission errors, and visibility provenance. This plan consumes those contracts. It does not change rate-limit units, credential selection, mutation retry policy, or tool authorization. Neither SDK adoption nor query optimization blocks authentication migration.

Prepared September 28, 2026 against pi-codecks commit `1c1291b`. Findings are from source and published documentation, not live verification. Some documented capabilities may predate the API update; do not describe them as newly introduced without historical evidence. No implementation, live mutation, version bump, or publication is authorized by this document alone.

## Sources

- [Codecks API manual](https://manual.codecks.io/api/), September 2026 beta.
- [Official SDK README](https://github.com/codecks-io/fetch/blob/main/README.md).
- [Published SDK metadata](https://registry.npmjs.org/@codecks/fetch/latest), version 1.0.1 at research time.
- [Versioned SDK query reference](https://unpkg.com/@codecks/fetch@1.0.1/schema/query-syntax.md).
- [Versioned card schema](https://unpkg.com/@codecks/fetch@1.0.1/schema/models/card.md).
- [Versioned account schema](https://unpkg.com/@codecks/fetch@1.0.1/schema/models/account.md).

The API still accepts raw queries at `/` and returns normalized entity maps. The SDK exposes typed queries and hydrated objects. Its DSL is not the wire format: verify serialization before using SDK examples in raw requests. Write actions still lack a complete public reference and are outside SDK read coverage.

## Prioritized opportunities

| Priority | Current source evidence | Improvement |
| --- | --- | --- |
| 1 | `src/codecks-core.ts:5649-5830` resolves deck/milestone, scans account cards, then applies those scopes locally. | Push verified deck/milestone filters into the server query so unrelated cards do not consume the scoped scan budget. |
| 1 | Diagnostic probes around `:12544` and `:12991` use `$limit` without `$order`. | Audit query builders against documented strict validation, including optional/debug paths. |
| 1 | `requestJson` around `:3497` flattens many failures. | Extend the authentication plan's structured error contract with query codes, paths, and bounded hints. |
| 2 | Child counts around `:5145` are derived from fetched child-card references. | Fetch aggregate counts in summaries where child identities are not needed. |
| 2 | Activity queries around `:4573` filter the lower date boundary remotely and upper boundary locally. | Apply both boundaries remotely when equivalent, reducing irrelevant history scans. |
| 3 | Core manually constructs queries and hydrates entity maps. | Evaluate the official typed SDK on one representative read path without replacing transport guarantees. |

Line numbers are navigation anchors, not stable API references. Existing server-side title `contains` is already implemented; do not count it as a new improvement.

## Phase 1: Verify query contracts and improve diagnostics

Inventory raw query builders for retrieval, search, decks, milestones, Runs, conversations, attachments, velocity, and debug tools. Compare their fields, relations, operators, ordering, offsets, and IDs with the versioned schema. Read local tests/history explaining deliberate workarounds before changing them; documentation alone does not prove a previous server limitation is resolved.

Specific constraints to check:

- `$limit` requires `$order`; `$offset` requires `$limit`.
- Single-row relations do not accept collection queries.
- Card `childCards`, `attachments`, `inDeps`, `outDeps`, and `cardReferences` are `fkAsArray`: selection, `count`, and `exists` are supported, but filtering, ordering, pagination, and `first` are not.
- SDK ordering objects, aliases, and relation negation must be serialized into the verified wire syntax rather than copied directly.
- Optional enrichment must not turn a basic query into an unnecessary privileged read. A denied field is a whole-query failure, not an absent feature.

Using the companion plan's shared error representation, preserve documented query error codes, paths, and bounded sanitized hints. Keep authentication, scope, malformed response, and invalid query outcomes distinct. Do not strip failed fields and retry silently, or broaden a failed scoped query to an account scan automatically.

Acceptance: fixtures demonstrate valid query construction and actionable errors for invalid limits, fields, relations, and operators. Unsupported debug queries fail clearly. Raw response fixtures cover normalized entity maps and already-supported envelopes.

## Phase 2: Push exact scopes and safe filters to the server

Resolve deck/milestone once and place verified `deckId`/`milestoneId` constraints in the account-card query. The manual explicitly demonstrates `deckId`; verify milestone filtering and the intersection against the published contract and narrow live evidence. Retain client checks as defensive assertions, not as a reason to keep downloading unrelated cards.

Preserve card-code lookups and personal hand/bookmark paths. Preserve title/text normalization, wildcard behavior, archive visibility, and done-status semantics. Push a text/status/tag predicate only when it is equivalent to current behavior or a proven superset followed by local verification. Server `contains` must not introduce false negatives for accent/punctuation-insensitive searches. Validate any changed `scanLimit` meaning and update tool descriptions: a scoped scan budget should count server-returned scoped rows.

For activity history, express both date boundaries with verified comparison/logical operators. Keep local timestamp validation and exact inclusive/exclusive semantics. Do not replace historical status-transition evidence with current card status or `lastUpdatedAt`.

Acceptance:

- A relevant card beyond the first account-wide scan window is found within a small deck-scoped budget.
- Deck + milestone requests send both constraints and return their intersection.
- Exact predicate pushdown preserves results across archived/done states, no matches, and title/body matching fixtures.
- Permission rejection remains an error; incomplete scans remain incomplete. Visibility provenance from the auth plan is retained.
- Date-window queries preserve boundary behavior and reduce irrelevant activity rows.
- Compare physical request counts and returned rows/bytes on fixed fixtures; avoid unsupported wall-clock performance claims.

## Phase 3: Use aggregates for lightweight summaries

Verify the raw `count`/`exists` wire form and response shape before adding shared aggregate-query helpers. Use child-card counts in compact/planning views that need only a number. Continue fetching child identities for detail views and operations that actually need them. Keep missing/forbidden aggregate data distinct from observed zero.

Consider direct counts for simple exact-filter totals and existence checks where those replace an actual current read. Do not add extra preflight requests merely because `exists` is available.

The existing `outputMode: counts` computes multiple facets and client-side matches; a single aggregate does not replace it. Only add an aggregate fast path if it preserves every promised field and completeness meaning. Otherwise retain the existing facet scan and limit aggregate use to appropriate summaries. Avoid a large fan-out of per-facet count requests.

Acceptance: high-child-count summary fixtures show smaller payloads with identical known counts; detail outputs still contain required relations. Missing values are not coerced to zero, and permission failures remain visible. Count/facet semantics do not regress.

## Phase 4: Evaluate SDK adoption on one read path

First use the SDK's versioned schema as a development reference without adding a runtime dependency. The initial improvements can use the existing transport.

Then assess the current stable `@codecks/fetch` release and select one representative read, such as structured single-card retrieval, for a bounded prototype. Published 1.0.1 metadata declares a React peer: inspect installation/packaging impact and whether the supported public entry points suit a Node extension. Do not rely on `_exploration` exports as stable APIs.

Compare:

- Type inference for fields/relations and compile-time rejection of invalid pagination.
- Custom fetch/loader integration with operation-scoped credentials, shared pacing, cancellation, timeouts, bounded bodies, and structured sanitized errors.
- Whether the SDK introduces retries, caching, hidden requests, or retains credentials beyond the operation.
- Hydrated output mapping back to stable tool result shapes without leaking SDK metadata.
- Dependency, tarball, startup, and maintenance costs versus fewer hand-written query/hydration paths.

Decision gate: adopt the single read path only if tests establish equivalent behavior and a concrete maintainability benefit. Otherwise record a schema-only decision and keep the transport. A broad read migration needs a separate scoped follow-up; SDK evaluation does not authorize rewriting the core or touching dispatch behavior.

Acceptance: record an explicit adopt/defer decision with evidence. If adopted, installed-package smoke tests pass, output fixtures remain compatible, and tests prove cancellation, bounded responses, error propagation, request counts, and credential lifecycle. No implicit retry or background fetch is introduced.

## Delivery order and validation

Implement query-contract work and scoped filtering first, then aggregates, then the bounded SDK decision. Authentication and this plan share `codecks-core.ts`; use one integration owner and land the shared principal/error contract first. Source/schema research and credential-free query fixtures can proceed before live authentication rollout. Live tests use the migrated providers and authenticated context.

From the pi-codecks manifest root, run focused query/search/history/aggregate tests, then the package suite and typecheck. Run package checks when dependencies or public assets change. Keep Pi runtime validation pins aligned with latest stable. Update README/tool descriptions, relevant skills, testing docs, and `CHANGELOG.md` under `Unreleased`; no release version bump.

With explicit live-read authorization, run sequential narrow comparisons against a known fixture deck/milestone and date window. Record sanitized query shapes, result agreement, scope/completeness, request counts, and payload sizes where available. Stop on credential failure or uncertain evidence. Broad account scans, deliberate rate-limit tests, and live mutations are unnecessary for this plan.

## Completion criteria

- Scoped searches avoid account-wide scanning where verified server filters express the requested scope.
- Query builders follow documented constraints and report structured query failures.
- Selected summary paths reduce relation payloads without changing count/detail semantics.
- Date filtering preserves historical evidence and boundary behavior.
- Token visibility and existing partial-result guarantees survive every optimization.
- Existing rate-limit units, mutation certainty, and provider behavior remain unchanged.
- SDK adoption has an evidence-backed, bounded decision rather than an assumed full rewrite.
- Tests and authorized live comparisons establish correctness before performance claims are made.
