---
status: complete
priority: p3
issue_id: 006
tags: [code-review, agent-ux, codecks]
dependencies: []
---
# Preview Apply Guidance and Edge Tests Need Tightening

## Problem Statement

The new preview workflow guidance is mostly safe, but the next suggested action could encourage autonomous apply, and edge-test coverage is thin.

## Findings

- Registered prompt guidance and `nextSuggestedAction` should explicitly require user approval and target effort values before updates.
- Tests do not yet cover milestone inference, conflicting scope filters, `includeDone`, `includeExcluded: false`, or done-card exclusion.

## Proposed Solution

**Approach:**
- Strengthen guidance to present preview results and ask for explicit approval before calling `codecks_card_update_effort`.
- Add focused fixture tests for missing edge cases.

**Why this approach:**
- Maintains preview/apply separation and reduces regression risk.

**Trade-offs / risks:**
- More fixture setup in the test file.

## Recommended Action

Update guidance strings and expand fixture tests.

## Technical Details

**Affected files/assets:**
- `index.ts` - registered prompt guidance.
- `src/codecks-core.ts` - `nextSuggestedAction`.
- `README.md` / `skills/using-codecks/SKILL.md` if wording needs alignment.
- `tests/card-search-preview.test.ts` - edge coverage.

**Related systems:**
- Agent-native Codecks workflows.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/4

## Acceptance Criteria

- [x] Prompt and result guidance require explicit user approval before effort updates.
- [x] Tests cover milestone inference, invalid scopes, `includeDone`, `includeExcluded: false`, and done-card exclusion.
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
- Preview tools should not imply permission to mutate tracker state.

## Notes

- P3 hardening; resolve if low-risk during this loop.
