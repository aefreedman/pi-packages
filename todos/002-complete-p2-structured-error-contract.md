---
status: complete
priority: p2
issue_id: 002
tags: [code-review, reliability, codecks]
dependencies: []
---
# Structured Error Contract Gaps in Search and Preview

## Problem Statement

Some error/no-result paths still return plain text or uncaught exceptions instead of structured, actionable results for agents.

## Findings

- `card_search` returns raw strings for validation errors and no matches even when `format: "json"` is requested.
- `card_list_missing_effort` does not catch thrown API or lookup failures around `fetchCardMatches`.

## Proposed Solution

**Approach:**
- Return `toStructuredErrorResult` for `card_search` validation and no-match paths when JSON is requested.
- Wrap missing-effort preview fetch/classification in `try/catch` and return structured `api_error` diagnostics.

**Why this approach:**
- Agents need machine-readable failure state and should not continue from false success assumptions.

**Trade-offs / risks:**
- Existing text callers still need concise text behavior.

## Recommended Action

Normalize error behavior and add tests for invalid scope, no matches, and mocked API failure.

## Technical Details

**Affected files/assets:**
- `src/codecks-core.ts` - error handling.
- `tests/card-search-preview.test.ts` - structured error regression tests.

**Related systems:**
- Codecks tool result contracts.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4

## Acceptance Criteria

- [x] `card_search` JSON validation errors are structured.
- [x] `card_search` JSON no-match results are structured not-found errors.
- [x] `card_list_missing_effort` catches API/lookup failures and returns structured errors.
- [x] Regression tests cover the new paths.
- [x] Relevant automated tests pass.

## Work Log

### 2026-05-11 - Resolved in PR #4 follow-up

**By:** Pi Coding Agent

**Actions:**
- Resolved the review finding on `pi-codecks` branch `loop/20260511-pi-tool-use-reliability`.
- Implemented conservative missing-effort eligibility, structured error paths, stricter scope validation, field contract cleanup, bounded preview warnings, explicit apply-approval guidance, and expanded fixture tests as applicable.
- Validation: `npm test`; `npm pack --dry-run --json`; public-safety scan for private workspace/path patterns.

**Learnings:**
- Preview tools should fail closed when payload metadata is unknown and should keep mutation permission separate from preview output.

### 2026-05-11 - Review Created

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review synthesis.

**Learnings:**
- Error states must be agent-parseable for unattended workflows.

## Notes

- Resolve before merging PR #4.
