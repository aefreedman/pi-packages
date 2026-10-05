---
title: Codecks credential request efficiency and actionable errors
status: implemented
package: pi-codecks
tags: [bug-report, implementation-plan, credentials, onepassword, rate-limiting]
---

# Codecks credential request efficiency and actionable errors

## Scope

Investigate and fix excessive credential-manager lookups during multi-card retrieval and misleading credential-helper errors. This document records findings from installed `@aefree/pi-codecks` 0.11.3; verify them against the development checkout before implementing. No package code or configuration was changed during this investigation.

## Implementation status

Implemented on `pi-codecks` branch `feat/credential-request-efficiency`, through commit `07b8235`, without merge, push, release, or version bump. See the [implementation outcome](codecks-credential-request-efficiency-implementation.md) for commits, acceptance evidence, resolved review findings, approved policy values, and remaining live-validation release gates. The original investigation and proposed design below remain the historical rationale; the outcome records the delivered bounded subset and final decisions.

## Bug report

### Observed behavior

A single-card lookup failed with `ok: false`, error category `api_error`, and message `External Codecks credential helper is unavailable.` The selected provider was the built-in `onepassword` provider. The executable was installed and runnable, the service-account token and secret reference were present, the reference passed a basic shape check, and the helper passed Node syntax checking.

A subsequent bounded direct read of the configured secret, with credential output discarded, revealed the underlying 1Password error: `Too many requests. Your client has been rate-limited.` The displayed diagnostic did not establish a usable retry duration. This supports rate limiting as the cause of the observed credential retrieval failure; it does not establish which clients consumed the quota or the exact number of remote 1Password requests per helper invocation.

### Expected behavior

Repeated reads of cards from the same account should avoid unnecessary secret-manager resolutions. Credential failures should identify the failing provider and a safe reason, explain the next action, and distinguish credential retrieval from a Codecks API request.

Example for a failure before any Codecks request:

> Cannot retrieve card: 1Password rate-limited credential retrieval. Wait before retrying. No request was sent to Codecks.

Only include a retry duration when trustworthy evidence supplies one. Do not suggest restoring authentication for a rate-limit response.

### Impact

- Reading many cards through separate tool calls repeatedly resolves the same credential.
- Concurrent calls can launch independent credential lookups rather than sharing one in-flight resolution.
- A generic error sends users toward installation or authentication troubleshooting when the actual problem is quota exhaustion.
- Repeated attempts after a rate-limit failure can worsen request pressure.

### Source evidence

Paths below are relative to the installed package, with line numbers referring to version 0.11.3.

| Location | Finding |
| --- | --- |
| `index.ts:1475` and surrounding tool execution wrapper | Each registered tool invocation enters `runWithAbortSignal`. |
| `src/codecks-core.ts:266-294` | Every such invocation creates a new operation context with an optional `credentialConfigPromise`. |
| `src/codecks-core.ts:558-579` | Credential resolution is lazy and memoized only within the current operation. Without a context, it resolves directly. |
| `src/codecks-onepassword.ts` | Executable discovery is cached, but credentials are resolved through a new external-helper invocation. |
| `src/integrations/codecks-onepassword-credential-helper.mjs` | The built-in adapter runs `op run --no-masking` with a fixed child to obtain the credential. It rejects stderr and nonzero exits without preserving a safe failure reason. |
| `src/codecks-external-helper.ts:53-59` and close/error handlers | Child launch, stream, and nonzero-exit failures collapse into fixed generic helper errors. |
| `src/codecks-core.ts:6637-6745` | `card_get` maps the resulting ordinary error through generic API error classification. |
| `src/codecks-core.ts:6436` and `:2127` | Exact retrieval already uses an account-sequence array; an internal reference lookup already queries several account sequences together. |
| `CHANGELOG.md` credential-provider entries and `docs/external-credential-helper-protocol.md` | Operation-only credential reuse and no cross-operation caching are deliberate existing design constraints. |

### Root cause and boundaries

The problem is not a secret-manager lookup for every HTTP request. Retries, pagination, and multiple HTTP requests within a single tool operation share the credential promise. The inefficiency appears across separate tool calls: 100 individual card reads cause 100 credential-helper resolutions under the inspected implementation, assuming each reaches authentication. Each resolution can involve one or more remote credential-manager requests; that count was not measured.

Codecks HTTP pacing does not by itself solve credential-manager quotas. These are separate services with separate failure and retry behavior.

Search can already retrieve many planning summaries in one operation. Its detailed output mode does not constitute a general full-card body retrieval API. Reducing output size with counts or compact mode should not be described as reducing upstream requests without measuring the query path.

## Session workload evidence

Investigation of session `01a0a074-46c8-7619-bd23-34450735682f` inspected the parent transcript and 43 child transcripts, excluding fork snapshots. The initial session-analysis discovery hit its byte limit; the counts below come from a subsequent direct scan of the exact parent transcript and its child directory, not from that incomplete discovery report. Counts describe recorded tool calls, not measured helper launches or remote 1Password HTTP requests.

| Recorded activity | Count |
| --- | ---: |
| Parent `codecks_card_get` calls | 19 |
| Child `codecks_card_get` calls | 369 |
| Total card-get calls | 388 |
| Bulk-update calls across parent and children | 4 |
| Single-card update calls | 1 |
| Card-get results containing the generic helper-unavailable error | 18 |

Transcript entry timestamps on 2026-09-14 (UTC) show this sequence:

- 17:52-17:56: three children issued 135 card gets across overlapping review work.
- Later reviews submitted groups of 28, 21, and 37 card gets in individual assistant messages. These were separate tool operations, not one credential-sharing batch. Same-message grouping establishes submitted fanout, not measured simultaneous helper execution.
- 21:38: the job-refinement child issued 51 gets in three groups of 17.
- 22:02:57: the mechanics child submitted 16 card gets together. All 16 returned `api_error` / `External Codecks credential helper is unavailable.` The first failure is in child `f9793efb-8113-4b7e-aabd-13800e14c87f/run-0/session.jsonl:23`; calls are at line 22 and failures at lines 23-38.
- 22:07: two parent reads of the same card returned the same error, at parent transcript lines 671 and 675, after the child failure had been reported.

These observations strongly support cumulative credential pressure and burst amplification as contributors. They do not prove that this session alone exhausted the quota, establish the quota window, or identify the exact request that crossed it. The session records generic helper failures; the separate direct diagnostic described above supplies the positive 1Password rate-limit evidence.

The parent transcript alone substantially understates the workload. Process-local reuse and cooldown cannot share state with newly launched child processes. Bounded batching should therefore be the primary request-reduction mechanism across delegated reviews, with per-process reuse as a complementary optimization. Narrow exact-card lookup guidance also needs a volume boundary: avoiding broad account scans does not make hundreds of separately authenticated gets efficient.

## Implementation plan

### 1. Characterize the current behavior without live credentials

Inspect the development checkout, applicable instructions, credential tests, helper protocol, and installed-package smoke tests. Add or extend deterministic tests using fake helpers and injected fetch implementations to count tool operations, credential resolutions, and Codecks HTTP requests separately. Establish sequential, concurrent, paginated, and retry baselines. Include a synthetic workload modeled on this session: multiple child-process lifetimes, overlapping review groups, groups of 17/28/37 exact-card reads, and parent verification attempts after a child credential failure. Count operations, helper launches, and HTTP attempts independently; do not copy private card bodies or session transcripts into fixtures. Do not reproduce quota exhaustion against the live service account.

### 2. Preserve safe provider errors

Before error-transport implementation, complete a bounded design gate: specify the trusted built-in failure-envelope schema and versioning, adapter-to-parent trust boundary, bounded diagnostic recognition rules, unknown-failure behavior, and public-safe fixtures. The current adapter discards the diagnostic evidence; classification requires deliberate transport changes, not merely a new parent-side error label. Approve this contract before coding the error increment; it is not a prerequisite for batching.

Introduce a typed internal credential error with bounded, allowlisted fields: provider, stage, failure category, retryability, and optional validated retry duration. Suggested categories include `credential_rate_limited`, `credential_authentication_failed`, `credential_access_denied`, `credential_reference_not_found`, `credential_configuration_invalid`, `credential_helper_unavailable`, `credential_helper_timeout`, and `credential_helper_protocol_error`. Unknown failures must remain explicit and generic rather than being guessed into an actionable category.

The built-in adapter should classify bounded diagnostics locally before discarding them. Prefer stable structured CLI diagnostics if available; otherwise use conservative tested recognition of known messages. Never forward raw stderr, credentials, secret references, vault/item names, account identifiers from helper diagnostics, or request headers. Do not infer permission or authentication failure solely from a nonzero exit.

Define an explicit compatible protocol change or a private built-in failure envelope. Keep existing external-helper version-1 success responses valid; do not accidentally interpret arbitrary third-party stdout as a trusted error payload. Preserve byte limits, deadlines, cancellation, process cleanup, and fail-closed behavior.

Map typed errors into structured tool results and human-readable output. Mark `requestSent: false` only when request accounting proves no Codecks HTTP request was dispatched. A credential failure in a compound operation must not erase evidence of earlier work. Distinguish 1Password rate limits from Codecks HTTP 429 responses.

### 3. Add bounded multi-card retrieval

Add a specialized read-only operation accepting a bounded array of exact card references. Reuse existing identifier parsing, relation queries, hydration, and normalization. Deduplicate identifiers while preserving a documented output mapping, and return explicit per-card found/missing outcomes and overall completeness. Distinguish failed and unqueried references from confirmed missing cards, including when only generic credential errors are available.

Use batched account-sequence filters where supported. Verify UUID handling and mixed identifier batches against the actual API contract; do not assume array support on every query surface. Bound batch size and response bytes, chunk requests internally when necessary, and share the operation credential across all chunks. Do not implement the batch operation by calling separately wrapped top-level single-card tools.

Make full content versus planning fields explicit. Return partial/uncertain evidence accurately if a later chunk fails. Reuse scoped search for planning summaries and reserve full-card batches for content that is actually needed. Update dynamic tool discovery, tool contracts, and skill guidance so agents can choose batching rather than issuing many individual gets.

### 4. Add deliberate credential reuse across calls

Propose an opt-in, bounded, process-local cache for the built-in 1Password provider, with a short configurable TTL and a documented disabled setting. Final TTL and default policy should be decided explicitly because the current contract intentionally avoids cross-operation caching. Batch retrieval and improved errors can ship independently of this policy change.

Key reuse by the effective provider configuration, including account, profile, API base, reference, executable, and service-account identity/configuration generation. Keep identity material private; do not put secret values into diagnostics or public cache keys. Configuration changes must prevent reuse of an older entry.

Coalesce concurrent misses into one in-flight resolution. Start TTL after successful resolution, bound entry count, remove expired entries, and document that dropping references is not guaranteed memory zeroization. Store no credentials on disk. Keep the environment provider's behavior and third-party helper semantics unchanged unless separately designed and documented.

Define cancellation ownership: one cancelled caller must not cancel resolution still needed by other callers, while an abandoned resolution must remain bounded. Rejected resolutions must not become successful cache entries. Require generation-aware transition invariants and deterministic late-completion tests: obsolete resolutions cannot repopulate entries after configuration changes or authentication eviction, and a late success cannot clear an authoritative provider cooldown. Evict on a confirmed authentication rejection, but do not automatically replay a request or mutation. Document the resulting rotation/revocation delay and process-local limitation: separate agents/processes still resolve independently.

### 5. Suppress repeated requests during provider cooldown

Track a bounded process-local cooldown for a positively identified credential-provider rate limit. Use a trustworthy retry duration when supplied; otherwise return a clear unknown retry duration and adopt only an explicitly documented conservative local backoff policy. Subsequent calls should return the same safe provider-level explanation without launching another helper during the cooldown.

Before this increment ships, define a bounded cooldown state machine: private effective-configuration keying, generation/invalidation rules, entry limits, expiry, next-caller eligibility, and interaction with concurrent successful resolutions. Document how its key maps to the workflow-local opaque identity without exposing configuration. Configuration boundaries are not evidence of provider quota boundaries; do not infer shared quota scope across accounts, references, or profiles. Choose any unknown-duration local backoff explicitly and test it with a fake clock.

Do not turn authentication, permission, protocol, or unknown failures into rate-limit cooldowns. Keep provider cooldown separate from Codecks HTTP pacing. Do not silently retry, switch credential providers, or return stale credentials after their accepted lifetime.

### 6. Bound orchestration and propagate provider failures

Update package skill/tool guidance to prefer scoped search for planning summaries and bounded multi-card retrieval for required full bodies. Until batching is available, prescribe an explicit small bound on outstanding single-card gets, inspect each completed group before dispatching more, and reuse already-retrieved evidence where freshness requirements permit. Choose and document the bound during implementation; it is a pressure-control policy, not a claim about the provider's quota.

Require delegated live-review tasks to report credential-provider failures to their parent. On a positively identified provider rate limit, stop scheduling further operations using the affected credential configuration, including new child reviews and parent verification reads. Already-dispatched work may still complete or fail; preserve its outcomes and partial coverage. A generic credential-helper failure should also stop blind retries and require diagnosis, without relabeling it as rate limiting or creating a provider cooldown.

Package-local cooldown is not a cross-process circuit breaker. Parent coordination should carry only safe failure category, provider, retry timing if known, and opaque workflow-local affected-configuration identity; never credentials, secret references, or raw helper diagnostics. Guidance is not runtime enforcement: identify which protections are implemented in pi-codecks and which depend on a cooperating orchestrator. Do not add a credential broker, disk cache, or pi-subagents implementation changes to this delivery.

### 7. Document and deliver

Document batch retrieval, credential lifetime, process scope, configuration invalidation, cooldowns, and troubleshooting examples. Update the unreleased changelog without a version bump. Use only public-safe fixtures and examples. Run focused package tests, typechecking, and installed-tarball smoke validation from the package root; no live credential test is necessary for these changes.

### Delivery order

1. Establish deterministic baselines and verify relevant development-source contracts.
2. Gate bounded retrieval on identifier/query support, payload limits, output mapping, and partial-result semantics; batching plus discovery/guidance may ship first. Fake API tests verify client behavior, not undocumented live API support; use documented or existing verified API contract evidence and defer unsupported identifier combinations. Generic failures must still preserve accurate coverage.
3. Independently resolve the trusted error-envelope/parser design gate, then implement safe provider errors. Do not put classification on batching's critical path.
4. Add positively identified rate-limit cooldown after typed provider errors and its identity/state-machine/backoff decisions exist.
5. Add cross-operation reuse only after explicit lifetime/default approval and generation/cancellation race tests. It must not block batching or actionable errors.

Validate each increment against the same synthetic workload, including fresh-process limitations. Council review supports staged implementation, not blanket approval of unresolved policy; see the [council memo](codecks-credential-request-efficiency-council-review.md).

## Validation

### Proof target

Demonstrate lower credential-resolution counts for equivalent card retrieval and actionable secret-safe failures. Use deterministic automated tests plus human inspection of rendered errors and documentation. Playtesting is not relevant.

### Acceptance criteria

- Existing pagination and retries still resolve credentials once per operation.
- Retrieving a supported batch of N cards uses one credential resolution and the documented bounded number of Codecks queries, with explicit per-card outcomes.
- With reuse enabled, sequential calls within TTL and concurrent misses for the same configuration share successful resolution; expiry and configuration changes force a new one.
- Accounts, profiles, API bases, references, and service-account configuration changes cannot reuse an incompatible credential.
- Disabling reuse preserves the documented operation-only behavior.
- A confirmed 1Password rate limit produces an identifiable provider error and safe recovery guidance; Codecks rate limits remain distinguishable.
- Known cooldowns prevent repeated helper launches, and missing retry timing is not fabricated.
- Fresh processes are explicitly tested as independent credential/cache/cooldown scopes. No test or documentation implies process-local reuse suppresses all lookups across the session's children.
- Cancellation, invalid protocol, helper failure, and authentication rejection remain explicit failures without fallback or automatic mutation replay.
- No credential, reference, raw stderr, or sensitive helper metadata appears in tool output, progress events, logs, serialized cache metadata, or test artifacts.

### Orchestration scenario and guidance checks (not package enforcement)

- A cooperating synthetic orchestrator demonstrates the chosen single-get bound, batch preference, and cessation of newly scheduled affected-configuration work after a child provider failure.
- Human review checks that task/guidance examples distinguish generic helper failure from positively identified rate limiting and preserve prior results and partial coverage.
- Report these checks separately from the package-enforced criteria above. They establish behavior of the test harness and clarity of guidance, not compliance by arbitrary deployed agents or a cross-process circuit breaker.

### Evidence sources

- Injected helper/fetch counters and fake-clock tests for request counts, TTL, concurrent resolution, and cooldown.
- Batch tests covering duplicate, missing, mixed-format, malformed, oversized, and partially completed inputs.
- Helper fixtures for rate limit, authentication, permission, missing reference, missing executable, timeout, malformed output, and unknown failure.
- Sentinel-secret assertions across structured results, rendered text, and diagnostic sinks.
- Existing credential-provider, external-helper, onepassword, card-get, dynamic tool-loading, and package-smoke suites, extended where behavior changes.
- A small before/after table reporting credential resolutions separately from Codecks HTTP attempts; never label helper invocation counts as measured 1Password HTTP counts.

### Failure signals

- A batch is internally expanded into independently authenticated tool calls.
- Concurrent misses still launch one helper per caller.
- A cancelled caller breaks other callers sharing resolution.
- Expired or configuration-mismatched credentials are reused.
- A helper rate limit is still reported solely as `api_error` / `unavailable`.
- A diagnostic leaks a sentinel secret or fabricates retry timing.
- Partial query results are presented as complete, or earlier dispatched work is reported as definitely unsent.

## Remaining decisions

- Confirm development-source parity with installed 0.11.3 before editing.
- Choose batch size and field-selection contract using payload limits and existing API behavior.
- Decide cache TTL/default policy and error-envelope compatibility before implementation.
- Choose the outstanding single-get bound and safe parent/child failure-reporting contract; distinguish guidance from enforceable package guarantees.
- Define cooldown identity, invalidation, expiry/next-caller policy, and unknown-duration local backoff before that increment; actual provider quota scope remains unverified.
- Verify which stable diagnostic fields the supported 1Password CLI exposes; preserve an unknown category where evidence is insufficient.
- Investigate cross-process sharing only if bounded batching and process-local reuse prove insufficient. A credential broker or daemon is outside this plan.
