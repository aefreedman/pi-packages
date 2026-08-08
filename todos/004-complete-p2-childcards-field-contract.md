---
status: complete
priority: p2
issue_id: 004
tags: [code-review, architecture, codecks]
dependencies: []
---
# Duplicate Child Card Relation in Detail Field Contract

## Problem Statement

`cardSummaryFields` now includes `childCards`, and `cardDetailFields` spreads summary fields before adding a richer `childCards` relation. Duplicate relation entries may produce ambiguous query behavior.

## Findings

- The preview needs child count metadata.
- Detail retrieval already needs richer child card fields.
- Reusing `cardSummaryFields` directly in detail fields now duplicates the relation.

## Proposed Solution

**Approach:**
- Split common scalar card fields from relation-specific search/detail field sets, or otherwise ensure `cardDetailFields` contains exactly one `childCards` relation.

**Why this approach:**
- Keeps query field contracts explicit and avoids preview-specific needs leaking into all detail retrieval.

**Trade-offs / risks:**
- Slightly more field constants to maintain.

## Recommended Action

Refactor field constants and rerun card retrieval/search tests.

## Technical Details

**Affected files/assets:**
- `src/codecks-core.ts` - card field selection constants.
- Existing card-get/search tests.

**Related systems:**
- Codecks GraphQL-like query building.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4

## Acceptance Criteria

- [x] `cardDetailFields` includes only one child card relation.
- [x] Search/preview still receive child-count metadata.
- [x] Card retrieval tests pass.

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
- Shared field arrays need care when adding relation fields.

## Notes

- Resolve before merging PR #4.
