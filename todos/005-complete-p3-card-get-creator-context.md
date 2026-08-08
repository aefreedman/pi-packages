---
status: complete
priority: p3
issue_id: 005
tags: [code-review, agent-native, data-contract]
dependencies: []
---
# Include Creator Context in card_get Output

## Problem Statement

`cardDetailFields` already fetches creator information, but `codecks_card_get` omits `creator` from the structured card payload.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Agent-native review flagged that agents cannot answer who created a card from `card_get`, even though the API query already retrieves that data.

## Proposed Solution

**Approach:**
- Add `creator: normalizeUserSummary(card.creator)` to `normalizeCardGetData()`.
- Add a unit test assertion for creator output.

**Why this approach:**
- Additive, low-risk improvement that exposes already-fetched data.

**Trade-offs / risks:**
- None expected; field is additive.

## Recommended Action

Return creator summary in `codecks_card_get` structured output.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - card payload normalization.
- `pi-codecks/tests/card-get-tool.test.ts` - fixture and assertion.

**Related systems:**
- Pi Codecks structured retrieval.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3

## Acceptance Criteria

- [x] `codecks_card_get` includes a `creator` summary in `data.card`.
- [x] Existing output fields remain unchanged.
- [x] `npm run test:unit` passes in `pi-codecks`.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review agent-native finding.

**Learnings:**
- Agent-facing tools should expose useful context already present in the query.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Returned creator summaries from card_get structured output and asserted creator data in unit coverage.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- Keep creator shape consistent with assignee/user summaries.
