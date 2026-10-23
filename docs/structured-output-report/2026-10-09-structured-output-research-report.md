---
title: "Structured output and codemode: implementation, usage, and adoption research"
status: research
tags:
  - structured-output
  - codemode
  - pi-packages
packages:
  - pi-codecks
  - pi-plastic
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
---
# Structured output and codemode research

Research date: **2026-10-09**. This report combines three parallel subagent investigations: one fresh implementation reviewer for Codecks/Plastic, one recent-usage investigator, and one adoption-scope investigator. The parent checked the principal implementation findings against current source. Research does not authorize fixes, dependency changes, live operations, releases, or publication.

## Executive summary

**Use Codecks and Plastic as the established integration pilots; do not repeat a one-tool pilot ladder in every smaller package.** Their producer-owned schemas, single-execution adapters, bounded data and conservative mutation receipts are valuable foundations. Their existing host-test sources cover more than codemode alone.

However, distinguish established implementation/testing patterns from demonstrated operational adoption:

- Recent sampled sessions contain real Plastic calls, primarily development/sandbox verification. They demonstrate mixed-tool batching, **not** DTO filtering, result-dependent chaining, typed failure handling or measured context savings.
- No real Codecks operation was found in the incomplete sample. This is not evidence that Codecks is unused or broken.
- Current source has a Plastic direct-call presentation problem, a Codecks reusable-identity clipping edge case, and stale validation-runtime pins. These should not be copied into the new packages.
- There are **four active repository lanes, not five**. `pi-skill-evals` is historical/private; its two tools now belong to `pi-package-development`.
- The active adoption inventory is **20 registered tools**: artifacts 8, file discovery 1, Unity docs 7, package development 4. This is a suitability inventory, not a claim that all can be migrated by merely adding a schema. Recovery/build/scaffold effects need producer evidence and operation-specific gates.

## Evidence and revisions

| Repository | Inspected HEAD |
|---|---|
| pi-codecks | `5dd4fac2c59d53e1bfe424c60cc022c50ca735eb` |
| pi-plastic | `33eb9024bdfd0593d541afd715a0c401b22d4cc5` |
| pi-project-artifacts | `c5608dac5402a46417391b01e6e3cc055ee73b9f` |
| pi-file-discovery | `576f7c1f0f039bce625eb2157be46a33b193e263` |
| pi-unity-docs | `ff345f9e208d8290e69f37fad90663ea0acc91ad` |
| pi-package-development | `7d5bf6531dbbe4d3eb9eed4c5a5501e0ba7c4a91` |
| pi-skill-evals, historical | `c8360618f367f39b62dd31b5f1d3ad422b9d096a` |

Child checkouts were reported clean by the scope/usage investigators. Existing unrelated workspace modifications were preserved. No package source, dependencies, settings or branches were changed. No implementation tests, builds, live tracker/VCS/Unity operations or provider-backed trials were run for this report. A read-only npm dist-tag query reported Pi **1.1.0** as latest; the inspected global runtime agrees. Latest is a point-in-time observation.

Evidence levels used below:

- **Source-confirmed:** inspected reachable source behavior or explicit ownership/contract contradiction; not necessarily reproduced at runtime.
- **Historical usage:** selected historical calls/results verified in local session records; the exact loaded historical package revision is not established.
- **Existing test coverage:** inspected test assertions or recorded prior acceptance; not fresh passing execution.
- **Proposed:** intended advantage, validation or design not established by current usage.

Paths are workspace-relative unless prefixed `PI/`, which means the installed coding-agent package. Private session locators, native session identities, user/card bodies, credentials and raw arguments are intentionally omitted. Line ranges are tied to the inspected source and may drift.

## Issues in the established implementations

### 1. Plastic status hides useful direct-call presentation — P1, source-confirmed

`pi-plastic/src/pi/status-output.ts:133–149` computes the requested presentation, then puts it only in `details.rawResult`. Model-facing `content` contains a one-line count/read summary. Native DTOs remain available to schema-aware consumers, but ordinary model calls do not automatically receive them.

Consequences: direct calls do not expose item paths/statuses/moved paths or standard merge hints in content; `format:"json"` does not produce JSON content. Content-only fallback consumers likewise lose the useful rows. This conflicts with presentation guidance in `pi-plastic/docs/2026-10-06-status.md:23,55–59` and the presenter in `src/operations/status.ts:70–123`.

**Recommendation:** retain bounded useful model-facing presentation, requested formatting and omission/uncertainty diagnostics independently of the DTO. Do not blindly restore unbounded raw CLI output. Add direct-content regressions: paths, moved paths, merge hints, JSON and incomplete projection. Existing `tests/plastic-status-output.test.ts:33–44` checks `details.rawResult`, not this direct-content behavior.

### 2. Validation pins lag the current Pi runtime — P1 validation gap, source-confirmed

Codecks pins agent/TUI **1.0.0** in `pi-codecks/package.json:101–102`; selected host-test receipt labels also hard-code 1.0.0 (`tests/pi-host-structured-domains.ts:167`, `tests/pi-host-card-get-batch-output.ts:108`). Plastic validates against 1.1.0. All five originally requested smaller-package manifests still select 0.99.1, although the historical skill-evals package should receive no new feature work.

This proves a validation-baseline gap, **not failure on Pi 1.1.0**. Workspace policy requires latest-stable validation, not an older compatibility matrix.

**Recommendation:** align active-package development dependencies/locks and host fixtures during authorized implementation; derive receipt runtime labels from the loaded runtime. Do not bump package release versions merely for this work. Revalidate old 0.99.x consumer research against 1.1.0.

### 3. Codecks get/search can clip reusable identities — P2 contract edge case, source-confirmed

Single-card and search identity fields use generic bounded strings (`pi-codecks/src/card-get-output.ts:9–16,54`; `src/card-search-output.ts:7–12,47`). The shared projector clips overlong strings (`src/contracts/common.ts:50–54`). Thus an oversized identity can become a different identity while the DTO remains `ok:true` with projection incomplete.

The public contract index says reusable identities are never clipped into substitutes. Batch already guards oversized identities before invoking the card projector (`src/tools/cards/card-get-batch-output.ts:54–57,83`). Single and batch behavior differ.

**Recommendation:** reject or explicitly omit unsupported identity-bearing fields before generic clipping, including nested identities and error candidates. Continue clipping descriptive text. Add get/search/batch parity regressions and clarify the blanket string-clipping guidance.

**Limit:** ordinary Codecks IDs/references are much shorter. No live oversized identity or consequent incorrect mutation was observed; the reviewer supplied a source-traced synthetic path, not an executed reproduction.

## Key advantages to retain

| Advantage | Why it matters / source |
|---|---|
| **Native observations, not prose parsing** | One canonical execution feeds separate presentation and DTO projection. Preserve Codecks `src/pi/register-tools.ts:62–84,110–125` and Plastic `src/pi/register.ts:67–94` ownership patterns. |
| **Selective context projection** | Codemode receives data before printing. Scripts can emit relevant rows/counts instead of full envelopes; model context can be smaller without discarding programmatic evidence. This is a designed capability, not a measured saving in the usage sample. |
| **Shared consumer contract** | The DTO also serves non-codemode `ctx.executeTool`, final SDK execution events and JSON/RPC execution-event consumers. Do not make codemode the only supported integration. Wire support requires wire tests. |
| **Native and structured errors together** | Actual producer failures retain `isError:true` and `ok:false`. Schema-backed codemode calls may resolve failures as data, so consumers inspect `ok` and separately handle rejection when no DTO exists. Parent script success is not child success. |
| **Honest completeness** | Success, source interpretation/capture, emitted-row coverage and projection completeness are distinct. Empty bounded results must not imply global absence. Preserve search counts/samples and scoped diagnostics. |
| **Conservative mutation receipts** | Definitely unsent, rejected, acknowledged and possibly applied effects remain distinct. Projection/artifact failure after a send never proves nothing changed or authorizes replay. See Codecks `cards-write-output.ts:29–40,58–89` and Plastic `object-write-output.ts:26–64`. |
| **Useful bulk continuation evidence** | Preserve indexed outcomes, full fingerprints, genuine artifacts, readback/drift and disclosed omissions. Codecks `cards-bulk-output.ts:42–126` provides a transferable pattern. |
| **Closed schemas and actual budgets** | Allowlisted fields, Unicode-aware limits and compact UTF-8 byte ceilings prevent arbitrary transport/details leakage. Array bounds alone are insufficient. Identity guards must precede clipping. |
| **Deliberate exclusions** | Raw query/dispatch, arbitrary eval results and discovery/activation need not be forced into universal domain DTOs. Exclusions are documented, not counted as migrations. |
| **Honest hook boundaries** | Producer validation ends at its adapter. Foreign hooks can alter/drop data; schema-unaware redaction can invalidate bounds or reference meaning. Never restore original sensitive data to repair a schema. |

The current Pi 1.1.0 source/docs preserve the crucial channel distinction: DTOs reach execution consumers, while ordinary persisted tool-result messages do not independently retain `structuredContent`. That boundary is **not a persistence bug**. Keep useful `content`; do not duplicate private data into `details` to compensate.

Inspected existing host-test sources include Codecks `tests/pi-host-structured-domains.ts:113–164` and Plastic `tests/pi-host-status-output.test.ts:280–310`. They exercise direct/codemode/nested access, final events/serialization, native errors, hooks and transcript boundaries. This report did not rerun them.

## What recent actual usage establishes

The usage investigator examined a bounded, biased sample from this workspace's native local sessions. Candidate filenames were September 26–October 8; event timestamps were September 26–October 9 UTC. October 9 files/research children, artifact subdirectories and older-named continuing sessions were excluded. These restrictions reduce contamination but also exclude potentially substantial relevant usage.

Fallback scan totals: **17 files, 33,554,432 bytes, 5,385 records**, with 16 files complete and the last truncated at the byte budget. Selected-event counts sum to 4,696 and codemode-call observations to 395; these are scan observations, not globally deduplicated incidents.

The canonical parent scan was also incomplete and subsequently encountered `stale_source` while resolving an opaque lead. Its all-tool failure totals are not Codecks/Plastic failure rates. An initial wrong-root scan encountered repository fixtures and was discarded as usage evidence. The child lacked exposed session tools; after stopping for supervisor approval it used the existing read-only analyzer source within the same delegate protocol. No historical command was replayed.

### Verified examples

| Sample-local evidence | Observation | What it supports |
|---|---|---|
| P1, October 1, C-L34/35 | Direct Plastic status completed without native error; persisted text showed a legacy empty-status envelope. | Real development read, not proof of typed delivery or current adapter behavior. |
| P2, October 3, C-L1121/1122 | Codemode sequentially awaited status, branch listing and a shell helper, printing complete responses; nested Plastic calls were recorded successful. | Real mixed-tool batching. No field filtering or result-dependent chain. |
| P3, October 3, C-L1146–1149 | Branch creation returned empty completion text; a subsequent listing found a matching branch. | Real sandbox mutation plus corroborative existence read. Empty completion is not an atomic effect receipt. |
| P4, October 3, C-L1157/1158 and C-L1174/1175 | Two more nested status reads printed zero-pending summaries. | Actual verification reads, not proof of all preceding remote effects. |
| D1, October 2, selected C records | Apparent shelveset/diff/merge calls were actually strings written to tests/docs. | Regex mentions must not be counted as operations. |
| D2, October 1, S9 records | Discovery request supplied 11 roots against a maximum of 10 and failed validation. | A verified development-input error, not a Plastic/Codecks DTO defect. |

**Observed Plastic data operations: seven** — three direct operations and four nested status/list calls — plus two direct discovery/activation calls. These principally belong to sandbox/development verification. No Codecks operation was observed in this sample.

**Not established:** typed DTO field access, selective-emission savings, result-dependent chaining, structured error recovery, live identity clipping, harmful retry, DTO loss, routine production effectiveness, or exact historical loaded revisions. JSON-looking printed output alone cannot distinguish native DTO delivery from textual presentation. The absence of persisted `structuredContent` cannot resolve that ambiguity.

Conclusion: the real pilots establish substantial implementation patterns and prior host-test coverage. Actual sampled usage provides narrower corroboration; it must not be inflated into operational proof of every claimed advantage.

## Adoption scope: four parallel repository owners

No inspected smaller-package adapter currently declares native output schemas/returns structured content. Existing typed services, generic details and Python JSON stdout are useful seams, not completed migration.

### pi-project-artifacts — eight tools

- Discovery/metadata: `project_artifact_search`, `project_artifact_describe`.
- Canonical observations: `project_todo_validate`, `project_todo_list`, `project_todo_inspect`.
- Allocation/recovery: `project_todo_allocate`.
- Mutation receipts: `project_todo_create`, `project_todo_transition`.

Sources: `src/pi/index.ts:103–220,319`; `src/contracts/v1/index.ts:145–186,263–306`.

**Important correction:** allocation is not strictly read-only. `src/core/todo-lifecycle.ts:46–55` runs journal recovery under the lock before allocate/create/transition; recovery can publish, restore or remove files (`:235–302`). Do not remove recovery to fit a schema or claim allocation is creation/reservation. Agree its effects/authorization classification explicitly.

Retain exact content/directory hashes, conflicts, locks, containment, exclusive creation and rollback. New receipts need stage/recovery/rollback observations where current service data lacks them. Search also refreshes disposable indexes; retain 1,200-character body-preview coverage, freshness/cache distinctions, raw metadata matching versus profile confidence and opt-in sample disclosure. Do not publish index internals/arbitrary frontmatter wholesale.

### pi-file-discovery — one tool, full package scope

`discover_candidate_files` is the package's only registered tool (`extensions/index.ts:32–50`). Project the canonical service matrix/candidates (`src/service.ts:18–31`), not generic provider details.

Retain completed matched/no_matches versus partial/error/skipped cells, scope/filter provenance, deterministic ranking, degraded-provider observations, deliberate file references and independent search/projection/report-truncation accounting. A completed no_matches cell proves only scoped absence. Preserve existing input caps but add a total UTF-8 output budget; exclude executable argv and private provider state. This is candidate-file discovery, not native tool discovery.

### pi-unity-docs — seven tools

- Lookup: `unity_docs_search`, `unity_docs_symbol`.
- Page/availability/validation: `unity_docs_show`, `unity_docs_info`, `unity_docs_validate`.
- Build receipts: `unity_docs_build_database`, `unity_docs_build_docset`.

Registration: `index.ts:471–743`.

**Producer hazards, not fixable by schema alone:** `runScript` accumulates stdout/stderr and tolerates malformed JSON (`index.ts:183–237`); `asArray` can turn malformed/non-array success into empty rows (`:243–244,530–538`). Multi-docset search skips missing databases (`scripts/unity_docs_db.py:1766–1782`), so absence cannot be presented as complete coverage without added observations. Cancellation is not forwarded by current adapters.

Page IDs are database-local: qualify by docset/version. Heading-filter no-match can fall back to all sections (`show_db`, `:1900–1928`); disclose rather than promise strict filtering. Whitelist info/validation output instead of copying raw paths/config/metadata.

Build publication precedes configuration update (`:1369–1386,1508–1536`); later failure can leave a database installed. Capture producer stages and uncertainty before offering sound build receipts. Build tools belong in the inventory, but receipt implementation/validation must remain separately gated from read projections. No rebuild, mirror, config write or Unity launch is authorized by this report.

### pi-package-development — four tools, including evals

- Session family: `pi_analyze_session`, `pi_query_session`.
- Eval family: `skill_eval_review`, `skill_eval_bootstrap` (preview/apply).

Ownership is explicit in `src/pi/register.ts:18–20`. `pi-skill-evals/README.md:3` declares the older repository merged and historical; do not create a duplicate fifth lane or duplicate registrations.

Session privacy/limits are substantive contracts: opaque report-local references, vetted labels, unreviewed judgments, 15-minute expiry, scoped cursors/freshness, no automatic rescan, and exact opt-in locator disclosure. The **8 KiB ceiling covers content, details and wrapper together** (`src/pi/session-evidence.ts:104–108`): adding a third structured copy can break it. Size the full returned result, not only the DTO. Query release changes memory state; locator is explicitly authorized disclosure, not ordinary pagination.

Review findings are successful observations, not execution failures; retain severity counts and total/returned/omitted findings beyond the current 50-item display. Bootstrap apply keeps confirmation, locks and host-permission warnings. Its staged package.json/.gitignore/eval-directory changes can fail during rollback (`src/pi/skill-evals/bootstrap.ts:196–224`); sound receipts need stage/effect observations rather than guessing from throws. Preview must not disclose full prompts/fixtures/private paths. Do not execute generated evals or extensions as DTO validation.

## Recommended delivery and validation

Supersede the repeated-pilot ordering in [the five-package plan](../plans/2026-10-01-pi-structured-output-five-package-plan.md), the separate skill-evals feature lane and allocation's read-only description. Retain the plan's producer ownership, boundaries, evidence requirements and no-release/no-live-operation policy.

After implementation authorization:

1. Agree current-Pi consumer semantics and package-specific unresolved effect classifications. Do not extract a cross-package universal schema/framework.
2. Assign **one owner per active repository** and deliver suitable tool families in parallel. Keep shared registration/manifest/docs integration under that repository's owner.
3. Add closed, versioned success/error DTOs and native producer seams, identity validation before clipping, exact numeric/string/UTF-8 limits and useful direct content.
4. Preserve one execution, existing request scope and permissions; no output failure may introduce retry, broader scan, escalation or lifecycle change.
5. Validate through each package's actual entry point, including compiled artifacts where relevant: direct content, codemode selective projection, non-codemode nested outcomes, native error/throw/block/cancel, final execution events and JSON serialization. Test hooks and transcript separation. Claim RPC/JSON CLI wire behavior only after executing that wire path.
6. Run package-specific offline fixtures: artifact hashes/conflicts/journal recovery/rollback; discovery partial matrices/filters/timeouts; Unity-docs malformed stdout/missing docsets/ambiguity/build stages; session expiry/staleness/privacy/full-wrapper size; eval omitted findings/preview/denied apply/staging failures. No live transports, real cache builds or provider trials are necessary.
7. Use focused acceptance per contract family and one consolidated independent review, not repeated generic single-tool pilots. Stop for real producer-evidence gaps or authority decisions, not ordinary sibling expansion.

### Useful next operational evidence

A separately authorized small evaluation should explicitly inspect DTO fields, emit a selected subset, exercise a data-bearing failure and measure printed bytes/tokens against full-envelope output. Prefer synthetic fixture transports for mutations. This would establish selective-emission effectiveness without conflating generated tests, historical prose and real calls.

## Related evidence and residual limits

- [Codecks accepted domain delivery](../plans/2026-10-01-pi-codecks-structured-domains-acceptance.md): historical independently executed 17-gate acceptance, not freshly rerun here.
- [Structured-output consumers](../pi-structured-tool-output-consumers.md): historical 0.99.2 baseline; current consumer semantics were source-checked, not runtime-tested in this research.
- [Safety Rails follow-up](../plans/2026-09-30-pi-safety-rails-structured-output-plan.md): redaction growth/schema/reference policy remains separate; optional security composition must not become a producer dependency.
- `pi-codecks/references/codecks/structured-output-index.md`: 42 native contracts and seven explicit exclusions.
- `pi-plastic/docs/2026-10-06-tools-and-loading.md`: 27 core schemas and deliberately unstructured loader.

The research is representative, not exhaustive validation of every field across the established contracts. No fresh test execution, wire protocol, backend, optional redactor or cross-platform runtime evidence is claimed. No exhaustive lockfile/public-content secret audit occurred. Usage coverage is incomplete and biased. Missing producer completeness/effect observations are requirements for implementation, not invented existing capabilities. Unrelated workspace changes remain untouched.
