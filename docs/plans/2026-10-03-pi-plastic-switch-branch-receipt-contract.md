---
title: "Pi Plastic switchBranch receipt contract and source checkpoint"
status: integrated
tags:
  - pi-plastic
  - structured-content
  - mutation-receipts
packages:
  - pi-plastic
---
# SwitchBranch: next bounded workspace tranche

## Authority and current baseline

The user prioritized workspace/item and workspace-merge tools, accepted switchBranch first, and requested proceeding. Release-readiness assessment is deferred until both categories are ready. This document is the next contract checkpoint, not an implementation or publication claim. Clean child main was inspected at `7898941efc9a9c827e4b80a2286eeaa11ea2ed0d`: eleven output-schema tools, 27 core registrations plus loader. No implementation branch, package edits, live mutations, dependency updates or delegated review were started for this checkpoint.

Only `plastic_switchBranch` is selected. Remaining queue: update/add/undo/resolveDeleteChangeConflict, then merge/finalizeMerge/mergeToBranch. Exact subsequent order/grouping requires bounded selection, not automatic eight-tool rollout. Patch, branch deletion, shelveset standalone mutations, reviews and discovery-loader schemas remain outside scope.

## Inspected ownership and source facts

- `src/operations/switch.ts` owns policy, preparation, shelving, switch and post-branch observation. Present results are legacy text/fenced JSON, not native closed receipts.
- `src/domain/branches.ts` resolves current branch through standard status, compact status, then compact changeset-owner lookup. The latter identifies a changeset owner, not necessarily the branch loaded on a fork. Name comparison drops all qualifiers; same-path foreign-repository requests can therefore be mistaken for already loaded.
- `src/domain/pending.ts` reads `status --machinereadable --includeRevId --fieldseparator=<unit separator>`. Its legacy selection parser silently skips unrecognized/malformed rows. Zero selected rows is not proof of a clean workspace.
- Shelving dispatch is `shelveset create --all -c=<auto comment>`; switching is `switch --silent --noinput <requested target>`.
- Shelve no-changes recovery currently uses `getMachineReadablePendingItems(...).catch(() => [])`. Failed recovery can become apparent absence of tracked changes and allow a switch. The post-shelve branch read also catches failure and substitutes branchBefore. Neither fallback is admissible receipt evidence.
- Existing generic command collection is not migrated by this tranche. Selected execution must obtain bounded start/terminal/stream/retirement facts rather than promoting resolved strings to capture proof.
- Existing tests encode a subtle policy distinction: defaulted cancel allows direct switching with private-only pending items; explicitly requested cancel blocks that switch. Tracked bring remains blocked in unattended mode. Same-target checks currently precede pending policy.

Prior parent sandbox acceptance at this exact baseline independently observed genuine Unicode branch names and actual clean switches on Windows cm11.0.16.10371. These are historical legacy-handler observations, not final switch receipt acceptance. Prior checkin source probes admitted five-field ordinary and seven-field move pending records; branch-create source probes admitted directly reported standard-status loaded branch and rejected cs-owner inference. Reuse their factual source evidence only with attribution; do not relabel them new live receipt tests. Exact identities/captures remain private outside repositories.

## Proposed contract

Closed versioned output, TypeBox/TypeScript discriminants, native `isError`/`ok`, one producer-owned observation shared with text/JSON presentation. No production reconstruction from fenced JSON, raw diagnostic payload or identity guesses. Keep branch, pendingChanges, preflight, format and workdir inputs; no new apply/approval/retry mode.

Separate:

1. Requested target (full selector preserved), effective workspace, requested/defaulted pending policy and preflight flag.
2. Before/after branch observations with source, scope and qualifier-verification facts. Unknown observations remain null; branchAfter is never copied from branchBefore after a failed read.
3. Pending observations with complete parsed counts and private/tracked classification. Parsing/capture failures cannot imply zero pending. Before and after are sequential observations, not an atomic snapshot.
4. Planned strategy and bounded ordered per-step outcomes: before-branch read, pending read, optional shelve, optional recovery read, switch, after-branch read. Distinguish planned/unattempted/start-known-or-unknown/terminal/capture/classification. Retain earlier possible/completed effects when a later step fails.
5. Optional observed shelveset reference only when genuine admitted output proves it. Otherwise null; a successful shelve command does not prove a reusable shelveset ID, recoverability, exact preserved scope or cleanup.
6. Switch-command completion separately from observed loaded-branch comparison. Neither proves file preservation, update completeness, remote head exclusivity, alias equivalence or absence of Xlink effects.

Suggested top-level outcomes: preflight, already-loaded, canceled, switched, command-completed-unverified, blocked, failed, uncertain. Final names/semantic matrix must be fixed before implementation. A completed switch plus failed/malformed post-read is error/uncertain, retaining command completion, never successful switched. Already-loaded requires admitted loaded-target comparison, not a changeset-owner inference or qualification-losing name coincidence. Preflight is local sequential inspection and rendered intent, not server-verified switchability or shelve success; it performs no mutations.

### Existing policy retained

- Clean workspace: direct silent/noinput switch.
- Private-only with defaulted cancel, bring or shelve: direct switch, no shelveset.
- Private-only explicit cancel: canceled without mutation when target differs.
- Tracked pending plus bring: blocked without mutation.
- Tracked pending plus cancel: canceled without mutation.
- Tracked pending plus shelve: shelve then switch; expose partial effects and stop after uncertainty.
- No automatic undo, shelveset apply/delete, checkin, update, rollback or switch-back. Sandbox acceptance restoration is separate parent-authorized activity, not tool behavior.

### Approval decisions: deliberate safety corrections

1. **Loaded branch:** selected switch execution uses directly admitted loaded-branch status evidence. Remove compact cs-owner inference in this selected path only; unavailable evidence fails closed. Do not rewrite all shared branch consumers.
2. **Qualified same-name target:** preserve the full target for dispatch. Name-only equality must not skip a switch or assert qualified target success. Use exact admitted qualification evidence when available; otherwise disclose name-only scope and unverified qualifiers. Before implementation, fix whether insufficient qualified comparison blocks or permits dispatch with explicitly limited post-verification. Recommended: do not skip on insufficient qualified evidence; preserve normal dispatch, then expose name comparison without claiming repository/server verification. Alias spelling equality is not equivalence proof.
3. **Pending/recovery:** full admitted pending source required for clean/private-only/tracked decisions. Failed, malformed, lossy or incomplete reads stop the selected workflow. Continue after shelveset no-changes failure only when that complete admitted failure is eligible under the existing recovery policy AND a successful complete recovery proves no tracked pending. Empty recovery does not turn failed shelving into successful preservation. Never recover automatically after uncertain capture/start/timeout/abort.
4. **Core compatibility:** public core remains a string presentation seam derived from the same observation, with existing canceled-strategy compatibility for closeout. Non-preflight operational failures must reject so legacy compound consumers cannot report false success. Native registered executor returns structured failures. Do not redesign closeout in this tranche.

## Dispatch and bounds proposed for approval

Normal direct application: one standard-status branch read, one strict pending read, one switch, one standard-status post-read. Preflight/no-op/cancel/block: the two initial reads, no mutation/post-read. Shelve application adds one shelve; eligible shelve failure may add one recovery pending read before switch. No automatic retries, compact/find fallback, verification replay or presentation-only version lookup. Maximum six source commands per selected invocation; partial failure/abort stops unattempted steps. Genuine shelf output grammar/source admission must be inspected before promising any ID.

Proposed limits: target/workdir/identity values 4096 UTF-16 units (identities never clipped); pending source 1 MiB stdout and 64 KiB stderr, maximum 20000 records; branch/mutation stdout 64 KiB and stderr16 KiB; at most six step records; sanitized error text256 characters; whole compact DTO131072 UTF-8 bytes. Publish counts rather than an unbounded pending-path list. Full source classification precedes projection; invalid omitted records do not disappear into a success.

Per-command lifecycle follows the already approved selected-tool finite-retirement model: 30-second deadline, five-second TERM-to-KILL grace, five-second drain/retirement; early termination shares idempotent retirement without resetting timers. Nominal invocation budget can span several commands; this is not a40-second whole-workflow or hard-real-time guarantee. Unknown start/exit, forced retirement and incomplete streams retain uncertainty, not stopped-process/no-effect/rollback/safe-retry proof. At most inert state-free late-error sinks after forced retirement; normal completion zero owned handlers. No broad collector migration or new package dependency authority.

## Evidence and delivery sequence

1. Approve source/comparison/recovery/compatibility/bounds decisions above.
2. Bounded read-only help/status source checkpoint in the authorized sandbox; if real shelve-output evidence needs mutation, parent serializes an owned fixture and records retained effects/restoration. No production workspace access. A missing shelf identity grammar supports null, not guessed IDs or a broad source investigation.
3. Implement selected owner/schema/adapter/presentation/tests on one feature branch. Keep all other registered tools/defaults/loading policy and unrelated collectors intact; add narrow module permissions only when ownership requires them.
4. Focused fixtures and actual-core regressions: all policy combinations, qualified same-name/alias ambiguity, fork cs-only status, malformed/lossy/full-source overflow, native failure with empty/failed recovery, completed shelf then failed/uncertain switch, successful switch then failed/mismatched post-read, cancellation/lifecycle retirement, no hidden retry and exact command counts. Closeout must stop on failures; canceled compatibility remains exercised. Public fixture coordinates fictional.
5. Full manifest-root tests/typecheck, schema/static boundaries, same-observation rendering, canonical latest-stable exact local SDK runtime isolation, real file-loaded deterministic host consumers/native errors/codemode/nested/events, eval dry-run clearly separate, pack/audit/hygiene/whitespace. Routine authorized local Pi patch maintenance only; major/minor/unrelated/global changes remain separately approved.
6. At most one justified independent read-only specialist review, parent disposition and narrow retained-review corrections; checkpoint before a second broad review or material expansion. No delegation has been launched for this planning checkpoint.
7. Parent genuine registered sandbox acceptance of final exact HEAD, serialized owned mutations and restoration/retained-history record. Historical source probes and mocked-CLI host turns remain distinct from live candidate acceptance.
8. Separate user checkpoint for local main fast-forward. No push, release, publication or own version bump. Release readiness waits for all five workspace/item and three workspace-merge tools, not this switch tranche alone.

## Approved implementation checkpoint — independent review pending

User explicitly approved this contract. Parent created `feature/switch-branch-receipts` from clean main `7898941` and delivered clean candidate `c6c4b3a4b9a3be0d5329564dfaa31d103a9c89c7`:26 files, six selected runtime owners, twelve schema-bearing tools,90 runtime owners. Main remains unchanged. The proposed phase above is historical; implementation is now complete but acceptance/integration are not.

Selected execution uses a dedicated bounded collector derived from the previously tested retirement pattern without changing shared or other operation collectors. Exact qualifier spelling supports already-loaded and post comparisons; qualified name-only/alias-ambiguous matches dispatch verbatim but return command-completed-unverified/error after the post-read rather than verified switched. Native canceled/blocked application is error; core rejects it so legacy compound consumers cannot continue. The exported canceled helper and closeout preinspection representation remain intact; closeout is not redesigned.

Parent genuine source checkpoint read installed switch/shelveset help and ran one empty-workspace shelve on the authorized sandbox. Exit1 emitted empty stdout plus the exact workspace-specific stderr grammar now used for eligible recovery. Selector/XML status bytes matched before/after; no server no-effect/rollback claim. Help's summaryformat capability was not added to dispatch, nor were shelf IDs guessed. Exact private source ledger remains outside repositories. Current strict pending admission uses previously observed PR/AD/CH/LD/five-field and MV/seven-field shapes; unknown codes, merge metadata and non-head branch headers fail closed rather than pretending complete generic support.

Post-commit full suite/pretest typecheck passed. Focused/static/core/actual-closeout tests and expanded selected retirement coverage passed:27 synthetic retirement cases plus3 normal cleanup cases, no actual Plastic commands in those tests. Existing closeout failure/wrong-target fixtures now reach exactly one selected switch using admitted buffer/start/header/pending evidence and stop before update/merge/checkin; no diagnostics leak or test-intent weakening. Registration snapshots/count checks intentionally advance eleven to twelve; source-owner assertions follow the extracted operation seam.

Final real file-loaded canonical SDK/tui1.0.1 host harness passed199 deterministic synthetic-CLI local turns, including21 new switch turns for same-observation text/JSON, direct/codemode/nested/native errors, exact counts, policies, preabort, selective output, foreign-hook replacement and SDK-event JSON. This is zero-network host evidence, not genuine candidate live acceptance. Registry latest rechecked1.0.1; own0.7.6, dependencies/lock/global installation unchanged. Nine-case/three-condition eval dry-run passed; no behavioral/provider run is claimed. Final reviewed pack106 entries excludes tests/evals/private state; full and production audits zero; bounded hygiene scan189 repository files zero secret/private-coordinate pattern matches; staged whitespace passed (one extracted EOF blank was corrected before commit).

Private readiness/patch/log/source artifacts bind exact clean HEAD and baseline; candidate patch SHA256 `56843d68e5ff0fb83626c7ef6be485ba7ca356d7485c2047d6170be123eb5967`. Ready-for-review is not delivery READY, independent acceptance or live acceptance. Next gates: one authorized fresh read-only review, parent disposition/corrections, serialized final registered sandbox acceptance and separate main fast-forward approval. No push/release/publication/version bump or other category rollout.

## Final independent disposition and registered live acceptance

Retained independent reviewer `96c0b3b8-5fc3-470f-9450-a3d94e1cbdb3` reviewed exact `c6c4b3a` against `7898941`: no issues found, verdict OK for the selected source/schema/qualification/recovery/partial-effect/lifecycle/core/renderer/host blast radius. It read source and supplied logs only, executed nothing, and did not independently recompute hashes/cleanliness or claim final live evidence. Parent read and accepted the report, then independently reconfirmed exact clean feature/main pointers and candidate patch hash.

Parent passed twelve serial actual registered-handler turns against genuine CM in the authorized sandbox: unqualified and exact-spelling qualified already-loaded, zero-command malformed qualifier rejection, clean preflight, Unicode branch switching in text and JSON, private-only explicit cancellation, private-only shelve preflight without shelving, private-only bring with separately verified private-byte preservation, tracked bring block, tracked shelve preflight and actual shelve-then-switch. Direct application dispatched exactly status/status/switch/status; actual shelving exactly status/status/shelveset/switch/status. Native shelveset identity remains null: terminal command completion does not invent a returned identity, server-effects verification, preservation proof or rollback.

The live probe reused an earlier uniquely owned branch/file, created one uniquely owned private Unicode file, and temporarily modified only the earlier owned tracked file. Private bytes were independently verified to survive the private-only direct switch, then the owned private file was removed. Shelve/switch command completion remains recorded; possible/persisted server history is not cleaned up or relabeled rollback. Final original selector/XML status bytes and original file bytes/modification times matched exactly; both owned files are absent on the restored original branch. Access times were not measured. No production access, automatic retry, checkin, update, merge, branch creation/deletion or shelveset apply/delete occurred. Exact coordinates, script, per-turn native DTOs/argv and restoration ledger remain private outside repositories.

These twelve direct registered actual-client turns are distinct from199 real-SDK host turns using synthetic CLI and earlier source probes; no paid-provider/RPC/live-session proof follows. Candidate remains clean at `c6c4b3a4b9a3be0d5329564dfaa31d103a9c89c7`, main unchanged `7898941efc9a9c827e4b80a2286eeaa11ea2ed0d`. Tranche accepted for local delivery. User approved local fast-forward and continuing the next tools; parent checked clean exact branch/base/ancestry, then integrated main to `c6c4b3a` with `--ff-only`. Feature history is retained; no validation rerun on the identical integrated tree, push, release or dependency/global change. Release readiness remains deferred until all prioritized workspace/item and workspace-merge tools are ready.
