---
status: complete
priority: p3
issue_id: 003
tags: [code-review, data-integrity, edge-case]
dependencies: []
---
# Preserve Account Sequence Zero in card_get

## Problem Statement

`codecks_card_get` uses falsy checks during target resolution. If a valid short code maps to account sequence `0`, it can be treated as missing input.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Data integrity review identified that `accountSeq = 0` / short code `$zz` can be lost by `if (!cardId)` style checks.

## Proposed Solution

**Approach:**
- Replace falsy card target checks with explicit presence checks.
- Add a small helper for `undefined`, `null`, or blank-string target detection.
- Add a unit test proving `$zz` issues an `accountSeq: [0]` query rather than returning validation/no-match.

**Why this approach:**
- Keeps existing behavior for blank inputs while preserving valid numeric zero identifiers.

**Trade-offs / risks:**
- Need verify the short-code conversion intentionally maps `$zz` to zero.

## Recommended Action

Make card target presence checks explicit in `card_get`.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - target presence checks.
- `pi-codecks/tests/card-get-tool.test.ts` - zero sequence regression test.

**Related systems:**
- Pi Codecks structured retrieval.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3

## Acceptance Criteria

- [x] `card_get({ cardId: "$zz" })` attempts an account sequence `0` lookup.
- [x] Blank or missing card targets still return validation errors.
- [x] `npm run test:unit` passes in `pi-codecks`.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review data-integrity finding.

**Learnings:**
- Identifier presence checks must not treat numeric zero as absent.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Replaced falsy card target checks with explicit presence checks and added regression coverage for $zz/accountSeq 0 lookup.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- Priority is P3 because account sequence zero may be uncommon, but the fix is small and safe.
