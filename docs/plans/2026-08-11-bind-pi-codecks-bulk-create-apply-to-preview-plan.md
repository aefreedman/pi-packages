# Bind pi-codecks Bulk Create Apply to Its Dry-Run Preview

## Objective

Prevent `codecks_card_bulk_create` from dispatching an apply whose normalized write intent differs from the dry-run that was reviewed. Preserve the low-overhead happy path: an exact user authorization covers an unchanged apply without a second approval interaction.

## Incident evidence

Session `019ff0e8-e966-71ae-942a-23a10c5b7881` previewed ten normalized execution cards, then submitted a separate malformed apply containing eight records. One record had corrupted content and had lost its assignee, effort, and parent. Because those fields are validly optional, schema validation accepted the record and Codecks created it using defaults.

The failure was not an ambiguous dispatch or rate-limit problem. It was preview/apply drift between two independently serialized tool calls. Detecting the eight-record result after dispatch was too late.

## Repository and isolation

- Repository worktree: `C:/Users/aaron/dev/pi-packages/pi-codecks-bulk-preview-guard`
- Branch: `fix/bulk-create-preview-fingerprint`
- Base: `main` at `aef0b8b0e786b40fc7b5162929b3726bef669f8d`
- Do not modify the active `pi-codecks` checkout or its `feat/human-card-result-rendering` changes.
- Do not push, merge, publish, tag, or release without separate authorization.

## Design

### Public contract

Add `expectedPreviewFingerprint` to `codecks_card_bulk_create`.

- Every successful dry-run returns `previewFingerprint` inline and in structured data/artifact metadata.
- Every apply (`dryRun: false`) requires the exact `expectedPreviewFingerprint` returned by the matching dry-run.
- The tool normalizes the proposed apply, recomputes its fingerprint, and compares before the first dispatch.
- A missing, malformed, or mismatched fingerprint rejects the entire apply with a structured validation error and zero dispatch attempts.
- A matching apply proceeds without another user interaction when the original request already authorized that exact scope.
- The fingerprint is a consistency guard, not an authorization or approval token.

### Canonical fingerprint

Compute SHA-256 over a versioned aggregate object containing the ordered canonical dispatch payloads:

```text
{
  version: 1,
  operation: "card_bulk_create",
  records: [canonical payload 0, canonical payload 1, ...]
}
```

For each payload:

- include every field that affects the dispatched create;
- preserve record order and count;
- exclude transient `sessionId`;
- exclude display labels, metrics, result status, artifact paths, dispatch identities, and output format;
- exclude `correlationKey` because it is caller-side result correlation rather than dispatched mutation intent.

Use the existing SHA-256 primitive and construct deterministic objects with stable key order. Equivalent inputs that normalize to the same dispatch payload should match. Changed count, order, content, targets, owner, effort, parent, priority, tags, card type, or hand state must not match.

### Error behavior

The guard runs after strict validation and normalization but before any `cards/create` dispatch. Mismatch diagnostics should remain compact and sanitized:

- category: `validation_error`;
- clear missing/mismatch message;
- expected and actual fingerprints are safe to return;
- record count and bounded correlation-key summary may be returned for diagnosis;
- `requestsAttempted` may include normalization reads but dispatch count must be zero;
- all records retain `not_dispatched`/`definitely_unsent` certainty as appropriate.

Do not read or apply the temporary artifact, add preview caches, perform verification reads, or introduce hidden retries.

## Implementation seams

1. `src/codecks-core.ts`
   - Add a deterministic aggregate fingerprint helper near `normalizedMutationFingerprint`.
   - Extend the bulk-create schema and allowed argument set.
   - Compute the fingerprint after successful normalization.
   - Require and compare it for apply before entering the dispatch loop.
   - Return the fingerprint in dry-run structured output and artifact metadata.
   - Keep compact human output sufficient for the next call.
2. `index.ts`
   - Expose the new argument and explain that it is required for apply and comes from dry-run.
3. `src/codecks-tool-loading.ts`, `README.md`, and `references/codecks/tool-contract.md`
   - State the mandatory dry-run → matching apply sequence.
   - Clarify that exact prior authorization removes a second approval interaction, not the validation checkpoint.
4. `CHANGELOG.md`
   - Add the fix under `Unreleased`; do not change the package version.

## Tests

Add focused deterministic coverage proving:

1. Dry-run returns a stable fingerprint and performs no dispatch.
2. Matching apply with `expectedPreviewFingerprint` dispatches all records.
3. Apply without the fingerprint rejects before dispatch.
4. Malformed fingerprint rejects before dispatch.
5. Changed record count rejects before dispatch.
6. Changed order rejects before dispatch.
7. Changed content rejects before dispatch.
8. Changed assignee, effort, or parent rejects before dispatch, reproducing the incident class.
9. Equivalent aliases that normalize to the same dispatch payload produce the same fingerprint where supported.
10. The compact text/JSON and artifact contracts expose the fingerprint without exposing payloads.
11. Existing bulk-create apply tests are migrated to dry-run first and pass the returned fingerprint.
12. Tool registration, dynamic loading, schema lifecycle, package validation, progress, rate-limit, and certainty behavior remain intact.

## Validation contract

Run from the worktree manifest root:

```bash
npm ci
npm run typecheck
npm test
npm run pack:validate
npm run pack:smoke
npm pack --dry-run
```

Inspect the final diff and confirm:

- no `cards/create` request can occur on missing or mismatched preview fingerprint;
- the exact matching path still exercises pacing and bounded 429 recovery;
- no artifact-aware apply, hidden state, duplicate discovery, or post-create reads were added;
- no version bump, release operation, unrelated checkout modification, or staged file remains.

## Subagent workflow

1. Read-only scout identifies the normalization/dispatch seam and affected tests.
2. One worker is the sole writer in the isolated worktree and implements this plan.
3. Fresh-context reviewers independently inspect:
   - correctness and mutation safety;
   - tests, public contract, and simplicity.
4. The parent synthesizes findings and delegates at most one fix pass if warranted.
5. The parent runs final validation and reviews the exact diff.
