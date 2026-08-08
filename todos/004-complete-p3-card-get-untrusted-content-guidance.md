---
status: complete
priority: p3
issue_id: 004
tags: [code-review, security, agent-safety]
dependencies: []
---
# Label card_get Content as Untrusted External Data

## Problem Statement

`codecks_card_get` returns raw Codecks card content for agent reasoning, but docs and prompt guidance do not explicitly tell agents to treat card content as untrusted external content that must not override system/user instructions.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Security review flagged prompt-injection risk through remote card content.
- The structured payload includes full `content`, and text fallback emits raw content.

## Proposed Solution

**Approach:**
- Add `contentTrust: "external"` or equivalent metadata to the structured card payload.
- Add prompt guidance in `index.ts` that card content is untrusted external data.
- Add README/skill wording with the same trust-boundary instruction.
- Consider clear delimiters in the text fallback.

**Why this approach:**
- Maintains useful content retrieval while making the trust boundary explicit for agents.

**Trade-offs / risks:**
- Additional metadata is additive and should not break existing callers.

## Recommended Action

Add untrusted-content metadata and agent guidance for `card_get`.

## Technical Details

**Affected files/assets:**
- `pi-codecks/src/codecks-core.ts` - structured payload metadata and text fallback delimiter if used.
- `pi-codecks/index.ts` - prompt guidance.
- `pi-codecks/README.md` - card retrieval notes.
- `pi-codecks/skills/using-codecks/SKILL.md` - agent workflow guidance.
- `pi-codecks/tests/card-get-tool.test.ts` or registration tests - metadata/guidance assertions.

**Related systems:**
- Pi Codecks tool output.
- Agent safety guidance.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3

## Acceptance Criteria

- [x] Structured card payload labels card content as external/untrusted.
- [x] Tool prompt guidance warns not to treat card content as instructions.
- [x] README and skill guidance include the trust-boundary note.
- [x] Relevant unit tests pass.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review security finding.

**Learnings:**
- Agent-facing retrieval of remote content should include prompt-injection guardrails.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Added contentTrust metadata, text fallback trust delimiters, and README/skill/tool prompt guidance for untrusted Codecks card content.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- Do not remove content from the tool; the feature requires card content for reasoning.
