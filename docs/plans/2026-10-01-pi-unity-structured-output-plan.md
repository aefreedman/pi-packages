---
title: "Pi Unity structured tool output plan"
status: draft
tags:
  - structured-content
  - pi-unity
packages:
  - pi-unity
---
# Pi Unity structured tool output plan

## Purpose and boundary

Give Unity tools bounded, validated public data contracts while preserving evidence identity, exact-project routing, authorization, and uncertainty. Start with `unity_inspect_artifacts`, not an execution or arbitrary eval tool.

This separates Unity from the [five-package expansion plan](2026-10-01-pi-structured-output-five-package-plan.md). [Plastic has its own plan](2026-10-01-pi-plastic-structured-output-plan.md) and remains the recommended next pilot overall. The [original follow-up](2026-09-29-pi-0.99-followup-plan.md) records the Codecks ownership correction and historical pilot evidence.

This is a planning document, not authorization for implementation, Unity operations, settings/asset changes, releases, publication, or installed-package updates. Accept the existing pilot and explicitly authorize each implementation slice.

## Consumers

Use the [structured-output consumer research](../pi-structured-tool-output-consumers.md) as the shared integration baseline. Codemode is not the only consumer: nested tools, extension handlers, SDK hosts, and JSON/RPC execution-event clients can use the DTO. Selective context projection is an intended benefit: query data, filter/join/summarize it, and emit only the useful subset. Keep meaningful model-facing `content`; the full DTO is not automatically sent to the model or retained in ordinary persisted tool-result messages in checked Pi 0.99.2. Do not treat that boundary as a persistence defect or duplicate every response into `details`.

## First pilot: artifact inspection

**Source starting point:** `pi-unity/index.ts`, `buildArtifactInspectionReport` and `unity_inspect_artifacts`.

- Project operation success, artifact inspection success, and test outcome remain distinct. Reading valid evidence of failing tests is not necessarily an inspection failure.
- Preserve normalized/XML disagreement, malformed/missing explicit evidence, partial counts, unknown outcomes, and evidence warnings.
- Publish bounded counts, test outcome, selected evidence identity, and genuine artifact references—not raw XML/logs, process command lines, or all `UnityToolDetails`.
- On inspection failure, retain safe structured evidence rather than losing it solely in a thrown text message.
- Explicit artifact requests must not recruit unrelated latest files. Latest selection is not proof of shared run identity.
- Validate entirely with synthetic local artifacts; never launch, close, test, save, or mutate Unity for this pilot.

## Tool roadmap

The roadmap identifies useful follow-ups, not a blanket implementation authorization.

| Stage                                | Tools                                                                                           | Public data value and constraints                                                                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — pilot                            | `unity_inspect_artifacts`                                                                       | Inspection outcome, test outcome/counts, conflicts, evidence selection, artifact references.                                                                    |
| 2 — read-only siblings               | `unity_project_status`                                                                          | Busy/lock observations, exact-copy identity, reachability and command-discovery uncertainty; no private process command lines or automatic lifecycle decisions. |
| 2 — read-only siblings               | `unity_guidance_audit`                                                                          | Bounded findings, rule/category identifiers, deliberate source references, and excluded ancestor scope; findings are heuristic, not instructions.               |
| 2 — connected inspection             | `unity_pipeline_inspect`                                                                        | Per-command typed bounded results; retain advertised-command checks and rejection/timeout uncertainty. Dispatch success is not universal semantic success.      |
| 2 — local archive inspection         | `unity_inspect_unitypackage`                                                                    | Declared entry summaries, counts, omissions, and archive observations; entries do not prove import.                                                             |
| 2 — remote read inventories          | `unity_cloud_build_inventory`, `unity_pipeline_automation_inventory`                            | Bounded target/build/app/pipeline/job records, selected page scope, reusable identifiers, and authentication/read errors. No extra paging, login, or writes.    |
| 2 — information utilities            | `unity_cli_info`, `unity_docs_url`                                                              | Bounded global command information and deliberate resolved documentation references; never conflate global commands with connected Editor capabilities.         |
| 3 — execution receipts               | `unity_run_tests`                                                                               | Route, run/evidence identity, summary counts, outcome, backend/artifact references, infrastructure failures, and uncertain completion.                          |
| 3 — execution receipts               | `unity_pipeline_recompile`                                                                      | Compiler observations, operation outcome, and timeout uncertainty; preserve Unity's script-change policy and no automatic retry/launch/close.                   |
| 4 — explicitly authorized operations | `unity_pipeline_run_script`, `unity_open_editor`, `unity_launch_batchmode`, import/export tools | Dispatch versus verified effects, authorized targets, artifact references, and uncertainty; separate operation-specific contracts and validation.               |

Arbitrary `unity_pipeline_eval` values are not candidates for a universal normalized domain schema. If later justified, structure only a bounded execution envelope around deliberately supported values; do not publish all arbitrary C# output as a stable contract.

Stage 3 needs an execution-focused acceptance decision. Stage 4 needs mutation/lifecycle-specific acceptance and must not weaken existing authorization merely to produce typed receipts. Test doubles can validate receipt contracts without performing real operations.

## Contract and implementation gates

1. Re-read current source and verify latest stable Pi output-schema, finalizer, codemode, and non-codemode consumer behavior. Historical 0.99.1 evidence is not current validation.
2. Agree a package-owned versioned DTO and schema with `ok`, action, provenance, appropriate completeness, and bounded success/error evidence. Define domain findings separately from operation failures.
3. Specify numeric array/string/compact UTF-8 JSON byte limits. Disclose clipping/omissions, fail closed on byte overflow, and retain false/zero/null/missing distinctions.
4. Validate producer data before returning `structuredContent`. Keep compact text and existing renderers; never expose all `details` or use universal `Type.Any`.
5. Actual failures require native `isError: true` and structured `ok: false` where safe data exists. Codemode scripts inspect `ok` and separately handle rejection; nested tool callers inspect both the DTO and `outcome.isError`.
6. Introduce no retry, fallback, relaunch, lifecycle change, broader artifact selection, credential escalation, or source disclosure to satisfy the DTO.
7. Validate the standalone package, without Safety Rails or relative extension load order. The producer does not police foreign hooks, restore data, or enforce post-hook bounds.
8. Record exact evidence and obtain acceptance before expanding to sibling tools or another stage.

## Acceptance evidence

- Synthetic artifacts cover positive passing counts, valid failing tests, missing/malformed evidence, normalized/XML conflicts, unknown/partial outcomes, and unrelated latest files.
- Schema/adapter tests cover clipping, byte overflow, invalid/missing producer data, native/thrown/blocked/aborted failures, and falsy/null/missing observations.
- Standalone actual-host direct/codemode tests prove finalizer behavior with local deterministic providers and fixture transports; no paid provider or real Unity lifecycle work is needed.
- A non-codemode nested tool obtains the same final DTO through `ctx.executeTool` without bypassing permissions.
- SDK execution events and JSON event serialization preserve the DTO and error flags; verify the RPC event path if claiming that support. No ordinary transcript-persistence guarantee is added.
- Text/rendering regressions remain covered; optional transformer evidence distinguishes producer guarantees from host composition.
- Public package-facing documentation explains errors, limits, consumer access paths, evidence identity, and uncertainty.

Run manifest-defined validation from `pi-unity/`, align Pi validation with latest stable, and review `npm pack --dry-run` before release preparation. Keep unreleased work under `## Unreleased`; no version bump without release authorization. Use focused validation and at most one justified specialist review, with a checkpoint before further broad review or material expansion.

## Related evidence

- [Unity session evidence reliability](2026-09-14-pi-unity-session-evidence-reliability-plan.md): accepted evidence, uncertainty, and no replay.
- Source areas: `pi-unity/index.ts`, `src/unity-asset-packages.ts`, `src/unity-cloud-inventory.ts`, and `src/unity-cli-information.ts`.
- [Consumer research](../pi-structured-tool-output-consumers.md): checked Pi 0.99.2 documentation/source paths and runtime evidence limits.
