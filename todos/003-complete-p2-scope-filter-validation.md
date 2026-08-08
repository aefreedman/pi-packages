---
status: complete
priority: p2
issue_id: 003
tags: [code-review, architecture, codecks]
dependencies: []
---
# Scope Filter Validation Allows Ignored Selectors

## Problem Statement

`location=hand` or `location=bookmarks` can be combined with `deck` or `milestone`, but those filters are ignored. This can produce broader preview results than the user intended.

## Findings

- Scope inference rejects some deck/milestone conflicts.
- Hand/bookmark scopes silently ignore deck/milestone selectors.
- Bulk preview workflows need loud failure rather than ignored narrowing filters.

## Proposed Solution

**Approach:**
- Reject `deck` and `milestone` when location is `hand` or `bookmarks` unless intersection filtering is implemented.
- Add tests for invalid combinations.

**Why this approach:**
- Safer to fail than silently broaden tracker scope.

**Trade-offs / risks:**
- This may be stricter than previous permissive behavior.

## Recommended Action

Centralize scope compatibility validation in `inferCardLocationScope` and add regression tests.

## Technical Details

**Affected files/assets:**
- `src/codecks-core.ts` - scope validation.
- `tests/card-search-preview.test.ts` - invalid scope tests.

**Related systems:**
- Codecks search and missing-effort preview.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4

## Acceptance Criteria

- [x] Hand/bookmark scopes reject deck/milestone filters with clear validation errors.
- [x] Tests cover invalid scope combinations.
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
- Bulk preview scopes must not silently widen.

## Notes

- Resolve before merging PR #4.
