---
title: "Constrained Tool Sampling Investigation and Plastic Sandbox Plan"
status: "done"
packages:
  - "pi-plastic"
  - "pi-codecks"
  - "pi-unity"
  - "pi-subagents"
tags:
  - "feature"
---
# Constrained Tool Sampling Investigation and Plastic Sandbox Plan

## Overview

This plan investigated Pi 0.82.0 constrained sampling for tools, established a strict-schema compatibility audit, and evaluated `pi-plastic` as a pilot. The work used credential-free package tests, a dedicated Plastic Cloud sandbox, and a bounded live OpenAI/GPT tool-call baseline.

Plastic Cloud did not provide the equivalent of a disposable local-only Git repository in this environment, so repository creation and live mutation remained explicit approval checkpoints. The user subsequently created and authorized the dedicated sandbox and requested execution. No package release, version bump, or remote Git push was authorized or performed.

## Execution Outcome — 2026-07-25

The investigation and Plastic sandbox pilot were executed after the user authorized the sandbox and requested implementation. Package changes were developed on the temporary `pi-plastic` Git worktree branch `feature-constrained-sampling`, fast-forwarded into local `main`, and the worktree/branch were then removed.

### Constrained-sampling result

- All 29 registered Plastic tool schemas were audited.
- Zero current schemas are OpenAI strict-ready.
- Every schema is an open TypeBox object and contains optional fields, at minimum `workdir`.
- Pi 0.82 forwards the registered schema to OpenAI without converting optional fields into OpenAI's required-nullable strict form.
- The locally available `openai-codex` GPT-5.6 model metadata advertises grammar tools but does not advertise strict JSON-schema tools.
- Grammar sampling was rejected for production Plastic tools because their arguments are structured, multi-field contracts; converting them to one-string custom tools would hide ordinary fields or break the public API.
- No production Plastic tool was opted into constrained sampling. Enabling `strict: "prefer"` would only fall back locally and could expose direct OpenAI users to invalid strict schemas.
- A package test now audits every registered schema and blocks accidental JSON-schema opt-in unless the schema is actually strict-compatible.

### Sandbox result

- Seeded `/main` with a synthetic README and three text fixtures.
- Recorded the baseline in changesets `cs:1` and `cs:2`.
- Completed a bounded create/switch/checkin/switch/delete branch cycle with a uniquely named disposable branch.
- Deleted the disposable branch and its test changeset after the rehearsal.
- Verified the workspace returned cleanly to `/main` with no merge-in-progress state.
- Added an opt-in, read-only `npm run test:live` package test gated by `PI_PLASTIC_TEST_WORKSPACE`.
- Completed a live GPT-5.6 tool-call baseline against `plastic_currentBranch`; the model returned `/main` on the first call.

### Defect found during live validation

`plastic_branchExists` returned `false` for an existing full branch path. Plastic's `find branch where name = ...` query field uses the leaf name while `{name}` renders the full path. The worktree fix queries by leaf and then compares returned full paths, avoiding false positives from identical leaf names under other parents.

### Validation completed

- `npm test` — passed.
- `PI_PLASTIC_TEST_WORKSPACE=<plastic-test-sandbox> npm run test:live` — passed.
- Live GPT/OpenAI Codex read-only tool invocation — passed.
- Secret/sensitive-string scan of package source — no matches.
- `npm pack --dry-run` — reviewed; no local sandbox identifiers or credentials included.
- Architecture review — no findings.
- Security review — one low-severity path-logging issue fixed by parsing scalar results and removing absolute paths from success output.
- Simplicity review — one brittle hard-coded tool-count assertion removed.

This result intentionally stops short of redesigning every Plastic argument schema or enabling constrained sampling without a locally testable, backward-compatible strict contract.

## Problem Statement

Pi 0.82.0 adds `Tool.constrainedSampling` with two modes:

- Strict JSON Schema sampling with `strict: "prefer"` or `strict: "require"`.
- OpenAI custom tools constrained by Lark or regex grammars.

Strict sampling can prevent malformed tool arguments during generation rather than rejecting them only after Pi's existing TypeBox validation. That may reduce failed tool calls, retries, latency, and token use for the tool-heavy packages in this workspace.

A dedicated Plastic Cloud sandbox workspace is now available at `<plastic-test-sandbox>`, but the feature still cannot be enabled blindly:

- Many package schemas contain optional fields.
- Most TypeBox object schemas currently do not set `additionalProperties: false`.
- Strict-schema requirements differ by provider/model.
- `prefer` falls back when a model lacks the capability, but it is not a guarantee that a capable provider will recover from an invalid strict schema.
- `require` can make a package unusable when users switch to unsupported models.
- Grammar tools have a narrow one-required-string-property contract and are not a general replacement for structured tools.

`pi-plastic` was selected as the pilot because it has a large generated tool catalog, meaningful mutation workflows, and extensive credential-free tests. The user then provided a dedicated live sandbox workspace for the investigation.

## Goals

- Confirm the exact Pi 0.82.0 runtime and OpenAI/GPT behavior for constrained tool sampling.
- Inventory strict-schema compatibility across every registered `pi-plastic` tool.
- Determine whether schemas can remain ergonomic and backward compatible while using strict sampling.
- Add constrained sampling only where evidence shows a reliability benefit.
- Preserve ordinary tool behavior when OpenAI model metadata reports constrained sampling unsupported, using synthetic serialization tests where no such live model is available.
- Create a dedicated, bounded Plastic Cloud repository and local workspaces for repeatable live tests.
- Separate provider/model failures from Plastic CLI, cloud, workspace, and repository failures.
- Produce a reusable rollout checklist for Codecks, Unity, and Subagents.
- Keep credentials, organization names, repository specs, server URLs, and machine-specific workspace paths out of public package files and tarballs.

## Non-Goals

- Do not treat constrained sampling as an authorization or security boundary.
- Do not remove confirmation dialogs, approval hashes, path checks, non-interactive merge safeguards, or core command validation.
- Do not enable `strict: "require"` across the package by default.
- Do not convert all optional parameters to required nullable parameters without compatibility and usability evidence.
- Do not create or mutate a Plastic Cloud repository without explicit user approval and an exact repository specification.
- Do not use a production Unity or game repository as the test target.
- Do not put the Plastic sandbox workspace inside `pi-plastic` or commit it to any Git repository.
- Do not claim live Anthropic, Bedrock, Mistral, Gemini, or other non-OpenAI validation; those providers are unavailable locally.
- Do not combine this pilot with the dynamic tool-loading rollout until baseline measurements can distinguish the two changes.
- Do not bump package versions until release preparation is explicitly requested.

## Research Baseline

### Pi 0.82.0 behavior

The public tool definition accepts:

```ts
constrainedSampling?: false | {
  type: "json_schema";
  strict: "prefer" | "require";
} | {
  type: "grammar";
  variants: {
    openai_lark?: string;
    openai_regex?: string;
  };
};
```

Expected JSON Schema behavior:

- `prefer` requests strict provider-side sampling when model metadata reports support.
- `prefer` falls back to normal tool calling when strict tools are unsupported.
- `require` fails the request when strict tools are unsupported.
- Pi still validates completed arguments locally before tool execution.

Expected grammar behavior:

- Native grammar tools require an object schema with exactly one required string property.
- Lark is preferred over regex when both are present.
- Grammar-capable GPT-5+ OpenAI-compatible endpoints receive an OpenAI custom tool.
- Unsupported models receive the ordinary function-tool fallback.
- Pi reconstructs the ordinary object argument shape for execution and session replay.

### Provider scope to verify

Local live validation is limited to OpenAI/GPT because that is the only provider access available. The implementation decision must therefore be based on:

- Live OpenAI/GPT request and tool-call evidence.
- OpenAI-capable payload serialization tests.
- Synthetic capability-off tests for fallback behavior.
- Upstream Pi tests and documentation for non-OpenAI behavior, clearly labeled as unverified locally.

The Pi 0.82.0 documentation also reports strict JSON-schema support for capable Anthropic, Amazon Bedrock Converse, Mistral, and Gemini 3 models, but this plan must not claim local validation for them.

Grammar sampling is narrower and depends on `compat.supportsOpenAIGrammarTools`. Generated model metadata enables it for GPT-5+ models on selected OpenAI-compatible endpoints. The live pilot should use the available OpenAI/GPT model only when its effective metadata advertises the required capability.

Do not infer capability from model names alone. Tests should inspect the effective model metadata and serialized OpenAI payload. If no accessible live model exposes a required capability, record the live test as unavailable rather than substituting an unsupported claim.

### Current `pi-plastic` architecture

- `pi-plastic/index.ts` derives TypeBox parameters from core tool argument schemas through `buildParameters()`.
- `buildParameters()` currently returns `Type.Object(properties)` without an explicit `additionalProperties` setting.
- Core optional metadata becomes `Type.Optional(...)` in the public schema.
- All Plastic tools are registered in one loop, making a per-tool constrained-sampling policy straightforward to centralize.
- `prepareArguments` preserves legacy aliases before validation.
- Credential-free tests already cover registration, command construction, process lifecycle, rendering, and bash guards.
- Package docs recommend real workspace smoke testing.
- A dedicated Plastic Cloud sandbox workspace now exists outside the package repositories, so live tests can be added without targeting production content.

## Key Design Decisions to Investigate

### 1. Schema compatibility policy

Build an audit that classifies each Plastic tool as:

- Strict-ready without changes.
- Strict-ready after adding `additionalProperties: false`.
- Blocked by optional-property semantics.
- Blocked by unsupported JSON Schema constructs.
- Intentionally excluded because the tool is disabled or compatibility risk exceeds likely benefit.

The audit should report, per tool:

- Required and optional properties.
- Nested object/array shapes.
- Unions and literal enums.
- `additionalProperties` state.
- Defaults and bounds.
- `prepareArguments` aliases that are not part of the public schema.
- Whether an empty-object schema is accepted by the available OpenAI/GPT path, plus any upstream-documented caveats for other providers.

Do not mutate production schemas until the audit and provider payload tests establish the required shape.

### 2. `prefer` versus `require`

Initial package policy should be:

- Use `strict: "prefer"` for eligible public tools.
- Reserve `strict: "require"` for controlled test-only probes or a future explicitly provider-bound tool.
- Verify unsupported-model fallback in automated tests.

This preserves Pi's documented fallback contract while taking advantage of strict sampling on the locally testable OpenAI/GPT path. Non-OpenAI behavior remains upstream-only evidence.

### 3. Scope of the pilot

Start with a small representative set rather than all Plastic tools:

- A read-only, empty-or-simple schema tool such as `plastic_status` or `plastic_currentBranch`.
- A read-only tool with required and optional fields such as `plastic_branchExists` or `plastic_branchList`.
- A bounded mutation tool such as `plastic_branchCreate`.
- A complex/safety-sensitive tool such as `plastic_merge` or `plastic_mergeToBranch`, initially audit-only unless its schema is proven compatible.

Only expand after the pilot matrix passes.

### 4. Grammar tools

No current Plastic tool is an obvious grammar candidate because existing operations use multi-field structured arguments. Investigate grammar sampling only if a future single-string DSL or patch-input tool is proposed.

Do not apply grammar constraints to arbitrary `cm` command text, branch names, checkin comments, or file contents merely because they are strings.

## Plastic Cloud Sandbox Workstream

### Current provisioned state

The user created and authorized a dedicated sandbox for Plastic testing:

- Local workspace: `<plastic-test-sandbox>` (`<plastic-test-sandbox>`).
- Current branch: `/main`.
- Baseline content changeset: `cs:2` after seeding synthetic fixtures (`cs:1` added the root/directory entries and `cs:2` added the fixture files).
- Pending workspace changes after testing: none.
- Merge state after testing: no pending merge links or merge-in-progress hints.
- Plastic CLI observed through the tool: `11.0.16.10303`.
- Workspace contents: one synthetic README and three synthetic text fixtures.
- The exact cloud repository specification was verified locally but is intentionally not recorded in this plan.

The provisioning, seed, read-only smoke, and one bounded branch/checkin/delete rehearsal are complete. Automated package live tests remain read-only; broader merge, shelveset, code-review, and workspace lifecycle suites were not needed for the constrained-sampling decision and remain future opt-in work.

### Provisioning and policy checkpoint

Repository creation requires explicit user/account-owner action in the appropriate Plastic Cloud organization; that creation and authorization are complete for this sandbox. Before broad live testing, record privately and confirm:

- Organization/server to use.
- Exact repository name and repository specification.
- Whether repository creation affects billing, storage quotas, or seat permissions.
- Account authorized for CLI access.
- Retention and deletion policy.
- Whether test code reviews, shelvesets, branches, and workspaces are acceptable in that organization.

Suggested repository purpose/name: a clearly disposable automation repository such as `pi-plastic-sandbox`. The final name must be chosen by the organization owner and must not be hardcoded in public source.

### Local configuration

The retained package suite uses only `PI_PLASTIC_TEST_WORKSPACE` and performs read-only checks. The following local, uncommitted variables were considered for a broader future harness:

- `PI_PLASTIC_TEST_REPOSITORY` — exact cloud repository spec.
- `PI_PLASTIC_TEST_WORKSPACE` — absolute primary workspace path.
- `PI_PLASTIC_TEST_SECONDARY_WORKSPACE` — optional second workspace path.
- `PI_PLASTIC_TEST_ALLOW_MUTATION=1` — explicit opt-in for mutating live tests.

Requirements:

- Workspace directories live outside all child package Git repositories.
- Secrets and credentials remain in Plastic's normal authenticated client configuration, not `.env` files committed to the workspace.
- Test logs redact organization/server/repository details where practical.
- Default `npm test` must not contact Plastic Cloud.
- Live tests must skip clearly when required configuration or mutation opt-in is absent.

### Seed repository topology

The small synthetic baseline was created successfully. No Unity project or private game content was added.

Implemented baseline:

```text
/main
  README.md
  fixtures/shared.txt
  fixtures/rename-me.txt
  fixtures/delete-change.txt
```

A future, separately approved expansion could create deterministic child branches for scenarios such as:

- Clean feature change.
- Non-conflicting merge.
- Conflicting edit/edit merge.
- Delete/change conflict.
- Shelveset creation/application.
- Code review creation/update/closure or deletion, if the cloud account supports it.
- Patch generation and revision/file diff.

Use unique per-run branch, shelveset, review, and workspace names containing a bounded run identifier. Never assume `/dev` exists; resolve or explicitly use the seeded parent branch.

### Workspace model

Maintain at least one primary sandbox workspace. Add a secondary workspace only for tests that genuinely need isolation or workspace-management coverage.

- Primary workspace: ordinary status, update, add, checkin, branch, patch, shelveset, and merge tests.
- Secondary workspace: workspace creation/listing, shelveset apply isolation, simultaneous branch-state tests, or review reproduction.
- Reuse named test workspaces when safe rather than creating unbounded cloud/client records.
- Never delete lockfiles manually or use interactive merge flows.

### Cleanup and recovery

Each live test run should write a local manifest containing only non-secret generated identifiers needed for cleanup. Cleanup should be explicit and idempotent:

- Undo pending local changes.
- Switch workspaces back to the seeded baseline branch.
- Delete or retain generated branches according to the approved repository policy.
- Delete temporary shelvesets and code reviews when the API supports reliable cleanup.
- Remove generated local files/workspaces only when requested or when the test owns them unambiguously.
- If cleanup fails, stop further destructive tests and report exact remaining artifacts.

Prefer retaining failed test artifacts briefly for diagnosis over aggressive cleanup that could affect unrelated data.

## Original Test Architecture and Executed Scope

The five-layer design remains useful reference guidance, but the no-go gate stopped execution early. Layer A, a bounded subset of Layer C, one Layer D baseline, and one manually authorized Layer E branch cycle were completed. A package-owned Layer B serializer suite and broad live mutation coverage were not retained because no Plastic schema was eligible for constrained sampling.

### Layer A: Credential-free schema and registration tests

Run under ordinary `npm test`:

- Every registered tool exposes the expected `constrainedSampling` policy.
- Disabled `plastic_diff` remains disabled.
- `prepareArguments` aliases continue to normalize before validation.
- Strict-schema audit reports are deterministic.
- Schema changes do not silently alter required/optional public fields.
- Tool names, descriptions, rendering, and result shapes remain stable.

### Layer B: OpenAI serialization tests without Plastic

Use a controlled Pi/OpenAI harness, captured payload, or upstream conversion helpers to verify:

- Capable OpenAI/GPT model metadata serializes eligible tools with strict mode enabled.
- Synthetic capability-off OpenAI model metadata receives ordinary function tools for `prefer`.
- `require` produces a clear unsupported-capability failure in test probes.
- Invalid strict schemas are caught in the investigation harness before a live request where possible.
- Grammar conversion is tested only with a synthetic one-string test tool, not a production Plastic tool.

Do not count successful local TypeBox validation as proof that provider-side strict sampling was active. Inspect the outgoing payload.

### Layer C: Live Plastic tests without an LLM

Call Plastic core/tool execution directly against the sandbox to validate:

- CLI authentication and repository reachability.
- Workspace status/update behavior.
- Add/checkin/undo paths.
- Branch create/switch/list/exists/delete behavior within the approved test namespace.
- Shelveset lifecycle.
- Patch and text-only diff behavior.
- Non-interactive merge behavior and merge-state verification.
- Workspace create/list behavior.
- Code review lifecycle where supported.

This layer isolates Plastic command correctness from model tool-call generation.

### Layer D: Live OpenAI/GPT tests without mutation

Against the sandbox, ask the available OpenAI/GPT model to call read-only Plastic tools. Exercise unsupported fallback in Layer B with synthetic model metadata rather than claiming a second live provider/model. Measure:

- Correct tool selection.
- Argument validity on first attempt.
- Extra-property and enum errors.
- Retry count.
- Provider payload shape.
- Capability detection for the available live OpenAI/GPT model.

Use a bounded prompt corpus and record model/provider/version because sampling behavior is model dependent.

### Layer E: End-to-end bounded mutation tests

Only with explicit mutation opt-in:

- Ask the model to create a uniquely named test branch.
- Add or modify a synthetic fixture.
- Check in with a synthetic message.
- Exercise a non-interactive merge or shelveset workflow.
- Verify status and repository state after each operation.
- Run cleanup or preserve the run manifest on failure.

No end-to-end test may target a repository or workspace that does not exactly match the configured sandbox identity.

## Planned Metrics and Decision Criteria

These metrics were defined but constrained-versus-baseline measurement did not proceed because the schema/provider prerequisites failed. If a future eligible tool appears, record:

- First-attempt valid tool-call rate.
- Local schema-validation failures.
- Provider request failures caused by strict schemas.
- Mean tool-call retries per task.
- Added latency and tokens from retries.
- Correct enum/nesting/required-field generation.
- Synthetic capability-off fallback success.
- End-to-end Plastic task success.
- Cleanup success and leaked test artifacts.

Adopt constrained sampling for a tool only when:

- Its strict schema is accepted by the available capable OpenAI/GPT path.
- Synthetic capability-off tests still produce ordinary function tools with `prefer`.
- Public argument ergonomics and resumed-session compatibility are preserved.
- Reliability improves or remains equal with no meaningful new OpenAI request failures.
- Existing safety and confirmation behavior remains intact.

## Phase Closure

### Phase 1: Investigation harness — completed with a no-go result

- [x] Added a registration-level schema audit under `pi-plastic/tests/`.
- [x] Audited all 29 generated public tool schemas.
- [x] Classified zero tools as OpenAI strict-ready because every root object is open and contains optional fields.
- [x] Inspected the exact Pi 0.82.0 constrained-sampling implementation and OpenAI converters.
- [x] Confirmed the locally available `openai-codex` GPT-5.6 metadata advertises grammar tools but not strict JSON-schema tools.
- [x] Decided not to normalize schemas in `buildParameters()` because OpenAI required-nullable conversion would change the ordinary public tool contract.
- [x] Decided not to retain synthetic provider serialization probes in `pi-plastic`: no production tool could safely opt in, and the relevant conversion behavior is already Pi-owned. The package retains the compatibility audit instead.

### Phase 2: Sandbox provisioning and smoke baseline — completed for the investigation scope

- [x] Obtained explicit approval to use the Plastic Cloud sandbox.
- [x] Created and authenticated the primary workspace outside all Git package repositories.
- [x] Verified a clean `/main` workspace and no merge-in-progress state.
- [x] Seeded the synthetic baseline and recorded content changesets `cs:1` and `cs:2`.
- [x] Completed read-only workspace, status, current-branch, and branch-list smoke checks.
- [x] Completed one bounded create/switch/checkin/switch/delete branch cycle.
- [x] Verified cleanup returned the workspace to clean `/main` and removed the disposable branch and changeset.
- [x] Added a read-only, environment-gated `npm run test:live` suite.
- [x] Determined that a secondary workspace and broad artifact-retention policy were unnecessary for this bounded investigation.

### Phase 3: Narrow `pi-plastic` pilot — closed without opt-in

- [x] Reviewed representative read-only, required/optional, mutating, and complex tools.
- [x] Preserved all public field names, aliases, defaults, renderers, and runtime safety behavior.
- [x] Added a regression guard that rejects JSON-schema constrained-sampling opt-in on incompatible schemas.
- [x] Ran credential-free tests, read-only live tests, one manually authorized mutation rehearsal, and one live GPT-5.6 read-only tool invocation.
- [x] Selected an empty allowlist: no tool received `constrainedSampling`.
- [x] Deferred payload/reliability comparisons because strict sampling cannot activate on the available provider path and cannot safely activate for direct OpenAI with the current schemas.

### Phase 4: Plastic catalog expansion — not applicable

Catalog expansion did not proceed because the pilot gate failed. Complex merge, workspace, code-review, and destructive tools remain unchanged.

### Phase 5: Cross-package assessment — concluded separately

The investigation established two distinct fit tests:

- Structured JSON-schema sampling should be considered only when the ordinary public object schema is already provider-compatible.
- Grammar sampling should be considered only when the ideal tool input is inherently a single textual language, not when a package merely wraps CLI flags or encodes an object as a string.

No cross-package constrained-sampling rollout was started. The follow-up WezTerm review found a stringly typed layout boundary that should be refactored to structured arguments rather than covered with grammar sampling; see `docs/plans/2026-07-25-refactor-wezterm-structured-layout-tools-plan.md`. `pi-codex-connectors` remained explicitly out of scope.

## Files Changed

### Parent workspace

- `docs/plans/2026-07-24-feature-constrained-tool-sampling-plastic-sandbox-plan.md` — investigation plan, outcome, and closure record.

### `pi-plastic`

- `tests/plastic-constrained-sampling.test.ts` — audits registered schemas and prevents incompatible JSON-schema constrained-sampling opt-in.
- `tests/plastic-live-smoke.test.ts` — opt-in, read-only sandbox smoke validation.
- `tests/plastic-branch-query.test.ts` — branch leaf-name normalization coverage.
- `tests/pi-tool-harness.ts` — exposes constrained-sampling metadata to registration tests.
- `src/plastic-core.ts` — fixes full-path `plastic_branchExists` behavior discovered during live testing.
- `package.json` — adds `test:live` and reproducible Pi 0.82/TypeBox development dependencies.
- `README.md` — documents sandbox testing and why constrained sampling is not enabled.
- `CHANGELOG.md` — records unreleased test and branch-query behavior.

`index.ts` and all production tool schemas remained unchanged. No private sandbox repository specification, local workspace path, or credential was added to the package.

## Risks and Mitigations

### Strict schema rejected by a capable OpenAI/GPT model

**Mitigation:** Audit and payload-test schemas before enabling them. Start with a narrow allowlist and `prefer`.

### Optional fields become awkward required-null fields

**Mitigation:** Treat public argument ergonomics as an acceptance criterion. Do not force a schema transformation merely to obtain strict mode.

### Unsupported models lose tool access

**Mitigation:** Test `prefer` fallback and avoid package-wide `require`.

### Alias compatibility regresses

**Mitigation:** Keep aliases in `prepareArguments`, keep the public schema strict, and add resumed/legacy-call tests.

### Constrained sampling is mistaken for safety enforcement

**Mitigation:** Preserve all runtime validation, confirmations, approvals, and Plastic non-interactive safeguards. Document constrained sampling as generation reliability only.

### Live tests touch the wrong Plastic repository

**Mitigation:** Require exact configured repository and workspace identities, mutation opt-in, seeded sentinel files, and a preflight status check before every mutating suite.

### Cloud test artifacts accumulate

**Mitigation:** Unique run namespaces, cleanup manifests, bounded retention, and a periodic account-owner review.

### Cloud permissions or licensing block automation

**Mitigation:** Make provisioning a checkpoint, record capability gaps, and keep all package validation useful without live credentials.

### Plastic and provider failures become conflated

**Mitigation:** Maintain the five separate evidence layers and require lower layers to pass before end-to-end tests.

### Interaction with dynamic tool loading obscures results

**Mitigation:** Hold the active-tool set constant during constrained-sampling measurements. Integrate with the separate dynamic-loading plan only after both pilots have independent baselines.

## Acceptance Criteria Closure

### Investigation

- [x] Every registered Plastic tool received a strict-schema compatibility classification.
- [x] OpenAI-specific blockers were identified; non-OpenAI behavior is labeled upstream-only evidence.
- [x] Pi's `prefer`, `require`, and grammar fallback implementation was inspected directly.
- [x] The locally available model capability was verified as grammar-capable but not strict-JSON-capable.
- [x] A reviewed pilot allowlist was selected: empty.
- [x] No production registration change was made without a compatible schema and provider path.

The originally proposed package-owned synthetic serialization suite was intentionally not retained because it would duplicate Pi internals without an eligible Plastic tool. The compatibility audit is the durable package-level evidence.

### Sandbox

- [x] The Plastic Cloud repository was explicitly approved and provisioned by the user.
- [x] Exact repository/workspace configuration remained local and uncommitted.
- [x] The sandbox contains only synthetic test content.
- [x] Default package tests do not contact Plastic Cloud.
- [x] The retained live suite is read-only and requires `PI_PLASTIC_TEST_WORKSPACE`.
- [x] Read-only smoke checks passed before the manually authorized mutation rehearsal.
- [x] Cleanup returned the workspace to clean `/main` and removed the disposable branch and test changeset.

No automated mutating live suite was retained, so a mutation environment flag is not currently needed.

### Pilot outcome

- [x] Existing public tool names and argument ergonomics remained stable.
- [x] Existing Plastic safety rails and result shapes remained unchanged.
- [x] One read-only live package suite passed.
- [x] One live GPT-5.6 read-only tool call succeeded on the first call.
- [x] One explicitly authorized bounded branch/checkin/delete workflow completed and cleaned up.
- [x] No private cloud identifiers, credentials, or local paths entered the package tarball.
- [x] Constrained sampling remained disabled because the activation criteria were not met.

Strict payload activation and constrained-versus-baseline metrics are not applicable to the completed no-go pilot.

### Package readiness

- [x] `cd pi-plastic && npm test` passed.
- [x] The opt-in read-only live suite passed.
- [x] Package source received a secret/sensitive-information scan.
- [x] `npm pack --dry-run` was reviewed.
- [x] Changes remain under `## Unreleased`.
- [x] Package version remains `0.2.4`.
- [x] Package working tree is clean with no generated dependencies, archives, lockfiles, or linked worktrees.

## Resolved Questions

1. **Which schemas are strict-ready?** None of the 29 current schemas. Every root object is open and contains optional fields.
2. **Does Pi normalize strict schemas?** No. Pi 0.82 forwards the registered schema; `pi-plastic` would need to change its ordinary public contract or Pi would need a separate strict-provider schema facility.
3. **Should every generated object be closed now?** Not as part of this investigation. Closing objects alone does not resolve OpenAI's required-property rule, and a catalog-wide schema change deserves separate compatibility work.
4. **Can empty-object Plastic tools be strict locally?** Not on the locally available `openai-codex` path, which does not advertise strict JSON-schema support. Direct OpenAI portability remains untested locally.
5. **What reliability threshold justifies opt-in?** No threshold was selected because the provider/schema prerequisites failed before comparative measurement.
6. **Who owns the sandbox?** The user provisioned and authorized the dedicated cloud sandbox; exact organization/repository details remain local.
7. **What is the artifact policy?** The bounded test branch and its changeset were deleted immediately. Synthetic baseline fixtures are intentionally retained.
8. **Are broad code-review/workspace lifecycle tests allowed?** Not resolved or needed. They remain future explicit-scope work.
9. **What does the live harness invoke?** The retained read-only suite invokes registered Pi tools, while unit tests inspect schemas/helpers. This gives package-boundary coverage without live mutation.
10. **Should this combine with dynamic loading?** No. The constrained-sampling pilot closed independently with no opt-in; dynamic loading remains a separate plan.

## Final Recommendation

Keep the current `pi-plastic` structured tool API and the new compatibility audit. Do not enable JSON-schema or grammar constrained sampling for Plastic tools. Revisit only if Pi gains a backward-compatible strict-schema adaptation mechanism or a future Plastic feature has an inherently single-string DSL. Keep the sandbox baseline and read-only `test:live` command for future bounded Plastic validation; require fresh explicit approval for broader mutating scenarios.

## References

### Pi

- Pi 0.82.0 release notes — constrained tool sampling and capability metadata.
- `@earendil-works/pi-ai` README, “Constrained Sampling for Tools”.
- Installed `@earendil-works/pi-ai/dist/types.d.ts` — `ConstrainedSamplingConfig`.
- Installed `@earendil-works/pi-coding-agent/dist/core/extensions/types.d.ts` — `ToolDefinition.constrainedSampling`.
- Installed `@earendil-works/pi-coding-agent/docs/models.md` — strict and grammar compatibility flags.

### Workspace and package

- `AGENTS.md` — independent child repositories, public-package safety, and workspace plan placement.
- `pi-plastic/index.ts` — generated registration schemas and `prepareArguments` wiring.
- `pi-plastic/src/plastic-core.ts` — Plastic command implementations and safety behavior.
- `pi-plastic/tests/plastic-extension-registration.test.ts` — registration regression pattern.
- `pi-plastic/README.md` — current tool surface and live workspace requirement.
- `pi-plastic/skills/using-plastic/SKILL.md` — non-interactive Plastic safety rules.
- `pi-plastic/skills/using-plastic/references/workspaces.md` — isolated workspace guidance.
- `docs/plans/2026-07-20-feature-dynamic-tool-loading-plan.md` — separate Plastic pilot whose measurements should not be conflated with this work.
- `docs/plans/2026-05-11-standard-pi-tool-use-reliability-plan.md` — tool schema, error, test, and public-safety guidance.
