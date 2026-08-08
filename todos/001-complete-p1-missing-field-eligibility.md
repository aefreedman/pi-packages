---
status: complete
priority: p1
issue_id: 001
tags: [code-review, data-integrity, codecks]
dependencies: []
---
# Missing Effort Preview Treats Unknown Fields as Eligible

## Problem Statement

The missing-effort preview can mark cards eligible when the Codecks payload omits fields needed for safe eligibility decisions.

## Findings

- `src/codecks-core.ts` normalizes missing `effort` to `null` in summaries.
- Candidate filtering only excludes cards when `effort`, `childCards`, or doc/card-type fields are present and unsafe.
- A partial API payload could make an already-estimated, documentation, or Hero card look eligible.

## Proposed Solution

**Approach:**
- Preserve unknown field states separately from explicit `null`.
- Exclude candidates with unknown `effort`, unknown child count, or unknown doc/card-type status using reason codes such as `effort_unknown`, `child_count_unknown`, and `card_type_unknown`.

**Why this approach:**
- Preview output should be conservative because users may apply effort updates based on it.

**Trade-offs / risks:**
- Some cards may require richer query data before becoming eligible.

## Recommended Action

Update missing-effort candidate classification and add fixture tests for missing field payloads.

## Technical Details

**Affected files/assets:**
- `src/codecks-core.ts` - eligibility and summary normalization.
- `tests/card-search-preview.test.ts` - missing-field regression tests.

**Related systems:**
- Codecks preview tools.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4
- **Documentation:** `docs/plans/2026-05-11-standard-pi-tool-use-reliability-plan.md`

## Acceptance Criteria

- [x] Missing `effort` is not treated as explicit no-effort.
- [x] Missing child/card-type fields make candidates excluded or otherwise unsafe by default.
- [x] Regression tests cover unknown effort, child count, and card type.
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
- Preview tools need conservative eligibility when API payloads are partial.

## Notes

- Resolve before merging PR #4.
