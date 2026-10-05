---
title: "Pi Plastic modularization refactor before structured output"
status: complete
tags:
  - pi-plastic
  - modularization
  - refactor
packages:
  - pi-plastic
---
# Pi Plastic modularization refactor before structured output

## Completion

Implemented on `refactor/plastic-modularization` in 12 atomic commits through `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`. Offline validation and package inventory passed; independent architecture/safety review found no issues. See the [implementation handoff](2026-10-01-pi-plastic-modularization-refactor-handoff.md) for commits, module destinations, acceptance evidence, and limitations. User-authorized local fast-forward integration into `pi-plastic/main` completed at `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`; the checkout is clean and matches the validated feature-branch head. No push, release, or structured-output pilot was performed. The original proposal below is retained as the implementation scope record.

## Recommendation and sequencing

Refactor Plastic first, then implement the [structured-output status pilot](2026-10-01-pi-plastic-structured-output-plan.md). Separate process execution, shared domain observations, workflow orchestration, presentation, and Pi registration without changing tool behavior.

The goal is a clear place to produce typed observations and later project a public DTO—not merely smaller files, a new framework, or a rewrite of every tool. This document proposes work; it does not authorize package implementation, SCM operations, version bumps, pushes, publication, or installed-package updates.

## Verified source baseline — 2026-10-01

The package is not literally one file, but most authored runtime TypeScript is concentrated in one:

| File/area | Lines | Observed responsibility |
|---|---:|---|
| `src/plastic-core.ts` | 5,775 | Process lifecycle, path identity, status/checkin models, branch/revision resolution, diff materialization, patch transactions, merge parsers, CLI metadata, text/JSON formatting, and tool definitions. |
| `index.ts` | 695 | Tool allowlist, aliases, core-schema conversion, execute adapter, registration, capability notification, activation/ownership/session restore. |
| `extensions/plastic-branch-status.ts` | 286 | Branch status UI and lifecycle. |
| `src/plastic-renderers.ts` | 262 | Tool renderers. |
| `src/plastic-tool-loading.ts` | 235 | Tool catalogue/search/ownership/activation helpers. |
| `src/plastic-workspace.ts` | 182 | Workspace discovery and selector/status-branch parsing. |
| Remaining runtime TS | 508 | Schema helper, file-discovery integration, and bash guards. |

`plastic-core.ts` is approximately **73% of the 7,943 lines** under `src/`, `extensions/`, and the root entry point; tests and dependencies are excluded. File size is 228,098 bytes. Root registration exposes 30 core tools plus the loader; `workspaceCreate` exists in core but is deliberately not registered.

The reviewed worktree was clean on `main`. This was a focused architecture/source review, not a full behavioral, secret, or release audit. No package tests were run for this planning task.

### Important seams and hazards

- Core uses two `AsyncLocalStorage` instances for abort signals and injected subprocess dependencies. Nested execution intentionally inherits both (`runWithAbortSignal`, lines 66–77).
- Pure status/path helpers are exposed to tests through several `__plastic*Internals` objects. Most tests import the core entry path directly.
- `toStructuredResult` currently returns **formatted string content**, including fenced JSON; despite its name, it is not Pi `structuredContent`. JSON formatting can issue/cache `cm version`, while text returns directly.
- `mergeToBranch` calls switch/update/merge/checkin tool objects internally. Moving these into mutually importing modules would create cycles; changing their orchestration could change safety semantics.
- Diff base resolution carries repository/xlink identity and owns temporary revision files. Patch publishing is transactional and no-overwrite. These are not generic string utilities.
- `index.ts` derives ownership from its own `import.meta.url`. Moving registration must not change the canonical source identity to a helper file.
- Several tests assert literal source strings in `index.ts` or `plastic-core.ts`. A correct extraction will break those layout assertions unless their intent is migrated carefully.
- Package metadata publishes TypeScript source, with `noEmit` typechecking and five declared extension entry points. A compiled-output/build-layout migration is not needed.
- Pi development dependencies currently pin 0.99.1; installed Pi inspected for consumer research is 0.99.2. Align validation with latest stable before implementation, not an older-version matrix.

## Proposed module boundaries

Names below are proposed destinations, not a rigid file-count target. Retain existing focused modules unless a real dependency requires moving them.

```text
index.ts                         stable manifest entry; passes canonical source identity
src/plastic-core.ts              thin explicit export facade, no implementation
src/tool-definition.ts           existing typed core tool/schema helper
src/plastic-workspace.ts         existing workspace/selector parsing
src/plastic-renderers.ts         existing Pi rendering
src/plastic-tool-loading.ts      existing loading/search ownership rules
src/execution/
  context.ts                     the single shared abort/process-injection scope
  process.ts                     spawn, stream capture, termination, cleanup
  cm.ts                          cm executable/command policy, raw/text execution
  cli-version.ts                 existing version cache/lookup behavior
src/domain/
  paths.ts                       normalization, scope, filesystem/case identity
  pending.ts                     status records, parsing, summaries, scoped selection
  branches.ts                    branch identity and parent/current resolution
  revisions.ts                   revision validation and repository/xlink base resolution
  merge-output.ts                merge records, conflict/uncertainty classification
src/presentation/
  results.ts                     existing text/fenced-JSON envelopes and metadata
  diff-results.ts                bounded diff/workspace-diff presentation
src/operations/
  status.ts                      status tool and observation assembly
  checkin.ts                     checkin path selection/private policy and orchestration
  workspace.ts                   update/add/undo/delete-conflict handling and workspace tools
  branches.ts                    branch creation/list/exists/delete
  switch.ts                      pending-change switch policy and orchestration
  diff.ts                        file/revision/workspace diff tool definitions
  patch.ts                       patch backend validation and staged publication
  merge.ts                       workspace merge and finalization
  server-merge.ts                bounded workspace-free mergeBranches
  closeout.ts                    mergeToBranch composition, depending on leaf operations
  shelvesets.ts                  shelveset tools
  reviews.ts                     code-review tools
src/diff/
  text.ts                        portable text diff, binary checks, bounds, temp lifecycle
src/pi/
  arguments.ts                   aliases and argument normalization
  schemas.ts                     core-schema to TypeBox conversion
  tool-registry.ts               explicit registered name-to-definition mapping
  register.ts                    Pi execute/render adapter and loading lifecycle
  capability-diagnostics.ts      UI-only once-per-runtime notifier
```

Keep types with their owning modules. Split a large operation again only when it contains independently testable responsibilities; do not create a second thousand-line `shared.ts`, `utils.ts`, or `types.ts`.

The nonregistered `workspaceCreate` definition stays nonregistered. Its placement in `operations/workspace.ts` is organization, not approval to expose it.

## Dependency rules

1. Execution modules never import domain operations, presentation, Pi adapters, or the facade. There is one process context and one version-cache owner, not one instance per extracted module.
2. Shared domain helpers may depend on execution/workspace discovery where I/O is necessary. Keep pure parsing distinguishable from commands; no presentation/Pi imports.
3. Operations depend on execution, shared domain helpers, and existing presentation. Closeout composes leaf operations; those operations never import closeout or the facade.
4. Presentation formats supplied observations. Preserve current version lookup behavior through the dedicated metadata owner, rather than introducing new lookups during extraction.
5. The Pi adapter imports the explicit tool registry and execution context. Root `index.ts` passes its canonical source path into registration; search/ownership checks must still identify the root registered resource.
6. The facade explicitly re-exports the existing tools, helper exports, and test seams. Internal modules never import the facade. This preserves existing module consumers during extraction, not an older-Pi compatibility layer.
7. Do not convert internal workflow calls into `ctx.executeTool` as part of this refactor: that changes validation/hooks/receipts and is a separate behavioral design decision.

## Delivery phases

### 0. Baseline and characterization

- Confirm exact repository state and latest stable Pi. Align Pi dev pins, lockfile, and runtime-selecting fixtures in a separately attributable maintenance change, without bumping the package version.
- Run manifest-defined offline baseline validation from `pi-plastic/`; document pre-existing failures before extraction.
- Capture registered names/order, descriptions, argument schemas/aliases/defaults, activation/restore behavior, renderer summaries, and output shapes with synthetic fixtures.
- Convert layout-sensitive tests into behavioral registration/command assertions where practical. Retain focused source-policy checks against explicit owning files when behavior alone cannot express the invariant. Do not delete safety checks to accommodate moves.

### 1. Extract execution and stable shared observations

- Move the single async-local context, process lifecycle, cm policy, and CLI-version cache. Preserve timeout, kill escalation, listener cleanup, output capture, executable overrides, and nested dependency inheritance.
- Extract paths, pending/status models, branch/revision identity, and merge parsing into focused owners.
- Maintain facade exports/test seams. Test two concurrent injected command scopes and nested scope inheritance to detect accidental state sharing or dropped seams.

### 2. Extract leaf operations and presentation

- Move status and small query/list tools first, then checkin/switch, diffs, patch transactions, and merge operations.
- Separate existing fenced-JSON/text presentation from observation helpers **without changing return formats** or parsing presentation back into observations.
- Extract server merge independently: it has different workspace, timeout, output, and uncertainty contracts.
- Extract closeout last, with one-way imports into its leaf operations. Preserve their execution order, existing retry/fallback policies, preflight distinctions, and failure/uncertain-effect reporting exactly.
- Do not introduce new retries or eliminate existing policies incidentally. Behavioral improvements require a separate hypothesis and authorization.

### 3. Thin the Pi entry point

- Extract argument preparation, schema conversion, capability diagnostics, and registration.
- Keep root default export and declared extension paths stable. Pass source identity explicitly; preserve the `mergeBranches` workdir-default exception.
- Validate registration against the loading catalogue rather than introducing a second independently maintained name list. Keep first-registration-wins collision handling and restored owned-tool activation intact.
- Keep renderers and existing optional file-discovery registration/cleanup boundaries unchanged.

### 4. Acceptance and structured-output handoff

- Finish with a facade and entry point containing wiring/explicit exports, not relocated implementations. Module ownership and acyclic imports matter more than exact line thresholds.
- Ensure status observation assembly is reachable as a typed internal seam so the next pilot can project/validate a DTO before presentation. Do not add an output schema, public DTO, new bounds, or semantic error mapping in this refactor.
- Record exact commits, test evidence, limitations, and source-map/module destinations in the handoff. Accept the refactor before implementing the status structured-output contract.

## Validation and acceptance

Use the existing offline suite as regression evidence, not a live SCM trial:

- `npm test` (includes typecheck via `pretest`), and targeted tests after each coherent extraction.
- Preserve process lifecycle, machine-readable status, path/checkin, branch/workspace, diff/xlink, patch, merge, mutation-execution, dynamic loading, rendering, guards, and packed-copy ownership coverage already named in the manifest.
- Command fixtures verify arguments, cwd, call count/order, abort behavior, and no additional SCM writes or lookups. JSON version caching must not drift.
- Status still has its existing text/raw diagnostics behavior and count/omission semantics; no output modernization is smuggled into extraction.
- Path fixtures preserve Windows, macOS case/device boundaries, moved/deleted scopes, repository-qualified branches, and xlink base identity.
- Patch/diff fixtures preserve cleanup, exclusive/no-overwrite publishing, binary handling, and current total-response bounds.
- Merge fixtures preserve preflight versus execution, bounded server-merge effects, no automatic retry after uncertainty, and guarded closeout sequencing.
- Add an import-boundary/cycle check or equivalent deterministic test to enforce the proposed layering, and preserve type inference tests for extracted definitions.
- Registration tests prove canonical root ownership, same tool surface and activation/restoration, unchanged nonregistration of workspaceCreate, headless-safe diagnostics, and renderer behavior.
- `npm pack --dry-run` from the package root confirms all extracted source dependencies remain included. If a packed loading smoke is added, load via deterministic mocks without real cm/network/provider operations; do not mistake pack inventory for consumer execution proof.

No live test scripts, paid behavioral evals, remote Plastic operations, or user-workspace mutations are required. If a focused test relies on a installed native diff utility, report that environment requirement rather than interpreting missing tooling as an extraction failure.

Keep changes under `## Unreleased`; no package version bump. Use focused validation and at most one justified architecture/safety review; ask before another broad review or material expansion.

## Out of scope

Public structured-output contracts, new tool exposure, native tool-discovery migration, cross-package framework extraction, replacing the schema helper, wholesale async-context redesign, compiled distribution, command-policy changes, cleanup of unrelated published behavior, and release operations.

## Reviewed source references

- `pi-plastic/package.json`, `tsconfig.json`, `index.ts`.
- `src/plastic-core.ts`: declaration inventory; execution/context; status/path/test seams; result formatting/version cache; branch lookup; server merge; closeout dependencies.
- `src/tool-definition.ts`, `src/plastic-workspace.ts`.
- Tests: `plastic-extension-registration.test.ts`, `plastic-capability-diagnostics.test.ts`, `plastic-tool-validation.ts`, `plastic-status-machine-readable.test.ts`; import/command inventories across remaining tests.
- [Structured-output consumer research](../pi-structured-tool-output-consumers.md): selective context projection and consumer boundaries. This refactor prepares the producer seam; it does not implement those contracts.
