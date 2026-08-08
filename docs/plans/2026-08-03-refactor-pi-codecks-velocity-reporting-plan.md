---
title: "Refactor pi-codecks Velocity Reporting Around Factual Observations"
status: "done"
packages:
  - "pi-codecks"
tags:
  - "codecks"
  - "velocity"
  - "data-integrity"
  - "reporting"
  - "refactor"
---

# Refactor pi-codecks Velocity Reporting Around Factual Observations

## Status

Proposed. This plan records the agreed direction following separate methodology and implementation reviews of the velocity-reporting change introduced in commit `9a68dc0`. No implementation changes are included in this plan.

This is a workspace-level plan. Public package documentation should be updated inside `pi-codecks` only when the resulting behavior and contracts are implemented and ready for package consumers.

## Problem

The current `codecks_velocity_report` workflow mixes three responsibilities:

1. retrieving factual completed-Run observations from Codecks;
2. applying situation-specific transformations such as exclusions, configuration selection, participation windows, and weekly normalization; and
3. interpreting transformed observations as capacity statistics.

That coupling hides consequential policy choices inside basic retrieval. A missing calendar week, missing `finishStats`, excluded leave Run, absent team member, partial reporting boundary, or mixture of Run configurations can all affect the sample differently, but the current report does not preserve enough provenance to distinguish them.

The implementation also has immediate correctness gaps:

- `rosterPath`, `csvPath`, and `summaryMarkdownPath` call an undefined `resolveFilePath` helper;
- supplied `sprintConfig` filters use broad matching that can select unintended configurations without disclosing their identities;
- missing completed-Run statistics are converted to zero effort;
- label exclusions and gap omission are enabled implicitly;
- roster participation bounds are applied only to Run start dates;
- date validation is incomplete;
- the recent-Run cap is applied before date filtering and can truncate requested history without clear disclosure; and
- tests cover pure arithmetic but not the complete tool contract or ambiguous data conditions.

Codecks projects legitimately use multiple Run configurations, variable Run lengths, and changing team participation. The package must support those setups without pretending that one normalization or filtering policy is universally correct.

## Outcome

Refactor velocity reporting into explicit, reusable layers:

1. **Observation cache updater** queries Codecks once and atomically updates a caller-owned JSON cache containing both completed-Run snapshots and delivered-card observations.
2. **Optional transformations** consume that cache and apply named, inspectable policies for date/configuration selection, team scope, exclusions, weekly normalization, gaps, partial periods, and aggregation.
3. **Interpretation and artifacts** compute descriptive statistics from the transformed sample and produce structured, CSV, or Markdown outputs without querying Codecks again.

The default behavior should favor factual fidelity and explicit ambiguity over hidden convenience. Agents select transformations based on user intent. A named `standard_velocity` preset supplies common behavior, but every expanded transformation remains visible in report provenance.

## Non-goals

- Do not infer actual day-by-day work completion from Run-level totals.
- Do not query every card merely to reconstruct a completed Run when Codecks already provides a valid `finishStats` snapshot; delivered-card queries are a separate factual stream needed to include cards delivered outside Runs.
- Do not impose a package-level rule that separate Run configurations use separate effort scales. For this package, effort is universal within one Codecks organization unless the caller asks for narrower grouping.
- Do not treat effort points as hours or decide whether values are comparable across different organizations or teams. Cross-team interpretation is a user-level analytical choice, not a factual retrieval rule.
- Do not establish one mandatory organization-wide vacation, gap-week, or participation policy.
- Do not add project-specific team names, Run labels, configuration names, or roster contents to the public package.
- Do not bump the package version until a release is explicitly requested.

## Terminology

- **Observation cache** — a caller-owned, schema-versioned JSON document containing one organization's factual Run snapshots, delivered-card observations, completeness metadata, and refresh provenance.
- **Run observation** — factual metadata and delivered-effort state from one completed Codecks Run snapshot.
- **Delivered-card observation** — one card's delivery/completion facts, effort state, assignee, and Run assignment if any; Run assignment is not required.
- **Run-attributed effort** — completed effort reported by Run `finishStats`.
- **Calendar-delivered effort** — known effort on cards delivered in a calendar period, regardless of Run assignment.
- **Observed zero** — Codecks explicitly supplied an effort value of zero.
- **Missing effort** — Codecks did not supply the relevant Run done bucket or card estimate; this is not an observed zero.
- **Transformation** — an explicit operation that selects, excludes, groups, clips, allocates, or fills observations before statistics are calculated.
- **Normalization** — modeled allocation of Run-level effort into fixed calendar periods; card delivery is bucketed directly by delivery date.
- **Participation metadata** — optional user-supplied team membership dates or exclusions; missing Codecks assignee data does not by itself prove participation or non-participation.
- **Gap** — a complete calendar period with no delivered-card observations. Under `standard_velocity` it is zero delivery unless explicitly excluded; incomplete retrieval remains unknown.

## Design decisions

### 1. Preserve facts before applying policy

The package should first update a reusable factual cache containing enough provenance to explain every later result. Retrieval must not silently apply label exclusions, participation clipping, missing-week omission, or analytical statistics. It may return observations across Run configurations because effort is treated as universal within one Codecks organization, but it must preserve configuration identity so callers can filter or group later.

The updater queries Codecks; report generation consumes the cache and does not repeat those queries. The same cache can support multiple reports, transformations, teams, and artifact formats.

### 2. Keep team interpretation outside the factual cache

A separate reusable roster file maps stable Codecks user IDs to report names and optional organization/team/person exclusions or membership dates. The observation cache remains organization-wide and team-neutral so different reports can apply different team definitions.

Until Codecks assignee semantics are proven from fixtures, preserve states such as `observed_effort`, `observed_zero`, `assignee_absent`, and `finish_stats_missing` without interpreting absence as non-participation or zero delivery. User-supplied membership dates are interpretation metadata, not inferred Codecks facts. Do not implement proportional participation clipping without a separately justified policy.

### 3. Distinguish missing effort from observed zero

`finishStats` is a completed-Run snapshot, not a card-completion flag. Missing `finishStats` does not establish that cards or effort were unfinished. Preserve an explicit state, for example:

```json
{
  "effort": null,
  "effortStatus": "missing_finish_stats"
}
```

A confirmed zero remains numeric:

```json
{
  "effort": 0,
  "effortStatus": "observed"
}
```

For delivered cards, preserve Codecks' distinction between explicit zero effort and no estimate. Reports continue using the sum of known effort when estimates are missing, while disclosing missing-effort card counts and incomplete effort coverage. The tool reports data hygiene; it does not block reporting or enforce estimation practices. Missing Run snapshot statistics likewise remain missing rather than becoming zero.

### 4. Preserve configuration identity without imposing scale boundaries

Every Run observation carries stable configuration identity and display metadata. The package treats effort as universal within one Codecks organization, so a factual organization-wide result may include multiple Run configurations by default. Configuration identity remains available for user-requested filtering, grouping, diagnostics, and explanation.

When a caller supplies a configuration selector, prefer exact stable identity over substring or color matching; ambiguous human input must produce candidate guidance rather than silently selecting unintended Runs. Weekly normalization remains useful when one organization mixes weekly, biweekly, and variable-length Runs. Whether effort should be separated by team or compared across organizations is an interpretation choice that the user must provide to the agent, not a policy baked into retrieval.

### 5. Make transformations explicit and ordered

The report contract should return a transformation manifest recording names, arguments, order, input/output counts, exclusions, and warnings. Likely transformations include:

- effort-measure selection (`calendar_delivered` or `run_attributed`);
- report date-window and optional configuration selection/grouping;
- roster team/person selection without inferred participation;
- Run-label exclusion for Run-attributed reports;
- explicit organization/team/person date exclusions for calendar-delivered reports;
- direct weekly card bucketing or modeled weekly Run normalization;
- gap-period and partial-period handling;
- missing-effort coverage annotation; and
- fixed biweekly aggregation.

Defaults must be documented in the tool schema and output. Factual cache output is the base behavior; agents choose transformations based on the user's request. `standard_velocity` is a named preset whose expanded transformations are always reported. It may be customized with `excludeLabels` to replace Run-label defaults (including `[]` to disable them) and `additionalExcludeLabels` to extend them.

### 6. Keep structured statistics machine-safe without inventing observations

Empty sums may remain `0`, but statistics that require observations should preserve availability explicitly. For example:

```json
{
  "sampleWeeks": 0,
  "totalEffort": 0,
  "mean": null,
  "statisticsAvailable": false
}
```

Human-readable output may say `N/A`, `—`, or `no observations`; structured output must distinguish absence from an observed mean of zero. Variance and standard deviation should disclose when the sample size is insufficient rather than implying measured zero volatility.

### 7. Normalize at full precision

Keep unrounded allocation values through weekly, biweekly, and statistical calculations. Round only presentation fields. Preserve enough totals to test conservation from selected Run effort to normalized periods, subject to explicitly clipped/excluded effort.

### 8. Cache and report artifacts have distinct roles

The caller-owned observation cache is a canonical, schema-versioned JSON document validated against one Codecks organization. Incremental updates refetch a configurable overlap, defaulting to 10 days, and replace matching observations by stable Codecks identity. Explicit date-window and full refresh modes repair older history. Updates use atomic replacement.

`csvPath` and `summaryMarkdownPath` are independent report destinations. Resolve cache, roster, and report paths against the active Pi workspace using a centralized, tested path policy. Reject traversal/symlink escapes according to package safety policy and reject output destinations that canonicalize to the same file.

### 9. Preserve two factual effort measures

Cache both Run snapshots and delivered-card observations:

- `runAttributedEffort` uses Run `finishStats` and supports Run planning/attribution analysis;
- `calendarDeliveredEffort` sums known effort from cards delivered during a calendar period, including cards assigned to no Run.

Preserve Run-wide `finishStats.progress.done` and per-assignee statistics independently; do not assume roster-member values sum to the Run-wide total. Reports may intentionally sum a selected roster as a separate derived scope. Standard capacity reporting uses calendar-delivered effort, while Run-attributed reporting remains available for comparison and audit.

### 10. Define standard calendar-period behavior

Weekly periods are canonical. For `standard_velocity`:

- complete, non-excluded weeks with no delivered cards count as zero delivery;
- an optional policy may show those zero weeks while excluding them from statistics;
- incomplete retrieval periods remain unknown rather than zero;
- current or boundary partial periods are shown and labeled but excluded from standard statistics unless explicitly included;
- delivered cards with missing estimates remain counted, known effort is summed, and incomplete effort coverage is disclosed; and
- optional fixed biweekly periods use a stable global Monday anchor by default, with a caller-supplied Monday anchor supported for organizational cadence.

Rolling two-week trends, if supported, are a separate transformation rather than discrete biweekly periods.

### 11. Scope exclusions by factual measure

Default vacation/holiday/break/leave label exclusions apply only to Run-attributed reporting. Calendar-delivered reporting does not infer leave from Run labels. It uses explicit excluded date ranges from report or roster input, scoped to organization, team, or person. Overlapping exclusions are deduplicated while retaining reason and source. Agents may suggest date exclusions after inspecting visible leave Runs, but tools do not silently infer them.

## Proposed contracts

Exact public names should be chosen during implementation after checking backward compatibility, but the architecture should expose these conceptual contracts.

### Observation cache

The canonical JSON cache should include:

- schema version and Codecks organization/account identity;
- creation, last-refresh, requested-window, overlap, and completeness metadata;
- stable-keyed completed-Run observations;
- stable-keyed delivered-card observations;
- refresh warnings and replacement/removal counts; and
- no team roster or report interpretation state.

Each Run observation should preserve Run identity, label, dates, configuration identity, Run-wide and per-assignee `finishStats`, source paths, effort states, and data-quality warnings. Each delivered-card observation should preserve card identity/reference, delivery timestamp, assignee identity, Run assignment if any, explicit effort value or missing-estimate state, and retrieval provenance.

### Transformation manifest

Each applied transformation should report:

- transformation name and contract version;
- arguments/policy;
- input and output observation counts;
- excluded or clipped Run/period references and reasons;
- amount of effort excluded or clipped when meaningful; and
- warnings about ambiguity, partial periods, sparse calendars, or mixed configurations.

### Period record

Normalized period records should include:

- period start/end and alignment/anchor;
- contributing card and/or Run references plus configuration identities where applicable;
- measure basis (`calendar_delivered` or `run_attributed`);
- known effort at full internal precision plus presentation value;
- delivered-card count and missing-effort count;
- completeness classification such as `complete`, `partial_boundary`, `gap`, or `missing_data`; and
- whether the value is observed, modeled, filled, or unavailable.

## Implementation phases

### Phase 0 — Characterize and protect the current contract

Before refactoring:

- add end-to-end harness coverage for the registered velocity tool;
- capture current structured output fields and argument aliases;
- test current behavior for one person, aggregate team scope, roster scope, multiple configurations, missing statistics, zero effort, and output files;
- decide which current fields can remain compatible and which require a response-schema version change; and
- add a compile/typecheck command capable of catching unresolved symbols such as `resolveFilePath`.

**Gate:** tests demonstrate the current public surface and fail for the known unresolved path behavior before the fix.

### Phase 1 — Fix workspace-bound cache, roster, and output paths

Implement or reuse one centralized path resolver based on the active workspace root.

- `observationsPath` is the caller-owned JSON cache read and atomically updated by the observation tool, then read by report tools.
- `rosterPath` is an optional separate input used for team identity, membership metadata, and scoped date exclusions.
- `csvPath` and `summaryMarkdownPath` are independent report outputs.
- Resolve and validate all paths before reads or writes.
- Reject identical or canonically aliased output destinations.
- Define behavior for relative paths, absolute paths, parent traversal, nonexistent output parents, symlinks/junctions, and files outside the active workspace.

**Gate:** registered-tool tests atomically update/read the cache, read JSON/simple-YAML rosters, and write each report artifact independently while traversal, aliases, and symlink/junction escapes follow the documented policy.

### Phase 2 — Add a caller-owned observation cache updater

Introduce a separate tool that updates `observationsPath` without producing analytical conclusions.

- Validate cache schema and organization identity before merging.
- Support incremental refresh with configurable `overlapDays`, defaulting to 10.
- Support explicit date-window and full refresh modes.
- Query completed, non-deleted Run snapshots once per update while preserving configuration metadata.
- Query delivered cards by delivery/completion timeframe regardless of Run assignment.
- Replace refreshed observations by stable Codecks identity and atomically write the complete JSON document.
- Preserve observed zero separately from missing Run statistics and missing card estimates.
- Validate Run/card dates without silently dropping malformed observations.
- Record query limits, selected counts, replacement/removal counts, requested windows, and bounded completeness.
- Keep team names, participation rules, exclusions, normalization, and statistics out of the cache.

Research exact Codecks completion fields, historical correction behavior, stable card/Run/configuration identities, pagination, and deletion/reopening semantics before finalizing merge keys.

**Gate:** one update populates both Run and delivered-card streams; a second overlapping update replaces corrections without duplicates; reports can reuse the cache with zero Codecks requests.

### Phase 3 — Preserve and resolve Run configurations safely

Replace broad substring/color matching when the caller requests configuration filtering, while allowing organization-wide retrieval to include all configurations.

- Resolve stable configuration IDs exactly.
- Permit exact visible-name selection only when unambiguous.
- Return candidates for ambiguous names.
- Include all configurations by default for organization-wide factual retrieval and normalized summaries.
- Offer optional grouping or filtering when the caller requests it.
- Apply retrieval/sample limits without letting one configuration hide the bounded completeness of another; disclose per-configuration counts where useful.
- Carry configuration identity through raw Runs, periods, CSV, Markdown, and statistics.

**Gate:** organization-wide summaries may combine configurations under the documented universal-effort assumption, requested configuration filters cannot accidentally match overlapping names/shared colors, and every contributing Run retains its configuration provenance.

### Phase 4 — Implement composable transformations

Move current filtering and normalization behavior behind explicit transformation policies.

Start with a bounded set rather than a generic user-programmable pipeline:

1. measure selection (`calendar_delivered` or `run_attributed`);
2. report date-window selection;
3. optional configuration selection/grouping;
4. team/person selection from a separate roster;
5. Run-label exclusion for Run-attributed reporting, with replacement and extension controls;
6. explicit organization/team/person date exclusions for calendar-delivered reporting;
7. weekly bucketing or Run normalization;
8. gap handling (`include_zero`, `show_exclude_from_statistics`, or another explicit policy);
9. partial-period handling, with visible-but-excluded as the standard default; and
10. fixed biweekly aggregation with stable global or caller-supplied Monday anchor.

Define transformation order explicitly. Do not permit `standard_velocity` to hide its expanded manifest. Its calendar-delivered default counts complete non-excluded empty weeks as zero, keeps incomplete periods unknown, shows but excludes partial periods from statistics, and continues through missing card estimates while disclosing known-effort coverage.

Do not infer participation from missing assignee entries and do not implement proportional clipping until Codecks semantics and representative data justify it.

**Gate:** every change from cached observations to the statistical sample is attributable to one manifest entry with testable counts and reasons.

### Phase 5 — Rework statistical summaries

Calculate summaries from transformed period records.

- Use full-precision period values internally.
- Preserve total effort and conservation diagnostics.
- Return mean and percentiles only when at least one valid period exists.
- Return sample variance/deviation only when the chosen statistical contract has sufficient observations.
- Document the percentile convention as interpolated historical quantiles rather than necessarily observed values.
- Either expose Tukey outlier fences with their method and sample caution or remove them from the public result until they have a defined reporting use.
- Keep P25/P50/P75 interpretation in guidance rather than treating them as guarantees.
- Report sample composition: complete, partial, gap-filled, excluded, and missing-data period counts.

**Gate:** empty, single-period, sparse, partial, and ordinary samples remain distinguishable in both structured and human-readable output.

### Phase 6 — Rebuild CSV and Markdown reporting around provenance

Update artifact formats to separate factual and derived records.

CSV should support stable record types for:

- raw Run observations;
- raw delivered-card observations;
- exclusions and reasons;
- calendar and normalized periods;
- transformation metadata; and
- statistical summaries.

Markdown should state:

- included configuration identities and any user-requested filtering/grouping;
- roster/team mapping, user-supplied membership metadata, and organization/team/person date exclusions;
- date range and completeness/truncation;
- all transformations and exclusions;
- whether periods are modeled, partial, gap-filled, or unavailable; and
- sample counts alongside every interpretation.

Do not describe a capped query as “all available.” Escape untrusted Codecks/roster text safely in Markdown tables and CSV.

**Gate:** a reader can reconstruct why each period and summary value exists from the report artifacts without consulting implementation defaults.

### Phase 7 — Update tool and skill guidance

Revise `README.md`, tool descriptions, package references, and `skills/codecks-velocity-reporting/SKILL.md`.

- Explain the observation-cache updater versus cache-consuming transformations and interpretation.
- Explain `calendarDeliveredEffort` versus `runAttributedEffort`, including unassigned delivered cards.
- Present weekly Run normalization as a useful model for variable Run lengths, while card delivery is bucketed directly by delivery date.
- Explain that effort is treated as universal within one Codecks organization, that mixed Run lengths can be normalized together, and that configuration filtering/grouping is optional.
- Explain roster name mapping separately from participation policy.
- Explain missing effort versus observed zero.
- Name recommended presets and expand their transformations in outputs.
- Explain gap and partial-period policies.
- Preserve warnings about small samples and explain that comparisons across teams or organizations require user-supplied context, while configurations inside one organization are treated as sharing an effort scale.

Record only the final public behavior under `CHANGELOG.md` → `Unreleased`; do not document abandoned implementation attempts.

**Gate:** a fresh agent can select a configuration/roster/transformation policy without reading package source or assuming missing weeks mean vacation.

### Phase 8 — Validation and release readiness

Run validation from `pi-codecks/`, the child package manifest root.

Required focused coverage:

- observed zero versus missing `finishStats`/done bucket and missing card estimate;
- delivered cards assigned to a Run, another Run, or no Run;
- calendar-delivered versus Run-attributed totals without double counting;
- malformed or reversed Run/card dates;
- empty and single-period statistics;
- weekly and biweekly Runs normalized together within and across configurations;
- organization-wide retrieval plus optional configuration grouping/filtering;
- overlapping configuration names and shared colors;
- sparse calendars and explicit gap policies;
- partial report boundaries and partial biweekly periods;
- default, replacement, disabled, and extended Run-label exclusions;
- explicit organization/team/person calendar exclusions and overlap deduplication;
- roster name mapping without inferred participation filtering;
- missing assignee entries preserved without interpreting zero/non-participation;
- full-precision effort conservation and presentation rounding;
- complete empty weeks counted as zero plus the optional statistics-exclusion policy;
- missing estimates disclosed while known-effort reporting continues;
- 10-day default incremental overlap, custom overlap, explicit-window refresh, corrections, and stable-key deduplication;
- cache organization mismatch, schema validation, completeness, truncation, and atomic replacement;
- roster JSON/simple-YAML parsing;
- independent and aliased cache/output paths;
- Markdown/CSV escaping; and
- tool registration, aliases, structured errors, and text rendering.

Then run the package's full test suite, typecheck/static validation, secret scan, and `npm pack --dry-run`, reviewing the included tarball files. Publication and version changes require separate authorization.

**Gate:** focused and full validation pass, the tarball contains only intended public material, and no report silently converts missing facts into analytical claims.

## Compatibility and migration

Prefer an additive migration where practical:

- introduce a response schema version for observation/provenance fields;
- retain existing argument aliases when semantics remain safe;
- preserve current convenience behavior only as an explicitly named legacy/recommended preset, not an invisible default;
- warn before removing or changing fields consumed by existing agents; and
- keep pure helper exports stable only where they still represent the revised precision and completeness semantics.

If safe defaults cannot be introduced compatibly, document the breaking contract and defer the SemVer/version decision until release preparation.

## Resolved product decisions

1. Use a separate observation-cache updater and cache-consuming report tool so one Codecks query/update can feed multiple outputs and analyses.
2. Store observations in a caller-owned, canonical, atomic JSON cache scoped to one Codecks organization.
3. Support incremental refresh with configurable overlap defaulting to 10 days, plus explicit date-window and full refresh.
4. Cache both Run snapshots and delivered-card observations; expose Run-attributed and calendar-delivered effort as distinct measures.
5. Use calendar-delivered effort for standard capacity reporting so cards outside Runs are included.
6. Let agents select transformations from user intent; provide a fully expanded `standard_velocity` preset.
7. Run-label vacation/holiday/break/leave exclusions apply to Run-attributed reporting and support replacement, disabling with `[]`, and extension.
8. Calendar-delivered exclusions use explicit organization/team/person date ranges from report/roster input, not inferred Run labels.
9. Preserve explicit zero separately from missing Run statistics or missing card estimates. Continue reporting known effort and note missing estimates without enforcing hygiene.
10. Preserve Codecks Run-wide and assignee effort independently; roster sums are optional derived scopes.
11. Treat a complete, non-excluded empty calendar week as zero in `standard_velocity`; optionally show such weeks while excluding them from statistics.
12. Show partial periods but exclude them from standard statistics unless explicitly included.
13. Use canonical weekly periods; optional biweekly periods use a stable global Monday anchor or caller-supplied Monday anchor.
14. Keep team definitions in a separate reusable roster; preserve membership dates as user interpretation and do not infer participation from missing assignee entries.
15. Support organization-, team-, and person-scoped explicit date exclusions with reasons and deduplication.

## Implementation research questions

These require Codecks API/source fixtures rather than product-policy interviews:

1. Which card field and transition semantics authoritatively represent delivery/completion time, including reopened or re-completed cards?
2. Which stable card and Run identities support overlap replacement and deletion/reopening reconciliation?
3. What exact fields establish stable Run configuration identity across historical Runs?
4. What does presence or absence in `finishStats.assignee` establish about participation versus zero delivery?
5. How do pagination and query limits prove completeness for a calendar week and support safe zero-week classification?
6. Can historical Run/card corrections be reliably discovered within the overlap window, and what explicit refresh behavior is required outside it?

## Review checkpoints

- **After Phase 2:** review the factual observation schema with a Codecks domain owner before transformations depend on it.
- **After Phase 4 design:** review transformation semantics against representative weekly, biweekly, leave, and changing-participation histories.
- **Before public contract changes:** review backward compatibility and agent guidance.
- **Before release preparation:** perform one bounded implementation/data-integrity review after focused validation passes.

## Completion criteria

This plan is complete when:

- cache, roster, and output paths work under a documented workspace-safe policy;
- the caller-owned JSON cache atomically preserves organization-scoped Run and delivered-card facts with refresh/completeness provenance;
- reports consume the cache without repeating Codecks queries;
- observed zero, missing completed-Run statistics, and missing card estimates are distinguishable;
- mixed configurations retain provenance and may be combined under the documented organization-wide effort assumption, while user-requested grouping/filtering remains available;
- every filter, allocation, clipping, gap, and partial-period decision appears in a transformation manifest;
- normalized/calendar periods preserve provenance, measure basis, missing-estimate counts, and completeness classification;
- calendar-delivered reporting includes cards outside Runs;
- complete non-excluded empty weeks, partial periods, explicit exclusions, and incomplete retrieval remain distinguishable;
- statistics expose sample sufficiency rather than conflating unknown data with observed zero capacity;
- CSV, Markdown, structured output, and guidance disclose the same methodology;
- focused and full package tests pass; and
- package/version/release changes occur only under separate authorization.
