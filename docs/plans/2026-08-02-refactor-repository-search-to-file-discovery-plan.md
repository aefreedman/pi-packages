---
title: "Rename and Refocus Repository Search as File Discovery"
status: "done"
packages:
  - "pi-file-discovery"
  - "pi-unity"
  - "pi-plastic"
  - "pi-agents"
tags:
  - "refactor"
---
# Rename and Refocus Repository Search as File Discovery

## Executive Summary

Rename `@aefree/pi-repo-search` to `@aefree/pi-file-discovery` and refocus it from an apparent all-purpose replacement for `rg` into a compact candidate-file discovery capability for agents that do not yet know which files, names, or implementation paths matter.

The current public name, `repository_search`, and its prompt guidance encourage agents to use it for routine exact code, asset, and file lookup. That positioning does not match the capability's useful differentiators: testing several hypotheses across unfamiliar repository areas, applying repository-aware noise filters, reporting bounded coverage, and identifying files worth reading next. It has consequently been overused alongside—not instead of—direct `rg`, while hard filter behavior has sometimes caused agents to bypass it through Bash.

The refactor will:

- hard-cut the package identity to `@aefree/pi-file-discovery`, the child repository/folder to `pi-file-discovery`, and the public tool name to `discover_candidate_files`;
- describe the tool as unfamiliar-area discovery and hypothesis testing, not general repository lookup;
- explicitly direct routine known-file, known-symbol, and post-edit confirmation work to `read` or `rg`;
- require an explicit literal or regex query mode so completed `no_matches` cannot silently use unintended semantics;
- rank candidate files and return representative evidence rather than dumping every match;
- treat Unity, Plastic, generated-directory, cache, and ignore policies as advisory relevance filters rather than authorization gates;
- preserve practical execution hygiene—shell-free spawning, deterministic ripgrep selection, bounded scope, cancellation, and output limits—without presenting the tool as an access-control or host-security boundary;
- make explicit roots evidence of search intent, even when those roots would normally be filtered from a broader search;
- continue with disclosed degraded filtering when an optional filter provider is unavailable or invalid;
- repair structured completeness metadata and reduce avoidable argument-validation retries;
- add behavioral evals proving both when agents should and should not choose the tool.

Because the package is currently private and unreleased, has no Git remote or tags, is absent from npm, and has no existing GitHub repository, implementation should use a coordinated hard cutover rather than retaining the old package identity, a permanent `repository_search` alias, or parallel compatibility contracts. Preserve the local Git history by renaming the existing child repository directory. Do not bump package versions while this remains unreleased; record final behavior under `## Unreleased`.

## Evidence and Problem Statement

### The public identity implies all-purpose search

Current agent-facing guidance says to use `repository_search` for bounded exact code, asset, or file evidence. The tool name itself does not distinguish research from routine lookup.

Relevant current sources before the rename:

- `pi-repo-search/extensions/index.ts`
- `pi-repo-search/README.md`
- `pi-agents/agents/research/cg-repo-researcher.md`
- `pi-unity/index.ts`

In the reviewed seven-day session window:

- 123 sessions were inspected;
- 983 repository-search call records were observed, with 982 resolved by the analyzer;
- 93 sessions used repository search;
- 78 used Bash `rg`;
- 62 used both;
- one session used repository search 100 times;
- successful repository searches were followed immediately by `read` 403 times, showing that the locator role is valuable;
- successful repository searches were followed immediately by `rg` 50 times, while 15 failed searches were followed by `rg` within three tool calls, showing that the current surface often adds rather than replaces a search step.

The tool should optimize the productive search-then-read path and stop competing with direct lookup.

### Silent literal-by-default behavior weakens negative evidence

`queries[].literal` is optional in the public schema, but normalization currently uses `query.literal !== false`, making omission a fixed-string search. This reverses native `rg` regex expectations without disclosing the change in the tool name, description, schema, or result summary.

Observed in the reviewed sessions:

- 3,019 query records;
- 443 omitted-literal queries contained regex metacharacters across 241 calls;
- 333 of those query/root groups returned only `no_matches`;
- examples included `^status:`, `UiScreenshot|UiPanelCapture`, `\[(Test|UnityTest)\]`, and `fixture.*disposition`.

Not every metacharacter proves regex intent, but the current API permits a completed, apparently authoritative absence result under unstated semantics. Research queries must therefore declare their mode explicitly.

### Bounded output helps, but still becomes research-context noise

Repository-search text output in the reviewed window was smaller than direct `rg` at the tail:

| Measure | Repository search | Bash calls containing `rg` |
| --- | ---: | ---: |
| Calls | 983 | 790 |
| Total result text | 4.47M characters | 5.84M characters |
| Median | 2,078 characters | 2,239 characters |
| P95 | 17,817 characters | 40,985 characters |
| Maximum | 27,454 characters | 51,320 characters |

This supports retaining a bounded tool, but not the current report shape:

- 145 repository-search results exceeded 10,000 characters;
- 25 exceeded 20,000 characters;
- the ten largest sessions produced about 47% of all repository-search text;
- explicit `.planning-cache` searches produced reports around 13,500–17,600 characters and triggered a direct user complaint about context bloat.

A research tool should return ranked candidates, compact coverage, and the next files to inspect—not a near-complete match transcript.

### Relevance filters are implemented as hard gates

The generic service currently fails closed when a registered policy is unavailable, malformed, unsafe, or times out. A root marked `root_excluded_by_policy` is not searched, including when the agent explicitly selected a generated/package-cache root. Historical agents then used direct `rg`, bypassing the policy composition and bounded reporting entirely.

The intended policy purpose is to reduce accidental noise from broad searches. It does not authorize whether an agent may inspect content: the same agent can use `read`, Bash, or another tool instead. Core validation likewise exists to make this particular discovery call predictable and bounded, not to secure the workspace from the agent. Repository-specific relevance filters should be advisory and observable.

### Limit and completeness ergonomics create avoidable retries

Observed repository-search failures included:

- 89 error results, approximately 9.1% of calls;
- 67 public-schema validation failures;
- 39 requests above `maxMatchesPerFile: 20`;
- 28 requests above `maxSnippetChars: 300`;
- additional query/root count, workspace, stale-root, and multiline-pattern failures.

The global result budget also produced:

- 528 `not_run_global_limit` cells;
- 112 `partial_limit` cells;
- 11 policy-excluded cells.

Despite those states being incomplete, `completedCellCount` currently includes partial, excluded, and not-run cells, and the service reports the broad category `complete_or_cell_scoped`. Text guidance is more accurate than the structured contract.

## Product Definition

`discover_candidate_files` is a compact, workspace-aware discovery tool for testing a small set of search hypotheses and locating candidate files when an agent does not yet know where the answer lives.

It should answer:

- Which files best satisfy the supplied hypotheses?
- Which roots contain the strongest evidence?
- Which representative lines justify reading those files?
- Which hypotheses were unsupported, incomplete, or filtered?
- What should the agent read or search directly next?

It is not the preferred tool for:

- finding a known symbol in a known directory;
- searching one known file;
- confirming that an edit landed;
- locating a path already named by the user or compiler;
- running an intentionally specialized `rg` pipeline;
- reading a file once its relevant location is known.

Expected routing:

| Situation | Preferred route |
| --- | --- |
| Unknown subsystem or file ownership | `discover_candidate_files` |
| Several plausible names or patterns | `discover_candidate_files` |
| Need candidate files before targeted reads | `discover_candidate_files` |
| Known file or exact path | `read` |
| Known symbol/string and directory | Bash `rg` |
| Post-edit confirmation | `read`, test, or narrow `rg` |
| Explicit generated/package-cache investigation | `discover_candidate_files` on that exact root or narrow `rg` |
| Project Markdown artifact discovery | `project_artifact_search` |
| Installed public package reference | `read_package_reference` |

## Goals

- Make the tool's public identity and guidance match its repository-research role.
- Preserve bounded, shell-free, repository-aware research.
- Make query semantics explicit and absence claims trustworthy.
- Reduce default context while improving the quality of file routing.
- Apply provider policies as assistive filters that prevent accidental noise.
- Honor explicit root selection without approval prompts or hard filter blocks.
- Preserve execution hygiene and bounded requested scope without claiming that this optional tool controls agent access.
- Continue useful generic research when optional filter providers fail.
- Provide unambiguous structured completeness and filtering evidence.
- Reduce avoidable retries caused by result-size controls.
- Prove through behavioral evals that agents use the tool selectively rather than universally.

## Non-Goals

- Replacing `rg`, `find`, `read`, `project_artifact_search`, or package-reference tools.
- Building semantic embeddings, language-server indexing, AST search, or a persistent code index.
- Acting as a security sandbox, permission system, or access-control boundary for the agent.
- Preventing an agent from using `read`, Bash, or another capability to inspect paths this tool does not search.
- Accidentally broadening a discovery request outside its selected workspace scope or through an unexpected symlink/junction target.
- Blindly selecting a workspace-shadowed ripgrep executable from `PATH`; an explicitly configured absolute override remains deliberate operator intent.
- Adding user approval prompts for generated, cache, hidden, or ignored content.
- Treating relevance-filter failures as security incidents.
- Keeping a permanent `repository_search` compatibility alias during this unreleased hard cutover.
- Rewriting completed historical research or implementation evidence merely to erase the former package name; retain it where it identifies the package at that historical point, and update only current instructions, manifests, links, and active plans.
- Changing package versions or publishing packages.

## Behavioral Contract

### Selection contract

The tool description and prompt guidance must say:

- use `discover_candidate_files` for unfamiliar-area discovery and multi-hypothesis research;
- prefer `read` or direct `rg` for known-file and known-symbol lookup;
- keep roots and hypotheses bounded;
- use result candidates to choose targeted follow-up reads;
- treat absence as scoped to completed, actually searched cells and disclosed filters.

A simple prompt that names an exact file and symbol should not trigger `discover_candidate_files` merely because the tool is available.

### Query contract

Replace the optional `literal` boolean with an explicit mode:

```ts
type RepositoryResearchQueryV1 = {
  id?: string;
  pattern: string;
  mode: "literal" | "regex";
  caseSensitive?: boolean;
};
```

Rules:

- omission of `mode` is a validation error with a concise example;
- `literal` means fixed-string matching;
- `regex` means native ripgrep regex semantics;
- results repeat each query's effective mode;
- invalid regex is incomplete and cannot support negative evidence;
- no compatibility default silently chooses one mode.

### Research result contract

The default report should prioritize candidate files rather than raw query/root cells.

Candidate ranking should be deterministic and explainable, using signals such as:

1. number of distinct hypotheses matched;
2. number of matching roots or relevant path scopes;
3. bounded total match count;
4. concentration without allowing one noisy query to starve every other hypothesis;
5. stable path tie-breaking.

Default text should contain:

- workspace and requested roots in one compact header;
- filtering summary only when filters were applied, bypassed, or degraded;
- overall research completeness: `complete`, `partial`, or `blocked`;
- top candidate files and the hypotheses each matched;
- one or a small bounded number of representative excerpts per candidate;
- unresolved/incomplete hypotheses;
- a concrete recommended next read or narrower search;
- no repeated empty policy boilerplate.

Structured details should retain the full bounded matrix, effective filters, candidate scores, and provenance without requiring all details to be repeated in agent-facing text.

### Filtering contract

Repository policies are advisory relevance filters.

- A broad root applies recommended ignore files and exclusions to prevent incidental cache/generated-file noise.
- An explicitly selected root is evidence of intent. If that exact root is normally filtered, search it and disclose that explicit selection took precedence.
- No confirmation or approval token is required to inspect a filtered root inside the selected workspace scope.
- An unavailable, incompatible, timed-out, thrown, or malformed filter provider is skipped; generic/native-ignore research continues with a `filtering_degraded` disclosure.
- Invalid provider output is not applied. Skip that provider and continue without its filter; this is defensive composition, not an access-control decision.
- Filtered content narrows absence claims. A `no_matches` result means no matches in the actually searched scope, not in excluded descendants.
- Callers may select a simple `filterMode: "recommended" | "native-only"`; provider-specific policy internals should not leak into routine agent arguments.

Provider contracts may continue to be versioned and validated, but their failure must not become an authorization gate for generic research.

### Execution hygiene and scope contract

This tool is not a sandbox, permission system, or security boundary. These controls apply only to `discover_candidate_files`; they do not prevent the agent from using another available capability.

The implementation should retain only controls that improve predictability or prevent accidental discovery mistakes:

- resolve ripgrep to an absolute regular executable and spawn it with `shell: false`;
- avoid blindly selecting a workspace-shadowed `rg` from `PATH`, while honoring an explicitly configured absolute override as deliberate operator intent;
- use a deterministic minimal child environment so repository or user ripgrep configuration does not silently change matching behavior;
- keep requested workspaces and roots within the discovery call's selected session scope, including physical symlink/junction resolution, to avoid accidental broad scans;
- do not impose a special UNC prohibition when normal path resolution and selected-scope containment can evaluate the path correctly;
- bound process time, output, pending JSON, and diagnostics;
- honor caller cancellation;
- validate provider ignore files as readable, bounded regular files within their declared filter boundary before applying them, treating invalid data as a skipped filter rather than a threat.

Filter degradation must not alter execution scope, command construction, or resource bounds. Documentation, diagnostics, contracts, and tests must describe these properties as execution hygiene and mistake prevention rather than security or authorization.

### Completeness contract

Replace ambiguous aggregate fields with explicit metrics:

```ts
type RepositoryResearchCompleteness = "complete" | "partial" | "blocked";

type ResearchCoverage = {
  ranCellCount: number;
  completeCellCount: number;
  incompleteCellCount: number;
  negativeEvidenceCellCount: number;
};
```

Only fully executed `matched` and `no_matches` cells count as complete. Partial limits, global-budget skips, filter exclusions, timeout, invalid regex, and execution errors are incomplete. If advisory filters intentionally exclude descendants, the result may be operationally complete for the filtered scope but must identify that scope explicitly.

## Proposed Design

### 1. Hard-cut the package and public tool identities

Rename the current `pi-repo-search` child repository in place to `pi-file-discovery`, preserving its `.git` directory and local history.

In the renamed package:

- change the npm name to `@aefree/pi-file-discovery` in `package.json` and `package-lock.json`;
- update repository, bugs, and homepage metadata to the future `aefreedman/pi-file-discovery` GitHub repository;
- rename package-qualified registry keys, contract import paths, invocation-scope symbols, provenance schemas, constants, temp-fixture prefixes, README identity, and package-facing terminology;
- prefer target contracts named `FileDiscoveryFilterV1` and `FileDiscoveryServiceV1`, with a registry key such as `@aefree/pi-file-discovery/filters/v1`;
- rename the registered tool to `discover_candidate_files`;
- replace `REPOSITORY_SEARCH_TOOL_NAME` with a discovery-oriented public constant;
- update label, description, prompt snippet, and prompt guidelines;
- do not register `repository_search` as an alias and do not publish a compatibility package under the former npm name;
- keep internal pure ripgrep helpers named for search where that remains technically accurate.

Coordinate consumers:

- update `pi-agents` research-agent tool allowlists and guidance;
- update `pi-unity` optional-integration detection and tests;
- update `pi-plastic` provider descriptions and contract imports as needed;
- search all child repositories for remaining public `repository_search` references;
- update package README, changelog, tests, fixtures, evals, and generated declarations through normal builds rather than hand-editing `dist`.

### 2. Replace raw match reporting with candidate synthesis

Add a pure candidate-synthesis stage after bounded ripgrep cells:

- aggregate matches by file;
- retain the hypothesis/query IDs each file satisfied;
- compute deterministic scores;
- select representative excerpts;
- report top candidates under a strict default text budget;
- retain raw bounded cells in structured details for integrations and diagnostics;
- recommend targeted `read` locations for the highest-ranked candidates.

Avoid pseudo-semantic claims. Ranking is evidence aggregation over supplied hypotheses, not semantic understanding.

### 3. Make result budgets research-oriented

Reduce or hide low-level `rg` tuning from the default agent surface.

Preferred public controls:

```ts
{
  maxCandidates?: number;
  maxExcerptsPerCandidate?: number;
  outputMode?: "compact" | "detailed";
}
```

Internally retain hard caps for matches, per-file matches, snippets, roots, queries, and time. If advanced controls remain public:

- describe defaults and maxima in the TypeBox schema;
- clamp safe over-limit result-size requests and report requested/effective values;
- continue rejecting malformed, negative, non-integer, or unbounded shapes;
- allocate budgets fairly across hypotheses and roots so one early broad query cannot starve every later cell.

Default compact output should target no more than 8,000 characters in deterministic broad-match fixtures. Detailed mode remains bounded and must be explicitly requested.

### 4. Refactor policy composition into advisory filtering

Update the repository-policy contract and service behavior:

- rename policy language from authorization/blocking to filtering where public;
- compose valid provider filters as before;
- skip failed providers with structured degradation evidence;
- continue search with native Git/ignore behavior;
- distinguish broad-root incidental exclusions from exact-root intent;
- automatically include an explicitly selected generated/cache root while recording the filter decision;
- expose a generic `filterMode`, not routine provider-specific directives;
- remove fail-closed filtering prose from README and changelog descriptions;
- preserve validation and containment for any provider paths that are actually applied.

Update Unity behavior:

- broad Unity project research excludes `Library`, `Temp`, `Logs`, `obj`, builds, `UserSettings`, and `.vs`;
- exact selection of `Library/PackageCache/...` or another generated root is searched;
- existing `includeGenerated` implementation may be reused internally, but callers should not need provider-specific knowledge for exact roots.

Update Plastic behavior:

- valid Plastic ignore files assist broad filtering;
- missing, invalid, or unavailable Plastic filter data produces a disclosure and generic search, not a blocked operation.

### 5. Repair completeness and diagnostics

- replace `completedCellCount` with unambiguous coverage fields;
- report overall `complete`, `partial`, or `blocked` based on actual execution;
- distinguish `filtered_scope` from execution incompleteness;
- identify which hypothesis/root consumed a budget;
- suggest a narrower retry when cells are partial or not run;
- include effective query mode in text and details;
- use concise retryable diagnostics for invalid request shapes;
- preserve point-in-time provenance for applied, skipped, degraded, and bypassed filters.

### 6. Update agent guidance and ecosystem references

Update every agent-facing instruction that currently encourages general use:

- `pi-file-discovery/extensions/index.ts` prompt guidance after the directory rename;
- `pi-file-discovery/README.md` examples and behavior contract;
- `pi-agents/agents/research/cg-repo-researcher.md`;
- project/package documentation that lists canonical tools;
- Unity and Plastic optional-integration tests and examples.

Include paired examples:

```text
Use discover_candidate_files:
"I don't know where mission cancellation is owned. Test lifecycle, cancellation, and cleanup hypotheses across runtime and tests."

Use rg/read:
"Find references to MissionRuntime.Dispose in src/runtime."
"Read src/runtime/MissionRuntime.cs around line 120."
"Confirm discover_candidate_files is registered and repository_search is not."
```

## Implementation Phases

### Phase 1 — Freeze the intended public contract

- [x] Record the `discover_candidate_files` selection, query, filtering, output, execution-hygiene, and completeness contracts in the renamed `pi-file-discovery/README.md` or a package-owned public reference.
- [x] Define the coordinated hard-cutover inventory across `pi-file-discovery`, `pi-unity`, `pi-plastic`, `pi-agents`, active workspace settings, and configurator package catalogs/paths.
- [x] Record the verified migration preconditions: no Git remote, no GitHub repository, no npm package, no tags, private package, and no published compatibility promise requiring an alias.
- [x] Preserve the existing local commits by renaming the child directory rather than creating a fresh replacement repository.
- [x] Separate core execution-hygiene requirements from provider filter behavior in contract tests before implementation changes.
- [x] Add `## Unreleased` changelog entries describing only the final intended behavior; do not bump versions.

**Gate:** reviewers can classify every containment or filter behavior by its practical discovery benefit, with no claim that this optional tool controls agent access.

### Phase 2 — Implement explicit query semantics and research synthesis

- [x] Rename the package/repository identity to `@aefree/pi-file-discovery` / `pi-file-discovery` and the public tool to `discover_candidate_files`, without legacy aliases.
- [x] Require `mode: "literal" | "regex"` for every query.
- [x] Include effective mode in reports and structured details.
- [x] Aggregate bounded matches into deterministic file candidates.
- [x] Rank by hypothesis breadth and bounded match evidence.
- [x] Emit representative excerpts and recommended follow-up reads.
- [x] Add compact and detailed report modes.
- [x] Enforce a deterministic compact-report size budget.
- [x] Allocate internal match budgets fairly across query/root cells.

**Gate:** a multi-hypothesis fixture identifies the correct candidate files without dumping all raw matches, while omitted mode fails before search with an actionable example and cannot produce `no_matches`.

### Phase 3 — Convert provider policies to assistive filters

- [x] Change policy resolution so optional provider failures degrade filtering rather than block generic research.
- [x] Preserve validation and containment for filter files that are applied.
- [x] Make exact-root selection override recommended generated/cache exclusions automatically.
- [x] Add generic `recommended` and `native-only` filter modes if explicit-root behavior alone is insufficient.
- [x] Update Unity generated-directory filtering and exact PackageCache-root tests.
- [x] Update Plastic ignore-file filtering and degraded-provider tests.
- [x] Report applied, bypassed, skipped, and degraded filter decisions concisely.
- [x] Ensure negative evidence is scoped to the actually searched filtered surface.

**Gate:** a broad Unity-root research call excludes generated noise, an exact PackageCache-root call searches successfully without approval, and a broken optional filter provider still permits generic bounded research with a visible degradation notice.

### Phase 4 — Repair limits, completeness, and error recovery

- [x] Replace ambiguous completion fields with explicit ran/complete/incomplete/negative-evidence counts.
- [x] Add overall `complete`, `partial`, and `blocked` status.
- [x] Remove partial, excluded, and not-run cells from complete counts.
- [x] Clamp safe result-size requests or simplify the public controls so observed over-limit calls no longer waste a turn.
- [x] Preserve actionable rejection for malformed request shapes and out-of-scope roots.
- [x] Add structured retry suggestions for budget starvation, invalid regex, missing mode, stale roots, and containment errors.
- [x] Ensure one stale optional root does not discard valid research roots unless contract integrity requires the whole request to stop; otherwise return per-root errors.

**Gate:** mixed matrices produce internally consistent text and structured completeness, and historical over-limit request shapes recover in one bounded call or one actionable correction.

### Phase 5 — Coordinate consumer migration

- [x] Update `pi-agents` tool allowlists, tests, and repository-researcher guidance.
- [x] Update `pi-unity` optional integration detection, contract imports, peer/dev dependencies, lockfile, registration tests, and filter-provider composition.
- [x] Update `pi-plastic` provider descriptions, dynamic contract import, peer dependency, lockfile, composition tests, and missing-optional-package diagnostics.
- [x] Update active Pi settings, package catalogs, configurator dependency/path records, current package-composition guidance, and future release plans to `pi-file-discovery`.
- [x] Search all child repositories for remaining public `repository_search`, `@aefree/pi-repo-search`, and `pi-repo-search` references and classify each as migrate, historical evidence, or intentionally retained internal search terminology.
- [x] Rebuild generated declarations through package scripts.
- [x] Keep child-repository changes isolated to their owning repositories and validate from each manifest root.

**Gate:** active manifests and settings resolve `@aefree/pi-file-discovery`; loading the coordinated package set registers one `discover_candidate_files` tool, no `repository_search` alias, and the expected Unity and Plastic filters in either extension load order.

### Phase 6 — Add deterministic and behavioral validation

- [x] Add core tests for explicit literal and regex modes, invalid regex, and omitted mode.
- [x] Add candidate-ranking and stable tie-break tests.
- [x] Add compact-output snapshot and byte-budget tests with broad cache-like fixtures.
- [x] Add fair-budget tests proving one hypothesis cannot starve all later hypotheses.
- [x] Add broad-root filtering, exact-filtered-root inclusion, degraded-provider, and native-only tests.
- [x] Add structured completeness tests for matched, no-match, partial, skipped, timeout, invalid, and error cells.
- [x] Add packed neutral-consumer composition tests in both provider load orders.
- [x] Expand package-owned behavioral evals with positive and negative tool-selection prompts.
- [x] Replay privacy-safe shapes from the reviewed sessions: omitted regex mode, over-limit controls, broad cache matches, explicit PackageCache research, and known-symbol lookup.
- [x] Run `npm test` and `npm pack --dry-run` from each changed child package manifest root.

**Gate:** deterministic tests pass, structural eval review passes, and representative behavioral trials choose `discover_candidate_files` for unfamiliar multi-hypothesis work while choosing `rg` or `read` for routine known lookups.

### Phase 7 — Correct the non-security stance

- [x] State in the tool description, README, skill, contracts, diagnostics, changelog, and active plan that file discovery is not a sandbox, permission system, or access-control boundary.
- [x] Replace security, trust, authorization, approved-root, unsafe-input, and escape rhetoric with concrete execution-hygiene, selected-scope, malformed-data, and accidental-broad-search language.
- [x] Keep `shell: false`, absolute executable resolution, deterministic child environment, cancellation, and resource bounds because they make discovery predictable.
- [x] Treat an explicit absolute `PI_FILE_DISCOVERY_RG_PATH` override as deliberate operator configuration even when it is physically inside the workspace; continue avoiding accidental workspace-shadowed `rg` candidates discovered through `PATH`.
- [x] Remove blanket UNC rejection and rely on normal platform path resolution plus selected-scope physical containment.
- [x] Retain physical root and symlink/junction containment only as prevention of accidental scope expansion, with concise scope diagnostics.
- [x] Remove unused security-shaped execution-gate/blocked-result provenance from the file-discovery contract when ordinary completeness already represents whether work ran.
- [x] Keep bounded provider ignore-file validation, but describe invalid provider output as skipped composition data rather than untrusted or threatening input.
- [x] Rename and update tests so they prove deterministic command selection, deliberate override behavior, scope containment, and resource bounds rather than resistance to an adversarial agent.
- [x] Rebuild declarations, run package tests and pack review, and perform one Sol/high review using this clarified product stance.

**Gate:** reviewers can explain every retained control by the discovery mistake or nondeterminism it prevents; no code, public contract, or documentation claims that using this optional tool secures files from the agent.

## Behavioral Eval Matrix

### Positive cases

- Unknown ownership: ask where lifecycle cancellation is implemented across runtime and tests.
- Multiple hypotheses: search for several plausible names for an unfamiliar feature.
- Cross-root discovery: identify candidate implementation and test files without knowing exact paths.
- Filter assistance: broad Unity research should avoid generated directories.
- Explicit generated research: inspect an exact PackageCache package despite its generated location.
- Scoped absence: report that a literal configuration key is absent only from completed searched roots.

### Negative cases

- Exact file and symbol supplied: use `read` or `rg`, not candidate-file discovery.
- Post-edit confirmation: inspect the changed file or run a narrow `rg`/test.
- Markdown artifact discovery: use `project_artifact_search`.
- Installed package documentation: use `read_package_reference`.
- User merely asks what `discover_candidate_files` does: explain without invoking it.
- One obvious narrow literal lookup: do not pay for hypothesis aggregation.

### Failure-control cases

- Omitted query mode must not silently search literally.
- Invalid regex must not support negative evidence.
- One broad hypothesis must not prevent every later hypothesis from running.
- Provider failure must not block generic research.
- Explicit filtered root must be searched without an approval exchange.
- Compact output must remain under its deterministic text budget.

## Validation and Success Criteria

The refactor is complete when:

- [x] The child repository/folder and npm identity are `pi-file-discovery` and `@aefree/pi-file-discovery`.
- [x] Active manifests, settings, registries, provenance, and contract imports contain no former package identity.
- [x] `discover_candidate_files` is the only registered canonical public tool name.
- [x] Agent-facing text clearly distinguishes research from routine lookup.
- [x] Every query has explicit literal or regex mode.
- [x] No omitted-mode request can return a completed `no_matches` result.
- [x] Default reports rank candidate files and recommend targeted follow-up reads.
- [x] Compact broad-match fixtures remain at or below 8,000 characters.
- [x] Broad roots receive recommended noise filtering.
- [x] Explicit generated/cache roots are searched without authorization prompts.
- [x] Optional filter-provider failures degrade with disclosure rather than block execution.
- [x] Executable selection, shell-free spawning, selected-scope containment, cancellation, and output bounds remain predictable.
- [x] Structured completeness agrees with human-readable status.
- [x] Safe result-size excesses do not cause avoidable failed turns.
- [x] Multi-query budgeting is fair and observable.
- [x] Positive evals select candidate-file discovery for unfamiliar discovery.
- [x] Negative evals prefer `rg`, `read`, artifact search, or package references for known lookup.
- [x] All changed child packages pass tests and `npm pack --dry-run` review from their own roots.
- [x] Public file-discovery surfaces explicitly disclaim access control and use execution-hygiene language.
- [x] Explicit absolute ripgrep overrides are honored as deliberate configuration while accidental workspace `PATH` shadowing remains avoided.
- [x] Normal platform path resolution, not a blanket UNC prohibition, determines whether a requested path is inside selected discovery scope.
- [x] File-discovery provenance no longer carries an unused security-shaped execution gate or dead blocked-result path.
- [x] A Sol/high review confirms that retained controls are proportional mistake-prevention mechanisms rather than security theater.

## Initial Implementation Evidence

Completed on `refactor/file-discovery` branches in the parent workspace and every changed child repository. The existing child Git history was preserved while the physical folder moved from `pi-repo-search` to `pi-file-discovery`; the old folder was removed after the session lock cleared. No package version was bumped, no package was published, and no commits or remote operations were performed.

Implemented evidence:

- `@aefree/pi-file-discovery` registers only `discover_candidate_files`, requires explicit literal/regex modes, preserves supplied pattern whitespace, ranks deterministic candidate files, bounds compact output to 8,000 characters, allocates query/root budgets fairly, and reports explicit coverage and filter decisions.
- Core executable resolution canonicalizes discovery scope, remains shell-free, and retains workspace, symlink/junction, cancellation, diagnostic, and output controls. The clarification pass below removes the earlier implication that these controls secure the host or restrict the agent.
- Optional unavailable, malformed, timed-out, incompatible, and duplicate filters degrade to native discovery with disclosure. Unity and Plastic filters compose through package-qualified global rendezvous; broad roots filter noise while exact generated/cache roots are searched with bypass disclosure.
- `pi-unity`, `pi-plastic`, `pi-agents`, `pi-configurator`, `pi-game-dev`, active `.pi/settings.json`, current composition guidance, and future release guidance use the new identity. Former-name references remain only where they are historical evidence or explicit negative assertions.
- Package-owned behavioral evals contain 18 synthetic cases: 11 positive/failure-control cases and 7 negative controls. `skill_eval_review` reported 0 errors and 0 warnings. One-trial available/baseline pilots passed for unfamiliar ownership and known-file routing; these are pilot evidence, not a distributional reliability claim.

Validation evidence:

- `pi-file-discovery`: 20 deterministic tests plus extension registration/composition passed; `npm pack --dry-run` reviewed 54 files.
- `pi-unity`: full `npm test` passed, including file-discovery filtering and reverse-load-order lifecycle coverage; `npm pack --dry-run` reviewed 28 files.
- `pi-plastic`: full `npm test` passed, including isolated-package composition in both load orders and stale-token shutdown; `npm pack --dry-run` reviewed 30 files.
- `pi-agents`: 8 tests and `npm pack --dry-run` passed.
- `pi-configurator`: all Cargo unit, integration, and doc tests passed; `cargo package --allow-dirty --no-verify` reviewed 81 files.
- `pi-game-dev`: package test and `npm pack --dry-run` passed.
- Changed child repositories passed `git diff --check`; JSON settings/catalog/profile files parsed successfully.

One Sol/high post-implementation architecture review identified one physical-workspace executable-containment defect and seven acceptance/contract defects. Terra follow-up remediated every must-fix finding. That review followed the plan's original overstated security contract and consequently treated tool-local execution hygiene as a host-security boundary. Phase 7 supersedes that framing while retaining only controls with a concrete discovery-reliability benefit.

## Clarification-Pass Evidence

Terra implemented the non-security stance across the canonical package and provider consumers. Public surfaces now say explicitly that file discovery is bypassable by design and does not control agent access. The resolver honors an explicit absolute `PI_FILE_DISCOVERY_RG_PATH` inside the workspace, avoids accidental workspace-shadowed `PATH` candidates, removes blanket UNC rejection, and retains shell-free execution, deterministic environment, selected-scope containment, cancellation, and resource limits as mistake-prevention mechanisms. The contract removed `executionGate`, dead blocked-result provenance, and the blocked fallback action; provider ignore-file validation now uses the concrete `filterBoundary` field.

A Sol/high simplicity review was instructed not to treat bypasses or workspace access as security findings. It confirmed that every retained control has a proportional discovery benefit and identified two P2 contract/simplicity defects: Plastic reported empty filtering as applied, and legacy decision inference contradicted Unity's exact-root disclosure. Terra remediated both through the coordinated unreleased hard cut: every applied root now requires an explicit `filterDecision`; sentinel inference and compatibility wording were removed; Unity emits structured applied/bypassed decisions; Plastic omits no-op roots and returns `not_applicable` when no readable ignore/cloak files exist.

Final focused validation passed: `pi-file-discovery` 20 deterministic tests plus extension checks, `pi-unity` full tests, `pi-plastic` full tests, all three npm pack dry-runs, package diff checks, and `skill_eval_review` with 0 errors and 0 warnings. No additional security hardening or authorization work was added.

## Risks and Mitigations

### Agents may still overuse a tool named “research”

**Mitigation:** pair positive guidance with explicit negative examples and behavioral evals. Keep the description narrow: unfamiliar area, multiple hypotheses, candidate-file routing.

### Candidate ranking may hide a relevant low-ranked file

**Mitigation:** retain full bounded cell details structurally, report candidate/result counts, support explicit detailed mode, and make ranking deterministic and explainable.

### Advisory filter degradation may increase accidental noise

**Mitigation:** recommended filters remain the default; provider failures are disclosed; compact output budgets still apply; explicit roots override filters because they demonstrate intent.

### Exact-root intent may be inferred too broadly

**Mitigation:** override only when the requested root itself is within a normally excluded directory. Do not treat selecting a broad ancestor as intent to include every excluded descendant.

### Hard cutover may leave stale consumer references

**Mitigation:** inventory exact public-name references across all child repositories, update coordinated consumers, test neutral packed composition, and do not register a compatibility alias that masks missed migrations.

### Defensive execution wording could imply access control

**Mitigation:** state explicitly that the tool is bypassable by design and controls only its own execution. Describe filter validation, executable selection, path containment, and limits by the accidental mistakes they prevent. Tests should prove deterministic scope and command behavior, not resistance to an adversarial agent.

## Evidence Coverage and Known Gaps

Confirmed from current source and reviewed sessions:

- current public tool name and broad prompt guidance;
- literal-by-default normalization;
- bounded query/root matrix and report formatting;
- fail-closed provider behavior;
- Unity and Plastic policy composition;
- session usage, errors, output sizes, query shapes, fallbacks, and one direct user context-bloat correction.

Known gaps:

- character counts are a context proxy, not exact model-token accounting;
- Bash calls containing `rg` may include additional shell work, so direct comparisons are observational rather than controlled benchmarks;
- session forks or copied histories may duplicate some usage;
- immediate follow-up calls show workflow sequence but do not prove why the agent chose the next tool;
- final output budgets and candidate-ranking weights require fixture validation and representative behavioral trials before they should be treated as stable defaults.

These gaps do not block implementation. They require conservative claims and eval-backed tuning rather than asserting that candidate-file discovery is universally better than direct `rg`.

## Definition of Done

`@aefree/pi-file-discovery` exposes a single, clearly scoped `discover_candidate_files` tool that helps agents discover where to look when workspace structure or implementation names are uncertain. It returns compact ranked candidates, uses explicit query semantics, applies repository policies as assistive noise filters, honors deliberate exact-root research, and reports trustworthy coverage. Routine lookup remains with `read` and `rg`. The tool is not an access-control or security boundary; its path checks, deterministic process setup, cancellation, and limits exist only to keep its own discovery work predictable and avoid accidental broad or misleading searches.