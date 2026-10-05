---
title: Pi Plastic undo command receipt and path-intent contract
status: integrated
package: pi-plastic
---

# Undo receipt — integrated

## Integration disposition

User approved local main integration. Parent verified exact clean feature `5dcac99c409a24ff5717491202d82f654640e2d4`, main `e3d319966c1c4d38963e8cc8ff265c0fb5639659` and ancestry, then locally fast-forwarded main to the accepted candidate. Integrated tree is identical to the reviewed/validated/live-accepted tree; no redundant validation, push/release/version/global/dependency changes. Feature history retained. Proposal/candidate/pending-integration sections below are historical checkpoints, not current gates.

Add is integrated at clean main `e3d319966c1c4d38963e8cc8ff265c0fb5639659` after user approval. User also requested proceeding to undo. Parent inspected the known undo core, argument aliases and installed client help; no undo implementation branch, source edits or new live mutation started. The material legacy flag/filter correction received explicit separate user approval. Parent then created `feature/undo-receipts` on integrated main; the proposed contract below is the approved implementation basis.

## Proposed operand policy requiring approval

`paths` means explicit nonempty path operands/expressions, never CLI options or filters. Preserve exact strings/order/duplicates, relative/absolute paths, spaces/valid Unicode, directories and explicitly requested wildcard expressions without normalization/expansion/automatic quoting. Reject hyphen-leading (including whitespace-prefixed) option/filter-like values and exact `-`; use `./-name` or explicit full path for a literal hyphen-leading filename. No assertion that undo supports add's stdin protocol: the installed undo help does not document it.

This deliberately closes accidental option/filter pass-through in `runCm(["undo", ...args.paths], args.workdir)`. In this client, a filter such as `--added` without any actual path can select the whole current directory, while `--recursive` materially broadens traversal. Neither is a valid path operand under the proposed API. Do not add replacement filter/recursive/symlink parameters or silently rewrite old option calls in this tranche. That would be a separately designed typed API.

Same bounded path admission as approved add:1–256 operands,4096 UTF16 units each,32768 aggregate UTF8 operand bytes; no sparse arrays, blanks, controls or unpaired surrogates. Workdir4096 units. Retain existing declared workdir/path aliases at their current normalization seam; no alias redesign. Reject unsupported preflight/format/extra parameters before dispatch instead of accidentally performing a destructive mutation. No new preview/readback API.

Explicit `.`/directory/wildcard/absolute targets remain under current CLI defaults and can affect multiple items. No automatic recursion, filter, symlink override, force, confirmation suppression, root discovery, backup or scope rewriting. Broad operands require deliberate caller intent/inspection; no exclusive requested-path, containment, symlink-target, other-workspace or Xlink guarantee. Existing defaults may discard content irreversibly. Cwd is requested execution location, not verified workspace identity; requested operand count is not an undone/restored-item count.

## Producer contract

At most one exact `cm undo <operands...>` with existing defaults. Copy input operands and command arrays before asynchronous dispatch. No status/version/backup/readback/retry/checkin/switch/recovery/rollback/backend substitution. Dedicated selected collector copies the accepted bounded add/update lifecycle pattern without migration of unrelated/shared collectors or compound workflows.

Same-observation native DTO and text: closed schemaVersion1/action undo; intended argv as sole operand mirror, requested operand count, requested cwd, attempt/terminal/capture facts, unverified effects and nullable observed identities. `observedWorkspaceIdentity` and `observedUndoneItems` remain null; no inferred restoration paths/counts, restored bytes, cleanliness, preservation, complete affected scope or rollback. No raw progress/diagnostic blobs. A success message must say command completed, not changes restored or safely discarded.

Complete started exit0 capture including valid warnings: command-completed/not-proven only. Possible-start/nonzero/partial/incomplete/invalidUTF8/overflow/abort/missing-terminal/retirement failures remain uncertain, never evidence of no effect or safe retry. Known nonstart/input rejection: failed/not-attempted. Core failures reject as before; native errors keep admitted bounded facts. A safe fallback must retain prior possible-start uncertainty.

Bounds: stdout64KiB/stderr16KiB, DTO131072 UTF8 bytes, sanitized error256 characters;30+5+5-second nominal deadline/TERM/KILL/drain, not termination/rollback/hard-real-time proof. Opaque lifecycle only, no client/platform/original Unicode fidelity certification. All nested schemas closed; semantic argv/count/scalar/lifecycle/outcome/effect and byte-budget validation. Native undo error rendering must bypass generic rejected-preview success classification (prior update P2, guarded for add).

## Evidence and authority

Installed client11.0.16.10371 undo help says specified paths are not recursively traversed by default; filters can target cwd without path, and `-r` traverses a directory and its children. Undo is irreversible; undoing an added file makes it private. These documented defaults do not establish every client/platform/path expansion behavior, original content restoration or complete affected scope.

After explicit policy approval: one owned feature branch, targeted operand/bounds/sparse/ownership/core failure/renderer/anti-forgery/capture/retirement/registered-host tests, full/type/static/eval dry-run/pack/audit/public hygiene gates, at most one justified fresh read-only review, then parent serialized genuine registered sandbox acceptance using uniquely owned fixtures with narrow explicit cleanup and original selector/XML/file bytes/modification-time verification. Synthetic CLI/model host turns and actual client turns remain distinct. No new server checkin needed for the planned added-to-private fixture; never claim that this fixture certifies controlled-file restoration.

## Candidate checkpoint

Clean `5dcac99c409a24ff5717491202d82f654640e2d4` on `feature/undo-receipts`, unchanged base/main `e3d319966c1c4d38963e8cc8ff265c0fb5639659`:24 files, five new selected runtime owners,105 runtime owners, fifteen output schemas/12 generic core adapters (loader excluded). Exact copied operands/cwd, one argv mirror/requested count, null observed undone identities, opaque capture/effect semantics and separate owned dispatch array.

Undo aliases remain at their original pi preparation seam with canonical precedence. Only consumed declared alias keys are dropped after promotion so supported alias calls do not become unknown-option failures in the selected producer. Actual direct registered alias dispatch and synthetic SDK alias turn passed; caller input unmodified. Generic adapter interception now targets still-generic branchDelete rather than bypassing the selected undo producer; no branch-delete semantics/execution changed.

Post-commit full suite/typecheck and243 real file-loaded canonical SDK/tui1.0.1 deterministic synthetic-CLI/model turns passed, including18 new undo turns: direct/codemode/nested/preabort/selective/policy/foreign replacement/SDK events, opaque warnings, partial/nonzero/invalidUTF8/overflow, six zero-command invalid filter/option/sentinel/blank requests and alias preparation. Synthetic CLI/model host turns are not genuine CM acceptance. Exact operand/Unicode/duplicate/pattern/sparse/bounds/ownership/core rejection/no-retry/anti-forgery/capture tests and type smoke passed,54 selected synthetic retirement cases +6 normal cleanup cases passed. Actual producer native rejected-preview error-message/tone regression passed.

Initial generation/validation failures preserved: test still named plastic_add, missing undo in native payload whitelist, baseline host pass225 without actual new undo turns, then missing synthetic undo command/result-hook. All corrected and real new cases exercised before final exact commit validation. No genuine client mutation/retry/backend substitution took place during those synthetic failures; no passing incomplete harness represented as final evidence.

Eval dry-run passed, no paid behavioral trial. Pack121 reviewed; full/production audits0; bounded public hygiene210 source files0 sensitive-pattern matches; no new binary assets. Package0.7.6/dependencies/lock/global unchanged. Private readiness/patch/logs outside repositories; patch SHA256 `e8868e38a0b260d81c42ebb97f98ed2bf4e5bff5dd1f40bd254f4d356db6247c`. Final source/full/host clean at exact committed HEAD, no new genuine fixture mutations yet. The checkpoint above is historical. Retained reviewer `8b67a40b-6683-4355-ae73-418c7ce134c0` completed the focused source review at exact `5dcac99`: no issues/OK; executed nothing or independently recomputed supplied execution artifacts. Parent read/accepted the report, verified clean candidate/main pointers, then completed genuine acceptance below. No code correction/second review required.

## Final serialized registered sandbox acceptance

Eleven direct genuine registered undo turns plus two deliberate registered add fixture-setup turns and seven independent registered XML status reads. Six rejected filter/option/sentinel/unsupported-preview/format requests dispatched zero commands. Five valid requests each dispatched exactly one unchanged undo command: alias-prepared exact relative/absolute/Unicode/literal-hyphen/duplicate bulk intent, separate single absolute ASCII file, different two-operand missing-path request, documented standalone `*` from uniquely owned cwd, and separate absolute hyphen-leading root leaf.

The bulk request containing duplicates returned complete started exit1. Producer correctly surfaced uncertain effects, no verified undone identities and no retry. Initial parent probe incorrectly expected three private item kinds; independent XML still showed those added. Assertion failure and initial ledger/script retained, not mislabeled a producer bug/passing phase, and the backend cause is not guessed from opaque output. Parent inspected only owned pending items, then ran labeled continuation with distinct narrower intents and documented wildcard semantics. Failed bulk request was never replayed, normalized or deduplicated; no CLI defaults changed or backend switch.

Single-leaf, wildcard and separate root-leaf requests returned complete exit0 command-completed/not-proven, with independent owned added-to-private observations. The distinct missing-path request also returned complete exit0 (not an assumed failure); independent XML showed the existing operand private. This concretely demonstrates that successful command completion is not all-operands identity/scope/restoration proof. Native observedUndoneItems remained null throughout; requested count never relabeled undone/restored count. Owned fixture bytes remained identical, but added-to-private behavior does not certify restoration of controlled-file contents or atomicity/no-effect.

All seven independent XML reads admitted only the uniquely owned fixture scope. Parent explicitly cleaned remaining added metadata under the unique directory using a narrow added-filter recursive command, then removed only the owned private files/directory; this was parent fixture cleanup, not producer compensation/rollback/retry or all-workspace undo. Original selector/XML status bytes and original file bytes/modification times matched exactly at final verification; owned fixtures absent, access times unmeasured. No checkin/server-history creation/switch/update/merge/production operations occurred. Server/global/Xlink effects remain unverified.

These genuine direct registered turns are distinct from243 canonical SDK synthetic-CLI/model host turns. Private initial failure/continuation/cleanup/DTO/argv/independent-status/fingerprint artifacts remain outside repositories. Final clean delivery-accepted candidate `5dcac99c409a24ff5717491202d82f654640e2d4`, unchanged main `e3d319966c1c4d38963e8cc8ff265c0fb5639659`. Separate user main fast-forward checkpoint remains; next delete/change-conflict tranche requires its own policy/receipt contract. No push/release/publication/version/global/dependency change; release readiness still deferred until both selected priority categories are ready.

Parent owns source/execution/corrections/acceptance/integration; no delegated mutation authority. Separate approval for main fast-forward. No push/release/publication/version/global/dependency updates authorized. Delete-change-conflict then workspace merge priorities remain; release readiness deferred until both selected categories are ready.
