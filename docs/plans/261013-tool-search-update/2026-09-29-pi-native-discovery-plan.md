---
title: "Native Pi discovery migration for Codecks and Plastic"
status: draft
tags:
  - pi-0.99
  - discovery
  - codemode
packages:
  - pi-codecks
  - pi-plastic
  - pi-skill-evals
  - pi-package-development
---
# Native Pi discovery migration for Codecks and Plastic

## Goal and scope

Replace `codecks_tool_search` and `plastic_tool_search` with Pi's native `tool_search`. Preserve useful domain guidance, profile lifecycle, and execution validation while removing duplicate discovery and activation machinery. Native codemode should support sequential chains and independent reads without repeatedly exposing every schema.

This is a separate planned implementation. The current compatibility maintenance work does not change discovery, exposure, or native eval conditions. Existing eval guard omissions were corrected in maintenance commits Codecks `da4bddf` and Plastic `69278b7`; preserve those fixes when implementing this plan. See the [compatibility delivery record](../../pi-0.99-compatibility-delivery.md) and [remaining structured-output follow-up](../2026-09-29-pi-0.99-followup-plan.md).

Reorganized 2026-10-13 under the tool-search update workstream. See [Pi 1.2.0 native namespace coverage notes](2026-10-13-native-tool-namespace-coverage.md) for current API additions and proposed coverage; these notes do not authorize implementation or replace the historical host evidence below.

Research baseline: installed Pi 0.99.1, 2026-09-29. Revalidate these contracts against the latest stable Pi at implementation time. Source inspection supports the design; real-host tests have not yet established integration acceptance.

## Recommended end state

| Capability | Registration and behavior |
| --- | --- |
| Codecks card get/search; Plastic status/current branch | Direct and active by default |
| Codecks profile selection | Model-only, active by default, sequential |
| Other supported specialized Codecks and Plastic operations | Deferred; available to scripts before model discovery |
| Plastic operations | All sequential, including reads, to prevent same-session workspace read/write overlap |
| Codecks raw query/dispatch | Explicit raw/debug opt-in registration; absent by default |
| Deprecated aliases and disabled tools | Omit or hide; do not make them discoverable incidentally |
| Native tool_search and optional codemode | Host-owned; explicitly enabled in user startup or isolated SDK setup |

Keep debug tools unregistered unless explicitly enabled. Keep Plastic workspace creation unregistered and the disabled generic diff alias unavailable. No archive/delete/trash capability is added to Codecks.

Native BM25 selection replaces custom domain ranking, exact-name lists, and paired selection. Use domain-specific queries and `limit: 1` for focused discovery; inspect matched descriptions. Do not claim native search preserves the old max-four, exact-pair, or broad-browse guarantees.

Native search must be enabled explicitly, for example through `defaultTools: ["+tool_search"]`; codemode is optional. Packages must not silently activate foreign tools or load private built-ins. With search disabled, default direct reads remain usable and specialized tools can be explicitly selected. Document this startup prerequisite and the transition from deleted loader names.

## Decisions to confirm when scheduling implementation

The recommended design accepts:

1. Native ranking instead of exact custom discovery semantics.
2. Explicit native-search startup enablement instead of package-provided loaders.
3. Opt-in raw fallback tools instead of default registration.
4. Serialized Plastic operations, including reads across distinct workdirs within one session.

These are visible product changes. Planning this migration does not itself approve those implementation choices. If exact custom ranking is indispensable, choose that requirement explicitly rather than maintaining two discovery systems indefinitely.

## Verified host contracts

- Native search considers inactive deferred/codemode tools, ranks names/descriptions/schema metadata/namespace, activates results additively, and reports `details.loaded`. Its default limit is eight. It has no package exact-name allowlist or model-facing namespace argument.
- Native search is model-only and initially inactive. Registration alone does not enable it.
- Active direct tools and all registered deferred/codemode tools are callable through nested execution. Model-only and hidden tools are not. Discovery is not authorization.
- **Explicit CLI/SDK tool allowlists filter the entire registry, including deferred tools.** Tools omitted from that allowlist cannot be rediscovered or called by scripts. Changing only the active set does not impose that restriction.
- Explicitly naming a deferred tool in an allowlist also activates it. Tests of initial discovery must deliberately construct a restricted registry and then deactivate declarations, or use controlled defaultTools with guards.
- Native loadout restoration uses host transcript declarations. Package session-start resets would interfere with it.
- Nested calls pass through validation, tool-call blocking, execution, and result hooks. Start events describe attempts, not proof of network or SCM dispatch. Parent results already aggregate child usage.
- Sequential nested tools share a queue; descendants inherit ownership to avoid deadlock. A sequential writer alone does not exclude nonsequential reads, hence the proposed all-Plastic policy. Other processes remain outside this queue.

## Implementation sequence

### 1. Register capabilities and preserve guidance

In Codecks and Plastic `index.ts`, replace loader-dependent activation with the exposure table above. Add useful namespace and capability metadata, and include indispensable tool-specific guidance in descriptions available before discovery.

Preserve Codecks short-code interpretation, untrusted content handling, bounded scans/batches, explicit PERSONAL intent, hand actor requirements, fingerprinted bulk apply, effort approval, and existing-thread rules. Preserve Plastic exact target/workdir rules, text-only diffs, and selective preflight guidance.

Ensure package-wide rules remain available when scripts access deferred tools without first loading them: use an unconditional supported prompt-guideline contribution or guaranteed model-declared anchor tools. Do not rely only on promptGuidelines attached to a currently undeclared tool.

Keep credential isolation, request-local profile capture, task-profile restoration at agent settlement, public-reference lifecycle, patch warnings, core validators, forbidden endpoint checks, and account scan limits.

Explicit write intent is a model instruction; payload/profile validation and matching preview fingerprints are execution checks. Do not introduce approval tokens or UI confirmations that current operations do not require. A matching fingerprint does not establish human approval.

### 2. Remove duplicate discovery machinery

Delete custom loader registrations/rendering, scoring/tokenization, browse handlers, marker-based restoration, and mode-dependent session-start activation rewrites. Retire production tool-loading modes instead of retaining three implementations. Keep only metadata used by registration, descriptions, or execution/effect tests.

Update package README, using-* skills, raw fallback references, tests, eval expectations, and Unreleased notes together. Search package-facing instructions for removed loader names and old mode configuration. Preserve historical eval artifacts and their original interpretation.

Document how old sessions containing deleted loader calls transition to native discovery; do not promise retroactive private-marker reconstruction or add an older-Pi compatibility mode.

### 3. Prove the host integration offline

Use real installed-host sessions with fake network/SCM transports and isolated configuration. Existing custom PiToolHarness tests alone cannot establish native exposure, restoration, queueing, or built-in loading.

CLI conditions retain `--no-extensions --no-context-files --no-skills --no-prompt-templates`, then explicitly load `builtin:tool-search`, optional `builtin:codemode`, package extensions, guards, and fake providers. Choose the registry/active-set setup deliberately; do not accidentally activate every deferred tool with `--tools` and claim discovery was tested.

SDK conditions use exported `createToolSearchExtension()` and `createCodemodeExtension()`. To test builtin path selection with noExtensions, supply named builtin descriptors and matching additionalExtensionPaths; plain inline factories test a different setup. Bind extensions, use isolated settings/session and an empty temporary agent directory, and assert actual source identities and declared/callable sets. No MCP factory, personal credentials, or live provider is needed.

Before enabling native eval conditions, verify the maintenance guard fixes include deck/hand mutations, workspace update/server merge, and relevant local side effects. Preserve allowed preflight semantics. Prefer explicit read-only registry allowlists for no-side-effect conditions, with guards as defense in depth; validate their coverage against actual registered capabilities/effects.

### 4. Update only affected eval consumers

Codecks and Plastic tool-loading runners need native `details.loaded` handling, revised case expectations, and bounded parent/tool-call identity retention. Separate top-level and nested attempts and completed successes/failures. Count children in total attempt budgets; a caught child failure with a successful parent is not a successful mutation. Existing post-run ceilings must not be advertised as pre-execution hard stops. Do not add child usage twice.

Extend existing lifecycle checks for duplicate IDs, absent/inactive parents, end-without-start, interleaving, grandchildren, truncated streams, and unfinished children at settlement. Domain execution claims require completion and fake-dispatch evidence, not start counts. Script discovery does not activate tools and should not fail loader-activation assertions.

Change reusable starter consumers in both Skill Evals and Package Development only if adding native conditions to those consumers. Their bootstrap currently treats extensionPaths as filesystem paths; add a small explicit builtin selection contract rather than slipping `builtin:` values into that field. Preserve default non-codemode conditions and historical fixture data. Keep package-owned assets in each owning repository.

Plastic branch status should continue refreshing after relevant successful nested operations, preserving workdir filtering and debounce behavior. No QMK work is in scope; its checkout was removed.

## Acceptance criteria

- Deferred calls work before search; inactive direct calls do not; model-only selector remains declared in codemode-only mode but cannot be scripted.
- Disabled raw/debug/hidden tools are absent from native search, script listings, and execution. Explicit registry exclusions survive reload/restoration.
- Invalid parameters, blocked direct/nested mutations, unconfigured PERSONAL, and mismatched bulk fingerprints cause zero fake mutation dispatches.
- Profile selection precedes dependent work; request-local profiles remain stable during parallel independent reads; nested failures settle and restore task scope without escalation.
- Plastic queued operations, cancellation, and sequential descendants complete without workspace overlap or deadlock; relevant nested successes refresh branch state.
- Native branch/tree/resume/fork restoration works without custom loader markers or active-set resets. Separate sessions remain independent.
- Same-name collisions produce the host's actual effective-definition behavior and diagnostics. Do not claim native search verifies package ownership.
- Native event accounting distinguishes attempts, execution, outcomes, and parent/child usage; malformed/truncated evidence is rejected or explicitly marked incomplete.
- Updated package skills/docs contain no actionable references to removed loaders. Missing native prerequisites give clear guidance rather than silent fallback.
- Focused host/guard/parser tests, package typechecks/builds, offline suites, and eval case validation pass. No paid trial, tracker write, real SCM mutation, MCP connection, or installed-package change is needed.

## Boundaries and remaining follow-up

Structured output schemas and public error envelopes are separate. Native codemode can use existing text results; structured JSON ergonomics are not a prerequisite for discovery or chaining. Do not redesign Codecks API/auth internals or general build tooling within this migration.

Implement on package-local feature branches with explicit ownership, focused validation, and one integration review. No releases/version bumps, pushes, or main merges are authorized by this plan.

## Source references

`PI/` denotes the installed `@earendil-works/pi-coding-agent` package at the research baseline; line numbers are navigation aids.

- `PI/docs/extensions.md`, `sdk.md`, `cli.md`, `cli-integration.md`, `json.md`; `examples/sdk/14-codemode-mcp.ts` and `examples/extensions/dynamic-tools.ts`.
- `PI/dist/extensions/tool-search/tool.js:118-208` and `index.js:9-14`: search selection, result fields, activation.
- `PI/dist/core/agent-session.js:1080-1089,1306-1311,2740-2819`: callability, restoration, registry allowlists.
- `PI/dist/core/sdk.js:144-148,298-303`; `resource-loader.js:62-64,246,522-535`: explicit tools and built-in setup.
- `PI/dist/core/nested-tool-calls.js:107-188`; bundled agent-core `dist/agent-loop.js:365-373,476-579`: queueing, validation, events and hooks.
- `PI/dist/core/system-prompt.js:30-57`: selected-tool guideline visibility.
- `pi-codecks/index.ts:1233-1404`, `src/codecks-tool-loading.ts`, `src/codecks-profile-session.ts`, `src/codecks-core.ts:286-302,487-490,8494-8499`.
- `pi-plastic/index.ts:561-693`, `src/plastic-tool-loading.ts`, `src/plastic-core.ts:2901-2909,4766-4798`, `extensions/plastic-branch-status.ts:255-268`.
- Package `evals/tool-loading/mutation-guard.ts` and `run-eval.ts`; Skill Evals and Package Development starter `run-eval.ts` plus bootstrap/review consumers.
