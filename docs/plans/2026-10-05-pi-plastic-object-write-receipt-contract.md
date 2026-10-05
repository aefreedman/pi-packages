---
title: Pi Plastic shelveset and code-review write receipts
status: validated-bounded-command-profile
tags: [pi-plastic, structured-output, shelvesets, code-review, validation]
---
# Remaining object-write receipt contract

## Owned candidate and disposition

Implementation `f1eab9940ebfca814b44e24217a80efe4ac1008b`, correction `f25c22f14810b8c4b9e169d44b872e7e959578e9` on `feature/closeout-receipts`; main remains `7692a4b5784152f101584a524453ad01a00bca62`. Package0.7.6 and SDK/tui1.0.2 unchanged. All27 core registrations now own schemas; the capability loader is intentionally schema-less. The generic core execute/rawResult fallback has been removed, not hidden behind a permissive schema.

Owners: `src/operations/object-write-receipt.ts`, `src/pi/object-write-output.ts`, core facades `shelvesets.ts`/`reviews.ts`, registration/renderers, focused output/type tests and actual locally pinned SDK-host fixtures. Parent owns implementation, execution and acceptance. No integration, push, version change or publication.

## Requests and execution

| Operation | Preserved controls | Single command |
|---|---|---|
| shelvesetCreate | ordered paths or omitted paths; all/dependencies/summaryFormat false; exclusive comment or commentsFile | shelveset create, exact paths and requested flags |
| shelvesetApply | shelveset spelling; ordered changePaths; preview/dontCheckout false; four documented comparison methods or omitted | shelveset apply, exact selector/paths and flags |
| codeReviewCreate | exact target/title; optional status/assignee/repository/custom CLI format | codereview, target/title and nonempty optional flags |
| codeReviewUpdate | exact scalar ID/selector; optional status/assignee/repository | codereview -e, ID and nonempty optional flags |

All requests support separate `output=text|json` (default text), `preflight=false` and workdir defaulted from native context or core cwd. Existing aliases and canonical precedence remain. Empty optional review flags retain their prior omission behavior. Do not reinterpret CLI format as presentation or force a formatter.

Controls and arrays are copied before await. Exact known keys, strict booleans, valid bounded Unicode, non-option positional operands, exclusive comments, declared modes,4096UTF16 controls,256path entries and32768UTF8 total request. Invalid input dispatches zero commands. Native arguments may normalize documented aliases, never qualifiers or identities.

Preflight is command-only/zeroCLI, not source/existence/conflict analysis. It is distinct from shelveset `preview`, which actually runs CM and may interact with unsafe conflicts. Comment-less shelf creation with configured PLASTICEDITOR is refused before dispatch; supplying comment/commentsFile preserves documented behavior. No environment override or editor launch fallback.

Shared existing collector:65536stdout/16384stderr bytes, fatal UTF8 with BOM preserved,30seconds plus bounded5+5seconds retirement grace. No retry, verification query, stdin conflict choice, automatic undo, forced policy or backend substitution. A deadline or retirement does not prove a child/server action stopped.

## Facts and uncertainty

Closed schemaVersion1 native receipts carry requested controls, exact intended argv, attempt/capture, complete opaque stdout when admitted, optional emitted creation identity, requested-only scope and not-proven rollback. DTO bounded at512KiB. Text/JSON/native projections derive from that same observation; native details are empty and selected failures set isError; core failures throw.

Only a full supported creation scalar is identity evidence: qualified sh scalar for shelf creation (default/summary basis), numeric/GUID scalar for default review creation. Preserve spelling and all qualifiers. Custom review formatting is always opaque, even if it resembles a reusable ID. Apply progress and update stdout cannot prove applied items or requested review state. `observedAppliedItems`, `observedUpdatedState`, and `observedRepositoryIdentity` remain null.

Complete started terminal exit0 with valid capture/no stderr is command-completed, not requested effects. Nonempty stderr fails closed; an already admitted emitted creation identity remains recorded as identity-emitted despite uncertainty. Failed/incomplete/aborted/timed-out/unknown-start observations retain effect uncertainty and never manufacture identity from diagnostics. No global/repository/alias/head/exclusive/Xlink/cross-platform/provider/RPC/rollback proof.

Guard checks closed structure plus request/argv consistency, attempt/terminal/capture/outcome/error/effect relationships, stdout byte length and identity parsing. Correction rejects unpaired surrogates in opaque output without restricting valid Unicode/control/custom-format content; truncation must match overflow over capture caps.

## Review and reproducible correction

Fresh reviews6/7 of authorized maximum7: shelveset reviewer39160b28-fc6d-4724-bbee-6d577b4e083a and review reviewer1b76635d-25b3-4e27-a7e7-dc5cdf4c6a3f, workflow78ac9f77-5c16-4d10-ba8c-a3fa576c009d. Both found P2 invalid-Unicode admission; shelveset review additionally found false truncation on overflow. Parent preserved failing tests and explicit four-case before/after repros. Candidate correctionf25c22f fixes both without collector migration.

Same-role correction continuations05452b47-9993-469d-a81a-be70321ec404 and4bb4330f-e20d-48b5-bcea-b7ad34e6a3d8, workflow04281936-f479-485f-9583-9559901f37ab, bothOK. Parent read and accepted both reports. Reviewers performed source inspection only, no commands/tests/writes/hash verification. No fresh slots remain; corrections do not consume slots.

Corrected focused/type/full and450 locally scripted SDK-host turns pass; host uses real Pi1.0.2 but synthetic CLI/model and zero network. Pack147entries, hygiene254public files/no pattern observations, audit0 and9case×3condition eval dry-run pass. These do not establish genuine backend acceptance. Private evidence uses `pi-plastic-object-write-*` names outside repositories; initial failure logs and candidate patch retained.

## Planned genuine acceptance boundary

Fresh checked-out tracked text fixture on a fresh branch at owned baseline; one summary shelf create, owned undo, one same-base conflict-free real CLI preview and one apply. Independent bounded file/XML/selector observations, exact owned undo and return-switch as separate parent restoration—not producer rollback. Fresh unassigned review on a fresh synthetic branch; one default create, direct unique-title status read, one requesting Reviewed update, same scoped read with no assertion that requested state changed. Another fresh custom-format review proves opaque formatter fidelity against an explicitly separate title-scoped observation. Command-only preflight checks zeroCLI, applying calls one command each. All objects/history retained.

Stop on failed/uncertain captures, unexpected scope/identity/interaction or original-state mismatch. Preserve failed probes; no mutation replay or broad cleanup. Earlier shelf evil-twin failure, untracked-change status failure and review584/620 unchanged-state assertions remain historical. They are not repaired by schema coverage and are not positive typed acceptance.

## Parent live disposition and final checkpoint

Final feature head `6a569be7c16f5b2a49da68d384e96cb4dc908b57` adds public protocol/safety references only over the reviewed/live runtimef25c22f. Parent Git comparison confirms src/tests/package manifest unchanged. Final-head full/type and450 synthetic SDK-host turns pass; final pack147/hygiene254/audits0all+production/evaldryrun and clean/whitespace checks pass. Main remains frozen. No version/dependency/global/integration/publication changes.

Private `pi-plastic-object-write-live-DBY8Vh/report.json` retains positive completed components and a later failed custom-format probe. Fresh tracked sourcecs41/shelf7: one summary creation emitted full qualified identity, command-only preflight0CLI, one real conflict-free preview without byte/XML/selector change, one apply whose bytes/pending were independently observed, exact owned undo and return-switch restored originals. Native apply receipt still reports not-proven/null applied items. Shelf/branch/history retained.

Fresh default review625: one creation emitted ID and separate exact-title query observed it; command-only preview0CLI and one Reviewed update command completed with empty stdout. Before/after exact-title reads both remained `Status Under review`. The receipt truthfully leaves updated state null and effects not-proven. This validates command completion/unknown-state semantics, not the requested transition.

Later named-format `{id}|{title}` creation on a fresh title exited1 with `Invalid format string`; the whole primary script stays failed. Distinct read-only parent inspection observed an empty exact-title query and original selector/XML/bytes+mtimes unchanged. No second mutation on that title, no deletion or global no-effect inference.

Separate fresh `pi-plastic-object-write-custom-live-dQ0wQ9`: new synthetic branch and custom `{0}|{1}` creation completed once, opaque stdout preserved in native JSON and source capture, observedCreatedIdentity null. A later independent find query requesting `{guid}` failed; that whole script stays failed too, with creation effect retained. Distinct read-only inspection using sourced `{id}|{status}|{title}` observed owned627 and verified opaque captured/native byte fidelity plus original selector/XML/file bytes+mtimes unchanged. GUID suffix remains opaque; no independent GUID-resolution claim. No creation replay, backend/strategy substitution or compensation.

Parent accepts all four adapters for these narrow producer-owned command profiles using complementary gates, reviewed source and retained genuine positive components. The failed scenarios are not relabeled passing whole runs. General shelveset conflict resolution, requested Reviewed transition, assignment, alias/global/exclusive/history/Xlink/platform/provider/RPC/rollback remain unverified. Access times unmeasured. All fresh shelf7/reviews625,627/branches/cs41 and earlier fixtures/history retained.

Authoritative private readiness ledger: `pi-plastic-object-write-readiness.json`; original and correction patches plus before/after P2 logs remain outside repos. See [final coverage/review guide](2026-10-05-pi-plastic-receipt-completion-review-guide.md) for27-core coverage and ordered commits. Both reserved reviews used; seven fresh total, none available without a new checkpoint.
