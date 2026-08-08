# Designing Dynamic Tool Loading for Pi Tool Packages

Dynamic tool loading is useful when a Pi package has a large public tool catalog but most tasks need only one or two capabilities. The package still registers every public tool, while a small package-owned loader and a few justified high-frequency tools remain initially active. The loader activates deferred definitions additively when the model needs them.

This guide captures the reusable design lessons from the `pi-plastic` pilot. Package-specific catalogs, safety rules, authorization boundaries, and evaluation cases still require their own design.

## When to Use It

Adopt dynamic loading only when measurements justify another discovery step.

Good candidates have:

- many registered tools or substantial serialized schema/prompt metadata;
- tasks that normally use a small subset of the catalog;
- capability names and aliases that can be searched deterministically;
- enough repeated requests for prompt-prefix savings to matter;
- behavioral evaluations that can detect wrong or excessive activation.

A small package may be better left all-active. Dynamic loading adds a provider round trip the first time a deferred capability is needed, so schema reduction, cache behavior, token use, and latency must be reported separately rather than collapsed into one score.

## Pi Contract

The extension should:

1. register every existing public tool;
2. register one package-owned search/loader tool;
3. keep only the selected initial set active;
4. call `pi.setActiveTools()` with the current active set plus selected tools;
5. make the selected capability available on the next model request.

Pi records newly active names as `addedToolNames` on the loader result. Supported providers can use native deferred definitions; other paths receive Pi's safe active-tool fallback. Package extensions should not construct provider-specific tool-reference payloads.

Source edits are not watched. Use `/reload` or start a fresh Pi process before validating changed extension code.

## Architecture

### Keep an explicit package-owned catalog

Do not derive executable search results from every registered name or from a prefix such as `package_*`. Define a catalog whose entries include:

- exact public tool name;
- aliases and natural-language terms;
- capability/domain tags;
- concise selected-tool guidance;
- whether the tool is searchable, exact-name-only, deprecated, or unavailable;
- optional curated prerequisite pairs or workflow groups.

The catalog is the authorization boundary for what the loader may activate. Registered compatibility aliases, disabled tools, debug tools, and raw escape hatches can remain excluded from broad search.

### Make activation additive

Never replace the global active set with only the package's tools. Built-ins and tools from other extensions must survive.

```ts
const active = pi.getActiveTools();
const added = matches.filter((name) => !active.includes(name));
pi.setActiveTools([...new Set([...active, ...added])]);
```

Return at least:

- selected matches;
- newly added names;
- already-active names;
- unknown or currently unavailable exact names;
- capability-specific safety guidance.

If nothing new is selected, do not call `setActiveTools()`.

### Prove ownership with provenance

Names and prefixes are insufficient because Pi uses first-registration-wins for colliding extension tool names. On Pi 0.82, compare each effective definition's source location with the current extension's resolved import path. `sourceInfo.path` preserves the configured path representation and may be relative; resolve it against `sourceInfo.baseDir` before comparison. Normalize separators and Windows path case as appropriate for the current host.

Cover both relative CLI loading such as `--extension ./index.ts` and absolute/package-resolved loading in integration tests.

Ownership must be proven for both:

- the effective loader definition; and
- every package tool that may be deferred, restored, or activated.

If provenance is absent or the effective loader belongs to another extension, fail safe: preserve the active set exactly. Do not add, remove, restore, or activate a public name that could resolve to foreign code.

### Normalize only owned tools on session start

`session_start` covers startup, reload, new sessions, resume, and fork. During normalization:

- preserve built-ins and foreign-extension tools;
- remove only proven-owned tools intended to start deferred;
- keep the configured package initial set;
- restore valid prior loader additions from the active session branch.

Use `ctx.sessionManager.getBranch()`. Do not use all session entries, because they can include abandoned branches, and do not depend on compacted model context. Scan active-branch tool results for `addedToolNames`, then accept only names that are still registered, cataloged, and package-owned.

## Initial Modes

Implement evaluation modes even if only one becomes the production default:

- **all-active:** reproduce the legacy public surface, normally without the new loader;
- **loader-only:** expose only the loader from this package initially;
- **balanced:** expose the loader plus a small set of frequent, low-risk capabilities.

The balanced set should be evidence-driven. Immediate read-only status/search/get operations are often better candidates than mutation tools. Record the untouched all-active baseline before production edits.

## Search and Selection

Search must be deterministic and bounded.

Recommended behavior:

- default to one result;
- cap activation at a small maximum, normally four;
- rank exact public names and exact aliases first;
- support singular/plural and domain language used in real prompts;
- prefer read-only discovery tools for ambiguous requests;
- return browse/catalog output without activating anything;
- distinguish unknown names from known but unavailable tools;
- activate the smallest sufficient tool or reviewed prerequisite pair;
- avoid broad workflow groups merely because several tools share a domain.

Test contextual prompts that name neither the loader nor the public tool. Explicit-name tests alone do not prove discoverability.

## Guidance and Safety

Dynamic loading must not silently discard safety policy.

Partition guidance into three layers:

1. **Universal loader guidance** — concise rules that apply before any capability is selected.
2. **Selected-tool guidance** — workflow and safety instructions returned by the loader for the chosen capability.
3. **Execution-time enforcement** — schema validation, authorization checks, preflight requirements, mutation guards, and API constraints that do not rely on model memory.

Deferred tools should normally omit `promptSnippet` and `promptGuidelines`. Adding prompt metadata after activation can rebuild the system prompt and weaken cache-prefix benefits. Preserve concise descriptions and parameters on the tool definitions themselves.

A loader result is transient context. Compaction can remove it while the activated tool remains available, and session restoration can reactivate a tool without replaying the old result into current model context. Therefore, selected-tool result text must never be the sole home of a safety-critical rule. Put essential invariants in universal loader guidance, the active tool's concise description/schema, or execution-time enforcement. Treat loader-result guidance as detailed workflow help, not durable authorization state.

Define an explicit restoration policy. Either restore a capability whose active definition carries sufficient current safety context, require re-selection for safety-critical capabilities, or prove equivalent execution-time enforcement. Test compaction followed by continued use and fresh-process resume/reload/fork behavior.

Guidance-heavy packages need an explicit migration inventory. Classify every existing instruction as universal, active-tool description/schema, selected-tool detail, skill-owned, or execution-enforced before removing prompt metadata.

## Testing

A package harness should model:

- registration and effective-name collisions;
- `getAllTools()` provenance;
- `getActiveTools()` and `setActiveTools()` calls;
- `session_start` handlers and active-branch history;
- balanced, loader-only, and all-active modes.

Cover:

- exact and natural-language search;
- browse/no-match idempotence;
- smallest-sufficient activation;
- additive composition with built-ins and foreign tools;
- foreign collisions on ordinary tools and on the loader itself;
- missing-provenance fail-safe behavior;
- compaction followed by direct use of an already-active capability;
- resume, reload, and fork restoration with required safety context visible;
- removed or historical names not being restored;
- deferred definitions not carrying prompt metadata;
- already-active capabilities not causing another loader call.

## Behavioral Evaluation

Use fresh Pi subprocesses for each condition. Disable unrelated skills, prompts, context files, built-ins, sessions, and discovered extensions when isolating loader behavior, then separately validate normal composition.

Include:

- explicit tool requests;
- implicit capability requests;
- contextual discovery prompts;
- ambiguous prompts;
- compound workflows;
- preflight-only mutation prompts;
- negative/no-operation controls.

Assert the exact activated set, not only the final task outcome. A task can succeed while activating an unnecessarily broad or unsafe capability group.

Report separately:

- initial active-tool count;
- serialized public metadata and provider tool-definition characters;
- prompt metadata characters;
- loader selection accuracy;
- exact activated set and maximum activation count;
- provider requests and tool calls;
- tool/assistant errors;
- input, output, cache, and total tokens;
- wall time and first-use latency.

Delete raw provider payload captures by default. Retain bounded sanitized summaries and only the event crumbs needed to support conclusions.

For mutation-capable packages, live evaluation requires a dedicated sandbox or test account, explicit authorization, deterministic artifact naming, staged read-only/preflight/mutation coverage, cleanup, and final-state verification. Fixture or controlled compatibility coverage is preferable when a safe live target is unavailable.

## Plastic Pilot Evidence

The `pi-plastic` balanced mode keeps `plastic_tool_search`, `plastic_status`, and `plastic_currentBranch` initially active. It reduced public metadata from 21,192 to 2,117 characters (90.01%) and stable initial provider tool serialization from 22,120 to 1,908 characters (91.37%). Deferred capabilities used one additional loader/provider round trip on first use and no repeated loader call after activation.

The stable short-case trials also showed the tradeoff: balanced median wall time increased by about 1.73 seconds while mean reported total tokens decreased by about 54%. These measurements are package- and workload-specific, not a universal expectation.

See:

- `pi-plastic/src/plastic-tool-loading.ts`
- `pi-plastic/tests/plastic-dynamic-tool-loading.test.ts`
- `pi-plastic/evals/tool-loading/README.md`
- `pi-plastic/evals/tool-loading/RESULTS.md`
- `docs/plans/2026-07-20-feature-dynamic-tool-loading-plan.md`

The results file records which later eval hardenings were not covered by the earlier live matrix. Preserve that qualification when citing pilot evidence.

## Package Design Checklist

Before implementation:

- [ ] Measure the untouched all-active tool and metadata baseline.
- [ ] Decide whether loader latency is justified.
- [ ] Define the explicit executable catalog and excluded names.
- [ ] Choose and justify the balanced initial set.
- [ ] Inventory and partition every safety/workflow instruction.
- [ ] Define smallest-sufficient prerequisite pairs.
- [ ] Define provenance failure and collision behavior.
- [ ] Define active-branch restoration behavior.
- [ ] Design explicit, implicit, contextual, ambiguous, compound, and negative eval cases.
- [ ] Define safe live-test authorization and cleanup, or use fixtures.

Before rollout:

- [ ] Unit and harness tests pass.
- [ ] All-active reproduces the legacy surface.
- [ ] Foreign tools survive every mode.
- [ ] Deferred tools activate on the next request.
- [ ] Already-active tools do not trigger another loader call.
- [ ] Safety guidance remains available at selection and enforced at execution.
- [ ] Metadata reduction meets the package target.
- [ ] Latency, token, cache, and request tradeoffs are reviewed separately.
- [ ] Fresh-process integration and session restoration pass.
- [ ] Documentation, changelog, tests, and tarball review pass.
