---
title: "Bound Review and Validation Workflows"
status: "done"
packages:
  - "pi-workflow"
  - "pi-subagents"
  - "pi-agents"
tags:
  - "fix"
---
# Bound Review and Validation Workflows

## Purpose and Boundary

Prevent routine implementation work from expanding into repeated specialist-review, remediation, re-review, and full-validation loops. The default workflow should remain safe and evidence-based while reaching a clear stopping point quickly. Exhaustive review remains available only when the user explicitly requests it or a newly discovered critical risk requires escalation.

This plan changes the canonical prompt-owned workflows and supporting non-activating references in `pi-workflow`, delegation guidance in `pi-subagents`, review routing and reviewer output policy in `pi-agents`, and the coordination workspace guidance in the parent `AGENTS.md`. Each child package remains an independent repository and must be changed, validated, branched, and committed separately under the coordination plan.

Assigned agents may manage repository-local task branches, make local commits, and fast-forward completed work into the recorded local integration branch under the coordination plan. This plan does not authorize pushes, cross-lane or non-fast-forward merges, releases, package publication, tracker mutations, history rewriting, or version bumps. It does not weaken transaction, security, migration, destructive-operation, or release safeguards. It does not remove workflow preflight or permit required validation to be skipped.

## Evidence and Current Behavior

### Missing stopping policy

`pi-workflow/skills/workflow-orchestration/references/work/guidance.md` currently requires focused checks, broader package checks when practical, and final-diff review, but it does not define a review-round budget or a stopping condition.

`pi-workflow/skills/workflow-orchestration/references/review/guidance.md` permits independent specialist delegation and requires findings to be verified, but it does not say when a completed remediation should be checked directly rather than sent through another broad review.

`pi-workflow/skills/workflow-orchestration/references/review/resolution.md` defines finding disposition and exact-remediation validation, but it does not prohibit recursive review of review fixes.

### Delegation guidance optimizes selection, not restraint

`pi-subagents/skills/using-subagents/SKILL.md` explains how to select reviewers, split parallel slices, and choose models and thinking levels. It does not provide a default maximum reviewer count, a review-round cap, or an escalation checkpoint before adding more reviewers.

### Reviewer outputs do not express delivery urgency

The review agents under `pi-agents/agents/review/` require evidence, severity, impact, and remediation. Routing guidance in `pi-agents/references/review/agent-prompts.md` helps select matching specialists. The shared guidance does not consistently distinguish:

- a finding that must block the current requested delivery;
- a verified but deferrable follow-up;
- an issue outside the supported product scope;
- an unverified concern that should not expand the task.

### Session-level evidence

A one-day aggregate analysis of nine Pi sessions reported 2,800 tool calls, including 79 subagent calls and 44 workflow preflights. The package-workflow candidate pass did not directly classify recursive review as a candidate theme, so these counts are supporting evidence rather than a causal measurement. A broad compact pass showed several very long implementation and planning sessions with hundreds of tool calls each. Unrelated Windows Unicode, npm working-directory, and Unity generated-text themes were intentionally excluded from the focused interpretation.

The immediate configurator session demonstrated the concrete failure mode: two parallel specialist reviews were followed by remediation, another two-specialist review, further remediation, and a third review round. Each round found additional valid edge cases, but the workflow had no policy for deciding which findings were required for the requested change, when direct targeted verification was sufficient, or when to stop and report follow-up work.

## Goals

- Make bounded delivery the default for ordinary `work`, `review`, and `review_resolve` workflows.
- Define explicit Fast, Default, and Thorough review depths.
- Limit Default mode to one matching specialist review when a risk trigger justifies delegation.
- Limit normal remediation to one accepted-finding pass followed by direct focused verification and one final validation pass.
- Require a user checkpoint before a second broad review, a second specialist, or material scope expansion.
- Separate `must-fix-now`, `follow-up`, `rejected`, and `blocked` finding dispositions.
- Keep current safety gates for high-consequence operations.
- Reduce repeated full test, lint, build, and install runs without reducing final evidence quality.
- Make common user language such as “proceed,” “make the update,” and “fix this” select bounded Default behavior rather than exhaustive hardening.
- Preserve explicit opt-in exhaustive review for users who request it.

## Non-Goals

- Do not forbid subagent review.
- Do not impose a universal tool-call or wall-clock limit that could interrupt an atomic safety operation.
- Do not downgrade a verified P1 security, corruption, destructive-operation, migration, or transaction-integrity risk.
- Do not suppress findings merely to finish faster.
- Do not classify every P2 as a current blocker regardless of scope and acceptance criteria.
- Do not combine independently published child packages into a monorepo release.
- Do not change reviewer model pins solely for speed.
- Do not add another package or skill when the existing workflow, subagent, and reviewer packages own the behavior.

## Coordination and Architecture Constraint

Implement this plan under `docs/plans/2026-07-27-july-26-27-parallel-implementation-coordination-plan.md`. The trigger-boundary correction at `docs/plans/2026-07-27-fix-intentional-workflow-trigger-boundary-plan.md` removes `pi-workflow/skills/workflow-orchestration/`, so that directory is evidence of the pre-implementation problem, not an implementation target.

For `pi-workflow`, combine both plans in one rewrite: canonical prompts own activation and controlling workflow instructions, while package-owned references are supporting and non-activating. Encode the bounded policy directly in each applicable prompt and share only non-essential explanatory material. Do not create a renamed, hidden, or split workflow skill to host this policy.

After the prompt contract is stable, `pi-subagents` and `pi-agents` may be implemented in parallel in their own repositories. Add the parent `AGENTS.md` rule only after package behavior is authoritative.

## Policy Design

### Review-depth modes

Define three reusable modes:

#### Fast

Use when explicitly requested or when the change is narrow and mechanically verifiable.

- No delegated review by default.
- Run focused validation for the changed behavior.
- Run the minimum final package checks required by project guidance.
- Escalate only for a newly observed P1 risk or an applicable mandatory safety gate.

#### Default

Use unless the user or project guidance explicitly selects another mode.

1. Implement the requested bounded change.
2. Run focused checks.
3. Invoke at most one matching specialist only when a review trigger applies.
4. Resolve verified, accepted, in-scope `must-fix-now` findings once.
5. Verify those exact findings directly; do not commission a fresh broad review.
6. Run one final full validation pass when practical.
7. Stop and report completed work, evidence, and follow-ups.

#### Thorough

Use only when the user explicitly requests exhaustive hardening, an applicable project instruction requires it, or the work is a separately scoped formal review.

- Multiple specialists are allowed only for genuinely distinct concerns.
- The review brief must state the concern owned by each specialist.
- Additional review rounds require a stated hypothesis or unresolved critical finding.
- Thorough mode still needs a stop condition and must not repeat unchanged checks.

### Review triggers

Default-mode specialist review is justified when the changed surface materially affects one of these areas:

- persisted state, schemas, references, migrations, recovery, or atomic writes;
- secrets, privacy, authentication, untrusted input, or trust boundaries;
- concurrency, locking, destructive actions, or irreversible mutations;
- publication, deployment, compatibility migration, or release safety;
- architecture boundaries whose failure would materially widen ownership or lifecycle risk;
- an explicit user request for review.

Routine UI copy, layout, documentation, localized refactoring, and strongly covered mechanical changes do not automatically require a delegated reviewer.

Choose the single most relevant specialist. Do not pair architecture and data-integrity reviewers merely because both are available. Add another specialist only after a user checkpoint or when the first review identifies a distinct P1 concern outside its competence.

### Finding disposition

Every review finding must include one delivery disposition:

- `must-fix-now`: verified P1, or a verified P2 that is reachable in the supported scope and violates the current acceptance criteria;
- `follow-up`: verified but deferrable, outside the requested acceptance boundary, or relevant only to explicitly deferred functionality;
- `rejected`: contradicted by source, tests, requirements, or supported-scope evidence;
- `blocked`: cannot be verified because required evidence or capability is unavailable.

Severity alone does not determine current delivery disposition. A P2 concerning unsupported future functionality is not automatically a blocker. A finding about existing persisted state can still be in scope even when creating new state of that type is deferred.

### Re-review stopping rule

After accepted findings are fixed:

- inspect the exact changed lines;
- run focused regression tests for the findings;
- run the final package validation once;
- do not ask a reviewer to discover a fresh set of issues by default.

A second broad review requires one of:

- explicit user authorization;
- a newly discovered P1 risk;
- failure of the direct verification;
- evidence that the first remediation changed a separate high-risk contract.

Otherwise, stop and report any remaining uncertainty or follow-up item.

### Scope-expansion checkpoint

Ask the user before continuing when any of these occurs:

- a second broad review or second specialist appears necessary;
- the remediation expands into a new package or product capability;
- compatibility work moves into a documented deferred or unsupported scope;
- the proposed fix changes a public contract not required by the original acceptance criteria;
- validation requires a new platform, service, credential, or environment not already authorized;
- the agent can finish the requested change safely but sees additional hardening opportunities.

The checkpoint should be short: state what is complete, the newly discovered risk, the expected additional scope, and the recommended choice.

### Validation budget

Use this default validation sequence:

- During implementation: focused tests or checks for each coherent correction.
- Before completion: format/lint/static checks once, full package tests once, and build/install once only when required.
- After an infrastructure failure: inspect the reported artifact once and retry only with a new hypothesis.
- Do not rerun an unchanged full suite merely because a reviewer returned no findings.
- Do not reinstall a local executable after every correction; install the final validated build once.

## Progress Tracking

This ledger is authoritative for this plan's phase state. Update it after every lane handoff and local integration. A checked phase must satisfy its complete phase requirements and validation, not merely the coordination-wave summary.

- [x] **Phase A — W1 `pi-workflow` bounded delivery:** complete and locally integrated into `pi-workflow/main` at `044ccef` from task branch `fix/prompt-owned-bounded-workflows`. Evidence: prompt-contract scenarios, 47/47 package tests, one specialist review, direct remediation verification, one final package pass, and pack/secret checks. Later lanes consume this contract and must not rewrite it without reporting a concrete gap.
- [x] **Phase B — W3 `pi-subagents`:** complete and locally integrated at `pi-subagents/main@af1ac3b` from `fix/bounded-nonactivating-delegation`. Eight package test scripts, dry-run pack, diff check, and sensitive-content review passed; no contract conflict.
- [x] **Phase C — W4 `pi-agents`:** complete and locally integrated at `pi-agents/main@ab4ed07` from `fix/delivery-aware-reviewers`. Six tests, dry-run pack, diff check, and sensitive-content review passed; live-model evaluation and lint/build are explicitly unavailable/skipped.
- [ ] **Phase D — Parent `AGENTS.md`:** blocked until W2/W5 package behavior is authoritative.
- [ ] **Phase E — Cross-package scenario evaluations:** in progress. W1, W3, and W4 package-local scenarios are complete; final integrated workflow evaluation awaits W2 validation and W5/P.
- [ ] **Plan acceptance:** blocked on Phases D-E and integrated validation.

### W1 completion boundary

Treat `pi-workflow/main@044ccef` as the completed lifecycle and stopping-policy contract. W3 and W4 align their package-owned guidance to it. If they identify a concrete conflict, stop and report the exact path and contract mismatch to the coordinator instead of reopening Phase A opportunistically.

## Implementation Plan

### Phase A: Encode bounded delivery during the prompt-owned `pi-workflow` rewrite

Update the applicable canonical files under `pi-workflow/prompts/` as part of the trigger-boundary plan's single prompt rewrite. The primary targets are `work.md`, `review.md`, `review-resolve.md`, `loop.md`, and `loop-existing-plan.md`; apply concise mode-selection and stopping language to other prompts only where they can initiate implementation, review, remediation, or repeated validation. Relocate still-useful explanatory guidance to `pi-workflow/references/` only when it is supporting rather than required to activate or safely control the workflow.

Add directly to the applicable prompt contracts:

- [x] Fast, Default, and Thorough mode definitions;
- [x] the one-specialist Default budget;
- [x] the one-remediation-pass stopping rule;
- [x] direct verification after remediation;
- [x] scope-expansion checkpoints;
- [x] validation-run limits;
- [x] wording that ordinary execution verbs select Default mode.

Do not edit the soon-to-be-removed `skills/workflow-orchestration/` as an intermediate implementation step. Do not change provider arbitration, mutation intent, operation-scoped VCS routing, or preflight safety semantics.

Validation:

- [x] Existing package tests pass.
- [x] Prompt contract tests or fixtures prove Default mode does not recursively re-review.
- [x] Explicit Thorough mode still permits multiple justified specialists.
- [x] Mentioning or discussing a command does not activate the workflow or its review policy.
- [x] Review resolution remains a separately authorized mutation workflow.

### Phase B: Add delegation restraint to `pi-subagents`

Update `pi-subagents/skills/using-subagents/SKILL.md` and its package-facing documentation/tests.

Add rules that:

- [ ] one specialist is the Default maximum for a work-task review;
- [ ] parallel reviewers require distinct named concerns and either Thorough mode or a user checkpoint;
- [ ] reviewer availability is not itself a reason to delegate;
- [ ] a reviewer should not be asked to broadly review fixes from a previous broad review in Default mode;
- [ ] focused verification belongs in the root session after remediation;
- [ ] model/thinking selection happens only after delegation is justified.

Validation:

- [ ] Skill guidance remains concise enough for progressive disclosure.
- [ ] Examples distinguish independent implementation slices from duplicative review slices.
- [ ] Existing subagent discovery and model-selection behavior is unchanged.

### Phase C: Make `pi-agents` findings delivery-aware

Update shared routing guidance under `pi-agents/references/review/` and the applicable review-agent definitions under `pi-agents/agents/review/`.

Prefer one shared bounded-review policy referenced by each reviewer over copying a large policy block into every agent. Ensure each invoked reviewer actually receives the policy through its own prompt or an explicitly loaded reference.

Require reviewers to:

- [ ] stay within the review brief and supported product scope;
- [ ] report only verified findings introduced or materially worsened by the change;
- [ ] assign both severity and delivery disposition;
- [ ] separate `must-fix-now` findings from follow-ups;
- [ ] return `No concrete findings` without inventing breadth;
- [ ] avoid converting deferred functionality into current acceptance criteria;
- [ ] provide a bounded stop reason and list checks not performed;
- [ ] avoid recommending another broad review as routine remediation.

Validation:

- [ ] Representative reviewer fixtures produce `must-fix-now` and `follow-up` sections.
- [ ] A deferred-feature concern remains a follow-up unless it damages current supported state.
- [ ] A persistence-corruption defect remains `must-fix-now`.
- [ ] No reviewer loses its specialist-specific scope.

### Phase D: Add the workspace-level interaction budget

Update the parent `AGENTS.md` with a short policy that applies across coordinated child repositories:

- [ ] Default mode is bounded delivery.
- [ ] A second broad review or material scope expansion requires a user checkpoint.
- [ ] Child package validation occurs in the child repository containing its package manifest.
- [ ] Repository-local branch management, commits, and verified fast-forward integration follow the coordination authorization; push, cross-lane or non-fast-forward merge, release, and publish remain separate operations.

Keep detailed policy in package-owned guidance; the parent instruction should be concise and point agents toward `pi-workflow` and `pi-subagents` rather than duplicating their full text.

Validation:

- [ ] Parent guidance remains compatible with independent child repositories.
- [ ] Existing package safety, changelog, release, and documentation-placement rules remain unchanged.

### Phase E: Add scenario evaluations

Add deterministic guidance/evaluation scenarios covering:

- [ ] A routine TUI wording/layout change: focused tests, no delegated review.
- [ ] A settings-transaction change: one data-integrity reviewer, one remediation pass, direct verification, stop.
- [ ] A reviewer returns P1, in-scope P2, deferred P2, and P3 findings: only P1 and the in-scope acceptance-blocking P2 are `must-fix-now`.
- [ ] A resolved review finding: focused regression checks run without another broad review.
- [ ] A request saying “proceed”: Default mode is selected.
- [ ] A request saying “perform an exhaustive security and data-integrity review”: Thorough mode allows distinct reviewers.
- [ ] A second reviewer appears useful but not required: the workflow asks for a checkpoint rather than invoking it automatically.
- [ ] Final validation: one full test/lint/build sequence, not repeated after unchanged evidence.

Use package-local tests or fixtures. Do not validate these policies by mutating real project plans or live trackers.

## Acceptance Criteria

- [x] Routine work has a documented default stopping point.
- [x] Default mode uses at most one matching specialist review when a trigger applies.
- [x] After one remediation pass, the workflow verifies exact findings directly and does not automatically launch another broad review.
- [x] Second-review and material-scope expansion require a concise user checkpoint.
- [x] Fast and Thorough behavior are explicit and user-selectable.
- [ ] Reviewer output separates severity from current delivery disposition.
- [ ] Deferred or unsupported functionality does not automatically block current delivery.
- [ ] Verified current-scope data-loss, security, migration, destructive-operation, and transaction-integrity defects remain blocking.
- [x] Focused checks may run during implementation, but full validation and final installation/build occur once per completed change unless a new hypothesis justifies repetition.
- [x] Existing workflow preflight, VCS arbitration, mutation authorization, and child-repository boundaries remain intact.
- [x] Package tests cover the W1 bounded-loop scenarios above; W3/W4/P integrated coverage remains under Phase E.

## Rollout and Compatibility

1. Implement and validate the combined trigger-boundary and bounded-delivery rewrite in `pi-workflow` first because it owns activation and lifecycle.
2. After that contract is stable, update `pi-subagents` and `pi-agents` in parallel in their independent repositories.
3. Add the concise parent `AGENTS.md` rule after package behavior is authoritative.
4. Exercise the scenario evaluations in Default and Thorough modes, including non-activation cases for prose, quotation, and explanation requests.
5. Observe several representative future sessions before tightening limits further.

Keep all package changes under `## Unreleased`; do not bump versions until release preparation is explicitly requested. Commit each child repository independently. The parent documentation/instruction commit must not include child repositories or unrelated workspace state.

The policy is guidance-compatible: existing explicit review commands continue to work, and users can still request exhaustive review. The behavioral change is that ordinary work no longer infers exhaustive review from reviewer availability.

## Success Measures

For representative implementation sessions after rollout, record:

- specialist review invocations per work task;
- broad review rounds per task;
- full test/lint/build/install runs per task;
- user checkpoints for scope expansion;
- accepted versus follow-up findings;
- user corrections indicating that work felt tedious or over-reviewed.

Target behavior for Default mode:

- zero or one specialist review;
- zero or one remediation pass;
- zero recursive broad re-reviews;
- one final full validation sequence;
- one final install/build when required.

Use session analysis as supporting evidence, not as an automatic policy oracle. Compare focused and broad passes, sample generic failures and user corrections, and disclose excluded themes.

## Risks and Mitigations

### Risk: speed policy hides serious defects

Mitigation: retain review triggers and immediate escalation for verified P1 risks and current-scope persistence, security, migration, destructive-operation, and transaction-integrity defects.

### Risk: rigid limits interrupt legitimate complex work

Mitigation: limit review rounds rather than raw tool calls or elapsed time; provide explicit Thorough mode and a short user checkpoint for expansion.

### Risk: reviewers downgrade issues to avoid blocking

Mitigation: preserve severity independently from delivery disposition and require evidence for both.

### Risk: package guidance diverges

Mitigation: make `pi-workflow` authoritative for lifecycle, `pi-subagents` authoritative for delegation, and `pi-agents` authoritative for reviewer output. Keep the parent rule short.

### Risk: agents still infer Thorough mode from vague language

Mitigation: explicitly map ordinary execution language to Default and require words such as “thorough,” “exhaustive,” or an equivalent project mandate to select Thorough.

## References

- `docs/plans/2026-07-27-july-26-27-parallel-implementation-coordination-plan.md`
- `docs/plans/2026-07-27-fix-intentional-workflow-trigger-boundary-plan.md`
- `pi-workflow/prompts/work.md`
- `pi-workflow/prompts/review.md`
- `pi-workflow/prompts/review-resolve.md`
- `pi-workflow/prompts/loop.md`
- `pi-workflow/prompts/loop-existing-plan.md`
- `pi-subagents/skills/using-subagents/SKILL.md`
- `pi-agents/references/review/agent-prompts.md`
- `pi-agents/agents/review/`
- `AGENTS.md`
- `docs/plans/2026-04-28-fix-package-workflow-validation-safety-plan.md`
- `docs/plans/2026-07-09-gpt-5-6-agent-definition-review-plan.md`
