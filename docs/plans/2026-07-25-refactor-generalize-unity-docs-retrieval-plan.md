---
title: "Generalize Unity Docs into Provider-Based Documentation Retrieval"
status: "pending"
packages:
  - "pi-unity-docs"
  - "pi-docs"
tags:
  - "refactor"
---
# Generalize Unity Docs into Provider-Based Documentation Retrieval

## Executive Summary

Investigate whether `@aefree/pi-unity-docs` should be inverted into a general agent-oriented documentation retrieval engine with Unity supplied as a documentation provider.

The package began as an efficient local SQLite FTS cache for Unity's installed Manual and ScriptReference. It now also ingests package `Documentation~` Markdown, `llms.txt` manifests, public HTML, and C# XML documentation into separately searchable docsets. That evolution suggests the reusable product may be efficient conversion and retrieval of structured documentation, while Unity contributes source discovery, parsing, version selection, project integration, and domain-specific retrieval guidance.

This plan is independent from the `pi-compound-game-dev` package decomposition. It does not concern `pi-compound-game-dev/skills/unity-docs`, which is a separate solution-capture skill.

## Problem Statement

The current package mixes two layers:

### General documentation retrieval

- docset registry and profiles;
- SQLite pages, sections, symbols, and FTS schema;
- compact search, symbol lookup, and section retrieval;
- generic Markdown ingestion;
- `llms.txt` manifest staging;
- public HTML conversion;
- C# XML documentation conversion;
- source URL propagation;
- docset fanout and result annotation;
- representative validation queries.

### Unity-specific provider behavior

- installed Unity `Documentation/en` discovery;
- Unity Manual and ScriptReference HTML parsing;
- Unity project detection;
- `ProjectSettings/ProjectVersion.txt` parsing;
- exact, minor-line, and nearest-patch version selection;
- Unity package resolution through `Packages/` and `Library/PackageCache`;
- Unity corpus and symbol conventions;
- Unity-specific tool names, examples, and skill guidance.

The current implementation works, but the shared Python script is approximately 2,353 lines and makes the reusable boundary difficult to test or publish independently.

## Desired Outcome

Establish a tested architecture in which:

```text
Generic documentation retrieval
  converts sources into normalized docsets
  indexes pages, sections, and symbols
  retrieves compact evidence for agents
  validates representative queries

Unity provider
  discovers Unity documentation sources
  converts Unity-specific corpora
  selects version-matched docsets for a project
  contributes Unity validation cases and usage guidance
```

A physical package split should happen only after the provider boundary and clean-install packaging mechanism are proven.

## Proposed Architecture

### Generic core: working name `@aefree/pi-docs`

Potential responsibilities:

- provider-neutral docset configuration and profiles;
- normalized page, section, symbol, and source metadata;
- SQLite schema and migrations;
- FTS indexing and query execution;
- result fanout, ranking, limits, and annotations;
- `info`, `search`, `symbol`, `show`, `build-docset`, and `validate` operations;
- generic Markdown, `llms.txt`, HTML, and C# XML ingestion adapters;
- package-owned deterministic tests and behavioral evals.

Potential tools:

- `docs_info`
- `docs_search`
- `docs_symbol`
- `docs_show`
- `docs_build_docset`
- `docs_validate`

The final name remains open: `pi-docs`, `pi-docsets`, and `pi-doc-retrieval` should be compared for clarity and npm availability.

### Unity provider: `@aefree/pi-unity-docs`

Potential responsibilities:

- installed Unity documentation discovery;
- Unity Manual and ScriptReference ingestion;
- Unity project and editor-version detection;
- compatible Unity docset selection;
- Unity package `Documentation~` resolution from embedded packages and package cache;
- Unity-specific metadata, validation cases, and routing guidance;
- `using-unity-docs` skill;
- temporary `unity_docs_*` compatibility facades if generic tools become canonical.

### Provider contract

Start with a narrow contract rather than a universal plugin system:

```ts
interface DocumentationProvider {
  id: string;
  discoverSources?(context: DocsContext): Promise<DocumentationSource[]>;
  resolveSelection?(context: DocsContext): Promise<DocsetSelection | undefined>;
  ingestAdapters: IngestAdapterRef[];
  validationCases?: DocumentationValidationCase[];
  retrievalGuidance?: PackageResourceRef[];
}
```

Provider-specific metadata should be namespaced or explicitly versioned. Adding a provider should not require adding arbitrary domain columns to the core schema.

## Boundary Decisions to Test

### Generic ingestion versus provider resolution

Likely generic:

- recursive Markdown ingestion;
- `llms.txt` page discovery;
- generic HTML-to-Markdown conversion;
- C# XML documentation conversion;
- section and symbol indexing.

Likely Unity-specific:

- interpreting installed Unity docs layout;
- Manual versus ScriptReference parsing and corpus labels;
- Unity project version matching;
- resolving package docs from a Unity project's `Packages/` and `Library/PackageCache`.

`Documentation~` content is ordinary Markdown once located. Its ingestion can be generic while project/package resolution remains Unity-specific.

### Tool surface

Compare:

1. generic `docs_*` tools only, with Unity supplied by provider selection;
2. generic tools plus thin `unity_docs_*` compatibility facades;
3. Unity tools retained as domain-optimized facades over a generic internal API.

Measure tool-schema context cost, agent routing accuracy, result clarity, and migration burden rather than deciding from naming preference.

### Package composition

Separately installed Pi packages have separate module roots. The spike must prove how the Unity provider reaches the generic implementation in a packed clean install.

Candidate mechanisms:

- bundled npm dependency with exported TypeScript/Python entry points;
- a versioned provider registry using `Symbol.for(...)`;
- Pi extension event-bus registration;
- a generic executable/CLI with explicit provider descriptors.

Provider discovery must be load-order independent and must not rely on sibling checkout paths.

## Options

### Option A: Physical generic core plus Unity provider

Create `pi-docs` as the canonical implementation and make `pi-unity-docs` a provider/facade package.

Advantages:

- clearest ownership;
- independently useful generic package;
- domain providers remain optional.

Risks:

- Python and npm packaging composition must be solved;
- duplicate tool/resource registration is possible;
- migration is larger.

### Option B: Internal modularization before physical extraction

Split the current implementation into generic and Unity modules while retaining one package temporarily. Add a synthetic non-Unity provider and extract only after the seam passes tests.

Advantages:

- lowest initial packaging risk;
- characterization and modularity improve immediately;
- provider design is tested before publication.

Risks:

- generic users still install a Unity-branded package during the transition;
- temporary architecture may become permanent without a decision gate.

### Option C: Rename implementation and retain a compatibility package

Move the implementation directly to a new generic package and leave `pi-unity-docs` as compatibility/provider-only.

Advantages:

- reaches final naming quickly.

Risks:

- highest migration risk;
- most likely to create duplicate installs and resources;
- boundary may be wrong before a second provider proves it.

Initial recommendation: use Option B as the implementation sequence to prove Option A's target architecture. Do not choose the physical split until a non-Unity fixture and packed clean-install prototype pass.

## Implementation Phases

### Phase 1: Characterize Current Contracts

- [ ] Record current `unity_docs_*` schemas, result shapes, configuration behavior, and CLI flags.
- [ ] Identify generic versus Unity-specific functions in `index.ts` and `scripts/unity_docs_db.py`.
- [ ] Preserve fixture coverage for Unity version selection, package docsets, HTML, XML, `llms.txt`, source URLs, and validation.
- [ ] Add explicit tests for configuration migration and result ordering where behavior is currently implicit.

Validation:

- [ ] Refactoring can detect compatibility regressions without requiring a real Unity installation.

### Phase 2: Modularize Internally

Split Python implementation into modules such as:

```text
scripts/docs_db/
  schema.py
  config.py
  models.py
  query.py
  validation.py
  ingestion/
    markdown.py
    llms_manifest.py
    html.py
    csharp_xml.py
  providers/
    unity_core.py
    unity_packages.py
```

Split the Pi adapter into:

```text
src/
  client.ts
  format.ts
  schemas.ts
  unity-selection.ts
  register-generic-tools.ts
  register-unity-tools.ts
```

- [ ] Keep core modules independent from Pi/TUI APIs.
- [ ] Keep Unity imports out of generic query and schema modules.
- [ ] Preserve the current CLI as a compatibility entry point.

Validation:

- [ ] Existing deterministic package tests pass with no result-shape regressions.

### Phase 3: Prove a Non-Unity Provider

- [ ] Add a synthetic documentation product fixture with Markdown, HTML, XML API docs, and an `llms.txt` manifest.
- [ ] Build and query it without Unity configuration or project markers.
- [ ] Validate conceptual search, exact symbol lookup, bounded section retrieval, source URLs, and representative queries.
- [ ] Add negative checks proving Unity discovery and guidance are not loaded.

Validation:

- [ ] The generic core provides complete retrieval behavior without Unity.

### Phase 4: Prototype Physical Package Composition

- [ ] Create a temporary `pi-docs` package prototype or packed fixture.
- [ ] Load `pi-unity-docs` as a consumer/provider from packed package contents.
- [ ] Test provider registration in different load orders.
- [ ] Test direct generic install, Unity-provider install, and the documented combined install.
- [ ] Inspect `npm pack --dry-run` contents for both packages.

Validation:

- [ ] No runtime path depends on the coordination workspace.
- [ ] No tool, skill, or command registers twice in the supported install model.
- [ ] Missing generic core/provider versions produce explicit diagnostics.

### Phase 5: Tool and Skill Evaluations

Create package-owned eval suites:

```text
pi-docs/evals/using-docs/
pi-unity-docs/evals/using-unity-docs/
```

Evaluate:

- generic conceptual documentation lookup;
- generic API symbol lookup;
- bounded section retrieval instead of full-document dumping;
- explicit docset selection after ambiguous or empty results;
- Unity project-version-aware lookup;
- Unity package/plugin lookup;
- non-Unity negative controls;
- generic-only, Unity-provider, and compatibility-facade tool surfaces.

Use baseline, available, and forced conditions where useful. Keep provider-backed runs outside ordinary `npm test`.

### Phase 6: Decide and Migrate

- [ ] Choose Option A, B, or C from clean-install, isolation, context-cost, and eval evidence.
- [ ] Define canonical package and tool names.
- [ ] Publish a compatibility matrix if names or package ownership change.
- [ ] Give every facade a removal criterion.
- [ ] Update README, skills, configuration paths, and package metadata only after the decision.

## Acceptance Criteria

- [ ] Generic documentation retrieval works on a non-Unity fixture without Unity configuration or guidance.
- [ ] Unity source discovery and version selection remain isolated provider behavior.
- [ ] Existing Unity retrieval quality and version-matching guarantees do not regress.
- [ ] Generic ingestion adapters are independently tested.
- [ ] Packed package composition works outside the source coordination workspace.
- [ ] The supported install model exposes no duplicate tools, skills, or commands.
- [ ] Tool errors use Pi's thrown-error contract.
- [ ] Behavioral evals include relevant and negative-control prompts.
- [ ] A physical package split occurs only after the decision gate is approved.

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Genericization weakens Unity-specific retrieval quality. | Version-specific or ScriptReference answers regress. | Keep Unity parsing, selection, and validation as a first-class provider with dedicated fixtures. |
| Python composition fails in packed npm installs. | Packages work only from source checkouts. | Require packed clean-install tests before extraction. |
| Generic tool names increase active schema context. | Retrieval becomes less efficient for agents. | Compare generic, provider, and compatibility surfaces through context measurements and evals. |
| Provider metadata pollutes the core schema. | Every new domain requires migrations. | Use normalized core fields plus namespaced provider metadata. |
| Compatibility facades become permanent. | Duplicate APIs and maintenance remain. | Define migration tables and removal criteria before release. |
| One synthetic provider does not prove broad reuse. | The abstraction merely mirrors Unity terminology. | Use a non-Unity fixture with different source and selection semantics, then require a real second use case before broad claims. |

## Open Questions

- What should the generic package be named?
- Should profiles search all enabled docsets or only explicit/project-selected docsets?
- Should validation queries live in package config, provider code, or user/project configuration?
- Should generic `docs_*` tools replace Unity-facing tools or sit beneath them?
- What package/dependency structure best supports shared Python code?
- Should source acquisition and cache building remain one tool surface or become separate ingestion and indexing operations?

## References

References use paths relative to `<workspace-root>`.

- `pi-unity-docs/README.md:3-13,88-128,142-213` — current core Unity and generic docset capabilities.
- `pi-unity-docs/index.ts:183-241,327-397,471-739` — subprocess client, Unity selection, and current Pi tool registrations.
- `pi-unity-docs/scripts/unity_docs_db.py:60-324,428-824,856-1176,1177-1464,1487-1941,2073-2136` — mixed generic and Unity-specific implementation.
- `pi-unity-docs/tests/package-docsets.test.py:1-299` — fixture coverage for Unity versions and generic ingestion formats.
- `pi-unity-docs/skills/using-unity-docs/SKILL.md:8-65` — Unity-specific retrieval order and token-efficiency guidance.
- `docs/plans/2026-06-24-feature-unity-docs-package-docsets-plan.md` — prior docset architecture and ingestion evolution.
- Pi package documentation, `docs/packages.md` under the installed Pi distribution — bundled dependencies and package resource composition.
- Pi extension documentation, `docs/extensions.md` under the installed Pi distribution — tool registration, events, and error semantics.
- `pi-skill-evals/docs/methodology.md` — package-owned behavioral eval methodology.
