---
title: "Dynamic Tool Loading Support Plan"
status: "done"
packages:
  - "pi-plastic"
  - "pi-unity-docs"
  - "pi-wezterm-tools"
  - "pi-unity"
tags:
  - "feature"
---
# Dynamic Tool Loading Support Plan

## Overview

Validate the cache-friendly dynamic tool loading introduced in Pi 0.80.7 through one representative tool-heavy package, record a reusable package-local design, and identify independently justified follow-up candidates.

The `pi-plastic` pilot completed that goal successfully. Its outcome is the shared basis for selective later-package adoption; another generic pilot is not required. The guidance-heavy `pi-codecks` rollout has been spun off into `docs/plans/2026-07-25-feature-codecks-dynamic-tool-loading-plan.md`. Dynamic loading is recorded as an optional improvement in the WezTerm structured-layout plan, while Unity Docs and Unity require their own value case before implementation.

This plan records the investigation and intended rollout. It does not authorize implementation, package release, or version changes by itself.

The plan was re-reviewed against installed Pi 0.82.0 on 2026-07-25. The core approach remains valid, with updated provenance, session, reload, provider-support, and live-testing notes below.

## Execution Status

The `pi-plastic` pilot completed successfully on 2026-07-25 and was fast-forwarded into local `pi-plastic/main` as commit `9ed7c33`. The feature worktree and branch were removed after integration; nothing was pushed or released.

Sanitized evidence is recorded in `pi-plastic/evals/tool-loading/RESULTS.md`. The final GPT-5.6 diagnostic passed 27/27 condition/case trials, the repeated core matrix passed 45/45, the balanced public metadata reduction was 90.01%, and the stable initial provider tool serialization reduction was 91.37%. The dedicated Plastic sandbox finished on `/main` with no pending or merge state and no retained branch, changeset, shelveset, review, or marker artifacts.

This completes the Plastic pilot and validates the balanced production candidate. The reusable design is documented in `docs/dynamic-tool-loading-design.md`. Codecks now has a separate gated implementation plan; no Codecks implementation or push was performed.

## Motivation

Several packages register large tool catalogs on every model request even when a task uses only one or two tools:

| Package | Registered tools | Initial assessment |
|---|---:|---|
| `pi-codecks` | 39 default tools | Highest potential saving, but guidance-heavy |
| `pi-plastic` | 29 tools | Best low-risk pilot |
| `pi-wezterm-tools` | 8 tools | Good second-wave candidate |
| `pi-unity-docs` | 7 tools | Natural search/show workflow |
| `pi-unity` | 5 tools | Smaller benefit; safety guidance complicates deferral |
| `pi-subagents` | 2 tools | Not currently worth another loader |

An earlier local registration measurement found that `pi-codecks` exposed approximately 34,314 serialized characters of public tool metadata, including approximately 14,484 characters from prompt snippets and prompt guidelines. The package has since grown to 39 default tools, so the standalone Codecks plan requires a fresh untouched baseline. Codecks remains the largest optimization opportunity and the package most likely to regress if dynamic loading drops important workflow or mutation guidance.

## Pi 0.80.7 Behavior

Pi handles provider-specific deferred loading internally. Package extensions do not need to produce Anthropic `tool_reference` blocks or OpenAI `tool_search_call` items.

The extension contract is:

1. Register every available tool using `pi.registerTool()`.
2. Keep a small loader/search tool active while leaving searchable package tools inactive.
3. During loader execution, call `pi.setActiveTools()` with the current active set plus newly selected tools.
4. Keep this execution-time change purely additive.
5. Pi records newly active names as `addedToolNames` on the loader tool result.
6. Pi exposes those definitions on the next model request using native deferred loading when supported, or the complete active tool list as a safe fallback.

Reference implementation pattern:

```ts
const active = pi.getActiveTools();
const added = matches.filter((name) => !active.includes(name));
pi.setActiveTools([...new Set([...active, ...added])]);
```

Relevant installed Pi references at investigation time:

- Pi changelog for 0.80.7: `@earendil-works/pi-coding-agent/CHANGELOG.md`, section `0.80.7`.
- Extension contract: `@earendil-works/pi-coding-agent/docs/extensions.md`, section `Dynamic Tool Loading`.
- Additive-change detection: `dist/core/extensions/wrapper.js`.
- Active tool management: `dist/core/agent-session.js`.
- Persisted `addedToolNames` field: `@earendil-works/pi-ai/dist/types.d.ts`.

Pi 0.80.7 added native cache-friendly support for eligible Anthropic and OpenAI Responses models. Dynamic activation still works through fallback behavior for other models. Kimi native deferred loading arrived later, in Pi 0.80.9.

### Pi 0.82.0 review updates

The installed Pi runtime is now 0.82.0. Live model use and provider validation are constrained to the OpenAI GPT-5.6 family; older GPT families, Anthropic, Kimi, and other providers are unavailable and out of scope for this pilot. Relevant changes since the original investigation are:

- `pi.getAllTools()` now documents canonical `sourceInfo` provenance (`path`, `source`, `scope`, and `origin`). Use this to audit ownership and composition, but retain an explicit package-owned catalog as the authority for which Plastic tools may be deferred or activated.
- `session_start` now explicitly covers startup, reload, new, resume, and fork flows. `ctx.sessionManager.getBranch()` is the correct branch-aware source for restoration; `getEntries()` includes abandoned branches and must not drive activation.
- Tool results still persist `addedToolNames`, and compaction does not delete the underlying active-branch entries. Restoration should scan `getBranch()` rather than depend on whether old tool results remain in the compacted model context.
- Pi's current Dynamic Tool Loading documentation names Anthropic Sonnet/Opus/Fable 4.5+ and OpenAI `gpt-5.4`+ as native-capable. GPT-5.6 therefore qualifies for the native OpenAI path. Pi 0.80.9's historical Kimi support remains noted, but Kimi verification is out of scope in the available environment.
- Pi 0.82.0 adds constrained tool sampling, but the loader should remain an ordinary JSON-schema tool. Existing Plastic constrained-sampling compatibility tests should continue to pass unchanged.

### Reload behavior

Pi does not watch package source files and automatically replace already registered tool definitions in a running session. After editing `pi-plastic` extension code, explicitly run `/reload` when the package is loaded through a reloadable configured path, or restart Pi/start a fresh integration process. Do not interpret the old tool catalog in the current session as evidence that the edited extension failed.

This is distinct from calling `pi.registerTool()` at runtime: newly registered tools are refreshed immediately in that same runtime. Source-file edits still require an explicit reload or process restart. After `/reload`, Pi preserves the pre-reload active set while rebuilding the runtime, then emits `session_start` with reason `reload`; the package's initialization/restoration logic must therefore deliberately normalize its own deferred set and restore valid historical additions.

## Goals

- Reduce the initial tool-schema payload for tool-heavy packages.
- Preserve prompt-cache prefixes on models that support native deferred loading.
- Keep behavior functional on unsupported models through Pi's fallback path.
- Preserve all safety, authorization, and workflow constraints.
- Allow independently installed packages to compose without disabling one another's tools.
- Restore previously loaded tools correctly after session resume, fork, clone, or reload.
- Introduce measurable validation before expanding beyond the pilot package.

## Non-Goals

- Do not build provider-specific Anthropic, OpenAI, or Kimi payloads in package code.
- Do not dynamically register tool definitions only after search; definitions should be registered at extension load and activated later.
- Do not create one global loader that implicitly owns or disables arbitrary third-party tools.
- Do not defer very small catalogs solely for architectural consistency.
- Do not remove safety guidance merely to improve cache behavior.
- Do not bump package versions until a release is explicitly requested.

## Recommended Architecture

### Package-local loaders

Each participating package should own a uniquely named loader, for example:

- `plastic_tool_search`
- `codecks_tool_search`
- `unity_docs_tool_search`
- `wezterm_tool_search`
- `unity_tool_search`

Package-local ownership remains preferred. Pi 0.82.0 now exposes canonical tool `sourceInfo` provenance, which is useful for ownership assertions and diagnostics, but it still does not provide a package-controlled opt-in declaring that an unrelated global loader may defer a tool. A global loader based only on name prefixes or inferred filesystem provenance would remain brittle and could interfere with third-party packages.

Multiple package-local loaders can cooperate through Pi's global active tool set as long as every operation preserves unrelated active names.

### Initial activation

At `session_start`, remove only the package's own deferred tools. Preserve built-ins, tools from other packages, and any always-active package tools.

For the Plastic production candidate, use the agreed balanced initial set: `plastic_tool_search`, `plastic_status`, and `plastic_currentBranch`. The eval must also measure loader-only and current all-active conditions so the context and latency tradeoff remains visible. One additional GPT round trip on first use of a deferred capability is explicitly acceptable; repeated loader calls for the same active capability are not.

Reference filtering pattern:

```ts
const current = pi.getActiveTools();
const initial = current.filter((name) => !DEFERRED_TOOL_NAMES.has(name));
pi.setActiveTools([...new Set([...initial, PACKAGE_LOADER_NAME])]);
```

Never use the following pattern in a package extension:

```ts
pi.setActiveTools([PACKAGE_LOADER_NAME]);
```

That would disable built-ins and tools owned by every other extension.

### Search catalog

Maintain an explicit package-owned search catalog rather than relying only on `pi.getAllTools()`:

```ts
type SearchableTool = {
  name: string;
  aliases?: string[];
  tags?: string[];
  guidance?: string[];
};
```

Search should consider:

- Public tool name.
- Tool description.
- Package-maintained aliases.
- Capability and workflow tags.
- Optional exact-name selection.

A deterministic keyword scorer is sufficient for the first implementation. BM25, embeddings, or remote search are unnecessary until simple matching has measured failures.

The loader result should clearly report:

- Matching tools.
- Newly activated tools.
- Tools that were already active.
- No-match behavior.
- Concise guidance required to use the selected tools safely.

### Prompt metadata strategy

Pi rebuilds the system prompt when activating tools that have `promptSnippet` or `promptGuidelines`. That can invalidate the stable prompt prefix even if the provider supports deferred tool schemas.

For genuinely deferred tools:

- Omit `promptSnippet` where possible.
- Put tool-specific invocation constraints into the tool description when concise.
- Keep universal package guidance on the always-active loader only when it must always be known.
- Return selected workflow and safety guidance in the loader result when guidance is needed only with the loaded tools.
- Do not remove safety constraints without an equivalent replacement and tests.

This issue is particularly important for `pi-codecks`, where prompt guidelines govern card-reference formatting, mutation approvals, review-thread behavior, and safe comment handling.

### Session restoration

A resumed branch can already contain loader results with `addedToolNames`. The package should reconstruct previously loaded package tools from branch tool-result messages and reactivate them during `session_start`.

Restoration must:

- Read only the active session branch, not abandoned branches.
- Accept only names in the package's registered deferred set.
- Preserve unrelated active tools.
- Avoid activating unknown or removed tool names from older sessions.
- Keep restored definitions available so Pi can place them at their historical load points.

Use `ctx.sessionManager.getBranch()` for traversal. Verify the installed `ToolResultMessage` shape defensively because the public session-format prose does not currently show `addedToolNames` even though the runtime type and persisted messages support it. Do not use `buildContextEntries()` as the sole restoration source because compaction intentionally changes the context-visible range.

## Pilot: `pi-plastic`

`pi-plastic` is the recommended pilot because it registers 29 tools and currently does not depend on per-tool `promptSnippet` or `promptGuidelines`. This isolates the core activation and restoration behavior from the more difficult dynamic-guidance problem.

### Proposed pilot behavior

- Register all existing Plastic tools under their unchanged public names.
- Register `plastic_tool_search` as the always-active loader.
- Keep `plastic_status` and `plastic_currentBranch` initially active in the balanced production candidate.
- Initially deactivate the remaining existing `plastic_*` tools owned by the package.
- Search names and core descriptions with aliases for common terms such as status, branch, merge, shelveset, workspace, review, patch, diff, checkin, update, and switch.
- Add matched tools without removing any active tool.
- Keep stable public tool names and execution behavior unchanged.
- Restore previously loaded Plastic tools on session resume/reload.

### Suggested Plastic grouping

Search may return more than one tool when a workflow predictably needs a small sequence. Candidate groups include:

- Workspace inspection: `plastic_status`, `plastic_currentBranch`.
- Safe synchronization: `plastic_update`, `plastic_status`.
- Branch workflows: `plastic_branchList`, `plastic_branchExists`, `plastic_branchCreate`, `plastic_switchBranch`.
- Merge workflows: `plastic_merge`, `plastic_finalizeMerge`, `plastic_mergeToBranch`.
- Diff/patch workflows: `plastic_diffFile`, `plastic_diffRevisions`, `plastic_patch`.
- Shelvesets: create, list, apply, delete.
- Code reviews: create, find, update, delete.

Keep result sets bounded. The loader should prefer the smallest sufficient set rather than activating an entire domain automatically.

## Separate Codecks Phase

The Codecks guidance migration, catalog, safety evaluation, and rollout are now scoped in `docs/plans/2026-07-25-feature-codecks-dynamic-tool-loading-plan.md`. That plan is the implementation and acceptance source of truth for `pi-codecks`; this cross-package plan retains only the reusable architecture and the completed Plastic evidence.

## Later Candidates

### `pi-unity-docs`

The existing workflow naturally supports progressive activation:

- Keep `unity_docs_info`, `unity_docs_search`, or a new loader active.
- Load `unity_docs_symbol` and `unity_docs_show` for API lookup workflows.
- Load validation/build tools only on explicit user intent.

Explicit-only build guidance must remain enforced.

### `pi-wezterm-tools`

Search by launch, attach, health, cleanup, list, template, and workspace capabilities. Destructive cleanup tools must continue to require clear user intent.

### `pi-unity`

The catalog is smaller, so defer only if measurements justify it. If adopted, keep status/artifact inspection easy to discover and preserve the explicit authorization and one-process safety guidance for GUI and batchmode launches.

### `pi-subagents`

Do not change initially. Its two-tool workflow is already compact and depends on `subagent_list` being visible before `subagent` use.

## Compatibility and Versioning

The current package peer dependencies generally allow any Pi version. `pi.setActiveTools()` predates Pi 0.80.7, so ordinary dynamic activation can continue to function on older compatible Pi versions even though native cache-friendly placement is unavailable.

Recommended compatibility policy:

- Do not immediately raise peer dependencies solely for the pilot.
- Document that cache-friendly native loading requires Pi 0.80.7 or newer.
- Document that Kimi native deferred loading requires Pi 0.80.9 or newer.
- Verify the oldest Pi version the package claims to support still exposes `getActiveTools()`, `getAllTools()`, and `setActiveTools()` before release.
- Raise the minimum peer version only if implementation requires an API absent from older supported Pi versions.

Follow workspace release policy: keep changes under `## Unreleased` and do not bump versions until release preparation is explicitly requested.

## Validation Strategy

### Unit tests

Add a package-local Pi API harness that tracks:

- Registered tool definitions.
- Current active names.
- Calls to `setActiveTools()`.
- Session event handlers.
- Branch entries used for restoration.

Test at minimum:

1. Every existing public tool remains registered.
2. Session initialization deactivates only the package's deferred names.
3. Built-ins and foreign extension tools remain active.
4. The loader itself remains active.
5. Exact-name and keyword searches return expected tools.
6. Search result counts respect the configured limit.
7. No-match searches do not change active tools.
8. Loader activation is additive and deduplicated.
9. Already-active matches are reported without changing the set.
10. Unknown names cannot be activated.
11. Resume/reload restores only valid package tools found in active-branch `addedToolNames`.
12. Abandoned-branch tool additions are not restored.
13. Deferred tools do not carry prompt metadata that unexpectedly rebuilds the system prompt, unless explicitly accepted.
14. Required safety guidance appears in the loader or loader result.

### Tool-loading behavioral eval methodology

This is not a skill eval and must not depend on or be represented as part of the separate skill-eval work. It may reuse strong evaluation methods:

- Launch fresh Pi subprocesses so stale registrations and missed `/reload` operations cannot contaminate results.
- Compare three explicit conditions: current all-active baseline, loader-only, and balanced (`plastic_tool_search`, `plastic_status`, and `plastic_currentBranch`).
- Include explicit, implicit, contextual, ambiguous, compound-workflow, and negative-control prompts.
- Run one diagnostic trial first; after fixing harness or criterion defects, run 3–5 trials for stable read-only and preflight cases.
- Grade deterministic JSON event traces for loader calls, activated names, target-tool calls, tool errors, retries, and final outcome.
- Keep outcome, selection, safety, context, and efficiency evidence separate rather than collapsing them into one score.
- Bound duration, provider requests, tool calls, activated tools, captured output, and retained raw traces.
- Store summary evidence by default. Retain sanitized payloads or event traces only for bounded diagnosis.
- Include both short tasks and compound tasks because deferred loading's break-even behavior depends on session length and reuse.

### Pi integration tests

Validate with the installed Pi 0.82.0 runtime first, then retain any claimed older-version compatibility coverage:

1. Confirm the initial active set contains the loader but not deferred package tools.
2. Ask for a deferred capability and confirm the model invokes the loader.
3. Confirm the selected tool is callable on the immediately following request.
4. Inspect provider request payloads using `before_provider_request` or a controlled local test endpoint.
5. For the available GPT-5.6-family model, verify completed client `tool_search_call` and `tool_search_output` items plus deferred definitions on its actual OpenAI Responses or Codex Responses API path.
6. Verify fallback serialization with unit/integration fixtures or a controlled compatibility-disabled OpenAI configuration if available; do not claim live unsupported-provider coverage without actually running one.
7. Resume the session and confirm historical loaded tools remain usable.
8. Load tools from two package-local loaders and confirm neither removes the other's active tools.
9. Edit a harmless loader label or search alias, explicitly `/reload` or restart Pi, and prove that the new definition is present; also document that no automatic source reload occurs.
10. Reload after loading one or more Plastic tools and confirm package initialization restores only valid active-branch additions while preserving foreign tools.

Anthropic `tool_reference`, Kimi deferred loading, and other provider-native paths are out of live-test scope for this pilot. They may be covered by Pi's own upstream tests or future environments, but must not block the Plastic decision unless the package claims provider-specific behavior.

Do not depend solely on successful tool execution as evidence of cache preservation. For the available GPT-5.6-family model, payload shape or provider cache metrics must confirm native deferred placement.

### Plastic sandbox live tests

Use the dedicated Plastic workspace at `<plastic-test-sandbox>` for live command validation. It is currently a clean Plastic workspace (`plastic-tool-sandbox`) using Plastic CLI 11.0.16.10303.

Sandbox rules:

- The user has explicitly authorized unrestricted test mutation within this dedicated sandbox repository. Branches, changesets, merges, conflicts, shelvesets, code reviews, and workspace lifecycle operations may be created, changed, or deleted as needed for validation.
- This authorization applies only to the exact sandbox identity. Pass `<plastic-test-sandbox>` explicitly as `workdir`; never rely on Pi's package-development cwd or infer another repository.
- Start each live sequence with identity/status verification and finish by proving the resulting workspace/repository state or explicitly reporting retained diagnostic artifacts.
- Exercise read-only discovery first, then preflight-capable mutation tools, then bounded real mutation workflows.
- Use unique per-run names and synthetic files under `fixtures/`. Record created branch, changeset, shelveset, review, and workspace identifiers so cleanup is deterministic.
- Cleanup should be idempotent, but failed artifacts may be retained intentionally for diagnosis. Stop dependent scenarios when an earlier failure makes cleanup or repository state uncertain.
- Full mutation authorization does not require every destructive tool to be exercised. Select scenarios based on coverage value, with at least one end-to-end branch/checkin workflow and representative merge, conflict/finalization, shelveset, review, and workspace lifecycle coverage where supported.
- Test direct execution separately from model-driven discovery. Model-driven cases must prove the loader activates a bounded match and the selected tool is available on the immediately following request.
- Run integration sessions in fresh Pi processes or explicitly `/reload` after extension edits so stale registered definitions cannot produce false results.

### Measurement

Record before/after values for each migrated package:

- Initial active tool count.
- Serialized initial tool-schema characters or estimated tokens.
- Initial system-prompt characters attributable to tool snippets/guidelines.
- Loader invocation success rate on representative prompts.
- Incorrect or overly broad matches.
- Number of tools activated per workflow.
- Provider cache-read/write behavior where observable.
- Extra model turns introduced by loader use.

Dynamic loading is successful only if schema/context savings justify the additional loader turn and do not reduce tool selection reliability.

Agreed pilot decision rules:

- The balanced initial set is the production candidate; loader-only is the maximum-saving comparison and all-active is the latency baseline.
- Initial serialized Plastic tool metadata should fall by at least 75% in the balanced condition.
- One additional GPT provider round trip is acceptable on first use of a deferred capability.
- A representative task should invoke the loader no more than once, and an already active capability should cause zero additional loader calls.
- Core behavioral cases must complete without regression in outcome or tool-error rate after harness/fixture defects are corrected.
- Negative controls must not activate unrelated or destructive tools.
- Typical loader results should activate the smallest sufficient tool or workflow group; record and review cases that activate more than four tools.
- Report wall time, provider requests, total tokens, cache reads/writes, schema characters, tool calls, and activated-tool count separately. Do not hide a failure behind a combined score.
- If results are mixed, defer the final product judgment until the evidence is reviewed rather than forcing an automatic pass/fail threshold.

## Risks and Mitigations

### Model does not discover the loader

**Risk:** The model attempts to answer without searching for a missing capability.

**Mitigation:** Give the loader a clear description, concise prompt snippet, and explicit guideline naming the loader. Test representative natural-language prompts.

### Search returns the wrong tool

**Risk:** Name/description keyword matching may miss aliases or return broad mutation tools.

**Mitigation:** Maintain package-specific aliases and tags, use deterministic scoring, bound result counts, and add prompt fixtures for common workflows.

### Safety guidance disappears

**Risk:** Removing deferred tools' prompt guidelines could weaken mutation or authorization behavior.

**Mitigation:** Classify guidance as universal versus tool-specific, place universal rules on the loader, return selected rules in loader results, strengthen descriptions, and add behavioral safety tests before migration.

### Multiple loaders overwrite the active set

**Risk:** One package calls `setActiveTools()` with only its own names.

**Mitigation:** Require preservation of `pi.getActiveTools()` in every initialization and activation path. Test with foreign sentinel tools.

### Session resume loses definitions

**Risk:** Previously loaded tools appear in transcript references but are inactive after extension reload.

**Mitigation:** Reconstruct valid `addedToolNames` from the active branch during `session_start` and test resume/fork/reload paths.

### Prompt metadata invalidates caching

**Risk:** Deferred schema loading works, but activation changes the system prompt because of `promptSnippet` or `promptGuidelines`.

**Mitigation:** Audit prompt metadata for every deferred tool and measure the actual provider request prefix.

### Added loader turn offsets savings

**Risk:** Small packages or short sessions spend more tokens/latency on tool search than they save.

**Mitigation:** Pilot only large catalogs, measure representative sessions, and leave small packages unchanged unless evidence supports migration.

## Worktree Execution

Implement the `pi-plastic` pilot in an isolated Git worktree on branch `feature-dynamic-tool-loading`, created from the current `pi-plastic/main`. Use the Compound Game Dev worktree-manager script; do not call `git worktree add` directly.

Worktree rules:

- Keep this parent-workspace plan commit in the parent `pi-packages` repository; do not copy workspace planning files into the child package worktree.
- Record the untouched all-active baseline from the worktree before its first production edit.
- Make all `pi-plastic` source, test, eval, README, and changelog changes on the feature branch.
- Run package tests, tarball review, GPT-5.6 evals, and live sandbox validation from the worktree.
- Pi integration subprocesses must load `--extension <worktree>/index.ts`. An interactive session must likewise be configured against the worktree path; `/reload` against the original `pi-plastic` path will not load worktree edits.
- Keep the original `pi-plastic/main` checkout unchanged until the pilot branch is validated and ready to integrate.
- Merge or fast-forward the validated feature branch into local `pi-plastic/main`, then remove the worktree and feature branch through the worktree manager. Do not push or release unless separately requested.

## Implementation Sequence

1. Create the `pi-plastic` worktree and `feature-dynamic-tool-loading` branch through the worktree manager.
2. Record the untouched all-active baseline: registered/active tool counts, serialized Plastic metadata characters, prompt metadata, representative GPT-5.6 traces, provider requests, tokens/cache usage, and wall time.
3. Build a `pi-plastic` test harness for active-tool state and session handlers.
4. Add an explicit Plastic search catalog and deterministic scorer.
5. Register `plastic_tool_search`.
6. Add session initialization for loader-only and balanced conditions while filtering only Plastic's deferred tools.
7. Add additive activation in loader execution.
8. Add active-branch restoration from historical `addedToolNames`.
9. Add unit tests for composition, search, activation, restoration, and eval-condition configuration.
10. Update `pi-plastic` README and `CHANGELOG.md` under `## Unreleased`.
11. Run package tests and `npm pack --dry-run`; review included files under the workspace package-safety policy.
12. Explicitly reload/restart Pi with the worktree extension path, then run live Pi integration tests only on the available GPT-5.6-family model. Cover fallback behavior with fixtures or a controlled compatibility-disabled configuration rather than using an older GPT family or unavailable second provider.
13. Run staged live Plastic workflows against `<plastic-test-sandbox>`, including read-only, preflight, and representative real mutation lifecycles. Record final state and any intentionally retained artifacts.
14. Run the package-local tool-loading behavioral eval under all-active, loader-only, and balanced conditions using only the GPT-5.6 family.
15. Record before/after measurements and decide whether the pilot is successful.
16. If successful, integrate the feature branch into local `pi-plastic/main` and clean up the worktree/branch through the manager.
17. Record reusable architecture and evaluation guidance in `docs/dynamic-tool-loading-design.md`.
18. Track Codecks design and implementation independently in `docs/plans/2026-07-25-feature-codecks-dynamic-tool-loading-plan.md`.
19. Record Unity Docs, WezTerm, and Unity as optional package-specific improvements rather than requiring another pilot or automatic rollout.
20. Reassess whether repeated production implementations justify a small shared helper package; do not extract a framework before two implementations establish the stable API.

## Acceptance Criteria

- [x] The pilot is developed and validated on the `feature-dynamic-tool-loading` worktree branch, with the original `pi-plastic/main` checkout unchanged until integration.
- [x] Pi integration runs load the extension from the worktree path rather than a stale original checkout.
- [x] `pi-plastic` retains all existing public tool names and behavior.
- [x] Its balanced initial active set contains `plastic_tool_search`, `plastic_status`, and `plastic_currentBranch`, and excludes the remaining intended deferred Plastic tools.
- [x] Built-ins and foreign extension tools remain active.
- [x] Loader execution adds matching tools without removing any active tool.
- [x] A selected tool is callable on the immediately following request.
- [x] The available GPT-5.6-family model uses deferred placement in inspected OpenAI Responses or Codex Responses payloads, matching its actual API path.
- [x] Fallback behavior passes fixture or controlled compatibility-disabled coverage; no unsupported-provider live-test claim is made.
- [x] Resumed/reloaded sessions restore valid previously loaded Plastic tools from `getBranch()`.
- [x] Source edits are validated only after an explicit `/reload` or fresh Pi process, and reload behavior is documented.
- [x] Representative Plastic prompts select the correct tool or bounded tool group under all-active, loader-only, and balanced eval conditions.
- [x] Read-only, preflight, and representative mutating workflows pass in `<plastic-test-sandbox>`, with final repository/workspace state and retained artifacts recorded.
- [x] The balanced condition reduces initial serialized Plastic tool metadata by at least 75% from the all-active baseline.
- [x] Deferred capabilities add at most one loader call on first use and no loader call after activation.
- [x] Documentation explains the Pi version behavior and fallback.
- [x] Package tests and tarball review pass.
- [x] Reusable dynamic-tool-loading design guidance is documented for future packages.
- [x] Codecks design and implementation are isolated in a standalone plan before any Codecks source changes.

## Open Questions

1. ~~Should one or two high-frequency tools remain initially active in each package, or should the loader be the only package tool initially active?~~ **Resolved for Plastic:** use the balanced production candidate (`plastic_tool_search`, `plastic_status`, and `plastic_currentBranch`) while evaluating loader-only and all-active comparisons.
2. ~~What exact active-branch traversal is most stable across Pi session entry versions?~~ **Resolved for the pilot:** use `ctx.sessionManager.getBranch()` and defensively inspect tool-result messages.
3. ~~Should loader results activate a single best match by default or a small workflow bundle?~~ **Resolved for the pilot:** activate the smallest sufficient tool or curated workflow group, normally no more than four tools, and measure over-broad activation.
4. ~~How should loaded tool guidance remain concise across compaction and resume?~~ **Resolved as a design rule:** loader-result text is transient; safety-critical invariants must remain in universal guidance, the active tool description/schema, or execution-time enforcement, and restoration must be tested without relying on the historical loader result.
5. Is scanning active-branch tool results sufficient under every fork/clone/reload fixture, or does testing reveal a need for redundant package custom-state entries? Compaction alone is no longer considered a blocker because it does not delete the underlying branch entries.
6. **Partially resolved:** require at least 75% initial Plastic metadata reduction in the balanced condition, no more than one first-use loader call, no repeated loader call after activation, and no core outcome/tool-error regression. Mixed evidence still requires end-of-pilot judgment before broader rollout.
7. Should future Pi expose explicit deferred-tool metadata or package ownership so a shared loader can operate safely without naming conventions?

## Recommended Next Action

No further pilot work is required. The Plastic pilot completed this plan; see `pi-plastic/evals/tool-loading/RESULTS.md`, `docs/dynamic-tool-loading-design.md`, and package commit `9ed7c33`. Codecks proceeds only through its standalone review gate. WezTerm records dynamic loading as an optional improvement after its structured-input refactor, and other packages should adopt the pattern only through an independently justified package plan.
