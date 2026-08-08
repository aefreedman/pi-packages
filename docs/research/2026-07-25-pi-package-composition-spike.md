---
title: Pi Package Composition Research Spike
type: research
status: completed
completed: 2026-07-25
related_plan: docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md
---
# Pi Package Composition Research Spike

## Research Question

How should independently published `pi-workflow`, `pi-game-dev`, `pi-repo-search`, `pi-project-artifacts`, and domain provider packages compose capabilities without duplicated resources, load-order-dependent behavior, or direct package coupling?

## Conclusion

Use **explicit co-installation plus narrow, versioned, runtime-scoped `globalThis[Symbol.for(...)]` registries** for runtime provider composition.

- Keep `pi-game-dev` profile-only; do not bundle or re-export the other Pi packages initially.
- Let canonical tool/resource packages register their own Pi surfaces.
- Use capability-specific registries for runtime policies and providers.
- Use `pi.events` only for change notifications, not as the authoritative registry or request/response channel.
- Use direct npm imports only for code-only libraries and contracts that do not register Pi resources.
- Resolve registry snapshots at tool/command execution time rather than once at module import.
- Validate the architecture with packed tarballs in a neutral consumer and both extension load orders.

This resolves the main composition question sufficiently to refine the decomposition plan. The registry ownership/lifecycle prototype is recorded in `docs/research/2026-07-25-pi-registry-ownership-lifecycle-spike.md`; packed-install validation remains an implementation prerequisite.

## Pi Package Constraints

### Separate module roots

Pi documentation states that separately installed Pi packages have separate module roots and do not share modules. Another Pi package can be bundled into a tarball through `dependencies`, `bundledDependencies`, and explicit `node_modules/...` resource paths, but that creates an aggregate distribution rather than independent runtime discovery.

Consequences:

- a module-local singleton or exported `Map` cannot coordinate independently installed packages;
- direct provider imports either fail or require bundling the provider;
- `instanceof` and constructor identity are unsafe across separately loaded copies;
- registry records must be plain structural values and functions.

Evidence: installed Pi `docs/packages.md:159-185`.

### Collision behavior

Pi does not merge same-named resources semantically:

- extension tools use the first registration for a name;
- duplicate extension commands remain available with numeric suffixes such as `:1` and `:2`;
- duplicate skills warn and keep the first discovered skill;
- package deduplication applies to the same configured package identity, not to a child package nested inside an aggregate and separately installed directly.

Consequences:

- aggregate-plus-child installation can become load-order dependent;
- compatibility tools must not duplicate canonical tools under the same name;
- canonical ownership and supported install combinations must be explicit.

Evidence: installed Pi `dist/core/extensions/runner.js:278-297`; `docs/extensions.md:1493-1555`; `docs/skills.md:180-190`; `docs/packages.md:220-229`.

### Source provenance

Pi exposes `sourceInfo` for tools and commands and documents it as the canonical ownership/provenance field. Local Codecks dynamic-tool loading already uses exact source provenance to avoid mutating foreign tools that happen to share a name.

Composition tests should assert source provenance, not only names.

Evidence: installed Pi `docs/extensions.md:1526-1555`; `pi-codecks/src/codecks-tool-loading.ts:81-128`; `pi-codecks/tests/codecks-dynamic-tool-loading.test.ts:159-190`.

## Evaluated Patterns

### Pattern A: Explicit co-installation plus versioned global registries

**Decision: use.**

Each package is installed independently and owns its own Pi resources. Packages that contribute runtime behavior append validated records to a capability-specific registry rooted on `globalThis` using `Symbol.for(...)` and scoped through a `WeakMap` keyed by the current `ctx.sessionManager` object.

The existing package-agent integration demonstrates the basic mechanism: `pi-agents` and `pi-compound-game-dev` register agent directories in a symbol-keyed global registry consumed by `pi-subagents` despite separate extension packages.

Evidence: `pi-subagents/registry.ts:1-84`; `pi-agents/extensions/register-subagents.ts:1-89`; `pi-subagents/EXPLAINER.md:105-132`.

Required improvements over the current agent-directory registry:

- include contract version in the symbol name;
- validate every provider record;
- record owner package name, package version, package root, and registration source;
- return a unique registration token;
- replace registrations from the same owner/root atomically;
- unregister only when the token matches;
- require the runtime scope object for registration and snapshots;
- remove stale registrations and event listeners on session shutdown/reload;
- reject or quarantine incompatible contract versions;
- return immutable snapshots to consumers;
- resolve snapshots at execution time.

Suggested symbols:

```text
@aefree/pi-repo-search/policies/v1
@aefree/pi-project-artifacts/profiles/v1
@aefree/pi-workflow/providers/v1
@aefree/pi-package-references/catalog/v1  # only if post-co-location demand justifies extraction
```

### Pattern B: Pi event bus as the registry

**Decision: do not use as authoritative state.**

`pi.events` is a shared in-process event bus and is useful for notifications. Its implementation wraps an `EventEmitter`: `emit()` returns no provider result, handlers execute asynchronously, and handler failures are logged rather than propagated.

Problems for provider registration:

- announcements have no replay for late consumers;
- there is no aggregate response or acknowledgement;
- registration failure cannot be made transactional;
- startup ordering can lose announcements;
- current state cannot be queried without a separate store.

Use events only after a registry mutation, for example:

```text
repo-search:policies-changed
artifact:profiles-changed
workflow:providers-changed
```

Consumers should re-read the registry after receiving the event.

Evidence: installed Pi `docs/extensions.md:1672-1678`; `dist/core/event-bus.js:1-21`; `examples/extensions/event-bus.ts:1-42`.

### Pattern C: Bundled aggregate package

**Decision: defer; do not use for initial `pi-game-dev`.**

Pi supports a package that bundles other Pi packages and explicitly loads their `node_modules/...` resources. This is appropriate only when the aggregate is the sole supported install surface.

Risks for this decomposition:

- separately installing a child and the aggregate loads distinct copies;
- tools become first-registration-wins;
- commands gain numeric suffixes;
- skills shadow one another;
- nested resources have aggregate provenance rather than a direct child install identity;
- releases become tightly coupled.

If a one-install convenience distribution becomes necessary, create a distinct package such as `@aefree/pi-game-dev-suite`. Document “suite or individual packages, never both” and test the unsupported mixed case with an explicit diagnostic.

Evidence: installed Pi `docs/packages.md:169-185,220-229`.

### Pattern D: Direct package imports

**Decision: use only for code-only dependencies.**

Direct dependencies are suitable for:

- TypeScript types and schemas;
- provider record validation;
- pure parsing/search/indexing libraries;
- conformance test helpers;
- code that does not register Pi extensions, skills, prompts, or themes.

They are not a provider-discovery mechanism. `pi-workflow` must not import `pi-unity`, `pi-plastic`, `pi-codecks`, or `pi-game-dev` at runtime.

## Recommended Package Composition

### `@aefree/pi-repo-search`

- Own the canonical bounded search tool and pure search core.
- Own the `policies/v1` registry contract.
- Query applicable policy snapshots for each search execution.
- Do not import Unity or Plastic.
- `pi-unity` and `pi-plastic` register policies independently.

### `@aefree/pi-project-artifacts`

- Own artifact indexing, file-todo lifecycle, project root containment, and artifact profile registration.
- Own the `profiles/v1` registry only; it does not own installed-package resource lookup.
- `pi-unity` registers the Unity solution profile.

### Deferred `@aefree/pi-package-references`

- References remain with their owning packages and first use co-location or skill-relative assets.
- Extract shared catalog/reader mechanics only if multiple independent packages still need lazy discovery after ownership moves.
- Treat catalogs as agent guidance and token-efficiency infrastructure, not filesystem access control.

### `@aefree/pi-workflow`

- Own provider-neutral orchestration.
- Own the `providers/v1` registry contract.
- Resolve providers at workflow execution time.
- Select exactly one applicable VCS provider.
- Permit orthogonal engine, tracker, validation, and artifact providers.
- Do not import provider packages.

### `@aefree/pi-game-dev`

- Remain a profile package installed alongside canonical packages.
- Own game-specific policy, agents, and command compatibility aliases.
- Register game-specific workflow providers rather than importing canonical implementations.
- Report explicit missing/incompatible package diagnostics.
- Do not re-export child extensions, skills, or prompts.

### Domain packages

- `pi-unity` registers Unity search policy, artifact profile, and workflow provider.
- `pi-plastic` registers Plastic search policy and VCS provider.
- `pi-codecks` registers tracker/changelog capabilities when needed.
- `pi-agents` continues registering package-owned agents through the existing subagent registry contract.

## Registry Contract Requirements

A minimum provider record should include:

```ts
interface ProviderRegistration<T> {
  contractVersion: 1;
  id: string;
  kind: string;
  owner: {
    packageName: string;
    packageVersion: string;
    packageRoot: string;
    registeredBy: string;
  };
  priority?: number;
  capability: T;
}
```

The registry API should provide:

```ts
register(runtimeScope, record): RegistrationToken
unregister(token): boolean
snapshot(runtimeScope): readonly ProviderRegistration[]
validate(record): ValidationResult
```

Rules:

- identifiers are unique within one owner and capability registry;
- duplicate same-owner registrations replace atomically;
- different owners using the same provider ID produce a diagnostic rather than silent precedence;
- an old token cannot unregister a newer replacement;
- provider callbacks receive explicit context and must not capture Pi or session-bound state;
- separate session-manager scopes cannot observe one another's registrations, even when loaders share one event bus;
- mutations emit an optional change event after successful commit;
- consumers never mutate registry-owned records.

## Resource Composition

Static Pi resources and runtime providers need different handling.

- Each package's own prompts and skills are loaded through its manifest.
- Skills should keep their references inside their owning skill directory whenever possible.
- Inventory cross-package prompt reads after co-location; do not assume a shared reader remains necessary.
- If multiple independent consumers remain, `@aefree/pi-package-references` may own catalog/reader mechanics; `pi-project-artifacts` does not own installed-package lookup.
- `pi-game-dev` compatibility prompts should fail explicitly when a required owning package/resource is absent.

Do not copy references between packages merely to avoid cross-package lookup; copied policy would recreate the current maintenance problem.

## Validation Strategy

### Contract tests

For each registry:

- provider before consumer;
- consumer before provider;
- duplicate owner/root registration;
- conflicting provider ID from another owner;
- incompatible contract version;
- reload and unregister;
- stale token unregister;
- provider callback failure;
- immutable snapshot behavior.

### Packed-install matrix

For every package:

1. run `npm pack --dry-run` and review contents;
2. pack to a temporary archive directory;
3. install tarballs into a neutral temporary consumer with no sibling source paths;
4. launch isolated Pi JSON/RPC sessions against packed resources;
5. assert exact tools, commands, skills, providers, and `sourceInfo` provenance;
6. repeat with forward and reverse package order;
7. repeat with each optional provider absent;
8. test global/project duplicate package placement;
9. verify explicit diagnostics for unsupported duplicate copies;
10. clean temporary data in `finally`.

The existing Codecks packed-tarball smoke test is a useful starting pattern for neutral installation and cleanup. Evidence: `pi-codecks/scripts/packed-tarball-smoke.mjs:1-62`.

### Aggregate safety test

Even though an aggregate is not planned initially, add a fixture proving that a nested child plus direct child would collide. This guards against introducing an untested convenience bundle later.

## Decisions Applied to the Decomposition Plan

- `pi-game-dev` is profile-only, not an aggregate installer.
- Packages are explicitly co-installed.
- Versioned `Symbol.for(...)` registry roots scoped by the current session-manager object are authoritative for runtime composition.
- `pi.events` provides notifications only.
- Direct imports are limited to code-only libraries/contracts.
- Provider snapshots are resolved at execution time.
- Clean packed-install and reversed-load-order tests are required before extraction is considered complete.
- A separate convenience suite package is deferred.

## Registry Ownership and Lifecycle Follow-up

The follow-up spike resolved registry ownership and lifecycle in `docs/research/2026-07-25-pi-registry-ownership-lifecycle-spike.md`:

- a small code-only `@aefree/pi-capability-registry` package owns generic scoped registry mechanics;
- canonical capability packages own side-effect-free contract subpaths;
- provider packages depend inward on those contracts;
- registry state is scoped by `ctx.sessionManager` through a global `WeakMap`;
- providers register on `session_start` and unregister on `session_shutdown`;
- execution-time snapshots are mandatory;
- bare SDK `AgentSession.dispose()` is not equivalent to `session_shutdown`.

The package-resource follow-up in `docs/research/2026-07-25-pi-package-resource-ownership-spike.md` validated one safe shared-reader design. The package boundary was subsequently deferred: co-locate first, then extract `pi-package-references` only if multiple independent lazy-read consumers remain.

Remaining questions:

- how user-visible diagnostics should identify missing and incompatible provider packages;
- whether packed provider packages can bundle contract-owner dependencies without unacceptable size or release coupling.
