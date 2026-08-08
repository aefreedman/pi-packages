---
status: complete
priority: p2
issue_id: 001
tags: [code-review, data-integrity, reliability]
dependencies: []
---
# Preserve API Error Semantics in card_get

## Problem Statement

`codecks_card_get` can misclassify semantic Codecks API failures as `not_found` when the HTTP response is 200 but contains an `errors` payload and no usable `data`.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- `src/codecks-core.ts` uses `unwrapData()` without detecting top-level `errors`.
- Data integrity review flagged that agents may treat API/schema failures as a missing card and take incorrect fallback actions.

## Proposed Solution

**Approach:**
- Add a small semantic-error assertion for query payloads used by `card_get` detail fetches.
- If `payload.errors` is present and non-empty, throw an API error so `card_get` returns `api_error`.
- Add a mocked unit test with `{ errors: [{ message: "Cannot query field" }] }`.

**Why this approach:**
- Preserves existing transport behavior while preventing one high-risk misclassification.

**Trade-offs / risks:**
- Must avoid changing all query behavior unless tests are expanded for other tools.

## Recommended Action

Implement and test semantic API error detection for `card_get` query responses.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - semantic error detection and card_get detail fetch handling.
- `pi-codecks/tests/card-get-tool.test.ts` - mocked regression test.

**Related systems:**
- Pi Codecks structured retrieval.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3
- **Related issue/card:** None
- **Documentation:** `docs/plans/2026-04-29-standard-codecks-agent-card-get-plan.md`

## Acceptance Criteria

- [x] `card_get` reports semantic Codecks query errors as `api_error`.
- [x] `card_get` no longer reports semantic API/schema failures as `not_found`.
- [x] Mocked unit coverage proves the behavior.
- [x] `npm run test:unit` passes in `pi-codecks`.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review data-integrity finding.

**Learnings:**
- Structured agent tools need machine-actionable error categories.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Implemented semantic Codecks query error detection for card_get detail queries and added unit coverage for errors payloads returning api_error.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- Keep this focused on `card_get` unless broader query error handling is intentionally expanded.
