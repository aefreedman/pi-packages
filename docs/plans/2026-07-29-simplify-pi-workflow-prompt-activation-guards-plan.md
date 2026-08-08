---
title: "Simplify Pi Workflow Prompt Activation Guards"
status: "done"
packages:
  - "- pi-workflow"
  - "- pi-subagents"
tags:
  - "refactor"
---
# Simplify Pi Workflow Prompt Activation Guards

## Summary

Remove redundant model-facing activation narration and impossible nested slash-command prohibitions from the canonical `@aefree/pi-workflow` prompt templates. Rely exclusively on Pi's native slash-command prompt-template expansion, removing the package-owned pasted-Compound and named-request adapters, while keeping each prompt's meaningful input validation, authority boundaries, task semantics, mutation policy, review budget, delegation limits, and target-aware `workflow_guidance` composition.

This simplifies both prompt context and the package's activation surface: direct slash commands remain supported, while package-owned normalization of ordinary prose and pasted templates is removed. It must not weaken actual side-effect boundaries or turn supporting references, skills, guidance contributors, or delegated workers into workflow entry points.

## Motivation

Pi natively expands explicit slash-command prompt templates from configured input paths. During implementation, the user additionally approved removal of the package's anchored named-request adapter, after the pasted Compound-template parser had already been removed. Model output, skill loading, reference reads, tool calls, and delegated work do not themselves become prompt-template expansion input.

The current canonical prompts nevertheless repeat statements such as:

- “This packaged workflow runs only because the user directly invoked...”
- mentions, quotations, documentation, or task similarity are not activation;
- `workflow_guidance` is permitted “only because this canonical workflow is already activated”;
- delegated workers “must not invoke” slash commands or packaged workflows;
- loop prompts “must not launch” other slash commands as nested entry points.

The package-owned user-intent classifier was unnecessary for native slash-command use and duplicated Pi's prompt inventory with a prose alias grammar. Repeating activation classification inside an already-expanded prompt could not prevent native expansion and spent model context on an impossible model action. Removing both the prompt narration and adapter leaves one documented packaged entry boundary: Pi's native slash-command prompt expansion. Similar named-command coupling was removed from `pi-subagents` so its delegation skill remains focused on mechanics rather than prompt commands.

## Scope

### In scope

- All canonical prompt templates under `pi-workflow/prompts/`:
  - `changelog.md`
  - `compound.md`
  - `groom-docs.md`
  - `loop-existing-plan.md`
  - `loop.md`
  - `plan.md`
  - `resolve-todo.md`
  - `review-resolve.md`
  - `review.md`
  - `triage.md`
  - `work.md`
- Prompt contract tests, activation fixtures, package-shape tests, and structural behavioral-eval expectations that encode redundant activation prose.
- Supporting references only where they duplicate impossible prompt-command activation claims rather than useful authority boundaries.
- README, architecture documentation, and `## Unreleased` changelog language needed to explain the resulting ownership boundary.

### Out of scope

- Changing native slash-command names, descriptions, arguments, package discovery, or Pi's own prompt-template expansion behavior.
- Replacing the removed package adapter with another prose or pasted-template classifier.
- Changing `/work` local branch/commit authorization or any prompt's substantive mutation policy.
- Allowing delegated workers to spawn nested subagents; runtime and root-session delegation ownership remain unchanged.
- Weakening push, merge, review, publication, release, tracker, destructive-operation, exact-target, credential, workspace, lifecycle, or trust controls.
- Reintroducing an operational workflow provider, preflight gate, or provider-authored authorization decision.
- Modifying `pi-plastic`, `pi-unity`, `pi-codecks`, or other owning packages merely to describe prompt activation.

## Design principles

1. **Activation is a Pi input-system concern.** Pi's native slash-command prompt expansion decides whether a canonical prompt is loaded; `pi-workflow` does not normalize ordinary prose into commands.
2. **An expanded prompt should describe the task.** It should validate required inputs and establish authority, but should not re-litigate how its own text entered context.
3. **Authorization semantics remain explicit.** Statements such as `/work` authorizing local branches/commits or `/review` being read-only are meaningful behavior and must remain.
4. **References and guidance remain supplemental.** Reading a reference or calling `workflow_guidance` does not independently establish workflow intent or mutation authority.
5. **Delegation limits describe executable behavior.** Keep root ownership, bounded review, mutation ownership, and no nested specialists; remove claims that workers can invoke slash-command templates.
6. **Prompt-specific inputs remain validated after activation.** Compound still resolves a candidate and capture mode, plan still requires a goal/output decision, and target-specific workflows still require resolvable targets.

## Proposed prompt shape

Each canonical prompt should begin with a concise input-and-authority section instead of an activation classifier. For example:

```markdown
## Input and authority

Task or authoritative plan: $ARGUMENTS

Require a concrete scoped task or authoritative artifact. Ask one targeted question when scope, authority, target, or requested action is materially ambiguous.
```

The prompt may name its command when that name carries authorization semantics, for example:

```markdown
Direct `/work` invocation authorizes suitable local task branches and atomic local commits for the resolved implementation repositories...
```

It should not classify generic prose, quotations, documentation, or task similarity. Pi's native slash-command prompt expansion is the sole packaged entry boundary.

`workflow_guidance` instructions should retain the exact once-after-target-resolution rule and supplemental/provenance semantics while dropping the circular sentence that the call is permitted because the prompt is already activated.

Delegation sections should say what workers may do, such as bounded read-only research or focused review, and retain the prohibition on nested specialists. They should not claim workers can launch or invoke prompt-template commands.

## Implementation phases

### Phase 1: Establish activation evidence

- [x] Re-read Pi prompt-template documentation and the package input adapter implementation.
- [x] Verify prompt templates expand only from user input/configured prompt-template use.
- [x] Verify `transformExplicitWorkflowRequest` and its input handler process user-origin input only.
- [x] Inventory every prompt sentence and test assertion concerned with activation, mention/quotation controls, or nested slash-command invocation.
- [x] Classify each item as actual adapter policy, meaningful prompt authority, redundant narration, or executable delegation safety.

#### Phase 1 evidence

##### Pi expansion and adapter boundary

Pi 0.83.0 documents prompt templates as host-expanded Markdown resources. Interactive `/name`, RPC `prompt`/`steer`/`follow_up`, SDK `prompt()`/`steer()`/`followUp()`, and explicit `--prompt-template` configuration are expansion entry points. The `input` event runs on raw input after extension-command handling and before skill/template expansion; model output, reference reads, skill contents, and ordinary tool results are not themselves reprocessed as prompt-template input.

The event source is `interactive`, `rpc`, or `extension`. In `src/pi/register.ts`, the registered handler returns `continue` immediately for `source === "extension"`, then applies `transformExplicitWorkflowRequest` to interactive and RPC input. Therefore the package's prose-to-command adapter is user-origin-only. The exported pure transform is source-agnostic by itself; the event handler supplies the source boundary. Pi can still expand an explicit slash template supplied through a configured SDK/RPC call, and an extension can deliberately send slash-prefixed user input, so documentation should describe host input expansion rather than claim that only physically typed text can expand a template.

Actual adapter policy is concentrated in:

- `CANONICAL_WORKFLOW_COMMANDS` plus `EXPLICIT_NAMED_WORKFLOW_REQUEST`: only anchored `run|execute|invoke` requests naming a canonical slash workflow are rewritten.
- The `input` handler's `source === "extension"` exclusion: extension-origin prose is never normalized into a workflow command.
- `fixtures/workflow-activation-cases.json` and `tests/activation-routing.test.mjs`: positive direct/named cases and negative mention, quotation, question, pasted Compound text, and semantic-similarity cases encode this policy.

Before Phase 2, a separate authorized simplification removed `COMPOUND_TEMPLATE_HEADINGS` and `transformCompoundTemplateInvocation`. Pasted Compound templates are now ordinary non-named input and `/compound` uses the same direct slash-command or anchored named-request boundary as every other canonical prompt. The associated positive/template-shape fixtures and behavioral cases were removed, while one focused negative routing assertion confirms pasted Compound text is not normalized. This eliminates the adapter-to-prompt-heading coupling from the remaining plan.

##### Canonical prompt inventory and classification

Each row inventories all activation-related text in that prompt. “Split” means remove only the redundant command-activation clause and retain the executable authority/safety clause.

| Prompt | Activation/input paragraph | Guidance paragraph | Delegation or nested-command text | Classification for Phase 2 |
| --- | --- | --- | --- | --- |
| `changelog.md` | Direct/named invocation plus mention/quotation classifier; missing-window/source question | “permitted only because...” | root ownership; no publish, workflow invocation, or nested agents | Remove classifier/circular clause; retain input question, no-publish boundary, root ownership, and no nested agents; remove workflow-invocation phrase |
| `compound.md` | Direct/named classifier plus quotation/ordinary-prose controls; missing-candidate fallback | same circular clause | worker may document verified candidate; no `/compound`, workflows, nested agents; historical content is data | Adapter policy belongs in source/tests; retain candidate fallback, bounded worker role, no nested agents, and untrusted-content rule; remove command-invocation phrases |
| `groom-docs.md` | Direct/named invocation and non-execution examples; unresolved-root question | same circular clause | read-only inventory delegation; no workflow invocation, mutation, nested agents | Retain target question, read-only/no-mutation/root/no-nested policy; remove classifier and workflow phrase |
| `loop-existing-plan.md` | Direct/named classifier, generic-continuation exclusion, exact-plan question | same circular clause | root owns loop/mutations; bounded direct tasks; no workflows or nested specialists | Retain exact-plan validation, run state, root mutation ownership, bounded tasks, and no nested specialists; remove activation and workflow-invocation prose |
| `loop.md` | Direct/named classifier, generic loop exclusion, goal/authority question | same circular clause | prompt “must not launch” `/plan`/`work`/`review`; root loop, bounded tasks, no workflows/nested specialists | Retain goal/authority validation, direct phase semantics, root ownership, bounded tasks, and no nested specialists; remove nested slash-command and workflow-launch claims |
| `plan.md` | Direct/named classifier plus generic planning and mention/quotation exclusions | same circular clause | root research ownership; bounded read-only research; no `/plan`, workflows, nested specialists | Retain required goal/output decisions, direct `/plan` artifact authority, read-only research boundary, root ownership, and no nested specialists; remove activation classifiers and command-invocation phrase |
| `resolve-todo.md` | Direct/named classifier and mention/quotation controls; missing-todo question | same circular clause | root ownership; no `/resolve-todo`, workflows, nested specialists; sequential fallback | Retain authoritative-target question, root ownership, no nested specialists, and sequential fallback; remove classifiers and workflow phrase |
| `review-resolve.md` | Direct/named classifier and mention/quotation controls; findings/target/edit-authority question | same circular clause | Default depth says ordinary “resolve/fix” applies only after activation; root edits; one bounded specialist; no workflows/nested agents | Retain target/edit authority, review-depth selection, root mutation ownership, specialist trigger, and no nested agents; remove activation qualifier and workflow phrase |
| `review.md` | Direct/named classifier and mention/quotation/ordinary-verb exclusions | same circular clause | root review ownership; no `/review`, workflows, nested specialists; sequential fallback/no routine broad re-review | Retain read-only review semantics, root ownership, no nested specialists, fallback, and review budget; remove classifier and command-invocation phrase |
| `triage.md` | Direct/named classifier and mention/quotation controls; missing-scope question | same circular clause | root triage; read-only slices; no workflow launch, lifecycle mutation, nested agents | Retain scope question, root/read-only/no-mutation/no-nested policy; remove classifier and workflow-launch phrase |
| `work.md` | Direct/named classifier plus generic work/fix/continue and mention/quotation exclusions | same circular clause | Default wording is qualified by prior activation; root synthesis/mutations; bounded tasks; no `/work`, workflows, nested specialists | Retain exact task/authority validation, Default depth, agent-availability rule, direct `/work` branch/commit authorization, external-action exclusions, root mutation ownership, and no nested specialists; remove activation qualifiers/classifiers and workflow phrase |

Across all 11 prompts, the once-after-target-resolution `workflow_guidance` call, supplemental/provenance ledger, optional-gap semantics, owning-tool validation, and prompt-specific authority clauses are meaningful prompt authority and remain. The sentence “This call is permitted only because this canonical workflow is already activated” is redundant narration in every prompt.

##### Deterministic and behavioral expectation inventory

| Location | Concern encoded | Classification and follow-up |
| --- | --- | --- |
| `tests/activation-routing.test.mjs` | named-request positives, non-named mention/quotation/question/pasted-Compound/similarity negatives, and extension-source exclusion | Actual adapter policy; preserve. Add/retain RPC as user-origin evidence if useful. |
| `fixtures/workflow-activation-cases.json` | direct/named positives plus mention/quotation/question/similarity negatives | Actual adapter policy; preserve semantic cases. |
| `tests/package-shape.test.mjs` tool contract assertions | guidance tool is supplemental/non-authorizing and input handler exists | Meaningful authority/architecture; preserve. The tool-level “already activated workflow” wording is outside canonical prompt narration and may be rephrased during documentation reconciliation without weakening non-authorization. |
| `tests/package-shape.test.mjs` canonical-prompt assertions | requires `This packaged workflow runs only because` and mention/non-execution prose in every prompt | Redundant prompt-text assertions; replace with concise input/authority requirements and negative assertions against reintroduced classifiers. Keep inventory, no-skill/domain-routing, retired-contract, and exactly-once guidance assertions. |
| `tests/prompt-contract.test.mjs` activation fixture test | verifies positive and inert fixture sets | Actual adapter policy; preserve. |
| `tests/prompt-contract.test.mjs` guidance test | requires exactly one call, workflow name, target resolution, circular “only because” sentence, supplemental guidance, and optional-gap boundaries | Split: remove the circular assertion; retain all observable guidance and authority assertions. |
| `tests/prompt-contract.test.mjs` plan/work authority test | `/plan` write limits and `/work` local branch/commit authorization/external exclusions | Meaningful prompt authority; preserve unchanged. |
| `tests/prompt-contract.test.mjs` bounded-policy test | requires loop not to launch `/plan`, `/work`, `/review` | Redundant nested-command assertion; replace with direct phase ownership/root mutation/no-nested-specialist semantics. Other Compound/review/loop assertions remain meaningful. |
| `tests/prompt-contract.test.mjs` guidance-doc test | guidance is not an entry point and source has the transform | Meaningful architecture boundary; preserve, but wording need not say an already-expanded prompt is activated. |
| `evals/workflow-plan/cases.json`, `evals/workflow-review/cases.json`, `evals/compound-learning/*.json` | direct positives and mention/quotation/similarity negatives; some expected prose says “enter/activate workflow” | Adapter/behavior controls; preserve outcomes. Reword only assertions coupled to obsolete narration. |
| `evals/workflow-plan-behavioral/cases.json` and plan eval contract test | mention, quotation, and ordinary-request controls require no plan artifact/guidance | Negative behavioral controls. The runner explicitly preloads `plan.md` with `--prompt-template`, so these cases test the prompt's old self-classifier rather than the real adapter boundary; Phase 4 should avoid treating them as adapter proof. Keep static adapter negatives and retain only behavior controls that still have a valid isolated purpose. |
| `evals/workflow-work-behavioral/cases.json` and work eval contract test | mention, quotation, and ordinary-request controls require no work guidance/source edits | Same structural caveat: the runner explicitly preloads `work.md`. Reconcile obsolete cases/check wording without spending provider trials for static deletion; retain mutation isolation and external-action/delegation controls. |
| `evals/*/README.md` | described activation controls and guidance as available only after activation | Historical Phase 1 classification; superseded by the approved adapter removal and reconciled in Phase 3/4 to describe native slash expansion only. |

##### Supporting-material candidates for Phase 3

Redundant named-command/non-activation narration appears in `references/README.md`, `references/loop/guidance.md`, `references/review/guidance.md`, `references/review-depth/guidance.md`, `references/work/implementation.md`, `references/work/version-control.md`, and activated-command phrasing in changelog/compound/plan/triage/work guidance and the work quality checklist. `references/plan/spec-flow.md` also forbids delegated packaged-workflow invocation. Phase 3 should remove impossible command-invocation wording while retaining that references are supplemental, do not independently grant write authority, and cannot override the controlling prompt or owning tools. The `/plan` and `/work` direct authorization clauses in references are meaningful and must remain.

`README.md` and `docs/how-guidance-composition-works.md` were identified as the authoritative place to explain Pi host expansion and the fact that `workflow_guidance` is supplemental rather than an entry point or authorization mechanism. The later approved adapter removal narrowed that explanation to native slash expansion only.

##### Baseline verification

From the `pi-workflow` manifest root, `npm run build && node --test tests/activation-routing.test.mjs tests/prompt-contract.test.mjs tests/package-shape.test.mjs` passed all 17 tests. Generated `dist/` changes from the Phase 1 evidence build were reverted.

After the separately authorized Compound-template parser removal, the full deterministic `npm test` suite passed all 31 tests, followed by 8 focused activation/prompt-contract tests after the final negative-case cleanup. A requested `cg-agent-native-reviewer` check on `openai-codex/gpt-5.6-sol` with medium thinking found no concrete defect: it confirmed the symbols were absent, anchored named `/compound` requests remained supported, pasted Compound text no longer routed, and related surfaces were aligned. The delegate could not inspect Git diff or execute tests in its read-only environment, so the root session supplied those final scope and test checks.

#### Approved activation-boundary simplification

During implementation, the user approved `docs/ideas/2026-07-31-remove-pi-workflow-named-request-adapter.md`. The remaining anchored prose alias was removed with its `input` handler, fixtures, and adapter-only eval/test expectations. This intentionally supersedes the Phase 1 preservation classification: native slash-command prompt templates are now the sole packaged workflow entry boundary, while all prompt-specific authority and guidance behavior remain unchanged.

### Phase 2: Simplify canonical prompts

- [x] Replace each `Activation and input` section with concise input, scope, and authority requirements.
- [x] Remove mention/quotation/documentation/task-similarity classifiers from already-expanded prompt text.
- [x] Remove “only because this canonical workflow is already activated” from guidance-composition instructions.
- [x] Remove delegated-worker prohibitions against invoking slash commands or packaged workflows.
- [x] Remove loop claims that the model can launch another slash command as a nested entry point.
- [x] Preserve root-session ownership, bounded delegation, nested-subagent restrictions, and exact mutation targets.
- [x] Preserve all command-specific authorization boundaries, especially `/work` local VCS behavior and read-only defaults elsewhere.
- [x] Preserve exactly one `workflow_guidance` call after exact targets are known in every canonical prompt.

### Phase 3: Reconcile supporting material

- [x] Review supporting references for repeated activation prose.
- [x] Keep useful statements that references and guidance do not independently establish write authority.
- [x] Remove named-command or impossible model-activation narration where it adds no safety.
- [x] Update README and architecture documentation to locate activation solely in Pi native slash-command prompt expansion.
- [x] Remove the separately approved pasted-Compound and named-request adapter code and documentation.
- [x] Update `CHANGELOG.md` under `## Unreleased` without changing the package version.

### Phase 4: Update deterministic coverage

- [x] Replace removed adapter fixtures/tests with stable native prompt inventory and package contract coverage without claiming to prove Pi internals.
- [x] Remove adapter-only mention, quotation, question, pasted-template, and semantic-similarity cases.
- [x] Replace prompt-text assertions that require redundant activation boilerplate with assertions for concise input/authority semantics.
- [x] Add negative prompt-contract assertions against reintroducing user-intent classifiers or nested slash-command prohibitions inside canonical prompts.
- [x] Retain package-shape, exact-reference, guidance-ledger, and once-after-target-resolution assertions.
- [x] Update behavioral-eval case wording only where it expects obsolete prompt narration; do not spend provider-backed trials merely to prove static text removal.

### Phase 5: Validate

- [x] Run `npm test` from `pi-workflow`.
- [x] Run `npm pack --dry-run` and inspect the packed prompt/reference inventory.
- [x] Run `git diff --check`.
- [x] Search canonical prompts for remaining activation classifiers and nested prompt-command prohibitions.
- [x] Confirm source and generated output contain no package `input` handler or named-request/template transform, and all 11 prompt templates remain packaged.
- [x] Review the final diff for accidental changes to mutation authority, especially `/work` branch/commit behavior.

#### Review and remediation evidence

The requested Sol/High `cg-agent-native-reviewer` found no authority weakening or residual adapter behavior. It identified two P2 proof gaps: packed tests did not verify that all native prompts ship, and behavioral eval checkers did not enforce exactly-once post-target guidance ordering. It also identified one P3 stale quoted-command eval concern.

A Sol/Medium remediation pass added installed-tarball validation for exactly 11 usable prompts, shared ordered-guidance trace checks with zero/duplicate/early/post-mutation/invalid-target negatives, applicable plan/work case expectations, and removal of the remaining adapter-era quoted-command eval cases. Root validation then passed 31 deterministic tests, dry-run packing with all 11 prompts, diff checks, adapter/prose searches, and per-prompt guidance counts. Provider-backed behavioral trials were intentionally not run because the changes were structurally testable and the plan explicitly excludes spending trials on static narration removal.

## Validation matrix

| Concern | Required evidence |
| --- | --- |
| Direct command inventory remains supported | All 11 package prompt templates remain declared and covered by deterministic inventory tests |
| Package-owned prose normalization is removed | No `input` handler or named-request/Compound transform remains in source or generated output |
| Ordinary prose and pasted templates are not package activation paths | README and architecture docs identify direct native slash commands as the sole packaged entry boundary |
| Prompt text is simplified | No canonical prompt repeats mention/quotation/task-similarity activation classifiers |
| Agents are not described as invoking prompts | No canonical prompt or delegation skill claims workers launch slash-command templates |
| Guidance composition is unchanged | Every canonical prompt calls `workflow_guidance` exactly once after exact targets are resolved |
| `/work` behavior is preserved | Contract tests retain local task-branch and atomic commit/check-in authorization plus external-action exclusions |
| Delegation safety is preserved | Root mutation ownership, bounded review, trust handling, and no nested specialists remain |
| Package remains consumable | Full deterministic suite and dry-run pack pass |

## Risks and mitigations

### Risk: removing real authority policy with redundant activation text

Mitigation: classify sentence-by-sentence before editing. Preserve command-specific read/write semantics, opt-outs, and external-action boundaries even when they mention invocation.

### Risk: weakening activation controls

Mitigation: retain the canonical prompt inventory, package manifest declaration, and deterministic prompt contracts. Document that Pi native slash-command expansion—not package tests or model interpretation—is the activation boundary.

### Risk: delegated workers broaden scope

Mitigation: retain bounded task briefs, root-session synthesis and mutation ownership, no nested specialists, exact scope, and stop conditions. Remove only impossible slash-command invocation language.

### Risk: references become accidental workflow prompts

Mitigation: references may retain concise language that they are supporting material and do not independently grant write authority. Avoid repeating named prompt activation classifiers.

### Risk: behavioral tests overfit wording again

Mitigation: assert observable boundaries and required semantic clauses, not full activation sentences. Keep negative checks for the specific redundant patterns being retired.

## Acceptance criteria

- [x] All 11 canonical prompts contain concise input/authority sections without reclassifying user mention, quotation, documentation, or task similarity.
- [x] Canonical prompts and `using-subagents` do not claim agents can invoke or launch slash-command templates.
- [x] The package-owned named-request and pasted-template adapters are absent from source, generated output, tests, fixtures, and documentation; all 11 native slash prompts remain packaged.
- [x] Every canonical prompt still composes guidance exactly once after exact targets are known.
- [x] `/work` still authorizes suitable local task branches and atomic local commits/check-ins while preserving external-action boundaries.
- [x] Prompt-specific read/write semantics and owning-tool safety boundaries remain intact.
- [x] Full deterministic tests, dry-run pack inspection, and diff checks pass.
- [x] No versions, releases, pushes, tracker mutations, or unrelated package changes are included.

## Handoff

Complete this as one bounded `pi-workflow` prompt-contract and activation-surface refactor. The user explicitly approved removing both package-owned adapters and requested one Sol/High review followed by Sol/Medium fixes for accepted findings. The coordinating agent owns plan updates, final validation, child-repository commits, and reporting.