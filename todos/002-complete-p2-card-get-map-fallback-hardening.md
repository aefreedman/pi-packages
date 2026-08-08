---
status: complete
priority: p2
issue_id: 002
tags: [code-review, architecture, data-integrity]
dependencies: []
---
# Harden card_get Detail Payload Fallback

## Problem Statement

`fetchCardDetailForGet` may treat `data.card` as a single card entity even when the API response uses `data.card` as an entity map. That can blur the API transport boundary and produce malformed structured output instead of a clean failure.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Architecture review flagged `src/codecks-core.ts` fallback logic around direct card detail lookup.
- Existing formatted retrieval has similar fallback behavior, but the new structured agent tool should be hardened because agents rely on stable JSON contracts.

## Proposed Solution

**Approach:**
- Add a helper that only accepts a fallback value as a single card entity when it has card-like fields such as `cardId`, `accountSeq`, `title`, `content`, `status`, or `derivedStatus`.
- Use that helper in `fetchCardDetailForGet` before hydrating fallback data.
- Add a mocked test where `data.card` is a map and the direct lookup key is absent; assert `not_found` or `api_error`, not malformed success.

**Why this approach:**
- Small hardening change that preserves current successful lookup paths.

**Trade-offs / risks:**
- Keep the fallback conservative so valid direct payload shapes still resolve.

## Recommended Action

Guard `data.card` fallback in `card_get` detail retrieval.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - fallback guard helper and use site.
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

## Acceptance Criteria

- [x] Entity-map payloads are not treated as a single card.
- [x] Valid direct card payloads still resolve.
- [x] Mocked unit coverage proves the fallback behavior.
- [x] `npm run test:unit` passes in `pi-codecks`.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review architecture finding.

**Learnings:**
- Agent-facing structured tools need strict transport/domain boundaries.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Hardened direct card fallback so entity maps are not treated as single cards and added regression coverage for not_found behavior.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- This can be resolved independently from the broader resolver refactor suggestion.
