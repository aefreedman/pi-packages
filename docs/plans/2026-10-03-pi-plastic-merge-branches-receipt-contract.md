---
title: "Pi Plastic bounded mergeBranches receipt contract"
status: implemented
tags:
  - structured-content
  - pi-plastic
  - mutation-receipts
packages:
  - pi-plastic
---
# Bounded `plastic_mergeBranches` receipt contract

## Status and authority

**Bounded tranche implemented, independently reviewed and fast-forward integrated into local main at `e73bbc2`.** The operator authorized proceeding with this one-tool contract and protocol checkpoint after integrating the reviewed diff correction and aggregate overflow coverage. The current implementation/validation section below supersedes earlier planning-only/source-gated statements; they remain the truthful history of those checkpoints. This document selects only the existing workspace-free `plastic_mergeBranches`, including its existing rendered preflight and dispatch outcomes. No other mutation family, additional apply mode, workspace operation, publication, push, version bump or installed-package update is selected.

Baseline: consolidated diff is integrated, with correction `937c5ba` and regression `236c426`. There are 27 core registrations plus loader and eight schema-bearing tools. A delivered mergeBranches receipt would make nine schema-bearing tools, without adding/renaming registrations. Historical diff/source/platform coverage gaps are not expanded by this tranche.

## Verified current source and gaps

Inspected owners:

- `pi-plastic/src/operations/server-merge.ts`: validates fully qualified same-repository/server, distinct branches and a required message; preflight renders intent without commands. Application performs one local `help merge` capability read followed by at most one noninteractive server-side merge. It already classifies preflight, unsupported, completed, no-op, conflict and uncertain.
- `src/domain/merge-output.ts`: nonce-framed record parsing, target branch/repository/root-mount matching, contradictory/unknown record rejection. Existing server-merge parser is separate from the workspace-merge summary parser.
- `src/execution/process.ts`: decoded-string bounded capture, timeout/abort termination escalation; null exit becomes 1 and launch/stream errors can escape without a receipt. StringDecoder replacement does not establish original-byte UTF-8 validity.
- `src/presentation/results.ts`: existing merge-specific fenced JSON/text formatter, no CLI-version lookup. `src/pi/register.ts`: generic content/details wrapper, currently no mergeBranches outputSchema/structuredContent/native error mapping. Caller cwd is deliberately not injected into merge identity.
- `tests/plastic-merge-branches.test.ts`: deterministic same-target completion/no-op/conflict/uncertainty, framing, timeout/cancellation, unsupported gate and zero-command preflight tests. These do not constitute fresh live-source/encoding proof.

The proposed work is producer-owned observation assembly and a narrow selected-tool capture boundary, not parsing fenced JSON into a DTO. Existing text/JSON core return types remain strings, rendered from the same observation used by the registered DTO. Raw diagnostics/rawResult must not become the canonical contract.

**Source checkpoint still required before committing the protocol:** verify local help/source framing and encoding guarantees, exact qualified target/comment argv handling, terminal/start observability and parser grammar. Do not add an assumed `--encoding` flag. If the source cannot prove lossless Unicode identities, select an explicitly documented supported-original prerequisite or stop for a source decision; never infer original ASCII from ASCII-looking output. This draft is not Unicode/live acceptance evidence.

## Preserved safety and command policy

- Keep source/target explicitly `br:/<branch>@<repository>@<server>`, same exact requested repository/server and distinct branch paths. Parsed qualifiers are requests, not verified remote existence/ownership.
- Preserve required nonempty comment, noninteractive resolution and server-side `--to`/`--merge` route. No shell, prompt/editor, credential escalation, workspace discovery, switch/update/checkin/finalize, implicit source/target or fallback route.
- Preflight is **rendered intent only**, not remote conflict analysis, a server capability check, approval token or an apply request. It dispatches zero commands, including help/version/status.
- Application retains one bounded local `help merge` check and at most one merge invocation. Do not add status/find/version queries just to decorate the DTO or verify effects. A future independent server inspection is a separate user action, not an automatic retry or hidden postflight.
- Abort before merge start stops dispatch. Timeout/cancellation, capture/parse failure or an unknown terminal state after possible start must never become proof of no effect, rollback or safe retry. No automatic repeat, cleanup mutation or backend switch.
- Capture policy is selected-tool scoped; unrelated shared collectors/merge tools are not migrated. Preserve termination escalation and test-injection behavior without weakening safety guards.

## Proposed bounded inputs

Retain exactly `source`, `target`, `message`, optional `preflight` and `format: text | json`; no workdir. Validate direct-core and registered requests before commands. Reject unknown/irrelevant fields, malformed Unicode/control characters and ambiguous unsupported selector forms. Bound each input string to 4096 UTF-16 code units. Preserve deliberate trim/canonicalization already applied by current validators and record those accepted values, not invented resolved identities. Overlimit/invalid values fail without echoing them in public errors.

## Proposed producer DTO v1

Use closed TypeBox variants plus runtime semantic and UTF-8 byte checks; no Type.Any/opaque data or parser-derived formatted-envelope recovery. Proposed common fields:

- `schemaVersion: 1`, `action: "merge-branches"`, `ok`, discriminated `outcome`.
- `provenance: { source: "plastic", producer: "@aefree/pi-plastic", contentTrust: "external" }`.
- `completeness: { capture: "complete" | "incomplete" | "unknown", projection: boolean }`. This is command evidence, not a whole-repository read completeness claim. Preflight capture is unknown/not applicable, not a fabricated command capture.
- `requestedIdentity`: validated requested source/target and their exact parsed repository/server; null only when no valid identity could be assembled.
- `command`: authoritative symbolic `cm` argv array or null before valid assembly; no machine-specific executable path. Human command text is display only, not a shell-safe replay promise. The generated framing nonce belongs to this observation; a later application builds a new observation, not a preflight-fingerprint protocol.
- `capability`: explicitly not checked, local syntax advertised, local syntax missing, or check unavailable. A failed/truncated/timed-out help observation cannot prove either server unsupportedness or absent client syntax. Server capability remains unverified beyond any reported dispatch.
- `attempt`: client-process start state (`not-attempted`, `not-started`, `started`, `unknown`), terminal observation, nullable genuine exit code, cancellation and timeout flags. A returned ChildProcess object or scheduled call alone does not prove successful start. Do not map a null exit into an invented exit code. Client start is not a claim that the server accepted the operation.
- Separately bounded help/merge capture facts, null if unobserved: source-byte totals/retained bytes, truncation and terminal completeness. Field names must match what the selected collector can genuinely observe. Public errors are sanitized code/stage/message, never raw stderr or local coordinates.
- `effect: "not-attempted" | "changeset-created" | "not-proven" | "uncertain"`; `mergeLinkIdentity: "unverified"`, `xlinkEffects: "unverified"` for dispatch observations.
- Structured parse facts/counts and bounded canonical observed changeset/conflict projections. Full captured evidence is classified before projection. No raw record blob is needed. Report observed/returned/omitted counts; omitted evidence is not a verified empty set.

Approved observed changeset shape: `{ id, branch, repository, server, mount }` from the actual fully qualified record. Requested and emitted server names remain separate, with alias equivalence explicitly unverified. Completion matching uses the admitted dispatch context plus target branch/repository/root mount; it does not verify that the two server spellings name the same namespace. IDs are exact bounded decimal strings, not numbers. Do not append requested server qualifiers to an emitted identity as if independently observed. Request context remains separate. Paths in file records are reported server-record paths, not fabricated absolute workspace paths.

### Outcome invariants

| Outcome | Native success | Required proof and limit |
|---|---|---|
| preflight | ok:true / isError:false | Valid rendered intent; wouldRun:true, remoteAnalysis:not-performed, no commands, effect:not-attempted. No completion/conflict prediction. |
| unsupported | ok:false / isError:true | Complete successful local help lacks required syntax; merge not attempted. This describes the local gate, not server unsupportedness. Failed help uses a sanitized failure/unavailable classification instead. |
| completed | ok:true / isError:false | Observed successful terminal exit; complete nonlossy capture; valid full-response framing; exactly one matching target branch/repository/root-mount changeset; no contradictory/no-op/conflict/unknown records. createdChangeset retained in full, effect:changeset-created. No exclusive target head, source-link, Xlink, rollback or independently queried server-state claim. |
| no-op | ok:true / isError:false | Complete valid successful terminal response with exactly supported ALREADY_CONNECTED status and no changeset/conflict/contradiction. Effect remains not-proven, not independently verified unchanged state. |
| conflict | ok:false / isError:true | Complete valid nonzero response with explicit file-conflict record(s), no created changeset and no ambiguity. Effect:uncertain; no retry. |
| uncertain | ok:false / isError:true | Possible/start-observed dispatch plus timeout/cancellation, malformed/unknown/contradictory records, capture/encoding failure, wrong target/mount, multiple changesets, unknown terminal state or otherwise unproven classification. Preserve safe observed references when possible, effect:uncertain, inspection-before-retry guidance. |
| failed | ok:false / isError:true | Invalid request, help unavailable or proven nonstart. No merge effect only when nonattempt/nonstart is actually established; unknown start must use uncertain. |

Closed variants must require their respective fields, forbid impossible combinations and distinguish unobserved/null from observed false/zero. A producer validation/overflow failure after possible dispatch retains attempt/effect uncertainty rather than returning a generic pre-dispatch error. Evidence overflow never clips created/requested identities into apparently reusable values.

## Proposed limits (confirm at source checkpoint)

- Preserve help timeout initiation 3 seconds and merge timeout initiation 30 seconds, existing bounded kill escalation; no hard synchronous wall-clock/cancellation/rollback promise.
- Selected capture: at most 64 KiB stdout and 16 KiB stderr per command, with strict byte decoding and bounded retained data while draining/terminating safely. Retain the existing 16384 decoded-unit gate for local help. The selected merge response uses the approved 64 KiB source-byte bound, rather than a Unicode-dependent decoded-unit estimate. This is an explicit selected-tool capture change; unrelated collectors are unchanged.
- Full-response parser: bounded by capture plus at most 500 canonical records; overlimit/unknown framing prevents successful effect classification, not silent record skipping.
- Project at most 100 canonical records/references; retain the single created target changeset regardless of ordinary evidence projection. Counts refer to this captured response, never repository totals.
- Identity/path/qualifier fields at most 4096 UTF-16 units; IDs at most 20 exact decimal digits; argv at most 16 entries of at most 8192 units (prefixes included). Reject overlimits; never trim identities to fit.
- DTO at most 131072 UTF-8 bytes; sanitized messages at most 256 units; presentation at most 24000 units with explicit structuredContent guidance when omitted/truncated. Projection omissions change projection, not genuine terminal/start/effect evidence. Diagnostics are not automatically included in the DTO/details.

## Acceptance criteria, evidence and failure signals

Proof target: correct bounded mutation receipts and preserved command authority, not proof of all remote merge effects. Validation is automated deterministic checks plus source inspection and separately approved exact sandbox observations; game/editor playtesting is not relevant.

| Must be true | Evidence to collect | Failure signal |
|---|---|---|
| Closed valid schemas and truthful variants | TypeBox/runtime tests, strict TS positive/negative narrowing, oversized/contradictory producer tests | Optional everything, opaque blobs, completed from exit 0 alone, swallowed uncertainty |
| Preflight is command-only intent | Core and registered text/JSON/direct/codemode count assertions | Help/version/remote call, mutation or completed-effect claim |
| Same observation on every surface | Core presentation, registered structuredContent and native error tests; real Pi finalizer/direct/codemode/nested/event JSON turns | Parsing fenced JSON, text/JSON command-count differences, duplicate dispatch, isError false on conflict/uncertainty |
| Start/terminal/capture honesty | Sync/async launch failure, missing/null exit, abort-before/between/after start, timeout, stream/UTF-8/truncation/stderr and ignored-SIGTERM tests | Nonstart inferred from an exception after possible start; raw private diagnostics; retry/backend fallback |
| Full parse precedes projection | Existing target/mount/framing/contradiction tests plus malformed tail/omitted record, Unicode, record/byte limits and survivor identity assertions | Projection hides ambiguity, omitted rows become absence, qualifier/path guesses or clipped identifiers |
| Selected-tool behavior only | Loading/registration/rendering/guards/module-boundary and full package tests; reviewed pack/hygiene | Unrelated mutation-policy change, cross-package/shared refactor, machine/private fixtures |
| Actual source behavior is separately established | Read-only protocol checkpoint, then approved bounded sandbox completion/no-op/conflict/uncertain probes with exact target/effect record | Synthetic rows labeled live proof, production workspace use, undisclosed retained remote changesets |

A sandbox merge creates persistent history; do not promise to erase it. Before live mutation validation, inspect and record exact targets/baselines and the expected retained effects. A timeout/conflict does not authorize replay. Existing sandbox permission is not production authority. No live merge/branch/checkin probe has been performed for this draft.

## Bounded execution sequence and next approval

1. Review/approve this one-tool contract and perform the source/capture checkpoint; stop on a non-obvious protocol/identity/authority decision. No broad receipt-family audit.
2. Only after implementation authorization, use one owned task branch/writer for typed operation observation, selected capture/parser safeguards, narrow Pi schema/adapter/renderer wiring and regression/static/host tests. Do not raise package version.
3. Run manifest-root validation and exact authorized sandbox acceptance, record effects honestly, and obtain at most one justified fresh read-only review for this tranche. Parent verifies findings; additional broad review/specialist or scope expansion needs a checkpoint.
4. Deliver evidence and request any integration/publication authority not already granted. Publishing/pushing remains outside the tranche.

The operator's subsequent proceed authorizes this bounded tranche, not wholesale mutation migration. Step 2 remains conditional on a source protocol that satisfies the admitted identity/capture guarantees. Stop for a source decision rather than silently weaken those guarantees.

## Source checkpoint — encoding decision

Read-only local `cm help merge` succeeded at package baseline `236c426`; no merge, branch/checkin operation or sandbox mutation was dispatched. It advertises the existing server-side `--to`, required noninteractive/machine-readable flags and custom record separators. However, its encoding option is explicitly documented as **used with --xml**, specifying XML output encoding. It does not establish that `--encoding=utf-8` applies to the current nonce-framed machine-readable stream. Strict byte decoding alone cannot prove that an earlier CLI formatter did not replace original characters.

Consequently, the current machine-readable protocol is not yet admitted as lossless Unicode identity evidence. Help is a syntax observation, not a demonstrated Unicode failure or live merge-output proof. No assumed encoding flag, source fallback, locale/console adjustment, compatibility alias or producer code change was made.

The operator subsequently authorized investigating XML/UTF-8 as a deliberate primary source. That checkpoint is completed below. XML does not satisfy the admitted completion/no-op receipt contract on the tested client; retaining the nonce-framed source requires its own identity-fidelity decision/proof. Neither route is admitted as a complete lossless receipt protocol yet. The ASCII route must not equate ASCII-looking emitted text with proof of original ASCII and must not label unknown-original conflict paths as reusable. Any fixture/history mutation stays restricted to the authorized dedicated sandbox with exact target/effect records; production is excluded.

### XML/UTF-8 primary-source investigation — not admitted

Only the dedicated, explicitly unrestricted sandbox was used. Original workspace was clean, loaded changeset 16 on the existing conflict target. Native byte stdout/stderr captures were retained outside the repositories and decoded with fatal UTF-8; no console/locale change, shell encoding workaround or assumed machine-readable encoding flag was used.

Four non-applying, fully qualified server-target XML probes (no --merge) covered already-connected, clean preview, conflict preview and existing Unicode branch names. The conflict preview emitted a UTF-8 Merge document with FileConflicts/ConflictedItem; the other three returned exit 0 with empty stdout/stderr. These are preview observations, not completion proof.

Two actual existing-fixture XML dispatches were then inspected once each: the connected pair returned exit 0 with empty stdout/stderr; the conflicting pair returned exit 1 with a UTF-8 Merge/FileConflicts document and a bounded conflict diagnostic. Source/target changeset observations remained 13/16 and 15/16 respectively, and workspace status bytes stayed identical. The conflict was not replayed or policy-resolved.

For one actual successful completion, an owned child target was created from explicit cs:13 under the existing fixture base, with an emoji in its original branch name. Canonical branch-list UTF-8 output equaled the submitted original. Exactly one XML merge from the existing clean source at cs:14 used a comment containing composed accented text, Japanese and an emoji. Exit 0 returned a valid UTF-8 Merge/Changed/MergeItem document describing a file operation, but **no created changeset ID, target branch/repository/mount identity or terminal completion record**. Separately requested read-only checkpoint inspection found a new target changeset 19 and the exact original Unicode comment. Those inspection queries are external source-validation evidence; they must not silently become runtime producer postflight queries. Workspace status bytes and source head remained unchanged.

The new owned target branch and cs:19 are retained sandbox test history, not restored/deleted effects. Exact target/intent/original equality, raw private coordinates and source metadata remain in local-only checkpoint captures. No repository source, public fixture, dependency, package version, Git branch/main pointer, installation or production workspace changed. One scratch harness initially stopped on an incorrect empty-status serialization assumption before any mutation; the source grammar was inspected and corrected before the actual probes. That failed setup is not passing probe evidence.

**Decision:** XML is useful UTF-8 operation/conflict evidence, but cannot prove the existing completed/no-op discriminants from one dispatch. Empty exit-zero output must not become no-op; an XML changed-item listing must not become a fabricated created ID. No parser/producer implementation is authorized to hide this gap by guessing, adding a metadata query or mixing source streams. The recommended next bounded checkpoint is original nonce-framed machine-readable Unicode fidelity (including a completion that emits the Unicode target identity). Alternatively, accepting a weaker XML effect contract or explicitly adding independent read verification needs a fresh contract decision. Receipt implementation remains source-gated.

### Original machine-readable Unicode checkpoint — positive fidelity, qualifier decision

The operator authorized this next focused checkpoint. One original nonce-framed, noninteractive machine-readable dispatch used the retained owned emoji target at recorded cs:19 and the existing separate conflict source at cs:15; no XML or encoding override was included. Raw stdout was valid fatal-decoded UTF-8. It emitted FILE_SRC plus CHANGESET for cs:20 with the complete original emoji branch name byte-for-byte, the spaced repository name, a genuine server alias and root mount. Separately requested checkpoint inspection observed target cs:20, unchanged source cs:15 and exact original comment text containing accented Latin, Japanese and emoji. This is actual source fidelity evidence on the tested Windows/client configuration, not all-platform/backend Unicode proof.

A deliberately separate connected-case dispatch then emitted the exact nonce-framed STATUS/ALREADY_CONNECTED record and left the observed target head at 20. It was selected after an observed successful completion, not a timeout/conflict retry or fallback. Workspace status bytes stayed identical and typed status remained clean. The owned target and cs:19/cs:20 remain retained sandbox history; no Git/package/source/dependency/installation/production change occurred. Byte captures and exact private intent/identities stay outside repositories.

**New source-backed identity finding:** CHANGESET actually emits `cs:<id>@<branch>@<repository>@<server> (mount:'/')`, with a server alias that itself contains @. The requested server identifier also contains @ and is spelled differently from the reported alias. The existing request parser splits from the last two @ characters, incorrectly moving repository text into branch and splitting the server qualifier; the existing emitted-record regex admits no server tail, rejecting the genuine full record as malformed. A deterministic fictional-coordinate probe independently demonstrated both parser mismatches; no corrective code was applied. An initial diagnostic sample accidentally included a nonroot mount and was not treated as proof; the corrected root-mount sample still failed the server-tail grammar.

The nonce-framed source is therefore viable for the observed Unicode fidelity and completed/no-op records, but not with the existing parser or by discarding a qualifier. Proposed bounded amendment: parse an explicitly supported unambiguous branch/repository/server grammar while preserving the full server tail; publish the genuinely observed server qualifier in changeset evidence separately from requested server; disclose alias equivalence as unverified, never normalize/guess the two names. Keep target branch/repository/root-mount matching and all other receipt bounds/safety. An unexplained qualifier must remain uncertainty unless the approved contract explicitly admits dispatch-context evidence without claiming server-name equivalence. The observed changeset DTO needs a server field; its earlier four-field shape is not the complete source identity.

Next decision: approve this exact qualifier/alias treatment for the selected-tool contract and implementation, or require a deliberate additional identity-verification source. Do not silently add postflight metadata reads, infer aliases or declare broader protocol/platform support.

## MergeBranches receipt candidate and validation

Operator-approved original-source and qualifier treatment is implemented in `e25972ea2b561a28adf288edac4b595597efa485` on clean `feature/merge-branches-receipts`, based on main `236c426`. This candidate adds only the selected workspace-free server-merge receipt; nine schema-bearing tools, 27 core registrations plus loader, eighteen remaining generic adapters. No integration/push/release/version/dependency/global-installation change. Selected parser/byte/lifecycle/projection/native-error fixes do not migrate workspace merges or shared collectors.

Closed receipts preserve requested versus emitted full server qualifiers, disclose alias/link/Xlink uncertainty, classify full captured nonce evidence before bounded projection and retain possible-effect uncertainty after failures. Preflight invokes zero commands; application uses one local help and at most one merge, with no metadata/version/verification replay. Source admission is the observed Windows/client configuration, not global Unicode/platform/RPC proof. Local help retains its decoded gate; merge capture is explicitly bounded by 64 KiB stdout/16 KiB stderr source bytes.

Parent full suite/pretest typecheck, focused strict-schema/static narrowing/core/native bytes/start/terminal/abort/timeout/ignored-SIGTERM/projection tests and 135 real file-loaded Pi 1.0.0 host turns passed. The deterministic host remains zero-network; finalizer/direct/codemode/selective/nested/error/policy/foreign-hook/event JSON evidence is not paid-provider or RPC proof. Stable SDK/tui 1.0.0 was rechecked; package remains 0.7.6. Production audit clean; reviewed 90-file pack/path/privacy and whitespace checks passed.

Eight final locally registered sandbox turns passed: text/JSON zero-command preflights, one genuine Unicode completion, text/JSON ALREADY_CONNECTED no-ops, a native error conflict and two zero-command invalid requests. Applied calls used exactly help plus merge; post-observation head/status inspection was separately requested acceptance evidence, not producer dispatch. New owned accented/decomposed/Japanese/emoji target has retained changeset 21; prior source-checkpoint owned target retains 19/20. Original fixture heads 14/15/16 and workspace status bytes remained unchanged. No workspace switches, automatic retries/fallbacks or production access. Exact private coordinates/captures and intent records remain local outside repositories.

Independent fresh-context focused review of this candidate is pending. This section supersedes earlier planning-only/source-gated statements but not their historical probe evidence. Review disposition is required before claiming tranche acceptance; further family rollout/integration/publication is not implied.

## Independent receipt review and aggregate-budget correction

Fresh read-only reviewer `b09f228b-c218-4014-b222-4603c3076e95` completed against `e25972e`, finding one accepted P1: separate 100-element changeset/conflict projections could jointly return 101 references while reporting zero omissions/projection true. Parent clarified the approved cap is aggregate and executed the requested mocked registered-tool repro: 100 FILE_CONFLICT records plus one target CHANGESET, exit 1, 44337-byte stdout, exactly help+merge, native uncertain/error with 101 references. This was a concrete projection defect, not false completion or absent-effect proof.

Correction `e73bbc2af55830afdc9a81396557f4c8581826eb` on clean owned feature branch applies one shared budget and a combined semantic validator guard. A mixed-record regression preserves full parsed counts/classification and the observed identity, returns one changeset plus 99 conflicts, reports one omitted conflict/projection false and unchanged uncertain/native error. Individually valid but aggregate-overlimit DTOs are rejected. Completed createdChangeset identity remains separate and intact.

Parent full suite/pretest typecheck, 135-turn real-host harness, exact reviewer-requested repro, reviewed 90-file pack and whitespace checks passed after correction. No new live probe/remote effect/audit rerun is claimed for this projection-only follow-up. Prior eight live/source/production-audit evidence remains its recorded candidate evidence. Initial review report was preserved locally before retained-review follow-up. Narrow correction verification by the same reviewer is pending; main remains `236c426`, no merge/push/release/publication/version/dependency/installation changes.

## Receipt review disposition — accepted, integration pending

Retained narrow correction review `ba4491d6-3e74-4168-b908-cd0cd22225d3` completed at exact clean HEAD `e73bbc2af55830afdc9a81396557f4c8581826eb`: previous aggregate-budget P1 resolved, no new issues in the correction blast radius, verdict OK. Reviewer inspected source/correction/tests and supplied log; it executed no validation or mutations. Parent accepts that source-backed disposition together with the recorded full-suite/typecheck/135-host-turn/repro/pack evidence; prior eight registered live/audit observations remain separately attributed.

Tranche is implemented and reviewed on clean `feature/merge-branches-receipts` with commits `e25972e` plus `e73bbc2`. Main remains `236c426`; no integration/push/release/publication/version/dependency/installed-package changes. Independent alias/head/link/Xlink verification and other platform/provider/RPC/post-hook guarantees remain unclaimed. All earlier pending-review/source-gated phrases describe historical checkpoints and are superseded by this disposition. Next action is an explicitly authorized local fast-forward, not another broad review or automatic family rollout.

## Authorized local integration

User explicitly authorized merge to main. Verified clean candidate HEAD `e73bbc2af55830afdc9a81396557f4c8581826eb` and main ancestry, then switched to main and fast-forwarded `236c426` → `e73bbc2` with `--ff-only`. Final main HEAD equals the reviewed/validated candidate and the child repository is clean. Feature branch retained. No additional validation run or remote/source probe claimed for the unchanged integrated tree. No push, release, publication, version/dependency or installation change performed. This integration supersedes the preceding pending-integration checkpoint.







