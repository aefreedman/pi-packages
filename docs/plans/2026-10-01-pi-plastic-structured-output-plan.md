---
title: "Pi Plastic structured tool output plan"
status: implemented
tags:
  - structured-content
  - pi-plastic
packages:
  - pi-plastic
---
# Pi Plastic structured tool output plan

## Delivery status

The status pilot was implemented in `0c222c4`, with narrow Unicode capture/safety follow-up `d051a95`, on `feature/status-structured-output`. The user has authorized proceeding with the pilot and the two scalar branch-read tools; `plastic_currentBranch` and `plastic_branchExists` were subsequently implemented in `ac38954` with scoped branch identities and boolean existence observations. The pilot and scalar reads were subsequently fast-forward integrated into local `main`, followed by opt-in XML status in `18b4bf1`. No release, push, publication or installed-package update occurred. See the [pilot handoff](2026-10-01-pi-plastic-structured-output-handoff.md).

Status-only [Unicode-safe transport](2026-10-01-pi-plastic-unicode-transport-plan.md) is delivered and locally integrated. Future work is governed by the reassessed [remaining package structured-output plan](2026-10-01-pi-plastic-structured-output-expansion-plan.md), which records subsequent branch-list delivery in `3d1765c` on its unmerged feature branch and leaves the remaining surface separately scoped, not blanket implementation authorization. The source baseline and prerequisite wording below are retained as historical planning context; they do not describe the current implemented tree.

## Purpose and scope

Make `plastic_status` useful to scripts through a bounded, validated public output contract, without changing workspace state or requiring scripts to parse presentation text.

**Prerequisite completed:** the [Plastic modularization refactor](2026-10-01-pi-plastic-modularization-refactor-plan.md) is accepted and locally integrated on `main` at `1e7dffb0e1a5431024fabd1434fb7641d35f6cd1`. The [handoff](2026-10-01-pi-plastic-modularization-refactor-handoff.md) records its validation and module destinations. This plan can now use the extracted status-observation seam; structured-output implementation still requires separate authorization.

This is the Plastic-only expansion of the [structured-output follow-up](2026-09-29-pi-0.99-followup-plan.md). The Codecks pilot supplies ownership and validation lessons, not an implementation template to copy indiscriminately. The [Unity plan](2026-10-01-pi-unity-structured-output-plan.md) and [five-package expansion plan](2026-10-01-pi-structured-output-five-package-plan.md) are separate delivery lanes.

This document authorizes no implementation, SCM mutation, release, publication, or installed-package update. Accept the Codecks pilot and authorize the Plastic pilot before implementation.

## Source baseline

Post-refactor review against clean `main` at `1e7dffb` found:

- `pi-plastic/index.ts` is canonical-source wiring only; `src/plastic-core.ts` is an explicit export facade. Neither is an implementation destination.
- `src/pi/register.ts` owns the execute adapter and `details.rawResult`; `src/pi/tool-registry.ts` owns the ordered tool mapping. Output schemas and structured adapter behavior are still absent.
- `src/operations/status.ts` exports `assembleStatusObservation`, `StatusObservationOptions`, and inferred `StatusObservation`. Assembly is already typed and precedes presentation, with no CLI-version lookup: one machine-readable status call, or standard status followed by short status.
- `src/domain/pending.ts` owns parsing, item/summary projection, and item limits (default 100, maximum 500). The existing parser silently skips malformed/unrecognized records and legacy moved records; it supplies no parse-completeness diagnostics.
- `src/presentation/results.ts` still returns text/fenced JSON, not Pi structured output. JSON presentation may issue a cached `cm version` lookup; text does not. `includeRaw` remains deliberately unbounded presentation diagnostics and must not enter the DTO.
- `src/execution/context.ts` remains the single abort/injected-process scope; `src/execution/cm.ts` currently throws text errors and returns strings, not transport outcome metadata.
- Package Pi development pins are now 0.99.2. The refactor handoff reports passing offline validation, limited later live sandbox checks, and local integration; those are not structured-output contract evidence.

Re-read current source and confirm output-schema, native-error, finalizer, and codemode behavior against the latest stable Pi before implementation. Historical Pi 0.99.1 evidence is not proof of current behavior.

## Post-refactor implementation checks

### Reuse the seam and execute only once

Use `assembleStatusObservation` directly, under the existing `runWithAbortSignal` scope, rather than parsing `status.execute` output. Do not assemble once for the DTO and call `status.execute` again for text: that duplicates commands and can describe different workspace snapshots.

Extract a shared internal presentation helper from the current status operation, taking an already assembled observation plus presentation options. Preserve `status.execute` as the current string-returning core API by delegating to assembly plus that helper. The status-only Pi adapter can assemble once, project/validate the DTO, and produce the existing text from the same observation. Keep presentation's dependencies downward: do not make `presentation/results.ts` import the operation owner merely to accept its inferred union.

Prefer a status-specific schema/projection adapter such as `src/pi/status-output.ts`, allowed to consume operation observations. Keep TypeBox/host dependencies out of execution/domain/operations. Preserve registry order, canonical root provenance, aliases, workdir defaulting, and unchanged generic adapters for the other tools. Update module-boundary checks deliberately for any new owner; do not relax the graph globally.

### Parse and transport completeness are not provided yet

The refactor deliberately preserved the permissive parser. A typed `pendingItems: []` is not proof of a clean workspace when raw records were skipped. Add a diagnostic parse seam in the pending owner that distinguishes valid records, documented header/blank records, unsupported records, malformed records, and ambiguous legacy moves. Preserve existing parser consumers' selection behavior; test the shared changes against checkin/diff as well as status. Do not retrofit stricter mutation targeting under this pilot.

Define whether incomplete parse evidence produces a successful partial read or an explicit failure. Either way, expose read incompleteness and label totals/summaries as parsed observations, not known workspace-wide counts. Do not guess that every skipped line is harmless or claim a precise missing-item count when the record cannot be identified.

The string-returning cm seam also omits successful stderr and process truncation/timeout metadata. If asserting complete capture or typed error codes requires those observations, introduce a narrow status-compatible execution/error seam or mark the relevant completeness unknown; do not infer transport facts from formatted error text. Preserve existing other-tool behavior. No fallback to another status mode after unsupported/malformed output, cancellation, or command failure.

### Mode, format, metadata, and identity decisions

- Use discriminated `machine` and `standard` DTO variants. Machine mode does not observe the standard merge-state field: omit it or mark it unobserved, never manufacture false/no-merge values or add an extra command.
- Standard summaries are short-output classifications, and merge flags are text-derived hints. Document this provenance rather than treating them as machine-verified item/conflict counts. Preserve unknown classifications and requested `short` scope.
- `maxItems` bounds machine-mode DTO rows even when `format: text` retains the current raw presentation. Summaries/counts describe the parsed set before projection. DTO omission counts must include any additional projection exclusions without conflating them with parse loss.
- Format-independent DTOs must not require a new version lookup on text calls. Prefer package/schema provenance in the DTO and keep CLI-version lookup in existing JSON presentation. If CLI-version observations are included, define how they remain consistent across presentation formats; do not turn the cache's `unknown` sentinel into verified metadata.
- Failures of either standard command must not produce a complete successful summary. Decide whether safe partial observations are retained, and sanitize bounded error evidence: thrown cm messages can contain raw output, command arguments, absolute paths, and private workspace names.
- Internal `cwd`, normalized absolute paths, comparison keys, raw output, and process/loader state are not public item fields. Do not clip identity-bearing paths or revision references into apparently reusable but invalid identifiers: omit with projection evidence or fail closed according to the approved contract.
- A bounded DTO does not make current raw presentation or subprocess capture bounded. Keep those guarantees explicitly separate; broad transport/presentation bounding changes need their own scope decision.

### Tests and validation handoff

Update `tests/plastic-extension-registration.test.ts` to assert the status-only schema/adapter change while keeping all non-status registration characterization and safety assertions. The current characterization excludes output schemas, so add explicit schema-presence tests. Preserve string-result expectations in `plastic-status-machine-readable.test.ts` and inferred `StatusObservation` narrowing in `tests/types/tool-definition.test.ts`.

Add tests for single-read projection/presentation, machine-versus-standard absence, malformed-only output, mixed valid/skipped output, parse totals versus workspace completeness, mode/format matrices, projection exclusions, no metadata command on text calls, and shared-context injection. Loader isolation may prevent monkeypatching the operation seam in a real-host test; use a supported fake executable/transport or another demonstrated injection mechanism. Do not count unreachable seam injection as host evidence.

Focused baseline recheck passed: `npm run typecheck`, `plastic-status-machine-readable.test.ts`, `plastic-extension-registration.test.ts`, and `plastic-module-boundaries.test.ts` (44 owners). These were offline checks, not a new full-suite, pack, live SCM, or Pi-host structured-output run. No child package code was changed.

## Consumers and selective context projection

See the [consumer research](../pi-structured-tool-output-consumers.md): codemode is not the only consumer. Other tools can use `ctx.executeTool`, while extension handlers, SDK hosts, and JSON/RPC execution-event clients can consume final structured observations.

Selective context projection is intentional: query status, filter or summarize it, and emit only relevant items into context. Keep compact `content` for direct model calls. The full DTO is not automatically model-facing or copied into ordinary persisted messages in checked Pi 0.99.2; this is not a persistence defect to fix by duplicating responses into `details`.

## Tool roadmap

| Stage | Tools | Benefit and constraints |
|---|---|---|
| 1 — pilot | `plastic_status` | Bounded status items, counts, summary, completeness. |
| 2 — small read-only siblings | `plastic_currentBranch`, `plastic_branchExists` | Reusable branch reference and real boolean existence, not string booleans. |
| 2 — read-only lists | `plastic_branchList`, `plastic_shelvesetList`, `plastic_codeReviewFind`, `plastic_workspaceList` | Bounded normalized records, reusable identifiers, filter scope, and omissions. Current CLI text/raw wrappers need reliable normalization first. |
| 3 — diff evidence | `plastic_diff`, `plastic_diffFile`, `plastic_diffRevisions`, `plastic_workspaceDiff` | Compared revisions, changed-file summaries, binary/unsupported states, and bounded excerpts; no universal unbounded diff payload. |
| 4 — supported preflight paths | Checkin, merge, and patch tools where preflight/dry-run exists | Exact targets, conflicts, blockers, and planned actions, without turning preview into apply. Inspect each tool's actual supported mode first. |
| 5 — mutation receipts | Checkin, branch, shelveset, review, patch, merge, update, add, undo, and switch operations | Genuine created references, completed versus uncertain effects, and child-operation outcomes. Separate mutation-focused acceptance is required. |

Each stage requires acceptance and explicit implementation authorization; this roadmap does not expand the status pilot. Preserve existing custom query-format semantics deliberately rather than parsing arbitrary user-selected text as canonical records. No extra hidden commands, retries, or mutations merely to manufacture DTO fields.

## Pilot contract decisions

Agree these decisions before writing the adapter:

1. Use a versioned discriminated envelope with `ok`, action, provenance, completeness, and bounded success data or an explicit error code/message.
2. Publish normalized status items, reusable revision/path observations where actually available, item counts, and a bounded summary. Preserve missing/null/false/zero distinctions.
3. Distinguish read completeness from DTO projection completeness. An omitted item, unsupported record, or incomplete parse must not silently become a complete empty workspace.
4. Keep `format: text` and `format: json` as presentation choices, not different script contracts.
5. Decide how non-machine-readable calls participate in the schema. Prefer a separately discriminated summary variant using existing observations; do not silently add machine-readable commands or fabricate item-level evidence.
6. Specify numeric array/string/compact UTF-8 byte limits. Preserve the existing item cap or justify changes. Clipping must disclose omissions; byte overflow must fail closed.
7. Exclude raw command output, command lines, transports, internal loader state, and incidental machine-specific paths. Retain only deliberate domain references needed to identify workspace items; document their scope.
8. Specify errors for command failure, cancellation, unavailable machine-readable support, invalid/missing producer data, and output overflow. Do not turn an unsupported or failed read into a clean status.

Do not use a universal `Type.Any` schema or expose `details.rawResult` wholesale. Existing raw diagnostics may remain outside the DTO subject to their current presentation behavior.

## Implementation sequence

1. Define and document success/error schemas and limits for this tool only.
2. Reuse the existing typed `assembleStatusObservation` seam; add parse diagnostics and a shared single-observation presentation path. Agree capture/error completeness and both mode variants before projecting the DTO.
3. Validate producer-owned data immediately before returning `structuredContent`; keep compact content and current renderers.
4. Return native `isError: true` for actual failures alongside `ok: false` when structured error evidence is available. Scripts must inspect `ok` and separately handle native rejection.
5. Preserve existing abort propagation and read-only command selection. Introduce no retry, fallback, update, checkin, merge, or credential escalation.
6. Add deterministic fixtures and registered-adapter tests, followed by standalone real-host finalizer/codemode tests.
7. Record exact validation evidence and obtain acceptance before expanding to another Plastic tool.

The producer owns only its returned DTO. It must not police foreign result hooks, restore original data, enforce post-hook bounds, or depend on Safety Rails or extension load order. Document host text fallback and foreign structured-data modification separately.

## Acceptance evidence

- Direct and codemode calls expose the same validated success/error DTO independently of presentation format.
- Empty status, false/zero/null/missing fields, moved/deleted paths, spaces/Unicode, reusable revision observations, and merge-related summary evidence retain their meaning.
- Over-cap records report accurate returned/omitted counts; malformed or unsupported records cannot masquerade as absence.
- Tests cover native/thrown/blocked/aborted errors, missing/schema-invalid producer data, clipping, byte overflow, and partial reads.
- `includeRaw` cannot inject unbounded raw output into the DTO.
- Non-machine-readable mode follows its agreed variant without extra hidden commands. Machine mode does not invent standard merge observations; standard mode identifies short-output classification and merge hints.
- Projection and text share exactly one assembled observation. Text calls add no version lookup; existing JSON metadata lookup/cache behavior stays presentation-only.
- Malformed-only/mixed skipped output cannot masquerade as a complete clean workspace. Parse loss, capture uncertainty, requested scope, and DTO omissions remain distinct.
- Error evidence is bounded/sanitized; reusable paths/revision references are not silently clipped into invalid identities. Existing checkin/diff parser selection behavior remains covered.
- Standalone host tests exercise Pi finalization and codemode receipts using local fake command execution and a deterministic local provider; no live workspace mutation or paid provider trial.
- A non-codemode nested consumer obtains the final DTO through `ctx.executeTool`; SDK execution events and JSON serialization retain typed observations/error flags. Verify RPC event support if claimed.
- A script filters/summarizes status and emits a bounded useful subset, without automatic full-DTO transcript persistence.
- Existing text/rendering behavior remains usable. Optional foreign-hook compatibility evidence makes no post-hook producer-enforcement claim.

Run manifest-defined validation from `pi-plastic/`, keep runtime validation aligned with latest stable Pi, and review `npm pack --dry-run` before public release preparation. Keep unreleased changes under `## Unreleased`; no version bump without release authorization.

## Out of scope

Implementation of roadmap tools beyond the accepted status pilot, all mutations, native tool-discovery migration, cross-package abstraction work, security-transformer policy, pushes, and publication. Use focused validation and at most one justified specialist review; ask before a second broad review or material expansion.
