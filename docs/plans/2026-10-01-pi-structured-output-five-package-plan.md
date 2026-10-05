---
title: "Pi structured tool output expansion — five packages"
status: draft
tags:
  - structured-content
packages:
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
  - pi-skill-evals
---
# Pi structured tool output expansion — five packages

## Purpose and boundary

Extend producer-owned, bounded public output contracts to five packages whose useful data currently lives in presentation text or internal `details`.

This follows the [Codecks pilot and original follow-up](2026-09-29-pi-0.99-followup-plan.md). Plastic has its own [dedicated plan](2026-10-01-pi-plastic-structured-output-plan.md) and remains the recommended next pilot overall. Unity is separated into its own [plan](2026-10-01-pi-unity-structured-output-plan.md), recommended after Plastic. This plan excludes Plastic/Unity implementation and additional Codecks expansion.

This is planning authorization only. Accept the existing pilot and explicitly authorize each implementation slice; this inventory is not approval to update all five packages.

## Priority list

Deliver one pilot tool per package before considering sibling-tool expansion.

| Order within this plan | Package | First pilot | Main benefit |
|---|---|---|---|
| 1 | pi-project-artifacts | `project_todo_inspect` | Typed identity, content hash, canonical conflicts, and lifecycle observations for safe follow-up. |
| 2 | pi-file-discovery | `discover_candidate_files` | Typed candidate paths and per-query/root completeness without parsing a bounded report. |
| 3 | pi-unity-docs | `unity_docs_search` | Bounded result rows and reusable page identifiers alongside compact snippets. |
| 4 | pi-package-development | `pi_analyze_session` | Formal script access to already bounded totals, coverage, and opaque evidence references. |
| 5 | pi-skill-evals | `skill_eval_review` | Typed findings, severity counts, and case totals for automated triage. |

File discovery is a prioritized implementation candidate, not an optional appendix. Its candidate-file output contract is distinct from Pi native *tool* discovery migration.

## Consumers and selective context projection

See the [consumer research](../pi-structured-tool-output-consumers.md). Structured output serves codemode, non-codemode nested tools, extension handlers, SDK hosts, and JSON/RPC execution-event clients.

Selective context projection is an intended benefit: scripts query bounded data, filter/join/summarize it, and emit only the useful subset. Keep compact `content` for direct calls. The DTO is not automatically sent to the model or copied into ordinary persisted messages in checked Pi 0.99.2; do not treat that separation as a persistence defect or duplicate every response into `details`.

## Common contract and implementation gates

For every pilot:

1. Re-read current source and verify the latest stable Pi output-schema, native-error, finalizer, and codemode behavior. Do not rely on the historical 0.99.1 baseline.
2. Agree a package-owned, versioned success/error DTO and explicit output schema. Use an `ok` discriminator with bounded error code/message/evidence, provenance, and applicable read/projection completeness.
3. Specify numeric array, string, and compact UTF-8 JSON byte bounds. Disclose clipping and omissions; fail closed on byte overflow. Existing package limits are evidence to preserve or deliberately refine, not permission for unbounded `details`.
4. Preserve false/zero/null/missing distinctions, domain outcomes, uncertainty, and deliberate reusable references. Exclude credentials, raw transports, private index/loader state, arbitrary internal paths, and unbounded source payloads.
5. Keep compact model-facing content and existing rendering behavior. Validate only data produced by the execute adapter; do not expose all `details` or use universal `Type.Any`.
6. Actual failures require native `isError: true`; structured failures also use `ok: false`. Document whether domain findings are successful observations or operation failures. Scripts inspect `ok` and separately handle native rejection.
7. Introduce no retry, fallback, broader scan, mutation, launch, source disclosure, or privilege escalation merely to satisfy the DTO.
8. Prove standalone operation through registered-adapter tests and actual Pi finalizer/codemode receipts with deterministic local fixtures/providers. No security-extension prerequisite or relative load-order requirement.
9. Document that foreign hooks may drop structured data or modify it without validation. The producer does not police hooks, restore original data, or enforce post-hook bounds.
10. Obtain acceptance of contract and evidence before proceeding to sibling tools or the next implementation slice.

Reuse the ownership principles, not a central schema that erases package-specific semantics. Cross-package framework extraction is out of scope.

## Package slices

### 1. pi-project-artifacts

**Source starting point:** `pi-project-artifacts/src/pi/index.ts`, `registerTodoReadTool` and `todoToolResult`.

- Publish the canonical service's observed identity, hash, status, and bounded conflicts without turning an inspection into repair or allocation.
- Preserve conflict/blocked outcomes and filename/frontmatter disagreement; decide explicitly how these map to `ok` and native errors.
- Keep hashes usable for later authorized transitions; no silent hash substitution.
- Exclude disposable index internals and unnecessary absolute paths.

**Read-only siblings after acceptance:** `project_todo_list`, `project_todo_validate`, and `project_todo_allocate` for bounded records, canonical conflicts, next-ID/hash observations, and blocked outcomes. Allocation must not become creation. `project_artifact_search` and `project_artifact_describe` preserve indexed body-preview limits, cache/freshness observations, metadata-confidence distinctions, and result omissions.

**Later mutation receipts:** `project_todo_create` and `project_todo_transition` need a separate slice preserving authorization, expected hashes, conflicts, rollback, and completed versus uncertain effects.

### 2. pi-file-discovery

**Source starting point:** `pi-file-discovery/extensions/index.ts`, `src/service.ts`, and `src/contracts/v1/index.ts`.

- Project a public DTO from the canonical service result; the service's generic details record is not itself a public schema.
- Preserve candidate paths, query identifiers/modes, root diagnostics, filtering observations, provenance, and per-cell completion/partial/error state.
- Only a completed `no_matches` cell establishes scoped absence. Overall partial/error state must not become an empty successful search.
- Separate report-text truncation from search completeness and DTO projection clipping.
- Expose deliberate scoped file references, not arbitrary provider state, executable command lines, or hidden service registrations.
- Use small local fixture trees and fake/provider seams for failures and cancellation; no broader searches for validation.

**Scope boundary:** this concerns candidate-file search output, not `tool_search`, dynamic tool activation, or the [native tool-discovery migration](2026-09-29-pi-native-discovery-plan.md).

### 3. pi-unity-docs

**Source starting point:** `pi-unity-docs/index.ts`, `unity_docs_search`.

- Define bounded result rows with stable page identifiers and observed docset/version/corpus provenance where available.
- Preserve no-results versus missing/unavailable database and command failure. A guidance hint is not a result row.
- Keep snippets and result counts bounded; do not expose arbitrary Python/script JSON or database internals wholesale.
- Test with local cache fixtures or deterministic fake script execution; no database rebuild or network mirroring.

**Read-only siblings after acceptance:** `unity_docs_symbol` for bounded matches and page references; `unity_docs_show` for bounded sections and clipping; `unity_docs_info` for availability/docset observations; `unity_docs_validate` for per-check outcomes and summary counts. A successfully performed validation that finds failures is distinct from inability to validate. Build/rebuild tools remain outside this read-only roadmap.

### 4. pi-package-development

**Source starting point:** `pi-package-development/src/pi/session-analysis.ts` and `session-evidence.ts`.

- Formalize the existing bounded report, maintaining the 8 KiB result ceiling, opaque report-local references, and incomplete-coverage counters.
- Counts are observations, not diagnoses, human corrections, verified defects, or execution timing.
- Never expose the private evidence index, source text, native IDs, arguments, unvetted tool names, or local source paths through ordinary report DTOs.
- Preserve scope, expiry, source freshness, and cursor semantics. Use synthetic sessions only.

**Paired follow-up after pilot acceptance:** `pi_query_session` must retain the same reference contract. Locator disclosure remains separately authorized and explicit; structured access must not bypass that gate. Expired/stale references are errors, not empty pages or automatic rescans.

### 5. pi-skill-evals

**Source starting point:** `pi-skill-evals/index.ts`, `skill_eval_review`, and its review result producer.

- Publish bounded rule IDs, severities, deliberate relative paths, summaries, and case counts.
- Structural review findings are not evidence of agent behavioral success.
- Distinguish a successful review that found errors from a failure to perform the review.
- Preserve total finding counts and disclose omitted findings; current presentation clips the displayed list at 50.
- Test with local synthetic eval fixtures, without provider-backed trials or extension execution.

**Read-only follow-up after acceptance:** `skill_eval_bootstrap` preview exposes bounded planned-file references, case counts, and proposed package-script changes without creating files.

**Later mutation receipts:** bootstrap apply/scaffold needs a separate contract preserving explicit authorization, confirmation, and completed versus uncertain effects.

## Validation and delivery

Each package supplies:

- Schema/producer tests for success, missing or malformed observations, semantic findings, native/thrown/blocked/aborted failures, partial reads, clipping/byte overflow, and false/zero/null/missing fields.
- Registered-adapter coverage and standalone actual-host direct/codemode receipts; distinguish producer guarantees from host/transformer behavior.
- A non-codemode `ctx.executeTool` consumer and SDK execution-event/JSON serialization checks preserve the DTO and native error flags. Verify RPC's event path if claiming runtime support; source evidence alone is not proof.
- Selective context projection tests show a script can emit a bounded relevant subset without putting the full DTO into the transcript. Preserve the current execution-result versus persisted-message boundary.
- Regression checks for compact content/renderers and package-specific privacy, evidence identity, and no-replay boundaries.
- Public package-facing contract documentation with limits, errors, script examples, and uncertainty semantics.

Run focused validation from each package's own manifest root. Keep Pi validation dependencies aligned with latest stable Pi. Review `npm pack --dry-run` before release preparation. Record exact evidence, uncovered cases, and accepted limitations; do not equate source-only review with runtime proof.

Keep workspace coordination in `docs/`, package-facing contracts inside their owning repositories, and unreleased changes under `## Unreleased`. No versions, pushes, releases, publication, installed-package updates, or external mutations are authorized. Use at most one justified specialist review for an ordinary slice and request a checkpoint before additional broad review or material scope expansion.
