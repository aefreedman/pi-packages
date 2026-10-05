---
title: "Pi Plastic consolidated diff contract and schema checkpoint"
status: implemented
tags:
  - pi-plastic
  - structured-content
  - diff
packages:
  - pi-plastic
---
# One consolidated plastic_diff

## Decision and current boundary

The operator selected one public `plastic_diff` with explicit `file`, `revisions` and `workspace` modes, rejecting compatibility aliases and retained old tools. The operator authorized the initial schema/contract checkpoint. This document retains the initial checkpoint/proposed contract as history. The consolidated delivery record below supersedes its pending-source and fixture-authorization boundaries.

At the initial schema checkpoint, package source was clean on `feature/diff-revisions-structured-output` at `3e03a3f`, with eight schema-bearing registrations. The continuation below records subsequent internal implementation. Main remains `18b4bf1`. No version/dependency/global installation change, merge, push, release, Plastic mutation or independent review occurred. Direct work remains authorized; subagents were not invoked.

The target replaces four diff registrations with one. Remove `plastic_diffFile`, `plastic_diffRevisions` and `plastic_workspaceDiff` from the registry, discovery catalogue, activation/restoration vocabulary, public core-tool exports, agent-facing instructions and current examples. Repurpose `plastic_diff` rather than add another name. No hidden retained tools, forwarding tool aliases, stale-name activation redirects or compatibility dispatch. Preserve useful internal operations, not old public tool objects. Registry size becomes 27 core tools plus the discovery loader (28 total), rather than 30 plus loader. Output schemas remain producer-owned.

Keep raw `cm diff`/`cm differences` blocked at execution and shell guards: consolidating the public interface does not authorize GUI comparison or implicit backend changes. The new tool uses historical cat exports, bounded local snapshots and the configured non-GUI text backend/internal byte equality. `plastic_patch` remains separate: patch generation/publication is not ordinary bounded diff review.

## Schema gate: verified locally

Pi 1.0.0 `ToolDefinition<TParams extends TSchema>` accepts a discriminated schema, not just a flat `TObject`. A flat object-root JSON Schema with `anyOf` closed object variants works through the actual local host. Each variant owns its required inputs and rejects irrelevant inputs; adding `type:"object"` at the root retains object-root shape without weakening the alternatives. A nested `comparison` union also worked but is unnecessary extra nesting.

The prototype constructed a TypeBox union of closed variants and an explicitly typed `Type.Unsafe<Static<typeof variants>>({...variants,type:"object"})` wrapper. This is a precisely typed JSON Schema construction, not `Type.Any`, unvalidated runtime dispatch or an opaque arguments record. Strict TypeScript compilation proved literal-mode narrowing, selected-versus-all-pending workspace narrowing, and expected compile-time rejection of fields from other modes. Production construction must retain these tests and full schema validation; it must not rely on a type assertion to validate data.

A temporary SDK harness reused the existing file-loaded package/local scripted provider/finalizer/codemode setup. Five valid cases passed direct and codemode execution: file-base shape, file-explicit-revision shape, historical pair, selected workspace paths, and all-pending/private opt-in. Twelve invalid shapes failed both routes without invoking the probe implementation: missing request/mode, missing historical side, mixed file/pair fields, false allPending, empty paths, paths plus allPending, includePrivate with selected paths, unknown mode, and out-of-range character/path/file bounds. Nested tool consumption, execution-event JSON round-trip, intact declarations reaching the local model callback and `describeTool` variant fields also passed. Total: 38 deterministic host turns, zero CM/text-diff dispatch and zero provider/network calls. Strict TypeScript 7.0.2 checks passed separately. Stable Pi was rechecked as 1.0.0; no pins changed.

This is local Pi runtime/type/declaration evidence, not a paid-provider or RPC compatibility claim. Live external-provider JSON Schema acceptance remains unverified. Root-level `additionalProperties:false` must not be added without root properties: closure already belongs to each alternative, and an empty root property set would contradict those alternatives. Do not flatten away the alternatives merely to make provider serialization look simpler. Preserve native validation and test the actual advertised JSON/declaration in implementation.

Scratch SDK scripts, compiler files, fake command files and session resources were package-owned temporary files outside the workspace and removed. Initial scratch harness attempts failed on an incorrect SDK factory invocation and stdin/loader setup; those were not schema failures or passing evidence. The corrected real-host run used a temporary script file, avoiding inherited stdin flags in the codemode sandbox. No Pi/runtime/subagent code was changed to obtain the result. The package full suite/pack/audit were not rerun for this read-only source checkpoint; earlier implementation acceptance belongs to `3e03a3f`.

## Proposed public inputs

One required `mode`, no default mode and no mode inference from whichever optional fields happen to exist:

```js
// One local file versus its workspace base.
await tools.plastic_diff({mode:"file", path:"Assets/Example.txt"});

// One local file versus an explicitly supplied historical request.
await tools.plastic_diff({mode:"file", path:"Assets/Example.txt", revision:"cs:42"});

// Two explicit historical requests; neither side is a local-file request.
await tools.plastic_diff({mode:"revisions", leftRevision:"Assets/Example.txt#cs:41", rightRevision:"Assets/Example.txt#cs:42"});

// Intentional pending review, not changed-path listing or routine validation.
await tools.plastic_diff({mode:"workspace", paths:["Assets/Example.txt","Assets/Other.txt"]});
await tools.plastic_diff({mode:"workspace", allPending:true, maxFiles:3});
```

| Variant | Required | Optional | Forbidden cross-mode fields |
|---|---|---|---|
| file | mode=file, path | revision | pair selectors, paths, allPending, includePrivate, maxFiles |
| revisions | mode=revisions, leftRevision, rightRevision | none beyond common presentation/context | path/revision and workspace scope controls |
| workspace selected | mode=workspace, nonempty paths | maxFiles | allPending, includePrivate, scalar path/revision and pair selectors |
| workspace all-pending | mode=workspace, allPending=true | includePrivate, maxFiles | paths, scalar path/revision and pair selectors |

Common optional controls: `workdir`, `format:text|json`, `maxChars`. Workdir defaults to exact session cwd as before; shared argument normalization must not infer a mode or silently discard forbidden cross-mode fields. Canonical tool names only; this decision does not demand unrelated changes to other tools' argument normalization.

Keep deliberate existing per-mode character bounds rather than silently raising workspace output budgets: file/revisions 500–20000, default 8000; workspace per-file 500–8000, default 3000. Paths at most 20, each at most 1024 UTF-16 code units; maxFiles 1–20, all-pending default 3. Exact selected-scope file-limit/default behavior must be finalized with pending selection (especially directory scopes). No implicit whole-workspace request and no selecting the physical workspace root as a disguised directory scope. `includePrivate` applies only to all-pending; intentional selected private files remain eligible without that flag.

The prototype used uniform maxChars bounds solely to test schema mechanics. Implementation must encode the tighter workspace branch bounds. Reject oversize identity inputs, don't slice/trim them into different requests. Meaningful GUI-era parameters (CSV/templates/comparisonMethod/clean/integration/etc.) are not silently carried over or interpreted as a safe mode. Do not add a speculative GUI mode.

For explicit file revision shorthand, retain deliberate changeset/branch/label-to-file qualification where supported, then validate the final selector with the hardened historical grammar. A changeset number remains a changeset selector, never a file revid. Exact historical pairs reuse the approved selector/materialization rules from the [delivered historical checkpoint](2026-10-01-pi-plastic-diff-revisions-source-checkpoint.md). No English error-driven branch lookup, guessing, alternate backend, retry or hidden metadata recovery.

## Proposed producer results

One closed versioned `action:"diff"` envelope, discriminated by mode and success/error, with typed mode-specific data rather than a universal record. Errors are native `isError:true`, bounded `ok:false`; host/schema rejection can occur before execution and need not carry a producer DTO. An invalid/unrecognized mode is not published as a verified mode.

File and revisions successes contain one comparison: exact requested inputs, actual side origin (historical export/local snapshot/synthetic empty), genuine observed identity only when established by its source, materialized byte lengths/classification, comparison basis, terminal/capture evidence and normalized excerpt/projection fields. Preserve requested versus resolved identity distinctions. Historical mode still has unresolved identities where the current source does not resolve them; changing action/name does not justify inventing stronger metadata.

File-base mode must distinguish clean tracked, changed, moved, deleted, added and selected private/new files. Added/private inputs can have a deliberate synthetic empty left side; deleted inputs can have a deliberate synthetic empty right side. Synthetic emptiness is not a failed fetch disguised as an empty file. Added-empty stays distinct from generic unchanged. Missing/unavailable historical base is not success, absence or an English-inferred nodata classification. Explicit file revision requests bypass pending selection and must not acquire hidden status/base queries.

Workspace data records exact requested scope, status-source completeness, parsed/eligible/selected/attempted/completed/failed/skipped/unattempted counts, unmatched/excluded scope and per-file discriminated outcomes. Define count bases explicitly before implementation; returned/omitted projection counts are not attempted/completed counts. A valid empty pending observation is different from failed status or no eligible files. Any child comparison failure/abort must produce a deliberate native-error partial result retaining safely representable completed outcomes, not `ok:true` universal success. Unattempted children stay unattempted. Aggregate excerpt projection is independently bounded from per-file projection; omit whole outcomes with explicit counts or fail the envelope bound rather than clip identities. No whole outcome blob in details/transcripts for persistence.

Proposed common safeguards reuse the approved historical policy: bounded command bytes and exact terminal/stream evidence, fatal UTF-8 for text-backend output, structural unified hunk validation, exact byte equality for binary inputs, no fallback, owned ASCII-safe operands and cleanup before success. Historical completed-file/read cap remains 4 MiB per side, not a hard cat disk-transfer quota; command stdout/stderr 1 MiB/64 KiB with 30-second timeout initiation/escalation; compact envelope 131072 UTF-8 bytes; errors <=256 characters. File/local snapshots and workspace aggregate budgets require explicit assembly/projection design, not merely reusing the old renderer limits.

Local file reads must be bounded regular-file snapshots used as the actual backend operand, with explicit physical workspace containment/file-kind/change-detection policy. Don't hand the backend a mutable canonical workspace filename or let it read unlimited bytes. Describe observable changes during reading honestly; no claim of a repository-wide atomic snapshot, hard synchronous deadline or independently certified external diff algorithm. Excerpts retain the existing normalized UTF-16 count basis, surrogate-safe projection and marker separation; they are review evidence, not guaranteed applyable patches.

## Remaining source gates

The existing pending helpers are not hardened by historical delivery. XML status has proven path transport but not genuine base revisions. The legacy machine source supplies base IDs but has unresolved exact/Unicode selection concerns. Do not join two status snapshots implicitly, turn changeset IDs into revision IDs, publish clipped paths, or fall back to the parent repository when xlink ownership is uncertain.

Before implementing pending file/workspace modes, verify and approve the actual source plan for:

1. Exact pending path/scope selection, full-response validation, moves/source paths, directories and unmatched paths; root must be the discovered physical workspace root, not merely session cwd.
2. Genuine per-file loaded/base revision identity where needed; clean tracked file-base behavior when no pending row exists needs separately verified semantics, not an assumption that absence means private/unchanged.
3. Repository/xlink ownership for changed/moved/deleted bases, removed ancestors and missing ownership metadata. The old resolver uses showselector/xlink reads and English diagnostics; that is not already a canonical producer source. Any necessary ownership/base queries must be explicitly enumerated, justified, bounded and tested. No extra queries solely to decorate the DTO.
4. Unicode path/selector round-trip correctness on the selected source, or explicit fail-closed/prerequisite limitations. UTF-8 decoding alone doesn't prove CLI originals survive formatting/selection.
5. Bounded local snapshot and empty-side policies, capture failures, file changes after status, cancellation with partial children, cleanup and aggregate projection.

Existing controlled history can be read, but no additional workspace files, branches, revisions, xlinks, registry entries or checkins are authorized merely to fill live coverage. Request a separate checkpoint for new fixtures/mutations or material source expansion. General live Unicode/xlink/nodata/binary cases remain unverified until genuinely tested.

## Implementation and cutover sequence

1. Complete the pending-source and bounded-local-snapshot checkpoint; settle the unresolved per-mode contract details. Schema feasibility is now verified.
2. On an owned feature branch, implement shared internal comparison machinery from the hardened historical path without widening generic mutation/process adapters. Build explicit local-file comparison and pending/base ownership/selection with truthful failure distinctions. Then build the bounded workspace collection.
3. Add one Pi-owned strict input/output schema and unified dispatcher/renderer. The package's generic core-schema DSL currently builds independent object fields and cannot represent root discriminants; use a narrow diff-specific Pi parameter override rather than a universal DSL rewrite. Enforce the same request invariants for direct core calls before writes/dispatch.
4. Cut over registration/catalogue/core exports and docs in one coherent delivery: exactly one exposed diff tool. Historical requests become mode=revisions; old tools are removed, not routed to the new tool. Update restoration/search tests, rendering, fixtures, skill references, guards and eval expectations. Old session names remain unknown/unavailable rather than activating a different operation. Keep guard behavior against raw cm diff while changing its suggested safe tool.
5. Validate all mode/input/output matrices, direct/codemode/nested/event JSON/policy consumers, command counts, failure/abort stop behavior, immutable bounded operands, cleanup, per-mode/source Unicode claims and non-target regressions. Test a cold/reloaded session's single diff registration and absence of old names in discovery. Verify latest stable Pi, full package typecheck/tests, reviewed pack/hygiene and existing read-only live cases. No speculative live claims or independent-review claim.

Do not expose unverified modes as complete or temporarily retain the old tools as a compatibility layer. Internal development can be staged; the public cutover should remove the old surface when the agreed supported modes are ready. If source gates force a narrower supported release, checkpoint explicitly with the operator rather than silently dropping functionality or claiming unsupported modes are working.

## Continuation: local snapshots implemented; pending-base fixture decision

The operator authorized continuing implementation without routine checkpoints, stopping only for non-obvious blockers requiring an operator decision. Created owned `feature/consolidated-diff` at `3e03a3f`. Internal bounded local snapshots are committed as `d759d85`; the branch is clean. No public cutover or new aliases occurred. The current four diff registrations/eight schemas are unchanged, pending verification of the remaining modes.

`src/diff/local-snapshot.ts` reads only absolute, physically contained regular files, rejects symlinks/directories/external paths, bounds descriptor reads to 4 MiB plus one growth-detection byte, checks descriptor/path identity and size/mtime/ctime before/after, checks namespace changes and abort, and closes every opened descriptor. It returns captured bytes that don't follow subsequent working-file edits. No writes, retries, workspace discovery or atomic/adversarial filesystem-snapshot guarantee. Static sanitized errors distinguish missing/unsupported/outside/limit/changed/abort/read failure. The caller must still discover the genuine physical workspace root and write private immutable backend operands. No canonical workspace filename is handed to the backend.

Focused Unicode/UTF-8/exact-size/over-size/containment/descriptor/namespace/change/abort/read/close-failure tests passed, including deterministic injected races rather than timing-dependent edits. The test is in npm test. Parent full suite/typecheck, clean module boundaries, stable SDK 1.0.0 recheck, 83-file pack paths/content hygiene and whitespace passed. Package/dependency versions remain unchanged. No new audit/host/provider/RPC acceptance or independent review is claimed for this internal step; no new runtime tool is exposed.

Read-only source research established:

- `status --xml --encoding=utf-8 --fullpaths` gives UTF-8 pending paths but no per-file base revision IDs. Do not combine it with a second machine status snapshot.
- `fileinfo <path> --fields=... --xml --encoding=utf-8` explicitly reports RevisionChangeset as the changeset of the currently loaded file, plus path/repository/hash/status metadata. It does **not** expose a file revision ID. Its changeset cannot become revid.
- `ls <path> --xml --encoding=utf-8` returns CurrentPath/WkPath, genuine RevId, Changeset, separate Repository/Server, loaded-content hash/algorithm and other fields. Two clean controlled examples agreed with fileinfo's loaded changeset/hash; one demonstrated the changeset and file revision ID are distinct numbers. It is a promising base/ownership source, not yet proven for changed/moved/deleted records.
- A source-observed actual revid qualified by its source-observed repository/server exported exact known original bytes to a new owned external temp destination; its bytes also matched the loaded metadata hash. The repository contains spaces and the server includes an opaque alias suffix. These legitimate qualifiers work as a single CLI argv token. The older historical guard rejects spaced repository qualifiers; the new selected-tool validator should safely admit them without weakening semicolon/control/option rejection or changing shared mutation predicates. This has an obvious bounded implementation and does not require a separate product decision.

These were existing-history/clean-file reads only. No workspace or registry changes, metadata recovery/fallback, fixture creation/checkin or GUI command occurred. The server identity spelling in status differs from fileinfo/ls's opaque alias; don't guess equivalence or invent independent qualifier verification. A proposed tracked-base protocol can compare exact loaded fileinfo metadata against a matching ls record, then export its genuine qualified ID and verify the observed loaded-content hash. This enumerated metadata is for correctness/ownership, not merely DTO decoration. Strict source limits/schema/point-in-time checks and pending-state behavior still need acceptance.

**Decision-needed boundary:** the sandbox is currently clean. Existing permitted read-only examples do not establish whether fileinfo/ls retain the original loaded revision and correct ownership after a pending move/deletion, or whether they drop it, relocate it or consult a different tree. Assuming those semantics could compare the wrong base or silently remove normal deleted/moved functionality. Synthetic rows cannot establish the real CLI behavior. Do not finalize that source protocol/cutover on a guessed interpretation, or retain lossy machine selection as an undisclosed fallback.

The minimal next verification needs newly authorized temporary pending-state mutations of the existing scratch fixture files `fixtures/shared.txt`, `fixtures/rename-me.txt` and `fixtures/delete-change.txt`: content-change, tracked move to a new unique Unicode destination, controlled delete and local-delete cases, followed by exact restoration. Capture original bytes/file metadata/selector/status first; keep backups/captures outside the workspace; verify clean original bytes/metadata/selector/status afterward. No checkins, new changesets, branch switching, registry/codepage/config changes, xlink creation or production-workspace access. Restoration operations must be authorized alongside the probe mutations; previous fixture restoration permission is not reused. Ask the operator for this bounded permission before executing it. Live xlink/history-specific cases remain separately unverified; do not expand the fixture scope automatically.


## Consolidated delivery: 298e9a7

Implemented on clean owned `feature/consolidated-diff`, commit `298e9a7`, stacked on internal snapshot checkpoint `d759d85`. Exactly one public `plastic_diff` now owns explicit file/revisions/workspace inputs and closed producer output; the three specialized tools are removed from registrations, core tool exports, catalogue/restoration vocabulary, current docs/examples and guards' suggestions. Exact retired names (including search queries) do not activate replacements. There are 27 core registrations plus loader, eight output schemas. Raw GUI diff/differences remain blocked; patch and unrelated adapters remain unchanged.

The operator authorized unrestricted work in the dedicated Plastic sandbox, superseding the fixture-permission boundary above. Source probes established genuine loaded IDs/hash/ownership for changed files, controlled Unicode move destinations, local Unicode move old paths and local deletions. Controlled deletion removes live ls membership and fileinfo RepSpec: deliberately query the frozen loaded root tree using its status changeset/repository/server plus fileinfo ServerPath, require loaded changeset/hash agreement, then export the genuine qualified ID and verify bytes. No failed live lookup triggers this route. Spaced observed repository qualifiers are accepted as a single safe argv token, without weakening semicolon/control/option guards or shared mutation selectors. Binary pending files expose enBinaryFile, now explicitly accepted; binary classification still comes from captured bytes.

File mode independently observes nearest physical workspace marker/config, verifies loaded metadata where required and snapshots regular physically contained local files. Explicit revision bypasses status/base queries. Historical requested identities remain unresolved; every comparison explicitly reports atomicSnapshot=false. Synthetic empty sides are deliberate only for additions/private selection/deletions; stale deletion with a still-present file fails. Workspace status is read once, scopes match observed current or moved-source paths, selected directories match observed descendants and directory rows are explicitly skipped. Counts retain attempted/completed/failed/unattempted and independent returned/omitted accounting. Limits, unmatched paths and skipped comparisons report incomplete read; requested private exclusion is an explicit eligible-scope decision. Child failures/cancellation return native-error partial results, not universal success. Overflow omits whole counted outcomes or fails, never clips identities.

Final validation from child manifest root: full npm test/pretest typecheck, focused transport/source/snapshot/abort/selection/partial/count tests, strict compile-time cross-mode and selected/all-pending exclusion contracts, 119 real file-loaded Pi 1.0.0 direct/codemode/nested/event/policy turns with zero network, whitespace, and reviewed 87-file npm pack dry-run. Latest stable SDK remains 1.0.0; package 0.7.6 and dependencies/global installation unchanged. Production audit is clean; the existing high indirect development-only brace-expansion advisory persists.

Fifteen final registered live turns cover clean loaded file, historical pair, explicit revision to local, clean workspace, changed file, added-empty, private binary, tracked Unicode move, source-path move selection, controlled deletion frozen tree, bounded and complete all-pending, local Unicode move, local deletion and configured GNU 2.8.7 comparison (other turns use GNU 3.12). Original fixture bytes, timestamps, selector and clean status were restored. Earlier harness failures included Windows import URLs, an unsupported guessed delete verb and case-sensitive restoration selection; they are not passing evidence. The leftover added-file state from that failed cleanup was inspected and undone before the corrected successful runs. No checkin, new history, branch switch, configuration/registry/xlink mutation or production-workspace access occurred.

General mixed-Xlink/nodata ownership, other platforms/backends, paid-provider/RPC schema acceptance and foreign post-hook enforcement remain unverified and are not claimed. Direct implementation/validation is not independent review; review remains deferred. The operator clarified foreground delegation is available while async is broken; no subagent or subagent-package repair was used. No integration, push, release, publication, version/dependency change or installed update.


## Local integration

User-authorized fast-forward integration completed: `pi-plastic/main` and `feature/consolidated-diff` both resolve to `298e9a71fd8685ca89c2d34942c166442893eb9e`. The child repository is clean. This integrates the stacked list, historical-diff, snapshot and consolidated-diff commits, not just the final cutover commit. No merge commit, push, release, publication, version bump or installed-package update. Main contains exactly the previously validated feature tip; no additional test run is claimed for the pointer-only integration. Earlier main/unmerged statements in delivery records describe their checkpoints and are superseded here.


## Independent review and fail-closed correction

Independent fresh-context reviewer run `f854c1b3-b7f0-4bc6-a6ac-52cb471eb083` completed after one authorized retry. At integrated `298e9a7`, it found two accepted P1 defects: deleted-file lstat errors could become synthetic emptiness, and suppressed nearest-workspace inspection errors could select an enclosing root. Parent verified both against source; the new deletion-fault regression failed before correction with a false successful DTO.

User-authorized correction is committed as `937c5ba` on clean `fix/diff-filesystem-fail-closed`, based on main `298e9a7`. Only genuine ENOENT/ENOTDIR allow absence/ascent; nonmissing inspection errors fail with sanitized read_failed/right or workspace_unavailable/selection. Unsupported/symlink marker/config nodes block discovery. Deterministic regressions cover EACCES/EPERM/EIO, no failed-child backend/no discovery CLI dispatch, retained partial outcomes, genuine missing-path positives and nested-root boundaries. Parent full suite/pretest typecheck, 119 real-host turns, whitespace and reviewed 87-file pack passed; no new live mutation probes or dependency/version changes.

Retained reviewer follow-up `5654eb38-72dc-4a04-a02c-edee73981ef7` independently inspected the narrow correction, tests, complete patch, test log and pack artifact at exact HEAD `937c5baaf55f9233dfd8e7f1abe0b9fc96b4f590`. Both P1 findings resolved, no new concrete blast-radius issues, verdict OK with notes. The reviewer executed no commands; parent host/red-test/whitespace evidence is not independent rerun evidence. Whole-outcome overflow-projection test coverage remains a noted gap; previously unverified source/platform/RPC/post-hook cases remain unverified. Independent review is no longer deferred for consolidated diff and this correction. Main is still `298e9a7`; corrective branch has not been merged or pushed. No additional review/family rollout is authorized by this record.

## Post-review integration and overflow coverage

Operator-authorized follow-through integrated the reviewed fail-closed correction `937c5ba` into local main by fast-forward. A single focused overflow regression is delivered in `236c426` and also locally fast-forward integrated; clean `pi-plastic/main` is now `236c4262d859d8ba4cce7dd125705383c8be18bb`. The corrective and regression branches remain retained; no push, release, version/dependency/global-installation change.

The regression exercises both direct core and registered native JSON: twenty completed Unicode comparisons exceed the 131072-byte aggregate UTF-8 limit while each individual excerpt remains complete. It verifies whole trailing-outcome omission, exact surviving paths/qualified loaded identity, truthful completed/returned/omitted counts, independent read/capture versus projection, validated native success and twenty actual comparisons per route. Parent focused regression, full suite/pretest typecheck, separate 119-turn real Pi host harness, whitespace and reviewed 87-file pack passed. Host harness turns are existing host-consumer coverage, not twenty-file overflow host runs. The earlier missing aggregate overflow-projection test note is closed; no additional specialist/independent review or live probes are claimed for this test-only follow-up.

The consolidated-diff independent review and retained correction review are complete (two accepted P1s resolved, correction verdict OK with notes). Previously unverified Xlink/nodata/platform/RPC/post-hook cases remain unverified. These current integration/coverage statements supersede prior deferred-review, main-pointer and missing-overflow-test statements without changing historical evidence.

Next selected receipt planning scope is only `plastic_mergeBranches` preflight/completion/uncertainty. See [bounded receipt contract](2026-10-03-pi-plastic-merge-branches-receipt-contract.md). That proposal records current source, one-observation/native-error/effect/dispatch semantics, source/capture gates and separated acceptance evidence; no receipt code, live merge probe or implementation authorization is claimed. The next checkpoint is approval of that bounded contract/source protocol and implementation, not wholesale mutation-family rollout.

