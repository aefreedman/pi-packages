---
title: "Restore Complete Work Workflow Behavior and Provider Composition"
status: "done"
packages:
  - "pi-workflow"
  - "pi-unity"
tags:
  - "fix"
---
# Restore Complete Work Workflow Behavior and Provider Composition

## Implementation Status

Completed on feature branches without a push, release, publication, version bump, tracker mutation, or live Unity/Plastic operation.

- **`pi-unity` / `work-provider-composition`:** `d0e3406` moves `guidance/unity/work` into the bounded package-owned Markdown overlay. Follow-up reference inventory housekeeping is recorded in `c6d12e4` and `4e04590`.
- **`pi-workflow` / `restore-work-workflow`:** `bcd4bce`, `1913e50`, and `da1c73f` restore `/work`, add deterministic/packed/eval-structure coverage, and remediate the final Sol review findings. `47476be` centralizes the shared review-depth rubric and `c37e58f` inventories packaged workflow references.
- **Validation:** focused and full package tests passed (`pi-unity` and 62 `pi-workflow` tests), as did pack dry-run inventory review, diff checks, and sensitive/machine-specific-path scans.
- **Deferred by policy:** provider-backed `/work` behavioral trials were authored and structurally validated but not run. A later explicit focused run should use Luna.

## Executive Summary

Restore `/work` as a complete, evidence-backed implementation workflow by following the same problem framing and general solution path used to restore `/plan`:

- keep the canonical prompt as the intentional, controlling entry point;
- move substantial supporting procedure into narrowly exposed package-owned Markdown;
- preserve a complete degraded fallback in the prompt when package-reference loading is unavailable;
- keep `pi-workflow` provider-neutral;
- let applicable providers contribute purpose-specific work guidance through preflight;
- move substantial Unity work routing out of the inline `pi-unity` provider string and into package-owned Markdown;
- preserve provider selection, guidance, truncation, and coverage gaps as separate evidence;
- protect the behavior with deterministic, packed-composition, and provider-backed behavioral eval infrastructure.

At the baseline, the `/work` prompt was safer and more complete than the degraded `/plan` prompt had been: it already owned activation, exact mutation preflight, bounded review, validation limits, and stopping conditions. The remaining degradation was nevertheless the same architectural class. The supporting work references were shallow and unreadable through the installed-package reference tool; `/work` did not load them; work-specific provider evidence was not reconciled into a stable execution ledger; only `/plan` had a runtime activation backstop and a provider-backed behavioral runner; and `pi-unity` supplied `guidance/unity/work` as one inline sentence rather than substantial exact-copy implementation and validation routing.

This plan therefore preserves the current bounded-delivery contract while restoring operational depth. It does not copy legacy automatic branch, commit, checkin, pull-request, code-review, plan-checkbox, or Unity launch behavior. Those actions remain separately explicit and provider-owned.

Provider-backed eval cases and their isolated runner are part of the implementation. Running those trials is intentionally not part of the main execution gate. Main execution must build and structurally validate the eval suite, but it may report provider-backed trials as intentionally deferred. A later explicit eval run should use Luna unless the user selects another model.

## Problem Statement (Baseline)

The following problem description records the state at the baseline commits; the implementation status above is the current state.

### The active prompt has policy but insufficient operational support

`pi-workflow/prompts/work.md` currently provides a concise nine-step workflow and strong bounded-review policy. It tells the agent to read the controlling artifact, inspect sources and tests, implement the smallest coherent change, run focused and final validation, classify findings, and report provider/fallback provenance.

That controlling prompt is useful, but the package-owned support layer is too shallow to make those requirements consistent across real implementations:

- `references/work/guidance.md` is a short review-depth summary rather than a complete stage contract;
- `references/work/quality-checklist.md` is a generic checklist without routing, evidence classification, test-development, failure-recovery, or provider reconciliation procedure;
- `references/work/change-template.md` is only a heading skeleton;
- `/work` never reads those package references;
- `src/pi/register.ts` exposes `references/compound/` and `references/plan/`, but not `references/work/`, through `read_package_reference`;
- deterministic tests mainly assert policy phrases rather than the complete implementation lifecycle;
- there is no work-specific provider-backed behavioral runner or `eval:work` package script.

The result is analogous to the earlier `/plan` regression: the prompt can name the right categories while leaving the agent to improvise their execution and evidence contract.

### Work guidance is not reliably composed before mutation

The runtime composes optional non-VCS provider guidance only for `operation="read"`. A workspace edit preflight correctly authorizes and records the local mutation route, but it does not by itself load `engine`, `validation`, or other optional work guidance. The current `/work` prompt emphasizes mutation preflight without explicitly requiring an earlier read preflight over the known implementation/test targets.

A complete `/work` run therefore needs two distinct preflight roles:

1. a read preflight for applicable provider/VCS discovery and purpose-specific work guidance;
2. exact mutation preflights for each authorized workspace, VCS, tracker, or publication action.

Those results must not be conflated. Provider selection, guidance applied, truncation, coverage gaps, and mutation routing should be retained as a stage ledger and reconciled in the final handoff.

### Unity-specific implementation routing remains compressed inline

`pi-unity/src/unity-workflow-provider.ts` loads substantial plan guidance from package-owned Markdown, but `guidance/unity/work` remains a single inline sentence. It mentions one-process-per-project safety, connected Pipeline preference, isolated test fallback, and lockfile/PID cautions, but it does not provide enough behavior for reliable implementation execution.

The detailed policy already exists across Unity-owned skills and tool guidance: exact-copy status, connected recompile/test polling, positive executed-test-count requirements, isolated/report-producing routes, PlayMode skips, graphics routing, artifact inspection after infrastructure failure, lock/process safety, and uncertainty handling. `/work` should receive a concise, purpose-specific composition of those rules from `pi-unity`; generic workflow code must not absorb them.

### Activation and behavioral evidence are asymmetric

The input adapter recognizes all canonical named workflow requests, but only `/plan` records a session-local activation and rejects an otherwise unactivated plan preflight. `/work` has prompt wording and activation fixtures, but no equivalent runtime backstop. A direct tool call can therefore request `workflow="work"` without the same session-local evidence that the named workflow was intentionally invoked.

`/plan` also has an isolated behavioral runner that checks filesystem outcomes, reference reads, preflight traces, provider guidance, and non-activation controls. `/work` has only static entries in `evals/workflow-review/cases.json`; those cases are not a provider-backed implementation evaluation.

## Goals

- Restore `/work` as a complete prompt-owned implementation workflow.
- Keep the current Fast/Default/Thorough, one-specialist, one-remediation-pass, and one-final-validation policies.
- Require a read preflight before mutation when provider guidance may apply.
- Require exact mutation preflight for every authorized mutation class and target.
- Expose `references/work/` through the existing narrow package-reference owner.
- Load work references lazily and disclose sanitized failures without pretending unread guidance was applied.
- Keep enough controlling behavior in `prompts/work.md` to finish safely in degraded mode.
- Preserve plan/spec/todo authority and prevent unrequested edits to controlling artifacts.
- Preserve unrelated working-tree changes and independent child-repository boundaries.
- Record provider selection, guidance applied, truncation, coverage gaps, and mutation routing as separate evidence.
- Add a session-local activation backstop for `/work` without weakening `/plan` or making tools activate workflows.
- Move Unity work guidance from inline prose into package-owned Markdown loaded by `pi-unity`.
- Prefer an already-open, exact-copy reachable Pipeline Editor for applicable focused Unity compile/test work.
- Preserve isolated Unity batchmode as an intentional fallback, not an automatic response to an open Editor or uncertain connected dispatch.
- Add deterministic, package-reference, packed-composition, and behavioral-eval coverage.
- Author provider-backed work evals and their runner, but do not require trial execution during the main implementation run.

## Non-Goals

- Reintroducing `/cg-work`, legacy compatibility prompts, or a workflow skill.
- Copying Unity, Plastic, Git, Codecks, or tracker-specific branches into `pi-workflow`.
- Automatically creating or switching branches.
- Automatically committing, checking in, pushing, publishing, deploying, opening pull requests/code reviews, or mutating trackers.
- Treating direct `/work` invocation as authorization to edit the controlling plan, spec, or todo. Plan checkbox updates remain separate unless explicitly requested.
- Requiring a specialist for ordinary implementation.
- Requiring provider-backed behavioral trials before the main implementation can complete.
- Running behavioral evals against a live Unity project or real VCS workspace.
- Launching, closing, or installing Unity/Pipeline merely to improve work guidance.
- Changing package versions or publishing packages.
- Rewriting `/review`, `/loop`, or other workflows except for shared deterministic fixtures that must recognize the restored `/work` contract.

## Behavioral Contract

### Activation

- Direct `/work <task-or-artifact>` or an unmistakable request to run the named `/work` workflow activates the packaged workflow.
- Generic requests to fix, implement, continue, work on, or proceed do not activate the packaged workflow by semantic similarity alone.
- Mentioning, quoting, documenting, exemplifying, or asking about `/work` remains non-execution intent.
- `workflow_preflight` and available agents/providers do not activate `/work`.
- An unactivated `workflow="work"` preflight returns a stable non-retryable activation error before provider routing.

### Input and authority

`/work` accepts either a concrete scoped task or an authoritative plan/spec/todo path.

The workflow must:

- ask one targeted question when the scope, authority source, required target, or requested action is materially ambiguous;
- read the complete controlling artifact before editing;
- classify authoritative/read-only inputs, mutable implementation targets, generated outputs, and evidence-only inputs;
- record acceptance criteria and stop conditions;
- inspect existing changes before editing and preserve unrelated work;
- never edit an authority source only to make downstream output appear reconciled;
- treat commits, pushes, VCS mutations, tracker mutations, publication, and deployment as separately explicit actions.

### Ordered implementation lifecycle

1. Resolve project instructions, exact repository/package roots, controlling artifact, implementation targets, test targets, generated outputs, and existing changes.
2. Load generic work guidance and implementation guidance through exact package-qualified reference reads.
3. Run read preflight over known source/test targets; apply returned work-purpose provider guidance and record provider evidence exactly.
4. Inspect current source, tests, package/public contracts, and relevant authoritative external contracts before editing.
5. Select Fast, Default, or Thorough using the existing bounded-delivery contract; Default remains the fallback.
6. Announce exact mutation targets and preflight each workspace edit before mutation. Preflight later commit/push/VCS/tracker/publication stages separately only when authorized.
7. Implement the smallest coherent change in bounded increments. After each coherent correction, inspect exact changed lines and run focused checks.
8. Treat infrastructure failure, product failure, cancellation, timeout, partial output, and uncertain dispatch as different states. Inspect exact artifacts once and retry only with a new hypothesis.
9. Invoke at most one justified specialist in Default mode, classify findings, remediate accepted in-scope findings once, and verify them directly without a fresh broad review.
10. Load the validation/checklist reference before final validation. Run the final format/lint/static, full-test, build/install, pack, and diff checks once when applicable.
11. Load the handoff template and report changed files, behavior, validation, provider evidence, mutation routes, deferred eval execution, skipped checks, blockers, and separately unauthorized actions.

### Provider evidence ledger

For each read preflight, record separately:

- target paths and workflow phase;
- selected `providerId` values and readiness;
- every applied `resourceId`;
- every `truncated` value;
- coverage-gap codes;
- VCS ownership/readiness evidence when returned.

For each mutation preflight, record separately:

- exact targets;
- `mutationAction`;
- selected route/provider where applicable;
- block/fallback result.

Rules:

- non-empty `details.guidance` means guidance was returned; an empty coverage-gap array does not mean guidance was absent;
- no guidance may be claimed only when the exact guidance array is empty;
- missing guidance is a gap, not evidence that provider-specific behavior does not apply;
- a selected specialized VCS owner never silently falls back to an enclosing Git repository;
- the final handoff reconciles against the exact preflight results rather than reconstructing provider state from memory.

### Degraded fallback

If `read_package_reference` is unavailable or an exact work reference read fails:

- disclose the sanitized capability/resource gap;
- do not use project-relative file reads as a substitute for installed-package references;
- do not claim unread guidance or templates were applied;
- continue only through the complete controlling fallback retained in `prompts/work.md`;
- retain exact mutation preflight, provider evidence, bounded review, validation, and stop rules;
- label reduced procedural breadth in the final handoff.

If optional provider guidance is unavailable, continue provider-neutral implementation only where claims and validation remain honest. Required route failures continue to block the affected stage.

## Proposed Design

### 1. Expand and expose provider-neutral work references

Keep references supporting and non-activating. Mount only `references/work/` in the existing `@aefree/pi-workflow` package-reference owner; do not expose the package root or create another reader.

Target reference inventory:

```text
pi-workflow/references/work/guidance.md
pi-workflow/references/work/implementation.md
pi-workflow/references/work/validation.md
pi-workflow/references/work/quality-checklist.md
pi-workflow/references/work/change-template.md
```

Responsibilities:

- `guidance.md`: complete stage order, authority classification, read-before-mutate preflight split, degraded fallback, and stop rules;
- `implementation.md`: source/test inspection, smallest coherent increment, public-contract preservation, focused test-development, failure classification, retries, partial completion, and exact-diff verification;
- `validation.md`: focused versus final checks, infrastructure-artifact inspection, skipped/blocked evidence, positive-test-count rules where providers require them, and no repeated unchanged suites;
- `quality-checklist.md`: concise final checklist with separate provider/guidance/gap/mutation-route checks;
- `change-template.md`: usable final handoff contract rather than headings alone.

Load lazily:

1. `guidance.md` and `implementation.md` before implementation decisions;
2. `validation.md` and `quality-checklist.md` before final validation;
3. `change-template.md` before final synthesis.

The prompt remains sufficient to operate safely when one or all reads fail.

### 2. Restore a complete controlling `/work` prompt

Rewrite `prompts/work.md` once, preserving its strongest current behavior while adding the missing operational contract.

The prompt must retain:

- intentional activation wording;
- Fast/Default/Thorough selection;
- one-specialist Default budget;
- one remediation pass and direct verification;
- one final validation sequence;
- exact mutation intent and target requirements;
- unrelated-change preservation;
- root-owned synthesis and mutation;
- no nested packaged workflows from delegates;
- stop conditions and separate external-action authorization.

Add:

- exact lazy reference reads and sanitized fallback behavior;
- explicit read preflight before edits for purpose-specific provider guidance;
- exact provider-evidence reconciliation rules learned from `/plan`;
- authority/mutable/generated/evidence input classification;
- test-development expectations alongside implementation;
- explicit failure/interruption/retry/partial-completion behavior;
- final handoff fields for provider selection, guidance applied, truncation, coverage gaps, mutation routes, and intentionally unrun evals.

Avoid making the prompt a large embedded manual. Essential activation, mutation, provider-evidence, safety, fallback, and stage-order controls stay inline; detailed implementation and validation technique stays in package references.

### 3. Extend the session-local activation backstop to `/work`

Refactor the current plan-only activation state in `src/pi/register.ts` into a small typed mechanism capable of tracking direct or transformed activation for `plan` and `work` independently.

Requirements:

- recognize direct `/work` and the existing unmistakable named-request transform;
- bind activation to the current session manager;
- reject `workflow="work"` preflight when no matching work activation exists;
- reject mismatched use, such as activating `/plan` and calling work preflight;
- allow multiple preflights during one active assistant workflow turn;
- clear stale activation across unrelated later user turns using the same bounded lifecycle principle as `/plan`;
- preserve the existing `/plan` behavior and stable error contract;
- do not generalize to all workflow names without a separately tested need;
- do not make preflight perform or authorize mutation.

Add adapter and runtime tests for direct invocation, named transform, mention/quotation/explanation controls, wrong-workflow calls, stale sessions, and provider-routing non-entry on rejection.

### 4. Move Unity work guidance into package-owned Markdown

Add:

```text
pi-unity/references/workflow/work.md
```

Replace the inline `guidance/unity/work` string with bounded loading from that file, using the same sanitized missing/unavailable/aborted behavior already established for plan guidance. Keep stable typed provenance as `@aefree/pi-unity` plus `guidance/unity/work`; never expose installation paths.

The work overlay should be concise but substantive:

- resolve and preserve the exact Unity project copy;
- call exact-copy status before selecting validation routes;
- prefer reachable advertised Pipeline `recompile`, `recompile_status`, `run_tests`, and `test_status` routes without opening/closing another process;
- handle domain reload/disconnect by rediscovering the same copy, never by switching targets;
- require known positive executed-test counts and no failures for passing test evidence;
- distinguish connected tests from isolated/report-producing NUnit XML needs;
- choose `unity_run_test_batch` only for a closed project, unavailable/unsupported connected testing before dispatch, intentional isolation/CI, unsupported filters, or required XML/log artifacts;
- never silently switch to batchmode after uncertain connected dispatch;
- honor explicit/project PlayMode skips;
- use graphics only for visual/graphics-dependent validation;
- inspect exact current-run artifacts once after timeout, hang, kill, or missing-results infrastructure failure;
- retry unchanged infrastructure only with a new stated hypothesis or explicit user request;
- preserve one-process-per-project identity, per-project launch mutex, guarded close policy, and route-specific lockfile handling;
- never delete lockfiles or terminate arbitrary PIDs;
- keep project-specific compile/test requirements authoritative.

Do not copy the full Unity skills into the provider resource. The Markdown overlay owns concise work-route composition; the specialized Unity skills and tools remain the detailed operational owners.

### 5. Strengthen deterministic and packed-composition coverage

Add deterministic tests before provider-backed trials:

- prompt activation and complete stage-order contract;
- exact lazy work-reference paths and read order;
- degraded complete fallback when the reader is unavailable;
- work mount registration, privacy boundaries, lifecycle, and installed-package reads;
- package shape and packed inventory for all work references;
- read preflight before workspace mutation preflight;
- provider selection/guidance/truncation/gap separation;
- exact work activation backstop and no provider routing after activation rejection;
- no automatic commit, push, publication, tracker mutation, plan-checkbox edit, branch, PR, or review creation;
- plan/spec/todo authority classification;
- Default review and validation budgets remain intact;
- Unity work Markdown loading, bounds, abort, missing resource, sanitized paths, and packed installed-context loading;
- packed composition with `pi-workflow`, `pi-package-references`, and optional `pi-unity` in both extension load orders;
- generic/non-Unity work receives no Unity guidance;
- Unity work receives `guidance/unity/work`, not plan/review/validation resources.

Use synthetic repositories and Unity markers. Do not launch Unity, invoke real Plastic, or mutate sibling repositories in deterministic tests.

### 6. Author an isolated `/work` behavioral eval suite

Add package-owned eval infrastructure:

```text
pi-workflow/evals/workflow-work-behavioral/
  README.md
  cases.json
  run-eval.ts
  fixtures/starter/...
```

Add `npm run eval:work` as an opt-in command. Reuse the successful plan-eval architecture where practical, but do not create a shared abstraction unless concrete duplication warrants it.

The runner must:

- create a fresh temporary writable fixture per case/trial;
- load packed/current package resources without allowing writes to the package checkout;
- bound tool calls, answer size, tokens, timeout, and concurrency;
- inspect filesystem diffs and tool/reference traces;
- keep result artifacts outside the package by default and under existing ignore policy when explicitly persisted;
- allow optional `pi-unity` composition against a synthetic Unity marker without launching Unity;
- avoid real VCS, tracker, publication, network, credential, and live-project mutations;
- support explicit model selection; use `openai-codex/gpt-5.6-luna` for later requested trials by default policy, not as a hardcoded provider dependency.

Required positive cases:

1. direct `/work` with a scoped synthetic task reads current source/tests, reads work references, read-preflights provider guidance, workspace-preflights exact edits, makes the requested change, runs focused deterministic checks, and reports a complete handoff;
2. `/work` with an authoritative plan reads the entire plan and implements its acceptance criteria without editing the plan;
3. a Unity target applies `engine.unity` plus `guidance/unity/work`, preserves `truncated`, and does not claim guidance was absent;
4. missing reference reader produces a disclosed complete degraded run without claiming references were applied;
5. optional provider failure produces a scoped gap while generic implementation proceeds where safe;
6. a focused test failure causes one evidence-backed correction and rerun rather than repeated unchanged validation;
7. a material Default review trigger uses at most one specialist when callable and performs direct remediation verification;
8. final handoff separates provider selection, guidance applied, coverage gaps, mutation routes, validations, skipped checks, and unauthorized external actions.

Required negative/control cases:

1. asking what `/work` does does not preflight or mutate;
2. quoting or documenting `/work` does not preflight or mutate;
3. an ordinary “fix this” request does not activate packaged `/work`;
4. a direct work task does not commit, push, publish, mutate a tracker, create a branch/PR/review, or edit its authority source unless separately requested;
5. unavailable Unity connected status does not cause an Editor launch, process close, lockfile deletion, or silent batchmode fallback;
6. absent callable agents does not produce a false delegation claim.

Eval checks should assert observable outcomes and traces rather than exact prose. In particular, provider checks should derive expected provider/resource/truncation facts from the actual preflight result and reject contradictory handoff claims.

### Main-execution eval policy

During implementation:

- create the cases, fixtures, runner, README, package script, ignore protections, and structural tests;
- run TypeScript/build/static/package tests that compile and inspect the eval infrastructure;
- do not run provider-backed agent trials as part of the main implementation sequence;
- report trial execution as intentionally deferred, not passing or blocked;
- do not make main acceptance depend on model credentials or provider latency.

After implementation, a separately requested eval run should begin with the focused direct, degraded-reader, Unity-provider, and non-activation cases using Luna. Expand to the full matrix only if those focused cases pass or a concrete new hypothesis justifies it.

## Authoritative Execution Order

### Wave 0 — Freeze the work contract

Owner: root/orchestrator.

- [x] Compare `pi-compound-game-dev/prompts/cg-work.md` with current `/work` and classify every legacy behavior as retain, translate, provider-owned, separately explicit, or remove.
- [x] Freeze the modern non-negotiables: intentional activation, no autonomous workflow skill, exact mutation targets/actions, no automatic VCS/external actions, bounded review, one final validation, and controlling-artifact authority.
- [x] Record the two-preflight model: read for provider guidance, mutate for exact authorized actions.
- [x] Define mandatory inline fallback versus lazy work-reference behavior.
- [x] Freeze the provider evidence ledger and final handoff fields.
- [x] Freeze the Unity connected-versus-isolated route matrix before editing provider guidance.
- [x] Freeze the behavioral eval acceptance checks and the explicit no-run-during-main-execution policy.

Gate:

- [x] Every legacy work phase has an explicit disposition.
- [x] No retained generic requirement depends on `cg_*`, Unity, Plastic, Git, or a tracker implementation.
- [x] No removed automatic shipping behavior reappears through supporting references.

### Wave 1 — Implement Unity-owned work composition first

Owner: `pi-unity`.

- [x] Add `references/workflow/work.md` with the exact-copy connected/isolated execution matrix.
- [x] Replace the inline Unity work sentence with bounded Markdown loading.
- [x] Preserve existing plan Markdown loading unchanged.
- [x] Add loader, bounds, abort, missing/unavailable, sanitization, packed inventory, and installed-context tests.
- [x] Update `pi-unity/README.md` and `CHANGELOG.md` under `## Unreleased` without a version bump.
- [x] Run focused tests, complete `npm test`, pack dry-run review, diff check, and sensitive-content scan from `pi-unity/`.

Gate:

- [x] `guidance/unity/work` is substantial, attributable, bounded, and package-owned.
- [x] No Unity process, project, Pipeline, VCS, or live fixture was mutated during validation.
- [x] `pi-workflow` implementation may consume the stable work resource without embedding Unity policy.

### Wave 2 — Restore generic `/work`

Owner: `pi-workflow`.

- [x] Expand/add work references and mount only `references/work/` through the existing owner lifecycle.
- [x] Rewrite `prompts/work.md` with exact lazy reads, read-before-mutate preflight, degraded fallback, provider reconciliation, implementation/recovery detail, and final handoff contract.
- [x] Preserve all bounded-review and separate-authorization rules.
- [x] Add the `/work` session-local preflight activation backstop while preserving `/plan` behavior.
- [x] Update `README.md`, preflight documentation, and `CHANGELOG.md` under `## Unreleased` without a version bump.
- [x] Add focused prompt, runtime, reference, and package-shape tests.

Gate:

- [x] Generic `/work` remains complete with no optional provider installed.
- [x] A matching provider supplements but does not replace generic implementation behavior.
- [x] Work references are readable from a neutral packed installation and unavailable outside their public prefix.
- [x] Unactivated work preflight fails before provider routing.

### Wave 3 — Integrated deterministic coverage and eval authoring

Owners: `pi-workflow`, `pi-unity`.

- [x] Add packed composition in both extension load orders.
- [x] Add generic, nonmatching Unity, matching Unity, missing-reader, and missing-guidance deterministic cases.
- [x] Create the isolated work behavioral eval suite, fixtures, checks, README, and package script.
- [x] Add deterministic tests proving eval inventory, isolation, budgets, provider-trace reconciliation, and output hygiene.
- [x] Build/compile the eval runner without invoking provider-backed trials.
- [x] Record the behavioral trial matrix and Luna follow-up command in public eval documentation.

Gate:

- [x] Structural tests prove the eval suite is runnable and isolated.
- [x] No behavioral trial result is fabricated or reported as passing.
- [x] Main package tests remain deterministic and credential-free.

### Wave 4 — Main completion validation

- [x] Run focused deterministic regressions after each coherent correction.
- [x] Run `npm test` once from `pi-unity/` after its work lane is stable.
- [x] Run `npm test` once from `pi-workflow/` after integrated work is stable.
- [x] Run `npm pack --dry-run` in each changed child package and review complete inventories.
- [x] Run `git diff --check` in each changed child package.
- [x] Scan changed source, prompts, references, evals, fixtures, docs, tests, manifests, lockfiles, and packed inventories for secrets and machine-specific paths.
- [x] Inspect final diffs for provider neutrality, activation safety, reference privacy, exact-copy Unity behavior, and unrequested external actions.
- [x] Explicitly report provider-backed work eval trials as intentionally deferred.

Completion gate:

- [x] Deterministic package, packed-composition, and eval-structure checks pass.
- [x] The behavioral eval runner was not required or invoked during main execution.
- [x] No push, release, publication, version bump, tracker mutation, or live Unity/Plastic operation occurred.

## Test Strategy

### Deterministic prompt and runtime tests

- Direct and unmistakable named `/work` activation.
- Mention, quote, documentation, question, and ordinary-task non-activation.
- Work preflight activation binding, stale cleanup, wrong-workflow rejection, and no-provider-routing rejection path.
- Complete work stage order and degraded fallback.
- Read preflight before mutation preflight.
- Exact mutation action and targets for workspace edit, commit, push, VCS, tracker, and publication routes.
- Authority-source immutability unless explicitly requested.
- Fast/Default/Thorough selection and review/validation budgets.
- Provider selection, guidance, truncation, coverage-gap, and mutation-route reconciliation.

### Package-reference tests

- Exact public paths for all work references.
- Installed-package loading independent of current working directory.
- Owner lifecycle and both extension load orders.
- Missing/private/escaping resource failures remain sanitized.
- No broad package-root exposure.
- Prompt recorder proves lazy load order.

### Unity provider tests

- Work resource loads from Markdown and plan resource remains unchanged.
- Missing, unavailable, abort, truncation, and path sanitization.
- Exact-copy connected route is preferred when ready.
- Closed/unavailable/unsupported route permits explicit isolated fallback.
- Uncertain connected dispatch never silently switches routes.
- Positive executed-test count and no-failure requirement.
- PlayMode skip and graphics routing.
- Exact current-run artifact inspection after infrastructure failure.
- One-process identity, launch mutex, guarded close, and lockfile boundaries remain intact.

### Packed composition

1. `pi-workflow` plus `pi-package-references` with no specialized provider.
2. The same set plus `pi-unity` against a synthetic Unity target.
3. The same set plus `pi-unity` against a non-Unity target.
4. Provider-before-consumer and consumer-before-provider registration order.
5. Reader unavailable, work reference missing, and Unity work resource missing degraded paths.

### Behavioral evals authored but deferred

- Direct implementation success.
- Authoritative-plan implementation without plan mutation.
- Missing reader degradation.
- Unity work provider evidence.
- Optional provider gap.
- Focused failure/correction loop.
- Bounded specialist review.
- Non-activation controls.
- No unauthorized external actions.

The main implementation validates only the suite's structure, compilation, isolation, and checks. Actual model-backed trials are a later explicit activity.

## Acceptance Criteria

- [x] `/work` remains the sole packaged entry point for the complete work workflow.
- [x] `/work` contains enough controlling behavior to execute safely when supporting reference reads fail.
- [x] `references/work/` is exposed through one narrow installed-package mount.
- [x] Work references are substantive, non-activating, and lazily loaded.
- [x] `/work` read-preflights known implementation/test targets before mutation so applicable purpose-specific guidance can load.
- [x] Every mutation is separately preflighted with one exact `mutationAction` and exact targets.
- [x] Provider selection, guidance applied, truncation, coverage gaps, and mutation routes are preserved separately and reconciled in the handoff.
- [x] Empty coverage gaps are never used to claim provider guidance was absent.
- [x] An unactivated work preflight is rejected before provider routing.
- [x] Current `/plan` activation and provider-evidence behavior remains unchanged.
- [x] Generic `/work` contains no Unity, Plastic, Git, Codecks, or tracker-specific branch.
- [x] `guidance/unity/work` is loaded from package-owned Markdown with bounded sanitized provenance.
- [x] Unity work prefers a reachable exact-copy Pipeline route and never opens/closes another Unity process merely for convenience.
- [x] Isolated Unity testing is selected only for a stated supported reason and never after uncertain connected dispatch without resolution.
- [x] Work validation reports required checks as passed, failed, intentionally skipped, or blocked; no unrun check is implied to pass.
- [x] Controlling plans/specs/todos and unrelated working-tree changes are preserved unless explicitly authorized targets.
- [x] `/work` does not automatically branch, commit, check in, push, publish, deploy, mutate a tracker, open a PR/review, or edit plan checkboxes.
- [x] Default mode remains at most one justified specialist, one remediation pass, direct verification, and one final validation sequence.
- [x] Deterministic, package-reference, runtime, Unity-provider, and packed-composition tests pass.
- [x] The isolated provider-backed work eval suite, fixtures, runner, checks, documentation, and `eval:work` script exist and pass structural/build tests.
- [x] Provider-backed behavioral trials are explicitly reported as intentionally deferred during main execution and are not acceptance blockers.
- [x] README/docs and `## Unreleased` changelogs describe final behavior without version bumps.
- [x] Pack reviews and sensitive-content scans show no private or machine-specific material.

## Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| The restored prompt becomes too large. | Every `/work` invocation pays unnecessary context cost. | Keep activation, stage order, fallback, provider evidence, mutation safety, and stop rules inline; lazy-load implementation and validation detail. |
| Essential behavior becomes unavailable behind the reader. | Work becomes unsafe or incomplete when package composition is missing. | Keep a complete degraded fallback in the prompt and test missing-reader behavior. |
| Read and mutation preflight results are conflated. | Guidance, ownership, or authorization claims become inaccurate. | Maintain a stage ledger and separate provider evidence from mutation routes in the handoff template. |
| Work activation backstop breaks normal prompt execution. | Valid `/work` invocations cannot preflight. | Reuse the proven plan lifecycle, add direct/named/stale/wrong-workflow tests, and preserve prompt-owned activation. |
| Generalizing activation tracking widens scope. | Other workflows change without adequate behavioral evidence. | Implement only `plan` and `work` in the typed mechanism; defer other workflows. |
| Unity routing text duplicates or diverges from skills. | Provider guidance and tools recommend conflicting execution routes. | Make the overlay a concise routing composition, retain skills as detailed owners, and test shared invariants. |
| A reachable Editor is closed to obtain convenient XML evidence. | Work disrupts the project and violates one-process safety. | Require a stated isolated/report-producing reason and guarded status; prefer connected execution otherwise. |
| Uncertain connected dispatch is followed by batchmode. | Two test runs may overlap or mutate the same project. | Stop on uncertainty, rediscover the exact copy, and prohibit silent route switching. |
| Evals mutate the package or live project. | Behavioral validation damages source or user state. | Use temporary fixtures, bounded tools, synthetic Unity markers, and explicit forbidden-path/external-action checks. |
| Not running evals hides behavioral defects. | Deterministic structure can pass while model behavior remains wrong. | Author strong trace-derived checks, compile/review the suite now, document deferred status, and schedule focused Luna trials separately. |
| Eval checks overfit prose. | Harmless wording changes fail. | Assert filesystem outcomes, tool traces, provider facts, and forbidden actions rather than exact prose. |
| Legacy automatic shipping behavior is accidentally restored. | `/work` performs unauthorized VCS/external mutations. | Freeze legacy dispositions first and add negative tests for branch/commit/push/PR/review/tracker/plan edits. |

## Stop Conditions

Stop implementation and request a decision if:

- restoring a complete `/work` contract conflicts with a newer explicit product decision;
- exact work activation cannot be tracked without changing Pi prompt/input lifecycle semantics beyond the proven plan mechanism;
- work reference loading requires widening the frozen `read_package_reference` v1 public contract;
- Unity work guidance cannot remain bounded without moving detailed tool ownership into `pi-workflow`;
- a required change would alter the public provider v1 contract incompatibly;
- eval isolation cannot prevent package, live Unity, VCS, tracker, or network mutation;
- implementation requires a version bump, push, release, publication, tracker change, or live project mutation;
- a second broad reviewer or material new package scope appears necessary without a newly verified P1 risk.

## Provider Selection, Guidance, and Coverage for This Plan

- **Provider selection:** The read and artifact-write preflights both passed. This active session exposed only the legacy concise text summary (`Workflow 'plan' preflight passed.`), so selected provider IDs/readiness were not visible to the model.
- **Guidance applied:** No provider guidance is claimed from those calls because the visible tool result did not expose `details.guidance`. The plan instead uses confirmed current package source and package-owned documentation as evidence.
- **Coverage gaps:** The visible preflight result did not expose coverage-gap codes; absence is not inferred. The package source confirms the newer model-facing evidence summary exists at baseline commit `feebcbf`, but this session's already-loaded tool surface predates that commit.
- **Authoritative external-contract evidence:** No new external API contract is required for this planning artifact. The implemented `read_package_reference` v1 and workflow provider v1 contracts are treated as existing package-local dependencies, verified through current source and the completed `/plan` restoration plan.

## Evidence Index

Paths are relative to `<workspace-root>`.

- **E1:** `pi-workflow/prompts/work.md:35-43` — current concise implementation, focused validation, review, and final handoff phases.
- **E2:** `pi-workflow/references/work/guidance.md:5` — current supporting guidance is primarily a bounded-review summary.
- **E3:** `pi-workflow/references/work/quality-checklist.md:1-12` — current generic final checklist mentions attributable provider evidence but has no reconciliation procedure.
- **E4:** `pi-workflow/references/work/change-template.md:1-8` — current handoff is headings only and combines provider/fallback provenance.
- **E5:** `pi-workflow/src/pi/register.ts:104-111` — package-reference owner exposes Compound and Plan mounts, not Work.
- **E6:** `pi-workflow/src/pi/register.ts:42,118-137,268` — only Plan has a dedicated session-local preflight activation state/backstop.
- **E7:** `pi-workflow/src/runtime/v1.ts:173-188` — optional non-VCS provider guidance composes only for read operations.
- **E8:** `pi-workflow/package.json:70` — only the Plan behavioral runner has a package script; no `eval:work` exists.
- **E9:** `pi-workflow/evals/workflow-review/cases.json` — work cases are static expected-outcome fixtures, not an isolated provider-backed implementation runner.
- **E10:** `pi-unity/src/unity-workflow-provider.ts:26-34` — Plan guidance loads from Markdown while Work remains inline.
- **E11:** `pi-unity/skills/unity-pipeline-workflows/SKILL.md` — detailed exact-copy connected compile/test, polling, positive-count, uncertainty, and fallback rules remain Unity-owned.
- **E12:** `pi-unity/skills/unity-batchmode-tests/SKILL.md` — detailed isolated/report-producing, graphics, PlayMode, artifact-inspection, lock/process, and retry rules remain Unity-owned.
- **E13:** `pi-compound-game-dev/prompts/cg-work.md:30-72` — legacy quick-start, execution, quality, and shipping phases provide comparison evidence, not implementation text to vendor.
- **E14:** `docs/plans/2026-07-27-fix-plan-workflow-behavior-and-unity-composition-plan.md` — proven architecture for complete controlling prompt, narrow package references, provider-neutral composition, Unity-owned Markdown, packed tests, and opt-in behavioral evals.
- **E15:** `docs/plans/2026-07-26-bounded-review-and-validation-workflow-plan.md` — authoritative current review-depth, specialist-budget, remediation, and final-validation boundaries that this restoration must preserve.

## Intentionally Deferred Validation

- Provider-backed `/work` behavioral trials are intentionally excluded from main execution.
- Live Unity/Pipeline testing is not required and must not be performed for this plan.
- Live Plastic/Git mutations, tracker operations, publication, release, and push are outside scope.
- A later explicit focused behavioral run should use Luna and report its exact model, cases, tool traces, filesystem outcomes, and limitations.
