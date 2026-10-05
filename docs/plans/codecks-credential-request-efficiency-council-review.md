---
title: Council review of Codecks credential request efficiency plan
status: complete
package: pi-codecks
tags: [council-review, credentials, rate-limiting]
---

# Council review brief

## Question and scope

Is the updated [credential request efficiency plan](codecks-credential-request-efficiency-and-errors-plan.md) ready for implementation? Challenge its causal claims, safe error protocol, batching design, credential lifetime and cancellation policy, cross-process limitations, orchestration safeguards, validation, and delivery order. Identify concrete blockers versus decisions that can remain isolated to later increments.

Review the plan directly and use narrowly relevant pi-codecks source/protocol/tests where necessary to ground material claims. Historical session evidence is summarized in the plan; do not broaden into private session discovery. Distinguish verified current source from installed-version findings and proposed design.

## Non-goals

No implementation, configuration changes, live Codecks or credential calls, package publication, version changes, broker design, or pi-subagents changes. Advisors remain read-only and do not spawn children or inspect peer reports.

## Council protocol

No council-prefixed profiles were available. Fallback roster: `oracle` with forked, context-aware history; `reviewer` with its normal profile context, confirmed fresh by the launch receipt. Two-pass cap: independent reports followed by one curated cross-examination if material claims require it. Parent owns synthesis and any plan edits; advice does not approve unresolved credential-lifetime policy.

## Evidence targets

- Recorded 388 card-get operations and 18 helper-unavailable results do not measure 1Password HTTP requests or exclusive quota causation.
- Single-message fanout is not proof of simultaneous helper execution.
- Batching must reduce helper resolutions without hiding missing/partial outcomes.
- Provider errors must remain secret-safe and distinguish pre-request failures from compound operations with prior effects.
- Cache, coalescing, cancellation, and cooldown must have explicit configuration and process boundaries.
- Guidance-dependent orchestration behavior must not be represented as runtime enforcement.

## Review outcome

**Converged after two passes: ready for staged implementation, not unconditional approval of all increments.** Both advisors accepted the parent's three cross-examination resolutions. No implementation was requested or performed.

### Recommendation and rationale

Establish deterministic baselines first. Let bounded batching/discovery/guidance proceed behind its own API, payload, and partial-result gates, independently of provider-error classification. Resolve the trusted built-in error-envelope/parser design before implementing error transport. Cooldown follows typed rate-limit errors and an explicit state machine; credential reuse remains a later owner-approved lifetime change.

This order addresses the observed many-operation workload without making its strongest cross-process mitigation wait for diagnostic transport or cache policy. It preserves operation-only credential lifetime until an explicit change is approved.

### Claim matrix and dispositions

| Claim | Pass 1 | Final disposition |
| --- | --- | --- |
| Batching should not wait for diagnostic classification | Reviewer challenged the written order; oracle supported independent delivery | Accepted by both in pass 2; delivery order amended |
| Error classification needs a trusted transport/parser gate | Reviewer identified loss of diagnostics in the current adapter | Accepted; explicit design gate added, preserving external-helper v1 success compatibility |
| Cooldown identity and late-completion races need explicit invariants | Oracle identified missing invalidation, expiry, and concurrent-result precedence | Accepted with reviewer's refinement; require generation-aware transitions and deterministic tests before cooldown/cache ship |
| A cooperating orchestrator test is not package enforcement | Both identified evidence-boundary risk | Accepted; scenario/manual checks separated from package criteria |
| Session counts prove exclusive quota causation or provider request totals | Neither advisor supported this inference | Rejected; retain measured-call versus inferred-pressure distinction |
| All increments must wait for cache/cooldown policy | Neither advisor required this dependency | Rejected; policy gates apply only to their respective increments |

The amended plan also requires failed/unqueried batch references to remain distinct from confirmed missing cards. Fake API tests prove client behavior, not undocumented remote support; UUID/mixed-reference combinations remain contract-gated.

### Owner decisions

- Batch limits, response-byte ceiling, content-selection and duplicate/output mapping contract, supported identifier combinations, and partial-result semantics.
- Built-in failure-envelope versioning/trust boundary and diagnostic recognition rules.
- Cooldown identity, invalidation/expiry behavior and unknown-duration backoff; actual provider quota scope remains unknown.
- Credential-cache default, TTL, entry bounds, and accepted rotation/revocation delay.
- Outstanding single-get guidance bound and safe workflow-local configuration identity mapping.

These are bounded gates, not permission to choose silently or add a broker, disk cache, or cross-package runtime enforcement.

### Evidence, confidence, and limitations

Both advisors read the complete plan and inspected narrowly relevant development source. They confirmed operation-scoped credential memoization and the existing helper-protocol restrictions, citing `pi-codecks/src/codecks-core.ts`, `pi-codecks/tests/codecks-credential-provider.test.ts`, and `pi-codecks/docs/external-credential-helper-protocol.md`. Reviewer additionally inspected `pi-codecks/src/integrations/codecks-onepassword-credential-helper.mjs`, `pi-codecks/src/codecks-external-helper.ts`, and `pi-codecks/tests/card-get-tool.test.ts`.

Confidence is high in the staged recommendation and identified design gates. Full installed/development parity, live batch API semantics, provider diagnostic stability and quota scope remain unverified. Neither advisor independently re-scanned private historical sessions; workload counts are supplied parent evidence. No tests or live service calls were run for this council. Evidence that batching requires shared error transport, or verified API limits prevent the proposed queries, would change the delivery recommendation.

### Roster, passes, and run provenance

No council-prefixed profiles were available. The configured fallbacks were `oracle` (forked, context-aware) and `reviewer` (fresh). Pass 1 was independent; pass 2 resumed both retained children with three curated claims, not peer transcripts. No third pass or fresh-context retry was used.

| Advisor | Pass 1 run | Pass 2 run |
| --- | --- | --- |
| oracle | `1eb5ee0c-945d-498e-a95e-12b2aaf893d6` | `2eb126da-ec6a-44b2-bd0d-7977fc976afc` |
| reviewer | `f476a353-e6e6-42d9-8369-6801f20c9705` | `7e8a1889-cc69-4728-b2a8-312b5af19874` |

Workflow: `ce93aa07-36fb-4436-ada8-9301ca455ea2`. Mission: `f0eb5bad-e1ba-44b7-8d7f-6afd99f01b02`.

The separate output text files were incomplete or empty despite successful structured reports. The parent recovered pass-1 reports from the workflow status `workflow.value.advisors[].report` and pass-2 reports from each resumed run's `steps[].structuredOutput`. The retained original schema shaped pass-2 results; reviewer embedded the challenge responses as JSON inside its recommendation. This is an artifact-presentation limitation, not evidence that the council failed to review. Do not use the empty text files as the review record; this memo preserves the decision and provenance without machine-specific paths.

