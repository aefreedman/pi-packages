---
title: Pi Capability Registry Ownership and Lifecycle Spike
type: research
status: completed
completed: 2026-07-25
related_plan: docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md
prototype: docs/research/prototypes/pi-registry-lifecycle-spike.mjs
---
# Pi Capability Registry Ownership and Lifecycle Spike

## Questions

1. Which package should own registry mechanics and capability contracts?
2. Can separately loaded physical copies coordinate safely?
3. What happens across `session_start`, `session_shutdown`, and `/reload`?
4. How should registries avoid leaking providers across Pi runtimes or project contexts?
5. What lifecycle obligations belong to provider extensions, consumers, and SDK embedders?

## Decision

Use a **runtime-scoped, capability-specific registry**:

- Store a versioned registry root on `globalThis[Symbol.for(...)]` so physically separate module copies can rendezvous.
- Inside that root, store registry state in a `WeakMap` keyed by the current `ctx.sessionManager` object.
- Pass `ctx.sessionManager` explicitly to `register()`, `snapshot()`, and related APIs; never use an unscoped process-global provider list.
- Register provider definitions during `session_start` and unregister their token idempotently during `session_shutdown`.
- Resolve an immutable provider snapshot at tool/workflow execution time, not during consumer factory or `session_start` execution.
- Use Pi events only to announce successful changes; events do not replace snapshot reads.
- Keep provider callbacks process-safe: they receive fresh execution context and must not capture `ExtensionAPI`, `ExtensionContext`, session managers, project cwd, abort signals, UI handles, or other session-bound objects.

## Ownership Decision

### Generic registry kernel

Create a small code-only npm library, tentatively `@aefree/pi-capability-registry`.

It owns only:

- scoped registry storage;
- structural registration records;
- validation hooks;
- registration tokens and stale-token protection;
- immutable snapshots;
- owner/conflict rules;
- compatible-version catalog support;
- conformance-test helpers.

It must have:

- no `pi` manifest;
- no extensions, skills, prompts, themes, or commands;
- no import-time registration;
- no dependency on `@earendil-works/pi-coding-agent`;
- plain structural inputs so multiple physical copies remain interoperable.

This is infrastructure, not a universal provider framework. It does not define provider kinds, detection, precedence, or workflow semantics.

### Capability contracts

Each canonical capability package owns its own side-effect-free contract subpath:

```text
@aefree/pi-repo-search/contracts
@aefree/pi-project-artifacts/contracts
@aefree/pi-workflow/contracts
```

Those subpaths own:

- the capability-specific versioned symbol/catalog key;
- TypeScript types and runtime validators;
- provider/policy result schemas;
- selection semantics where applicable;
- helpers that adapt the generic registry kernel to that capability.

Importing a contract subpath must not load or register Pi resources.

Provider dependency direction is inward toward the contract owner:

```text
pi-unity   ─┬─> pi-repo-search/contracts
            ├─> pi-project-artifacts/contracts
            └─> pi-workflow/contracts

pi-plastic ─┬─> pi-repo-search/contracts
            └─> pi-workflow/contracts

pi-codecks ───> pi-workflow/contracts
```

Canonical capability packages never import provider packages. `pi-game-dev` consumes/contracts and contributes profile policy; it does not import canonical extension implementations.

Initially, provider packages may bundle the owning package dependency and import only its side-effect-free contract subpath. Pi does not auto-load nested dependency resources unless a package manifest explicitly references them. Packed-install tests must prove that this does not duplicate tools, commands, or skills. If bundling full capability packages becomes materially large or causes release-coupling problems, extract individual contract-only packages later; do not begin with one package per contract.

## Why the Registry Must Be Runtime-Scoped

An unscoped `globalThis` array is process-wide. Pi's SDK can create multiple loaders/sessions in one Node process, and those sessions may use different projects, settings, providers, or event buses. A process-global list can therefore expose one runtime's provider callback to another runtime.

The current `ctx.sessionManager` object is the suitable runtime scope key:

- every extension handler and tool execution in one session receives the same session manager object;
- the object persists across extension reload for that session;
- replacement sessions receive a different object after the old runtime's shutdown;
- separate SDK sessions remain isolated even when an embedder deliberately shares one event bus across loaders;
- a `WeakMap` does not keep abandoned sessions alive;
- physically separate registry module copies still reach the same global root and the same scope object.

`pi.events` is not a safe isolation key because SDK embedders may inject the same event bus into multiple loaders. Change notifications must include the runtime-scope object and listeners must ignore notifications for other scopes.

Recommended root shape:

```ts
interface RegistryRoot {
  contractVersion: 1;
  scopes: WeakMap<object, ScopedRegistryState>;
}
```

The root itself is versioned and validated before use. Each capability uses a distinct `Symbol.for(...)` key such as:

```text
@aefree/pi-repo-search/policies/v1
@aefree/pi-project-artifacts/profiles/v1
@aefree/pi-workflow/providers/v1
```

## Prototype

Reproduction:

```bash
node docs/research/prototypes/pi-registry-lifecycle-spike.mjs
```

The prototype:

- resolves the installed Pi SDK;
- creates temporary provider and consumer package roots;
- gives each package a physically separate copy of the registry module;
- loads them through `DefaultResourceLoader` and `createAgentSession`;
- binds extension lifecycle events;
- runs both provider→consumer and consumer→provider load orders;
- reloads the same session;
- checks stale-token behavior;
- checks event-listener cleanup;
- creates two project runtimes with distinct session-manager scopes while deliberately sharing one event bus;
- verifies that bare `AgentSession.dispose()` does not emit shutdown cleanup;
- removes all temporary files in `finally`.

Observed output:

```json
{
  "ok": true,
  "results": [
    {
      "order": ["provider", "consumer"],
      "generations": [2],
      "shutdownRemoved": true,
      "consumerStartVisibility": [1, 1],
      "notifications": 2
    },
    {
      "order": ["consumer", "provider"],
      "generations": [2],
      "shutdownRemoved": true,
      "consumerStartVisibility": [0, 0],
      "notifications": 3
    }
  ],
  "crossProjectIsolation": {
    "isolated": true,
    "projectAGeneration": 1,
    "projectBGeneration": 2
  },
  "bareDisposeSemantics": {
    "registrationsAfterBareDispose": 1
  }
}
```

## Findings

### Separate physical copies can coordinate

The provider and consumer imported different physical `registry.mjs` files. Both reached the same versioned global root and runtime scope, proving that registry identity does not require a shared Node module instance.

This supports separately installed Pi packages and nested bundled contract copies, provided the state shape remains structurally compatible.

### Consumer startup visibility is load-order dependent

When the provider's `session_start` handler ran first, the consumer observed one provider during its own `session_start`. With reverse extension order, it observed zero.

After all startup handlers completed, execution-time snapshots observed exactly one provider in both orders.

Therefore:

- consumers must not freeze provider availability during their factory or `session_start` handler;
- tools and workflows must query the registry at execution time;
- startup diagnostics may be advisory only unless deferred until all startup handlers finish;
- notification events cannot compensate for missed earlier announcements because they have no replay.

### Reload ordering is safe with token cleanup

Pi's `AgentSession.reload()` performs:

1. old runtime `session_shutdown` with reason `reload`;
2. settings/resource reload and extension re-instantiation;
3. new runtime `session_start` with reason `reload`.

The prototype observed:

- generation 1 removed successfully during shutdown;
- generation 2 registered after reload;
- exactly one current record;
- a generation-1 token could not unregister generation 2;
- exactly one consumer event listener remained after reload.

### Event-bus subscriptions require explicit cleanup

`pi.events.on()` registers against the loader's persistent event bus. Reloading extensions does not itself clear those listeners. Consumers and providers that subscribe directly must retain the returned unsubscribe function and call it idempotently during `session_shutdown`.

Change events remain notifications only. Emit them only after a successful mutation, include the session-manager scope object, and ignore notifications for other scopes. A consumer loaded after a registration misses that event and must read a current snapshot. The prototype verifies that repeated shutdown does not emit a second unregister notification.

### Separate runtime scopes isolate projects

Two sessions using distinct session-manager objects but the same injected event bus saw only their own scoped registration. Shutting down project A removed A's provider without affecting project B.

This is stronger than owner-key replacement or event-bus scoping and avoids cross-project callback leakage in SDK applications that share an event bus.

### `AgentSession.dispose()` is not a shutdown event

Installed Pi source shows that `AgentSession.dispose()` invalidates the extension runner and disconnects listeners but does not emit `session_shutdown`. Built-in interactive, print, RPC, replacement, and reload flows emit shutdown explicitly before teardown.

Implications:

- Pi package extensions should still clean up on `session_shutdown` because normal Pi modes provide it;
- SDK embedders that manually create sessions must use the runtime/mode lifecycle or explicitly arrange shutdown before `dispose()` when extension cleanup matters;
- session-scoped WeakMap storage prevents an omitted shutdown from contaminating other session scopes and permits garbage collection once the abandoned session is unreachable;
- provider callbacks must not own external resources; those remain session-owned and independently cleaned up.

## Contract Requirements

A production registration token should contain or close over:

- registry symbol/version identity;
- session-manager scope identity;
- owner key;
- monotonically increasing nonce.

Production behavior must include:

- session-manager scope required for all operations;
- plain structural records;
- eager validation;
- immutable snapshots and owner metadata;
- atomic same-owner replacement within one runtime scope;
- cross-owner provider-ID conflict diagnostics;
- stale-token protection;
- idempotent unregister;
- capability-specific version catalog so a v1 consumer can distinguish “missing” from “only incompatible versions registered”;
- no captured Pi/session context in provider callbacks;
- conformance tests with multiple physical module copies.

## Required Tests

### Generic kernel

- two physical module copies, same contract version;
- incompatible root shape;
- independent session-manager scopes, including two loaders sharing one event bus;
- same-owner replacement;
- cross-owner ID conflict;
- stale token and repeated unregister;
- immutable snapshots;
- scope garbage-collection test where practical using `WeakRef`/`FinalizationRegistry` as non-blocking evidence.

### Capability contracts

- runtime record validation;
- no match, one match, ambiguity, override, tie, and detector errors;
- compatible and incompatible contract versions;
- callback receives current execution context;
- callback has no session-bound closure requirement.

### Pi integration

- provider and consumer in both extension orders;
- reload and session replacement;
- event subscription cleanup;
- two project runtimes in one process;
- packed direct installs with bundled contract copies;
- exact tool/command `sourceInfo` and effective execution provenance;
- SDK disposal caveat documented and tested in the integration harness.

## Sources

- Installed Pi `docs/extensions.md`: long-lived resources, lifecycle overview, `session_start`, `session_shutdown`, session replacement, `ctx.reload()`, `pi.events`, and source provenance.
- Installed Pi `docs/packages.md`: separate module roots, bundled dependencies, package filtering, and package identity.
- Installed Pi `docs/sdk.md`: `DefaultResourceLoader`, `createAgentSession`, extension binding, runtime replacement, and `dispose()` surface.
- Installed Pi `dist/core/agent-session.js`: reload sequence and `dispose()` implementation.
- Installed Pi `dist/core/resource-loader.js`: persistent loader/event-bus reload behavior.
- Installed Pi `dist/core/extensions/loader.js`: extension module/factory recreation.
- `pi-subagents/registry.ts`: existing unscoped `Symbol.for(...)` registry precedent.
- `docs/research/prototypes/pi-registry-lifecycle-spike.mjs`: executable spike and assertions.

## Plan Consequences

The decomposition plan should now treat the first two research gates as resolved:

- registry mechanics have a code-only owner;
- capability schemas remain owned by canonical capability packages;
- registry state is session-scoped by `ctx.sessionManager`, not process-global or event-bus-global;
- execution-time snapshots are mandatory;
- provider callbacks are context-injected and session-agnostic;
- event subscriptions require shutdown cleanup;
- packed-install tests must include multiple physical contract copies;
- SDK lifecycle documentation must distinguish shutdown from bare `dispose()`.
