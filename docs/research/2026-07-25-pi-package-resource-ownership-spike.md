---
title: Package Resource Ownership and Cross-Package Read Inventory
kind: research
status: option-research
completed: 2026-07-25
workspace: pi-packages
related_plan: docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md
prototype: docs/research/prototypes/pi-package-resource-spike.mjs
---
# Package Resource Ownership and Cross-Package Read Inventory

## Question

After splitting `pi-compound-game-dev`, which installed-package resource reads remain unavoidable, which files must move together, and which package should own package-qualified resource resolution?

## Revised Decision

Do not create a resource package during initial decomposition. Co-locate references with their prompt, skill, agent, or capability owner, and then inventory the remaining lazy/cross-package reads. Newer models retain ordinary filesystem access; this mechanism exists for deterministic discovery and token-efficient reading, not access control.

If multiple independently installable packages still need shared discovery after co-location, this spike's mechanics may be extracted as **`@aefree/pi-package-references`** with catalog semantics. It would own only catalog/reader mechanics, never reference content. Otherwise the minimal locator remains with its actual consumer.

## Previously Researched Option

The validated option was a small infrastructure Pi package named **`@aefree/pi-package-resources`**.

It owns:

- a versioned, side-effect-free package-resource contract;
- session-scoped public-resource registrations built on `@aefree/pi-capability-registry`;
- canonical path containment and bounded text reads;
- one canonical `read_package_resource` Pi tool;
- structured resource provenance and error codes;
- registrar and conformance-test helpers.

Do not place installed-package lookup in `pi-project-artifacts`. Installed package resources are immutable package-owned inputs; project artifacts are mutable workspace-owned Markdown with roots, indexing, locks, and persistence. Coupling the two would force workflow, Unity, and agent packages to initialize an unrelated artifact subsystem merely to read public package guidance.

Avoid one reader tool per package. If a shared catalog is eventually justified, catalog only intended references so agents can recognize relevant material without broad search. This is a discovery convention, not a restriction on ordinary filesystem tools.

## Previously Proposed Dependency Direction

The following graph documents the validated shared-reader option; it is not part of the approved initial DAG.

```text
@aefree/pi-capability-registry
              ^
              |
@aefree/pi-package-resources
       ^         ^
       |         |
resource owners  resource consumers
(pi-workflow, pi-game-dev, pi-unity,
 pi-project-artifacts, provider packages)
```

Canonical capability packages may import the side-effect-free contract subpath:

```text
@aefree/pi-package-resources/contracts
```

Resource-owner extensions call an explicit registrar helper during extension setup. Importing the contract or helper must not register Pi resources by itself.

`pi-game-dev` remains profile-only: it may own compatibility mappings and game-specific resources but must not copy canonical child-package text.

## Current Inventory

The current package contains:

- 12 prompt templates;
- 58 files under `references/`;
- 14 subagent definitions;
- 17 skill files/assets;
- more than 200 textual prompt/agent/skill references to `references/`, `prompts/`, or `skills/` paths.

Only four implementation areas read files at runtime outside tests:

| Current path | What it reads | Classification | Future owner |
|---|---|---|---|
| `extensions/read-reference.ts` | Any allowlisted text extension beneath the whole installed package root | Installed-package reference read | Co-locate references first; retain `cg_read_reference` as a mapped compatibility facade in `pi-game-dev`; extract a shared catalog only if multiple consumers remain |
| `extensions/register-subagents.ts` | Its own `package.json` and `agents/` directory | Package metadata for agent discovery | Agent owner plus `pi-subagents`; not package-resource lookup |
| `extensions/artifact-search.ts` | Project Markdown and generated artifact index | Mutable project artifact read | `pi-project-artifacts`; not package-resource lookup |
| `scripts/migrate-unity-docs-schema.ts` | User-selected project solutions/mapping files | Project artifact migration | `pi-unity`; not package-resource lookup |

Tests using `new URL(..., import.meta.url)` are package-local validation and should remain with their owning package. They are not runtime cross-package reads.

Pi already discovers declared prompts and skills from each package. Their primary files do not require the new reader. The unresolved case is lazy secondary content named inside prompts, agents, and compatibility workflows: Pi file tools resolve relative to project cwd, not the installed package that authored the instruction.

## Resource Ownership Map

Move each canonical prompt with its same-domain references whenever possible.

| Current resource cluster | Canonical owner | Read policy after split |
|---|---|---|
| `prompts/cg-plan.md`, planning templates, formatting, SpecFlow, research routing | `pi-workflow` | Same-package public resources through `read_package_resource` |
| `prompts/cg-work.md`, `cg-review.md`, `cg-triage.md`, `cg-changelog.md`, loop orchestration, provider-neutral references | `pi-workflow` | Same-package public resources |
| Artifact root/path contracts, file-todo templates and mechanics | `pi-project-artifacts` | Prefer typed artifact tools/contracts; package resources only for its own explanatory guidance |
| Unity repository research, Unity review/testing, Unity YAML assets, solved-problem schema/category references, migration prompt | `pi-unity` | Unity-owned public resources and skill-relative assets |
| Game/player/editor/content evidence guidance and game-specific compatibility prompts | `pi-game-dev` | Game-profile public resources |
| Plastic work/review/changelog guidance | `pi-plastic` | Selected provider returns `PackageResourceRefV1` values |
| Git work/review/history guidance | `pi-workflow` | Ordinary Git guidance; GitHub-host-specific behavior remains a distinct optional integration concern |
| Codecks changelog/tracker guidance | `pi-codecks` | Tracker provider resources |
| Generic agent definitions | `pi-agents` | Agent-local references or package-qualified resources |
| Game-specific research/review agents | `pi-game-dev` | Profile-local or selected provider resources |
| Agent discovery registry | `pi-subagents` | Existing agent-directory composition contract; separate from text-resource lookup |

### Move-together rule

A prompt and its matching `references/<prompt-name>/**` subtree move together unless the referenced behavior belongs to a provider or another canonical capability. Shared files are not automatically shared ownership: split `_shared/` by actual responsibility.

Examples:

- research routing and subagent execution profiles move with `pi-workflow`;
- artifact root resolution becomes a `pi-project-artifacts` code/tool contract rather than a static policy file repeatedly loaded across packages;
- Unity review/research guidance moves to `pi-unity`;
- conventional commit guidance can remain workflow-owned;
- Plastic-specific operations move to `pi-plastic`.

## Unavoidable Package-Qualified Reads

After co-location and contract extraction, only these categories should remain:

1. **Prompt-owned lazy references.** A prompt loaded from an installed package must lazily retrieve its own secondary text without treating project cwd as package cwd.
2. **Selected provider resources.** `pi-workflow` receives public resource refs from the selected VCS/tracker/engine provider.
3. **Conditional additive-provider guidance.** Generic agents may load Unity or other domain guidance only when the corresponding provider is active.
4. **Compatibility routing.** `cg_read_reference(path)` maps legacy paths to explicit canonical `{ packageName, path }` refs during migration.

Static cross-package text is a fallback, not the default architecture. Behavioral policy, artifact-root resolution, provider arbitration, readiness, and authorization should cross package boundaries as typed code/tool contracts rather than Markdown reads.

## Public Resource Contract

```ts
interface PackageResourceRefV1 {
  packageName: string;
  path: string; // normalized POSIX-relative public path
}

interface PackageResourceRegistrationV1 {
  contractVersion: 1;
  owner: {
    packageName: string;
    packageVersion: string;
    packageRoot: string;   // internal only
    registeredBy: string;  // internal source provenance; never agent-facing
  };
  publicMounts: readonly {
    prefix: string;
    directory: string;
    extensions: readonly string[];
  }[];
}

interface PackageResourceReadOptionsV1 {
  offset?: number; // 1-indexed
  limit?: number;
}

interface PackageResourceReadResultV1 {
  ref: PackageResourceRefV1;
  text: string;
  lines: number;
  totalLines: number;
  provenance: {
    packageName: string;
    packageVersion: string;
    publicMount: string;
  };
}
```

The public result never exposes an absolute installation path. Package roots remain internal registry metadata.

### Registration lifecycle

- register public mounts on `session_start` using `ctx.sessionManager` scope;
- unregister idempotently on `session_shutdown`;
- resolve a fresh immutable snapshot during tool execution;
- atomically replace the same package/root owner with stale-token protection;
- reject incompatible contract versions;
- treat one package name at multiple active roots as `package_ambiguous` rather than using load order;
- keep event-bus notifications advisory and scope-filtered, matching the registry lifecycle decision.

### Public mounts

Registrations expose declared mounts, not entire package roots. For example:

```ts
{
  prefix: "references/",
  directory: "references",
  extensions: [".md", ".yaml", ".json"]
}
```

Unlisted extensions, scripts, package metadata, tests, and extension source remain private even though they are present in the tarball. A public resource path is a versioned package API: moving or removing one requires compatibility treatment.

## Path and Read Safety

The reader must:

- accept one exact normalized POSIX-relative spelling only, rejecting repeated separators, `.` segments, and normalized aliases;
- reject empty, absolute, drive-qualified, UNC, NUL, backslash, and escaping paths;
- canonicalize package root, public mount, and target with `realpath`;
- require the canonical target to remain inside both the declared mount and package root;
- require a regular file and an explicitly public text extension;
- open with no-follow semantics where available, then revalidate opened-file identity and containment against the file handle;
- read at most 50 KB plus one sentinel byte through bounded file-handle reads, rejecting growth beyond the cap;
- cap decoded text at 2,000 lines before offset/limit slicing;
- distinguish missing, unavailable, non-public, unsupported, oversized, escaping, ambiguous, and incompatible cases;
- omit installation roots and raw filesystem errors from agent-facing output.

Installed packages already execute trusted code, so this is defense against accidental exposure and malformed composition, not a sandbox against a malicious package. Production implementation must retain pre-open canonicalization, no-follow where supported, post-open identity/containment checks, and bounded handle reads. Platform-specific review remains required for Windows reparse points and any stronger adversarial-concurrency guarantee.

## Error Contract

Canonical codes:

```text
package_missing
package_ambiguous
package_identity_mismatch
incompatible_contract
invalid_resource_path
resource_not_public
resource_missing
resource_unavailable
resource_not_file
unsupported_extension
resource_too_large
resource_escape
resource_changed
duplicate_public_mount
legacy_resource_unmapped
```

The Pi tool adapter should throw a sanitized error so Pi reports `isError: true`. It should not return an ordinary tool result with an embedded `isError` field as the current compatibility reader does.

## Compatibility Facade

`cg_read_reference` remains temporarily owned by `pi-game-dev` with its existing parameter shape and argument normalization. Its facade-only adapter continues trimming whitespace, stripping leading `@`, and converting backslashes before exact map lookup; the canonical reader remains strict. It delegates to `read_package_resource` through an explicit, version-controlled legacy mapping table:

```ts
legacy path -> { packageName, canonical public path }
```

It must not:

- search installed package roots;
- guess among package names;
- silently fall back to copied `pi-game-dev` text;
- route by registration order;
- expose new canonical resources that never existed under the legacy path.

Missing companions produce a package-qualified diagnostic. Every mapping has an owner, introduction version, and removal criterion.

## Prototype

`docs/research/prototypes/pi-package-resource-spike.mjs` creates independent temporary package roots and verifies 23 cases:

- manifest-backed package identity;
- explicit public mounts;
- package-qualified reads and line slicing;
- registration-order independence;
- no installation-root disclosure;
- missing package and resource distinctions;
- private extension-source rejection;
- traversal, drive, backslash, repeated-separator, dot-segment, and normalized-alias rejection;
- duplicate package-root ambiguity and duplicate public-mount rejection;
- canonical symlink/junction escape rejection plus synchronized pre-open parent-junction replacement detection;
- bounded byte-limit enforcement even when an opened file grows after its initial stat;
- no internal registrar/install-path provenance disclosure;
- explicit legacy-path routing across workflow and Unity owners, including accepted legacy `@`/backslash normalization;
- unmapped legacy-path failure.

Observed output:

```json
{
  "ok": true,
  "cases": 23,
  "publicRead": "@fixture/pi-workflow:references/workflow/plan.md",
  "installRootDisclosed": false,
  "symlinkEscape": "blocked",
  "duplicatePackage": "ambiguous",
  "legacyRouting": "explicit-map"
}
```

Run with:

```bash
node docs/research/prototypes/pi-package-resource-spike.mjs
```

## Required Validation

### Contract and path tests

- all canonical error codes;
- public/private mount boundaries;
- longest-prefix mount selection and duplicate-prefix rejection;
- extension and regular-file validation;
- offset/limit, 50 KB, and 2,000-line boundaries;
- symlink and junction escape fixtures;
- Windows drive/case and UNC fixtures;
- sanitized errors and absent absolute paths;
- exact legacy mapping coverage after facade-only legacy normalization.

### Registry/lifecycle tests

- provider-before-consumer and reverse load order;
- separate physical contract copies;
- separate session-manager scopes sharing one event bus;
- reload, repeated shutdown, stale token, and listener cleanup;
- duplicate package names at distinct roots;
- incompatible contract catalog.

### Packed Pi integration tests

- neutral tarballs installed into arbitrary directories in both load orders;
- resource owner absent;
- canonical reader absent;
- owner registrar disabled or filtered;
- declared resource omitted from tarball;
- global/project duplicate package placement;
- if extracted, canonical tool `sourceInfo` owned by `pi-package-references`;
- read-result provenance owned by the target package;
- human and JSON/RPC error parity;
- no initialization of project artifact roots or indexes.

## Consequences

Benefits:

- package resources have one explicit public boundary;
- independent packages do not depend on project-artifact machinery;
- provider resources remain attributable to their real owner;
- compatibility routing is deterministic and removable;
- package internals and installation paths remain private;
- reader behavior is independently testable.

Costs:

- one additional explicitly installed infrastructure package;
- each resource owner needs a thin registrar;
- public resource paths become versioned API;
- mixed/duplicate installations require blocking diagnostics;
- packed installation tests must include the reader and owner packages.

These costs are smaller than duplicating readers, copying references into `pi-game-dev`, or turning `pi-project-artifacts` into a general installed-package service locator.

## Evidence

- `pi-compound-game-dev/extensions/read-reference.ts` — current unrestricted package-root text reader and lexical containment.
- `pi-compound-game-dev/extensions/register-subagents.ts` — package-root/agent metadata registration, a separate agent-discovery concern.
- `pi-compound-game-dev/package.json` — Pi-owned extensions, skills, and prompts.
- `pi-compound-game-dev/prompts/*.md` — package-relative lazy reference loading through `cg_read_reference`.
- `pi-compound-game-dev/references/**` — workflow, artifact, Unity, VCS, tracker, and game-profile resource clusters.
- `pi-compound-game-dev/agents/**` — direct shared Unity and VCS reference dependencies.
- `pi-compound-game-dev/skills/file-todos/**`; `skills/unity-docs/**` — skill-relative assets plus current shared-reference dependencies.
- Installed Pi `docs/packages.md`, `docs/prompt-templates.md`, and `docs/skills.md` — package resource discovery and skill-relative resource behavior.
- `docs/research/prototypes/pi-package-resource-spike.mjs` — executable public-mount and containment fixture.
