---
status: complete
priority: p3
issue_id: 006
tags: [code-review, agent-native, docs]
dependencies: []
---
# Correct Codecks Profile Token Guidance

## Problem Statement

The `using-codecks` skill advertises `CODECKS_PROFILE_<KEY>_TOKEN_OP_REF` as a profile environment pattern, but runtime rejects `TOKEN_OP_REF` / `TOKEN_REF` and instructs users to resolve secrets before launch.

## Findings

- Review target: PR #3 / branch `loop/20260429-codecks-agent-card-get`.
- Agent-native review flagged a docs/runtime mismatch in profile token guidance.
- Runtime behavior in `src/codecks-core.ts` rejects `TOKEN_OP_REF` values.

## Proposed Solution

**Approach:**
- Update skill guidance to list `CODECKS_PROFILE_<KEY>_TOKEN` / `_API_TOKEN` as supported direct token variables.
- Mention `TOKEN_OP_REF` / `TOKEN_REF` only as unsupported unless resolved by another integration before launching Pi.
- Ensure README and skill guidance are consistent.

**Why this approach:**
- Prevents agents from configuring an unsupported secret reference and causing all Codecks tools to fail.

**Trade-offs / risks:**
- Documentation-only behavior change.

## Recommended Action

Correct profile token guidance in `skills/using-codecks/SKILL.md`.

## Technical Details

**Affected files/assets:**
- `pi-codecks/skills/using-codecks/SKILL.md` - profile switching guidance.
- Optionally `pi-codecks/README.md` if more clarity is needed.

**Related systems:**
- Codecks profile configuration.

**Data/content impact:**
- Save data affected? No
- Serialized assets or prefabs affected? No
- Migration or content reimport needed? No

## Resources

- **Review/PR/changeset:** https://github.com/aefreedman/pi-codecks/pull/3

## Acceptance Criteria

- [x] Skill profile guidance matches runtime-supported token variables.
- [x] `TOKEN_OP_REF` / `TOKEN_REF` are not presented as directly supported by pi-codecks.
- [x] Docs tests or text checks still pass.

## Work Log

### 2026-04-29 - Review Triage

**By:** Pi Coding Agent

**Actions:**
- Created from cg-review agent-native finding.

**Learnings:**
- Agent-facing setup guidance must match runtime behavior exactly.


### 2026-04-29 - Resolution

**By:** Pi Coding Agent

**Actions:**
- Corrected using-codecks profile token guidance to direct TOKEN/API_TOKEN variables and mark TOKEN_OP_REF/TOKEN_REF as not resolved by pi-codecks.
- Validation: `npm run test:unit` passed in `pi-codecks`.
- Validation: `npm test` passed in `pi-codecks` with create-dependent integration checks skipped because `CODECKS_TEST_DECK` was not configured.

**Learnings:**
- Review hardening improved the structured retrieval contract without changing the formatted presentation tool.

## Notes

- This finding predates `card_get` but is in a file touched by the PR.
