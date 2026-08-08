---
title: "Add Shared Installed-Package Reference Reader"
status: "done"
packages:
  - "pi-package-references"
  - "pi-workflow"
  - "pi-unity"
  - "pi-plastic"
  - "pi-project-artifacts"
  - "pi-agents"
  - "pi-coding-agent"
  - "pi-configurator"
tags:
  - "feature"
---
# Add Shared Installed-Package Reference Reader

## Purpose

Restore the deterministic, package-relative lazy-reference behavior formerly provided by `cg_read_reference`, without restoring a per-package reader or the retired Compound Game Dev compatibility surface.

The decomposition left package-owned `references/` content co-located with prompts and skills, but removed the mechanism that can resolve that content from an installed package root. Pi discovers prompts and skills, not arbitrary `references/` files. Consequently, an activated `/compound` prompt cannot reliably load `pi-workflow/references/compound/guidance.md` or its template. This is an implementation gap against the decomposition research's prompt-owned lazy-reference design.

## Scope

### In scope

- Create the shared `@aefree/pi-package-references` package.
- Provide one canonical `read_package_reference` Pi tool and versioned, side-effect-free registration/read contracts.
- Let independently installed owner packages register explicit public reference mounts at session start.
- Update the Pi configurator to diagnose and repair missing or disabled required companion package installs.
- Preserve the completed machine-readable inventory and explicit go decision before scaffolding the shared package.
- If the decision is **go**, migrate the first confirmed consumer: `pi-workflow` `/compound` and its `references/compound/` files.
- Migrate another owner only when the inventory proves a live package-qualified lazy read; skill-relative assets and compatibility-only readers do not qualify.
- If the decision is **go**, add deterministic, packed-composition, and opt-in behavioral evidence that `/compound` reads its guidance before applying it.

### Out of scope

- Restoring `cg_read_reference`, legacy path mapping, or the retired `pi-compound-game-dev` compatibility payload.
- Treating installed-package resources as a sandbox against ordinary `read` or `bash` access.
- Moving mutable project documentation into the reader; `pi-project-artifacts` remains the owner of project Markdown.
- Publishing, pushing, version bumps, or consumer cutover.

## Decision

Create `@aefree/pi-package-references`; it owns catalog/reader mechanics, never reference content. `@aefree/pi-capability-registry` remains the code-only lifecycle kernel.

The completed decomposition record deferred this boundary because its then-current inventory found only one remaining independent consumer. The provenance review establishes two first-wave migration targets: `pi-workflow` `/compound` owns `references/compound/{guidance.md,summary-template.md}` but currently duplicates their policy in its primary prompt, while eight current `pi-agents` review definitions refer to the package-owned `references/review/delivery-policy.md`. `pi-agents` registers only its `agents/` directory and those agents expose ordinary project-file tools, not a package-root locator; the policy is therefore an installed-package lazy-read candidate, not a skill-relative asset. The `pi-agents` agent/reference hierarchy was introduced in commit `884a64d`; its removed compatibility copies are not canonical. `pi-plastic` skill-local references remain a separate skill-relative classification; its former legacy-reference service was retired and is not a reader consumer. The selected workflow migration plus the current agent gap justify the shared boundary. Owner packages retain their content and declare only explicit public mounts.

The canonical API is `read_package_reference`, with an exact ref:

```ts
{ packageName: "@aefree/pi-workflow", path: "references/compound/guidance.md" }
```

It returns bounded text plus package name, package version, and public-mount provenance; it never returns an installation path.

## Implementation Readiness Review

### Resolved gates and implementation constraints

1. **Shared-boundary gate — go:** record the completed provenance review in `docs/research/2026-07-27-package-reference-consumer-inventory.json` and a short linked decision record before scaffolding. Each row must name the owner package, exact current source file and line, exact public ref, runtime trigger, whether Pi's skill-relative location already solves it, intended test, and Git provenance (baseline commit/path plus post-refactor commit/path, or an explicit no-rename finding). Do not infer ownership from a directory name after the refactor. The two first-wave consumers are `pi-workflow` `/compound` and `pi-agents` review-agent policy reads.
2. **Retirement boundary (superseded):** The former `cg_read_reference` compatibility surface and the Plastic legacy-reference service were retired by [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md). Do not restore, redirect, test, or use either as a fallback; this reader remains the current package-qualified reference route.
3. **Configurator ownership:** companion selection already belongs in `pi-configurator`: catalog `dependencies` are transitively selected, its resource inventory makes a resource package active, and existing settings transactions provide preview, explicit confirmation, idempotence, and rollback. Add `@aefree/pi-package-references` as the catalog dependency of each owner and as a catalog resource package; do not invent a second companion schema. Extend diagnostics only where needed to distinguish filtered/disabled, absent, incompatible, and explicit exclusion, and verify post-reload resource discovery rather than claiming a live-tool probe that does not exist.
4. **Compound preflight composition:** `pi-workflow` source and packed `dist` both accept `workflow="compound"`. The current harness-exposed tool schema does not, so this is an installed-provider/version-composition mismatch, not a `pi-workflow` contract defect. Before behavioral evaluation, run against the packed/current reader-owning `pi-workflow` tool contract or reload the matching extension; keep the prompt invocation unchanged.
5. **Security claim:** the reader is a correctness boundary for trusted installed packages, not a sandbox. The current Windows Node 24 runtime exposes no `O_NOFOLLOW`; Windows guarantees are canonical containment plus post-open identity/reparse-change detection, not adversarial race prevention. Test and document that limitation. POSIX no-follow behavior may be claimed only where its fixture passes.

### Execution order

1. Write the completed inventory/decision evidence, freeze the catalog dependency route and supported-platform threat model, and capture the matching `pi-workflow` tool contract for evals.
2. Create and validate `pi-package-references` plus one synthetic owner in a neutral packed consumer. Do not modify a real owner or the configurator first.
3. Integrate `pi-workflow` `/compound` and `pi-agents` review-policy reads with narrow mounts; remove policy duplicated in the consuming prompt/agent text so the tool trace proves required reads.
4. Add the normal catalog dependencies and only the required configurator diagnostics/reload-discovery coverage. Reuse its existing preview, confirmation, transaction, and rollback machinery.
5. Migrate further owners only when the inventory proves a live need.

## Design Contract

### Package layout

Create `pi-package-references/` as an independent child repository with:

```text
src/contracts/v1/      # public types, validators, canonical error codes
src/runtime/v1.ts      # session-scoped registration and snapshot resolution
src/core/              # path validation, mount selection, bounded file reads
src/pi/register.ts     # TypeBox tool adapter and rendering
extensions/index.ts    # thin Pi entry point
fixtures/              # synthetic package roots and contract cases
tests/                 # unit, lifecycle, and packed-composition tests
evals/                 # opt-in tool-call behavioral cases
```

Use `@aefree/pi-capability-registry` as a normal runtime dependency. Export contracts and runtime helpers without Pi-resource side effects; only `extensions/index.ts` registers the canonical reader tool.

### Owner registration

Provide a helper that owner-package extensions call during `session_start` and release during `session_shutdown`. Each registration includes:

- contract version;
- package name and version verified against its own `package.json`;
- internal package root and registering source;
- one or more public mounts, each with a normalized public prefix, physical directory, and permitted text extensions.

Registrations are scoped to `ctx.sessionManager`, use fresh snapshots at read time, replace same-owner registrations atomically, and block a package name registered from multiple canonical roots as `package_ambiguous`. Owner paths and registrar source remain internal.

Initial mounts must be limited to the files actually intended for model-facing lazy loading. For the `/compound` integration, declare only the public prefix `references/compound/` mapped to its physical directory; do not expose the whole `references/` tree. Add any skill-owned reference/assets mount only after the inventory identifies its runtime consumer. Do not expose extension source, tests, manifests, arbitrary package files, or whole package roots.

### Reader behavior

Implement the production reader from the validated resource spike, not the legacy `cg_read_reference` implementation:

- require exact normalized POSIX-relative paths; reject empty, absolute, drive-qualified, UNC, NUL, backslash, repeated-separator, dot-segment, and escaping paths;
- choose the longest matching declared mount and reject non-public paths;
- use canonical package-root/mount/target containment checks, regular-file checks, no-follow opening where supported, post-open identity/containment revalidation, and bounded file-handle reads;
- permit only explicitly declared public text extensions;
- cap reads at 50 KiB and 2,000 lines before optional 1-indexed `offset`/`limit` slicing;
- return sanitized structured errors for missing, unavailable, non-public, unsupported, oversized, changed, escaping, ambiguous, and incompatible resources;
- throw sanitized adapter errors so Pi reports `isError: true`.

Use the canonical error-code set in the research spike. Never expose absolute paths, raw filesystem errors, or internal registrar metadata in agent-facing output.

### Installation and graceful degradation

`pi-package-references` is an independently installed Pi package, not a resource bundle hidden inside each owner package. Add it as a normal `pi-configurator` catalog resource package and as a catalog `dependencies` entry of each owner; existing transitive selection and settings transactions then compose it in the same configuration scope. An owner may take a normal code dependency on the side-effect-free registration helper, but npm installation alone is insufficient because it does not guarantee that the reader extension is configured and active.

The Pi configurator already previews, confirms, applies atomically, and rolls back the resulting dependency selection. Extend its diagnostics only to distinguish an absent install, disabled/filtered resource, incompatible install, and explicit exclusion; preserve filters and unrelated settings. A repair must remain a user-approved settings transaction, never silent startup mutation. Verify the repaired package/resource discovery after reload; do not claim direct live-tool availability unless Pi exposes that evidence.

Do not add a second reader implementation to `pi-workflow`. If `read_package_reference` is absent from an activated workflow's tools, the workflow must report the missing capability and avoid claiming that unread mandatory guidance was applied. The implementation plan must establish the exact user-facing degraded behavior after inspecting Pi's active-tool/resource composition behavior.

## Implementation Plan

### Phase 0 — Characterize the current gap and inventory consumers

1. Treat historical `cg_read_reference` and Plastic legacy-reference behavior only as non-runnable comparison evidence. Their retired contracts, maps, and payloads must not be copied, restored, redirected, or used as a fallback; current `/compound` behavior is owned by `pi-workflow`.
2. Produce the readiness-review JSON inventory named above. For every candidate path, first reconstruct the pre-refactor baseline and the current owner with child-repository Git history (including renames, deletions, and compatibility payload removal), then inventory every active prompt, skill, agent, and provider that still names it. Determine from its runtime path—not its post-refactor directory name—whether Pi already supplies a stable skill-relative location or whether a package-qualified read is required.
3. Classify each path as:
   - loaded primary prompt/skill content;
   - skill-relative asset/reference;
   - prompt-owned lazy reference;
   - selected-provider resource;
   - non-runtime documentation/test-only content.
4. Confirm exact initial owner packages and mounts from the provenance inventory. `pi-workflow` compound and the `pi-agents` reviewer references are candidate rows, not pre-classified outcomes. Include `pi-unity`, `pi-plastic`, or `pi-project-artifacts` only when a live non-compatibility consumer needs the reader.
5. Characterize the Pi configurator catalog dependency, profile, settings-transaction, scope-inheritance, filtering, confirmation, and rollback behavior. Use its existing `dependencies` field for the companion relationship; identify only the additional diagnostic/reload-discovery coverage required.
6. Capture active-tool behavior for a matching packed/current `pi-workflow` installation with and without a synthetic `pi-package-references` package, including normal interactive, print, and JSON/RPC error representation.
7. Write the explicit **go** decision: `pi-workflow` compound and `pi-agents` review-agent policy reads are the two first-wave consumers.

**Exit criteria:** The JSON inventory and go decision exist; each first-wave public path has one owner, narrow mount, live consumer, and test, and the catalog dependency route has a tested source of truth.

### Phase 1 — Build the shared reader package

1. After the Phase 0 go decision, scaffold `pi-package-references` with a private `0.1.0` manifest, package-local TypeScript build/test scripts, Pi extension entry point, README, changelog `## Unreleased`, license, and packed-file allowlist.
2. Implement v1 contracts for resource refs, registrations, mount declarations, read options/results, provenance, and all canonical failure codes.
3. Implement registry-backed session lifecycle registration, immutable snapshot resolution, conflict/ambiguity diagnostics, stale-token-safe unregistering, and side-effect-free public exports.
4. Implement the strict core reader and bounded decoder using the research prototype as behavioral specification. Separate filesystem/path logic from Pi/TypeBox rendering.
5. Register one `read_package_reference` tool with exact package name/path parameters and optional `offset`/`limit`; provide compact result rendering and sanitized thrown errors.
6. Add a small owner-side registration helper so owners do not duplicate manifest verification, package-root resolution, mount validation, or lifecycle bookkeeping.

**Exit criteria:** The reader passes unit and registry conformance tests without loading a Pi extension merely by importing contracts/core modules, and the synthetic packed composition validates the exact registration API before a real owner is changed.

### Phase 2 — Prove reader safety and installed-package composition

1. Convert every prototype assertion into package-owned deterministic tests: public/private boundaries, path normalization, longest mount selection, missing resources, unsupported extensions, offsets/limits, byte/line limits, duplicate roots, duplicate mounts, and no installation-root leakage.
2. Add symlink/junction and replacement-race fixtures for Windows and POSIX-compatible behavior; retain an explicit platform limitation only if direct testing cannot prove a guarantee.
3. Test owner-before-reader and reader-before-owner extension load order, separate session scopes, reload/shutdown, repeated cleanup, stale tokens, and incompatible contract catalogs.
4. Pack `pi-package-references` and one synthetic owner package into a neutral consumer at arbitrary installation paths. Test normal, missing-reader, missing-owner, filtered-owner, duplicate-owner, and omitted-resource cases in both load orders.
5. Confirm tool errors are Pi-native `isError: true` failures in text and JSON/RPC modes and contain no installation-root data.

**Exit criteria:** A packed neutral consumer can read only explicitly public mounted files deterministically, independent of installation location and registration order.

### Phase 3 — Integrate first-wave owner resources

1. Add `@aefree/pi-package-references` as the minimal code dependency needed for owner registration; keep resource extension installation/composition explicit rather than bundling or duplicating its Pi tool.
2. Register only `@aefree/pi-workflow`'s public `references/compound/` mount from the workflow extension lifecycle, using the owner helper and package-local manifest identity.
3. Update `prompts/compound.md` so an activated `/compound` treats `references/compound/guidance.md` and `references/compound/summary-template.md` as exact mandatory lazy reads through `read_package_reference` before the relevant discovery/capture decisions. Preserve the prompt as activation authority; references must not activate a workflow themselves.
4. Specify behavior when the reader is unavailable: disclose the missing required guidance capability and stop before a decision that depends on it; do not silently use project-cwd `read` paths or invent the reference contents.
5. Add deterministic prompt/tool-registration tests that verify the exact package-qualified refs, the owner mount, and the absence of a local duplicate reader.
6. Add an opt-in behavioral eval fixture that runs `/compound` with a recorder/stubbed `read_package_reference` tool. Require calls for both exact references before output that relies on their structure, and add a negative case for a quoted/non-executing template.
7. Register `pi-agents`' narrow `references/review/` mount and update the eight review agents to require the exact `@aefree/pi-agents` delivery-policy ref before applying that policy. Add a shared deterministic contract test plus an opt-in recorder eval; retain each agent's bounded tool allowlist and do not give it package-root filesystem access.

**Exit criteria:** Composed `pi-workflow` + `pi-agents` + `pi-package-references` installs prove the exact first-wave calls; missing-reader compositions report bounded gaps rather than pretending guidance was applied.

### Phase 4 — Add configurator companion-install healing

1. Add `@aefree/pi-package-references` as a catalog resource package and as the normal catalog dependency of `pi-workflow` and `pi-agents`; update affected profiles or rely on transitive selection as the chosen composition evidence.
2. Extend package-set diagnostics to classify dependency state as satisfied, missing, disabled/filtered, incompatible, duplicate, or explicitly excluded without changing the catalog schema.
3. Reuse the existing plan preview, explicit confirmation, settings transaction, idempotence, and rollback flow; add fixtures proving a dependency-only repair changes only the required companion configuration and preserves unrelated settings and filters.
4. Preserve user intent: a deliberately disabled or filtered companion remains blocked until the user selects the displayed repair action; never silently override it during startup or ordinary package discovery.
5. Verify the repaired configuration by reloading and rediscovering the reader package/resource inventory; return an actionable failure when the package/resource remains unavailable. Do not claim a live-tool check without runtime evidence.
6. Add fixture and integration coverage for global versus project scopes, inherited configuration, missing/corrupt install, disabled/filtered companion, incompatible version, duplicate entries, declined repair, successful repair, reload, and rollback on an interrupted repair.

**Exit criteria:** The configurator can safely compose approved first-wave owners with `pi-package-references` without duplicate entries, hidden settings changes, or overriding an explicit disable.

### Phase 5 — Migrate additional confirmed consumers

1. Apply the Phase 0 inventory to migrate only confirmed lazy reads in `pi-unity`, `pi-plastic`, and `pi-project-artifacts`; `pi-agents` is first-wave.
2. Prefer Pi-provided skill-relative asset resolution when it is sufficient; use `read_package_reference` only for prompt-owned or cross-package lazy content.
3. Register the narrowest mounts/extensions per owner and add package-local reference-call contract tests.
4. For selected provider resources, return typed package resource refs from provider contracts and have the consuming workflow read them through the canonical tool rather than embedding provider-specific paths.
5. Do not recreate the retired `cg_*` map. Any future legacy facade requires separate compatibility authorization and an exact map/provenance contract.

**Exit criteria:** Every migrated consumer has a package-local test and a packed-composition test; non-consumers retain no unnecessary reader dependency.

### Phase 6 — Documentation and release-ready validation

1. Document the package composition, owner registration recipe, public-path compatibility policy, error semantics, and missing-companion behavior in `pi-package-references/README.md`.
2. Update package-facing docs in migrated owners to identify `read_package_reference` as the only installed-package lazy-reference route; remove misleading statements that references are safely usable without a reader.
3. Update each affected changelog under `## Unreleased` without version bumps.
4. Run package-local typecheck/build/test, focused behavior tests, `npm pack --dry-run`, `git diff --check`, and sensitive-content scans from each changed package root.
5. Run the neutral packed-composition matrix once after all first-wave owners are integrated. Review tarball contents for every changed package.

## Acceptance Criteria

- One canonical `read_package_reference` tool serves independently installed owner packages; no owner recreates `cg_read_reference` or a local equivalent.
- `pi-workflow` `/compound` reads its exact guidance and template resources through package-qualified references before applying their instructions.
- The test suite can distinguish a real reader call from merely mentioning a path in prompt text.
- Public resource reads are bounded, package-relative, mount-restricted, installation-location independent, and do not disclose absolute paths.
- Duplicate package roots, incompatible contracts, missing owners/readers, non-public paths, traversal attempts, symlink/junction escapes, races, oversized files, and filtered/omitted resources produce explicit safe diagnostics.
- Contracts/core imports are side-effect-free; owner registrations are session-scoped and reload-safe; reader resolution is load-order independent.
- First-wave behavior works in packed neutral consumers on supported platforms and does not depend on the parent coordination workspace.
- The configurator previews and, after explicit approval, repairs missing/disabled/incompatible required companion installs in the correct scope without duplicates or unrelated configuration changes.
- Existing `/compound` activation, explicit-write, root-only, provenance, and non-nested delegation rules remain intact.
- No publication, push, version bump, legacy compatibility restoration, or external tracker mutation occurs.

## Risks and Mitigations

| Risk | Mitigation |
| --- | --- |
| A reader becomes a broad package-file exfiltration interface. | Explicit mounts, extension allowlists, strict canonical path validation, bounded reads, and sanitized output. |
| Installing owners without the reader leads to silent missed guidance. | Explicit companion documentation, capability-aware prompt behavior, and missing-reader integration tests. |
| A dependency auto-loads duplicate Pi resources. | Keep the reader independently installed, test duplicate/mixed composition, and register exactly one canonical tool. |
| Configurator repair overrides a deliberate user disable or mutates the wrong scope. | Require a visible classification and explicit repair confirmation; preserve scope, filters, and unrelated settings; test decline and rollback paths. |
| Every reference is routed through the reader unnecessarily. | Inventory first; preserve skill-relative assets and typed contracts where they already provide the needed behavior. |
| Windows reparse-point behavior differs from POSIX symlinks. | Exercise junction fixtures and document only verified guarantees. |

## Rollout

Use independent task branches per owned child package. Start with `pi-package-references`, then integrate `pi-workflow`; migrate further owners only after the inventory confirms a live lazy-read need. Commit and fast-forward integrate only validated local changes. Do not push, publish, or select release versions under this plan.
