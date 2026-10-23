---
title: "Structured output expansion — four active packages in six-repository delivery"
status: complete
tags:
  - structured-content
  - codemode
packages:
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
---
# Structured output expansion — four active packages

Updated **2026-10-09** against the [implementation and usage investigation](../structured-output-report/2026-10-09-structured-output-research-report.md), [targeted-updates council](../structured-output-report/2026-10-09-targeted-updates-council-memo.md) and approved [inherited-constraints amendments](../structured-output-report/2026-10-09-legacy-constraints-council-memo.md). The original dated filename is retained so existing links continue to resolve; its five-package/pilot sequencing is superseded by this revision.

## Delivery outcome

Implemented and locally accepted **2026-10-11** after explicit user implementation authorization: all six repositories remain on clean feature branches with 21 commits, unchanged package release versions, independent parent validation and one consolidated source review plus targeted same-reviewer correction recheck. See the [implementation acceptance](../structured-output-report/2026-10-11-six-package-implementation-acceptance.md). Planning-only wording below records the original authority boundary; execution did not authorize merge, push, release, publication or installed-consumer updates.

## Decision and authorization boundary

Use **Codecks and Plastic as the established integration pilots**. Do not repeat a one-tool pilot ladder for the smaller packages. Plan all suitable registered tools, grouped by package-owned semantics, with focused correctness validation rather than optimization or broad architecture work.

Future implementation is intended to cover **six independent repositories concurrently**:

| Repository owner | Scope | Authority/source |
|---|---|---|
| pi-codecks | Targeted identity, latest-Pi validation and adjacent documentation corrections | Council memo; not expanded by this plan |
| pi-plastic | Useful bounded direct status presentation and focused regressions | Council memo; not expanded by this plan |
| pi-project-artifacts | Eight registered tools | Detailed below |
| pi-file-discovery | Its one registered tool | Detailed below |
| pi-unity-docs | Seven registered tools, with read/build-specific contracts | Detailed below |
| pi-package-development | Four registered tools, including migrated skill-eval tools | Detailed below |

`pi-skill-evals` is historical and merged; its local checkout has been removed. It is not a seventh lane or a separate feature owner. `pi-unity` remains outside this delivery; Unity documentation tools are a different package.

**This revision authorizes planning only, not implementation.** Beginning delivery requires explicit authorization. No live backend operations, real cache rebuilds/config changes, provider-backed trials, pushes, releases, version bumps or installed-package updates follow from this plan. Mutation contracts are in scope for future implementation; production mutation execution is not blanket-authorized. Tests use authorized disposable fixtures and fake transports/stage failures, not real user state.

## What the investigation changes

| Old assumption | Revised decision |
|---|---|
| One tool per package, then wait before siblings | Full suitable-tool inventory; coherent families can be implemented by one package owner without repeated generic pilot approvals |
| Five smaller feature repositories | Four active owners; eval review/bootstrap belong to package-development |
| Allocation is read-only | Allocation can execute journal recovery; publish truthful effects, preserve locks/recovery, and do not equate allocation with creation/reservation |
| Useful guidance is probably missing | Check existing skills/examples first; correct contradictions and add at most a compact pointer/example where a concrete gap exists |
| Full-response printing is misuse | Valid for small results; selective emission is optional and useful, not mandatory |
| DTOs replace ordinary content | Preserve bounded useful text/JSON independently; Plastic's content loss must not be repeated |
| Generic clipping is safe for every string | Validate published actionable identities before clipping; never turn them into plausible substitutes |
| JSON/text/details are sufficient native output | Declare `outputSchema`, return producer-validated `structuredContent`, and exercise the actual registered adapter |
| Old Pi acceptance establishes current behavior | Align active validation dependencies/locks to latest stable and run focused current-host evidence |

Historical sampled usage confirms some Plastic batching, not routine filtering/chaining or measured savings. No Codecks operation was found in incomplete coverage. Neither observation warrants a new benchmarking, telemetry or behavioral-eval project. Prior host-test patterns are reusable; their old passing receipts are not fresh proof for another package.

## Common architectural decisions

1. **Own observations at the producer.** Execute the canonical operation once. Extract allowlisted native facts through narrow typed seams; never parse rendered text or spread generic details/private transport state into the DTO. Preserve established service/core interfaces and provider compatibility; additive internal observations must not introduce a competing execution owner.
2. **Use domain contracts.** Closed, versioned success/error schemas with an `ok` discriminator, literal operation identity, bounded provenance and applicable completeness/effects. Closed envelopes may contain deliberately typed, bounded maps or entry collections for legitimate dynamic metadata; bound key lengths, entry counts, value shapes and total bytes without hard-coding every observed field name. Preserve existing disclosure/sample gates; this is not permission to publish arbitrary raw metadata. Related tools may share primitives or a discriminated family; do not create a universal arbitrary-data schema or cross-package framework.
3. **Keep useful direct content.** Preserve requested presentation and compact rows/findings, counts, omissions and uncertainty. Text/JSON controls must not remove the DTO. Native data is not automatically model-facing; data stranded only in details does not satisfy direct-call usability.
4. **Guard exact references.** Hashes, cursors, report/page IDs and deliberate paths remain exact. Validate only published/admitted identity locations before clipping, including nested/error references. Ignore unknown non-published metadata. Never clip identities, normalize them into different targets, substitute hashes, or claim omitted references are usable. Continue bounded clipping of descriptive text with explicit omissions.
5. **Separate outcomes.** Operation success, source/capture completeness, projection coverage and findings are different. Successful inspection/review can discover invalid/conflicting data. Inability to inspect or perform a requested operation is failure. Partial results cannot prove absence.
6. **Retain native error semantics.** Actual failures return `isError:true` and a safe bounded `ok:false` DTO when possible. No-DTO host validation/block/throw/abort can reject. Native codemode calls resolve DTOs directly; `ctx.executeTool` has an outcome wrapper. Consumers check `ok` separately from promise rejection.
7. **Preserve effects on failure.** Output validation, cancellation, artifact or rollback failure after work started cannot prove no changes. Capture stage observations and conservative uncertainty; do not retry/replay, compensate or add readback merely to complete a receipt. Reconciliation references must be exact and observed.
8. **Respect Pi composition.** Producer validation ends at its adapter. Hooks may drop/alter data without revalidation. No post-hook policing, load-order requirement, restoration of redacted values or copying DTOs to details for transcript persistence. Execution events and ordinary persisted tool-result messages are different channels.
9. **Bound actual delivery.** Publish numeric array/string/byte bounds for each family. Count the entire result where a retained package promise covers content/details/wrapper, not just the DTO; the approved session-tool replacement with separate presentation/native budgets is an explicit exception. Each emitted channel remains bounded. Schema declarations alone do not bound subprocess capture, filesystem input or internal memory.
10. **Preserve operational authority.** No new scan scope, transport, fallback, credential escalation, disclosure, lifecycle change or mutation to satisfy the contract. Existing explicit provider fallback/recovery stays documented, not generalized into new permission.

### Bounds decision before implementation

Classify inherited limits locally as presentation, domain, or resource/safety constraints. Presentation limits do not automatically cap native DTOs; retain domain and resource/safety limits unless concrete evidence justifies an authorized change. A limit may serve more than one purpose: inspect the producer, not just the presentation. This is a focused design check for touched families, not a package-wide limits audit or numerical retuning exercise. Preserve deliberate valid interfaces, not malformed-data or unavailable-source success. Generic `details` is not automatically a public native DTO contract, but real renderer and exported-service consumers exist: inspect them before changing shapes or removing duplication, and do not assume undocumented external consumers are absent.

Each owner records a short package-local contract table before wiring its family: admitted fields/identity locations, exact string/count ceilings, compact UTF-8 DTO ceiling, presentation ceiling, overflow behavior and domain outcome mapping. Derive values from existing input/output limits and representative offline fixtures, not performance experiments. This is implementation design evidence, not another pilot checkpoint.

Existing domain limits to preserve include discovery's 8 queries/10 roots/20 candidates/5 excerpts and session tools' bounded pages, index capacity, privacy and expiry. **Supersede the session tools' 8,192-byte combined-wrapper ceiling:** use separate budgets for compact direct presentation and the native DTO, rather than charging duplicate consumer representations against programmatic page capacity. This change is approved in planning; it does not authorize unbounded results. For families lacking an output budget, choose a modest explicit ceiling rather than copying Codecks' bulk allowance indiscriminately. Field/row clipping reports total/returned/omitted where observed. Whole-byte overflow returns a bounded contract error; mutation overflow additionally preserves conservative effects and required reconciliation facts. If fixed evidence cannot fit, fail safely without inventing references or replay.

## 1. pi-project-artifacts — eight tools

### Inventory and contract families

| Tools | Public facts and outcome policy |
|---|---|
| `project_artifact_search` | Bounded result references, source totals where known, returned/omitted rows, body-preview coverage, freshness/cache observations, metadata confidence and provenance |
| `project_artifact_describe` | Observed field names/counts, applicable definitions/confidence, bounded focused opt-in samples; no raw metadata/index dump |
| `project_todo_validate`, `project_todo_list` | Shared bounded canonical scan observations, identity rows and issues, with distinct action identities; successful inspection with issues is `ok:true` |
| `project_todo_inspect` | Observed valid/invalid/conflict state, exact identity/content hash when established, bounded issues; findings are not execution failure |
| `project_todo_allocate` | Next-ID/directory-hash observations plus recovery/effect evidence; blocked/conflict allocation is `ok:false`, not an allocated ID |
| `project_todo_create`, `project_todo_transition` | Operation-specific identity/hash/precondition and stage/effect receipts, conflict/refusal and rollback uncertainty |

Sources: `src/pi/index.ts`, `src/contracts/v1/index.ts`, `src/core/artifact-search.ts`, `src/core/todo-lifecycle.ts`.

### Producer work and hazards

- Inspect/list do not repair. Allocate/create/transition run `recoverPendingTransitions` under the existing lock before dispatch. Add narrow recovery/stage observations during that same operation; disclose completed/possible recovery effects even if allocation or a later step fails. Do not remove recovery or label failure definitely unsent/no-effect solely because the requested final action was refused.
- Allocation is a next-ID observation, not creation or durable reservation. Preserve existing expected-directory-hash checks, ordered mutation queues, locks, physical containment, journals and exclusive targets. Guidance must explicitly identify recovery-capable behavior; do not add a new approval mechanism or silently broaden repair behavior.
- Preserve content versus directory hash distinctions and exact current/expected hashes. No clipped path/hash may be used for follow-up transitions. On conflicts retain safe observed reconciliation facts, without claiming repair succeeded.
- Create/transition rollback can fail or refuse changed targets. Add producer phase/effect observations; do not infer completed rollback from an exception. Existing service/core compatibility remains intact.
- Search can refresh a disposable index/remove orphan temp state. Disclose cache effects without treating it as user-document mutation. Body search covers only the first 1,200 characters, not exhaustive Markdown. Metadata matching remains raw/schema-open; profile confidence is not a gate.
- Describe samples remain opt-in and focused. Project known safe summary fields, not arbitrary frontmatter, private roots/index state or command strings. Paths are deliberate scoped references, not automatic permission to expose arbitrary absolute locations.

### Acceptance

Synthetic Markdown/todos/temp roots: invalid identity, conflicts, empty/partial lists, stale expected hashes, exact actionable references, large lists/issues, body-preview misses, confidence distinctions and opt-in samples. Inject journal recovery, create/transition/rollback failures and post-effect projection errors. Assert no extra recovery/requests/replay and no real user files. Direct content and DTO must both expose meaningful conflicts/omissions.

## 2. pi-file-discovery — one tool, complete package coverage

`discover_candidate_files` is the only registered tool; covering one tool here is the full scope, not a pilot limitation.

Sources: `extensions/index.ts`, `src/service.ts`, `src/contracts/v1/index.ts` and canonical search producer.

Project bounded candidates/excerpts, deliberate exact paths, query IDs/modes, root diagnostics, per-cell states, applied filter/degradation observations and canonical/provider provenance. Typed internal details are a seam, not the public schema. Do not expose executable argv, private registry ownership paths or arbitrary provider records.

### Outcome policy and limits

- Completed `matched` and `no_matches` cells are successful observations. Partial/error/skipped cells remain explicit. A usable partial matrix may be `ok:true` with incomplete coverage; validation/service/launch failures or an all-failed search return `ok:false` with bounded cell evidence when available. Cancellation is not transformed into successful emptiness.
- Only a completed no_matches cell establishes absence within the executed root/query/filter scope. Preserve ranking, recommended/native-only controls, physical containment and existing fallback/degradation behavior; do not add retries or broader searches.
- Distinguish search truncation/coverage, candidate/excerpt omission, projection clipping and report-text truncation. Keep cell accounting for all admitted query/root combinations. Response overflow must not silently drop diagnostic cells and claim completed empty search.
- Preserve existing input caps; add a total UTF-8 response budget. Excerpts/query text are untrusted and may be sensitive; deliberate data disclosure is not a blanket secret-absence guarantee.

Acceptance: small fixture trees/fake process/provider seams for no matches, mixed cells, invalid regex, missing roots, timeout/cancel, native-only/degraded filters, Unicode, exact paths, accounting and overflow. One bounded local ripgrep fixture may validate the real seam; no workspace-wide scans or tool-activation migration.

## 3. pi-unity-docs — seven tools

### Inventory

| Tools | Contract family |
|---|---|
| `unity_docs_search`, `unity_docs_symbol` | Bounded lookup rows and selected-docset/source coverage |
| `unity_docs_show` | Qualified page identity, bounded sections and heading-filter/clipping observations |
| `unity_docs_info` | Availability/configuration/docset observations through an allowlist |
| `unity_docs_validate` | Per-check outcomes and summary counts; completed failed checks are findings, not inability to validate |
| `unity_docs_build_database`, `unity_docs_build_docset` | Distinct build/ingestion receipts with publication/configuration stages and conservative effects |

Sources: `index.ts`, `scripts/unity_docs_db.py` and supervised-process seam.

### Required producer corrections

1. **Do not turn malformed script JSON into no results.** Structured JSON invocations must distinguish parse/shape failure from valid empty arrays; preserve existing deliberate text-mode core interfaces. Validate the expected operation result, not arbitrary Python stdout. Bound diagnostic capture/messages and exclude raw stdout/stderr/private paths from errors.
2. **Observe selected-source coverage during the same query.** Multi-docset search currently skips missing DBs; SQLite errors can also become empty rows. Add bounded queried/skipped/missing/failed source observations for the native lookup path, preserving valid legacy callers/query ordering and avoiding extra queries. Requested applicable sources that are missing/unreadable or all fail yield failure when no usable coverage remains; mixed usable coverage stays partial. For search, if valid corpus routing positively establishes that every resolved source is intentionally excluded, a successful empty observation may report the selection/exclusions without claiming searched absence. Completed applicable queries with zero matches are a separate successful empty case. Never infer intentional exclusion from an empty array. Preserve selection-resolution errors and explicit missing/disabled-selector diagnostics; do not generalize corpus-exclusion success to symbol lookup, unresolved configuration, SQL errors or malformed JSON. Where a fact cannot be observed, report unknown rather than invent completeness.
3. **Respect existing cancellation/deadline seams.** Pass existing abort signals into supported process supervision for JSON operations; retain uncertain effects after build dispatch. Bound capture at the process seam, not merely the final DTO. No alternate interpreter/backend retry.
4. **Qualify references.** Page IDs are database-local: include admitted docset/version identity needed for existing show requests; do not invent a new request format. Preserve ambiguity errors and version/docset selectors. A heading filter with no match can fall back to all sections: report that actual selection rather than promise strict filtering or silently change behavior.
5. **Capture builds truthfully.** Database publication precedes config update. Observe source ingestion/limited builds, publication and config stages; a later failure may leave an installed database. Stage/effect evidence comes from the existing process, not automatic post-failure probes. Build readback/source correctness stays unverified unless genuinely observed. No speculative generalized recovery or build redesign.

Read contracts and build receipts are assigned to the same package owner and can be implemented without another generic pilot. Internal gate: do not wire build success/failure schemas until producer stage and uncertainty handling are covered with injected fixtures. Missing observations justify a bounded escalation, not quietly excluding assigned tools.

Acceptance: fake script capture/exit/malformed/timeout/cancel cases; tiny prebuilt SQLite fixtures distinguishing all-intentionally-excluded search from missing one/all applicable sources, all-failed/mixed coverage, SQL/read errors and completed zero-match results; retain resolution, missing/disabled-selector and symbol failures, qualified/ambiguous pages and heading fallback; failed validation findings. Build stage fixtures run only against disposable outputs/config or fake processes, never real caches, network mirroring or Unity launches. Preserve compact retrieval, source authority and rebuildable caches.

## 4. pi-package-development — four live tools

Sources: `src/pi/register.ts`, `session-analysis.ts`, `session-evidence.ts`, `skill-evals.ts` and `skill-evals/{review,bootstrap}.ts`. Existing compiled entry-point ownership remains intact.

### Session family: analyze/query

- Formalize the existing schema-2 report through a versioned closed native envelope without confusing report-domain version with the new tool-envelope version. Preserve scan/index/nested coverage counters, top-level versus nested observations and unreviewed judgments. Counts are not diagnoses, corrections or execution timing.
- Ordinary reports expose opaque report-local references and vetted literal labels only; never private index/source text/native IDs/arguments/unvetted names. Distinct query variants cover events/leads, explicitly opted-in exact locator and release. Release changes memory state; locator disclosure remains separately gated.
- Expired/stale/cross-scope/invalid-cursor references return native failure plus safe error DTO, not empty pages or auto-rescan. Preserve scope-bound cursor selectors, lifecycle generation, eviction and 15-minute expiry. Existing metadata freshness is not a content hash or atomic snapshot; do not add scanning to strengthen the claim.
- **Replace the legacy 8,192-byte combined-wrapper limit with separate consumer budgets.** Existing `evidenceResult` counts content plus details; adding a DTO must not shrink useful pages merely because the wrapper repeats observations. Keep direct `content` compact under a documented presentation budget; assign the complete native envelope a separate modest UTF-8 ceiling using existing fixtures and boundary tests, not a benchmarking project. Integrate the native budget into existing page selection and preserve returned-row/cursor accounting. Keep page-size, index, expiry and privacy limits unchanged. Inspect existing renderer/consumer dependencies before reducing full-report duplication in `details`; retain only deliberately needed bounded data and document any changed result-channel behavior. Each emitted channel remains bounded; no unlimited payloads or copying DTOs into details to repair persistence. Codemode receives the native value before printing, so its model-visible budget is separate. Do not persist the private index or restore absent DTOs.
- Source references remain exact and report-local; bytes/limits and reference expiry must be visible enough for correct follow-up. A complete scan with incomplete index still reports both, not a single success label.

Acceptance: synthetic JSONL only; scan/index/nested omissions, independent presentation/native-envelope byte boundaries, cursor pages, expiry/eviction/shutdown, cross-scope/stale source, denied locator, exact authorized locator and release. Assert that adding a consumer representation does not itself reduce native page capacity; direct text stays useful and bounded, while a codemode fixture emits a selected subset. Check existing details/renderer consumers before claiming result-channel compatibility. No private real-session corpus is required for implementation validation.

### Eval family: review/bootstrap

- `skill_eval_review`: bounded rule/severity/path/message findings and case counts. `ok:true` can contain review errors; failure to read/perform review is `ok:false`. Publish total/returned/omitted findings beyond the existing 50-item display. Rule messages can contain arbitrary config/parse data; scrub and bound them rather than assuming typed means public-safe.
- `skill_eval_bootstrap` preview: bounded planned relative file references, case totals and intended package-script changes, not full prompts/fixtures/extension state. Preview does not create files.
- Apply: keep existing explicit user intent, preview, interactive/RPC confirmation, locks and staged mutations. Denied/noninteractive apply is failure with not-dispatched effects. Native programmatic output cannot bypass UI/permission gates. Do not add a new approval protocol.
- Capture package.json/.gitignore/eval-directory stages and rollback effects at the producer; failed rollback or post-effect projection preserves uncertainty and observed changed references. Do not derive `applied:false` from a throw or rerun scaffolding to get a cleaner receipt.
- Generated eval runners/extensions execute with host permissions; fixture isolation is not a sandbox. Never execute them as structured-output validation.

Acceptance: local synthetic eval fixtures for successful/error-bearing review, >50 findings, private malformed values, preview boundaries, denied/non-UI apply, confirmation and injected staging/rollback failure under disposable roots. No provider-backed trials, extension execution or automatic npm-test trial insertion.

## Six-repository execution shape

Once authorized, use one coordinated async workflow with six independent repository owners. Confirm current HEAD/cleanliness and record actual cwd/ref/output before writing. Managed isolation is appropriate when branch juggling/concurrent work warrants it; never share a writer cwd or edit a sibling repository. Existing unrelated workspace modifications remain untouched.

All six can begin from the accepted investigation/council baseline; smaller owners **do not wait for** the Codecks/Plastic fixes or import their unaccepted patches. Reuse architectural lessons and existing host patterns, not moving shared code. There is no new shared cross-package implementation dependency.

Each owner supplies contracts, native seams/adapters, focused tests, public references and Unreleased notes from its own manifest root. One owner integrates that repository's shared registration/manifest/compiled-entry surfaces. Component work within a lane stays exclusively owned; no second specialist/fanout by default.

Stop and escalate only for a genuine blocker: missing effect/completeness observations that require wider behavior changes; changed authorization/provider ownership; incompatible public/core interfaces; a missing assigned-tool contract; infrastructure failure; or scope expansion. Ordinary sibling implementation and numeric bounds design do not require another pilot approval. Do not silently change execution protocol or move ownership after failure.

## Bounded validation and completion criteria

### Required per active package

- An explicit roster accounts for every assigned tool as implemented or blocked with a concrete reason. No schema-only migration claim. Commands/skills/unregistered historical tools are not extra DTO work.
- Producer/schema/adapter fixtures cover representative success, findings, malformed/missing data, native errors, exact identities, false/zero/null/missing, partial coverage, projection/byte bounds and the package-specific hazards above. No exhaustive field-by-field runtime matrix is required.
- Actual latest-stable Pi host fixture exercises the real entry point with a deterministic local provider: useful direct text/JSON; codemode typed access and one selective-emission example; non-codemode `ctx.executeTool`; structured failure versus no-DTO rejection; final SDK events/JSON serialization; applicable hook-drop/alter behavior and transcript separation. Reuse existing package-host patterns without a new orchestration framework. Claim RPC/JSON CLI wire only when actually executed; neither is mandatory for this slice.
- Mutation/effect families additionally exercise refusal before dispatch, failure after effects and projection failure without replay. Disposable fixture writes are sufficient; no real backend or user-state mutation.
- Documentation matches actual contracts/bounds and has compact native-return/error guidance. Inspect existing guidance first; avoid bloating every tool description or duplicating references. Whole-response output is acceptable for small results; no performance benchmark or behavioral-eval infrastructure is required.
- Latest-stable development validation dependencies/locks and runtime receipt labels agree; package release versions stay unchanged. Test package compiled/packaged entry points where applicable, not just imported source functions. Review dry-pack contents as package inclusion evidence before release preparation; it is not publication authorization.

### Parent acceptance

Consume all six durable handoffs, inspect actual diffs and exact-head evidence, rerun justified focused gates from each manifest root, and use **one consolidated independent review** of correctness/contract boundaries. Ask before another broad reviewer, material scope expansion or a new optimization investigation. Source review is not independent runtime execution.

Completion means suitable tool families are implemented, usable direct content remains, references are exact, domain outcomes/completeness/effects are truthful, privacy/authorization remain intact, and focused producer/host evidence passes on the selected current runtime. It does not mean live effectiveness, measured token savings, final-hook enforcement or universal secret absence has been proven.

## Planning status

The four smaller scopes are now reconciled with the investigation and council. Remaining implementation-local decisions are exact family schemas/budgets and minimal additive producer observation seams; they are constrained above rather than deferred to another exploratory pilot. Any inability to satisfy those constraints is a named blocker, not permission to fabricate evidence or broaden operations.

No code, dependency, runtime or installed-package change is part of this planning revision. Workspace coordination stays under `docs/`; public contract documentation belongs to the owning package. Implementation was subsequently explicitly authorized and completed as recorded in the delivery outcome and acceptance report. The next authority checkpoint is integration/release, not another pilot or implementation wave.
