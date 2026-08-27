---
title: "Codecks Remote Failure Result Contract Hardening"
status: proposed
packages:
  - pi-codecks
tags:
  - fix
  - reliability
  - diagnostics
---
# Codecks Remote Failure Result Contract Hardening

## Purpose

Ensure Codecks HTTP and remote-operation failures cannot be mistaken for successful tool operations, while preserving the package's existing rate-limit recovery, bulk mutation certainty, idempotency, and privacy contracts.

This plan is public-safe. It must not add account details, credentials, session transcripts, private fixtures, or machine-specific paths to the publishable package. It does not authorize release, publication, version changes, or automatic retries of ambiguous mutations.

## Current state

Known non-2xx request paths already throw, which causes Pi to set the tool result's transport-level `isError: true`. pi-codecks 0.11.x also provides bounded HTTP 429 recovery and continuation-safe bulk mutation outcomes. The work is therefore a consistency and classification audit, not a redesign of request dispatch or bulk semantics.

Pi does not treat an `isError` property returned by a tool as an error. A tool must throw for Pi to set `isError: true`. Intentional per-record bulk outcomes remain normally returned domain results and must not be flattened into transport errors.

## Scope

### In scope

- Audit non-2xx handling across reads, mutations, uploads, and bulk workflows.
- Preserve thrown remote failures and intentional per-record bulk outcomes.
- Add bounded, sanitized status/code and retriability classification where reliable.
- Verify the structured thrown-error seam in TUI, JSON, and RPC modes before promising structured error details.
- Add focused regression tests, public guidance, changelog notes under `## Unreleased`, and package validation.

### Out of scope

- Automatically retrying writes or ambiguous mutations.
- Replacing existing 429 pacing/recovery behavior.
- Changing dry-run/apply authorization, preview fingerprints, or bulk certainty states.
- Broad Codecks API, credential-provider, or tool-loading redesign.
- Package version bumps, release, or publication.

## Design constraints

- Throw for remote-operation failures that did not produce an intentional bulk result.
- Preserve successful dry-run, apply, partial, indeterminate, and definitely-unsent bulk states as distinct domain outcomes.
- Do not classify a write as safely retriable when dispatch may have reached the server.
- Bound and sanitize HTTP status, upstream code, response excerpts, and recovery guidance.
- Never expose tokens, headers, cookies, credentials, account-private payloads, or unsanitized upstream errors.
- Retain existing concise success summaries and compatible result details.

## Phase 0 — Error-contract and response-path inventory

- [ ] Inventory every HTTP response path for read, mutation, attachment upload/signing, and bulk workflows.
- [ ] Identify paths that already throw for non-2xx responses, paths that return intentional per-record outcomes, and any uncovered path that can currently appear successful.
- [ ] Record the existing 0.11.x HTTP 429 recovery, request pacing, ambiguous-write, indeterminate, and definitely-unsent contracts that must remain unchanged.
- [ ] Verify in TUI, JSON, and RPC modes whether pi-codecks can enrich its own thrown results with bounded structured details through an ownership-safe `tool_result` hook.
- [ ] If structured enrichment is not reliable, define a stable bounded error-code message convention instead of claiming structured fields exist.
- [ ] Define package-specific retriability rules for reads, definitely rejected requests, definitely unsent writes, and ambiguous writes.

**Gate:** every response path and mutation certainty state has an explicit expected transport/domain outcome, and the selected error-classification mechanism is verified across supported Pi modes.

## Phase 1 — Remote failure consistency and classification

- [ ] Preserve thrown non-2xx failures so Pi reports `isError: true`; do not return `ok: false` or `isError: true` as a pseudo-error.
- [ ] Fix only response paths shown by Phase 0 to lack correct non-2xx signaling.
- [ ] Add `failureKind: "remote_failure"` through the verified structured-error seam, or use the agreed stable error-code message contract.
- [ ] Include bounded, sanitized HTTP status/upstream code metadata and a reliable `retriable` classification.
- [ ] Preserve the existing special 429 recovery and bulk certainty metadata rather than flattening them into a generic remote failure.
- [ ] Do not automatically retry writes or hide an ambiguous mutation outcome.
- [ ] Preserve successful dry-run, apply, partial, indeterminate, and definitely-unsent bulk result semantics.
- [ ] Add regression coverage for representative 4xx, retriable read 5xx, definitely rejected 429, malformed response, successful update, upload failure, partial bulk result, and ambiguous mutation outcome.

**Gate:** a failed remote operation cannot be mistaken for success, while intentional bulk outcomes and unsafe-to-retry writes retain their existing distinctions.

## Phase 2 — Public guidance and validation

- [ ] Update public README/skill/tool guidance only where callers need the new error-code or structured classification contract.
- [ ] Add a concise `## Unreleased` changelog entry when implementation is authorized; do not bump the package version.
- [ ] Run focused tests and the full declared pi-codecks validation suite from the `pi-codecks` manifest root.
- [ ] Run `git diff --check`, secret/private-data review, and `npm pack --dry-run`; inspect the packed file list.
- [ ] Use at most one justified read-only review of the final public diff, resolve accepted findings, and rerun affected validation.

## Acceptance criteria

- [ ] Every audited non-2xx path either throws or contributes to an intentional, explicitly classified bulk domain result.
- [ ] Thrown remote failures are `isError: true` in supported Pi modes.
- [ ] Remote failures expose bounded, sanitized classification through the verified structured seam or stable error-code message contract.
- [ ] Retriability never implies that an ambiguous write is safe to replay.
- [ ] Existing 429 recovery, request pacing, preview/apply safeguards, and bulk certainty states remain intact.
- [ ] Representative regression tests, privacy review, full package validation, and dry-run package inspection pass.

## Risks and stop conditions

### Error-contract changes break consumers

Mitigation: preserve success summaries/details and intentional bulk outcomes. Stop and request a compatibility decision if structured enrichment requires a breaking result shape or intercepting errors owned by another extension.

### Retriability causes duplicate mutations

Mitigation: classify writes as retriable only when they are provably definitely unsent or definitely rejected under the existing contract; never automatically retry. Stop if upstream evidence cannot distinguish rejection from an indeterminate dispatch.

### Upstream diagnostics expose private data

Mitigation: reuse and test existing recursive sanitization, bound all excerpts, and prefer status/code categories over payload text. Stop if useful classification cannot be emitted safely.

### Scope expands into workflow redesign

Mitigation: limit implementation to response-path consistency, classification, tests, and public guidance. Defer credential, bulk workflow, tool-loading, and API redesign to separate plans.
