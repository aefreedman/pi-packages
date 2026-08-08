---
status: pending
priority: p3
issue_id: 007
tags: [code-review, maintainability, architecture]
dependencies: []
---
# Reduce Duplication in Card Retrieval Resolution

## Problem Statement

`card_get` and `card_get_formatted` now duplicate portions of card target resolution, title search, and retrieval schema/alias handling. This matches current style but can drift over time.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Pattern, architecture, and simplicity reviews all flagged duplicated lookup flow and registration schema/alias definitions as P3 maintainability concerns.
- `src/codecks-core.ts` is already a large core module, so additional duplication increases long-term maintenance cost.

## Proposed Solution

**Approach:**
- Extract a narrow shared read resolver for card id/title lookup and ambiguity/no-match handling.
- Extract shared registration helpers for card retrieval parameters and alias normalization.
- Keep formatted-tool-only enrichment separate from structured retrieval.

**Why this approach:**
- Reduces drift without changing public tool behavior.

**Trade-offs / risks:**
- Refactor has broader touch area and should not block the current feature if smaller review findings are resolved.

## Recommended Action

Defer until after correctness/safety findings are fixed, then refactor with tests preserving both tool contracts.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - shared card read resolver.
- `pi-codecks/index.ts` - shared registration schema/alias helper.
- Existing tests - regression coverage for both retrieval tools.

**Related systems:**
- Pi Codecks card retrieval tools.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3

## Acceptance Criteria

- [ ] Shared resolver covers id, short-code, title, no-match, and ambiguity behavior.
- [ ] `card_get` and `card_get_formatted` keep existing public contracts.
- [ ] Registration aliases remain covered by tests.
- [ ] `npm run test:unit` passes in `pi-codecks`.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review pattern/architecture/simplicity findings.
- Left pending during auto-triage because the refactor is broader than the correctness/safety fixes needed for this loop and risks destabilizing both retrieval tools.

**Learnings:**
- This is a maintainability improvement, not a correctness blocker.

## Notes

- Keep this pending unless there is time for a safe refactor after higher-value findings.
