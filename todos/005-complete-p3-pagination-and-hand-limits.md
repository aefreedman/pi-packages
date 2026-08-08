---
status: complete
priority: p3
issue_id: 005
tags: [code-review, performance, codecks]
dependencies: []
---
# Preview Pagination and Hand Scope Limits Need Hardening

## Problem Statement

Limit and warning behavior can under-report incomplete scans, and hand/bookmark scopes fetch without query-level limits.

## Findings

- Archive/deleted filtering happens after server `$limit`, so warnings based on post-filter candidate count can miss truncated scans.
- Hand/bookmark query paths fetch all entries then slice locally.

## Proposed Solution

**Approach:**
- Track raw fetched count separately from post-filter count and warn when raw count reaches the scan limit.
- Add `$limit` to hand/bookmark relation filters where practical.

**Why this approach:**
- Prevents overconfident previews and reduces unnecessary payload size.

**Trade-offs / risks:**
- Some API relation filters may not support `$limit`; if unsupported, document as follow-up.

## Recommended Action

Add raw-count warnings and bounded hand/bookmark query filters with tests if feasible.

## Technical Details

**Affected files/assets:**
- `src/codecks-core.ts` - fetch limit and warning logic.
- `tests/card-search-preview.test.ts` - warning behavior if covered.

**Related systems:**
- Codecks search and missing-effort preview.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4

## Acceptance Criteria

- [x] Preview warns when the raw fetched page reaches scan limit.
- [x] Hand/bookmark scopes apply query-level limits or document why blocked.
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
- Client-side filtering can hide truncated raw result sets.

## Notes

- P3 hardening; resolve if low-risk during this loop.
