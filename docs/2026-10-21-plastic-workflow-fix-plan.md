# Real-world Plastic workflow fixes

Feature branch: `fix/real-world-plastic-workflows`, based on released `b6f0863`. Scope: implement findings from [24-hour consumer analysis](2026-10-21-plastic-last-24h-usage-analysis.md). No version bump, push, publication, or main integration in this task.

## Ownership and sequencing

This is multi-seam work. Keep one package source writer at a time on the feature branch, with durable component commits before changing owners. Sandbox evidence capture is independent of source editing; it has exclusive sandbox ownership and source-read-only authority.

| Stage / owner | Claimed boundary | Isolation / authority | Gate |
|---|---|---|---|
| Evidence delegate | Real repeated/mixed workspace apply/pending/full/checkin; inferred moves; resolved server applying output; loaded-base metadata if reproducible | Dedicated authorized `plastic-tool-sandbox`; package merge/status/server source read-only. No other repository/account/global/client/consumer mutations. | Sanitized fixture candidates, argv/client provenance, actual unresolved controls, restoration receipt. |
| Parent diagnostics | Patch setup messages/tests, loaded-base diff stage/subreason messages/tests, size-limit explanation | Package source; serial independent components. No sandbox commands while evidence delegate owns it. | Focused red/green tests and committed handoffs. |
| Merge writer, after evidence | Applying/pending/full-status/checkin correlation, realistic repeated combinations, opaque size units; standalone and compound integration | Exclusive package writer; parent stops package writes. Captured shapes only; no whitelist weakening without preserved identity/conflict controls. | Multi-file typed closeout, scoped standalone checkin, unresolved and cross-scope negative controls. |
| Status/server writer(s), after merge | Inferred-move XML/machine observation and successful server-apply profiles, bounded diagnostics | Serial exclusive package source ownership, evidence-driven. | Real producer positives, unknown/malformed/mixed failure tests, no replay on uncertainty. |
| Parent integration | Aggregate test wiring, Unreleased changelog/public docs, full tests, exact scope review | No competing package writer | One bounded independent review, fixes and affected revalidation. |

## Component progress

- Parent patch diagnostics committed `6444068`: stable setup_failed receipts now distinguish backend configuration, selector repository and output/new-parent failures using bounded fixed messages. Red test reproduced the generic-message problem; patch output/command tests and typecheck pass. No backend substitution or extra command dispatch added.
- Parent diff diagnostics committed `c254a9b`: distinguish fileinfo/ls profile, path/type, ownership and revision/hash gates without copying raw producer diagnostics; explain the existing 4 MiB guard. Oversized native JSON presentation retains compact counts/failure reasons instead of only an empty placeholder. Red/green tests cover private-data rejection, parser phases, ownership, size limit, and compact partial failures; focused diff/renderer tests and typecheck pass.
- Evidence stage completed: 137 bounded captures on Windows cm 11.0.16.10484; sandbox restored to original clean branch/cs16. Positive file-only 2 RP + 2 CO + 4 CP and larger 3 RP + 2 CO + 5 CP + 2 DE (directories, KB/MB and blank directory sizes); independent unresolved NO_MERGES control; server applying ADD/RM plus root changeset; fractional LM layout. Raw evidence stays outside package; intentionally sanitized candidate imports are allowed.
- Accepted serial implementation stages: merge/checkin/closeout owner first, inferred-move observation owner second, server applying owner third. Each owns its seam and commits before next starts; no competing source writers or live sandbox owners. Parent diagnostics commits are durable handoffs, and parent package edits pause until the three component handoffs finish.
- Merge component committed `128e9ae`: structural repeated RP/CO/CP/DE correlation, explicit unrelated-private exclusion, directory/Deleted sections and bytes/KB/MB display, native parent-directory event checks, and standalone CO/merge-readiness safety reads. Live actual typed positives each performed one apply/one checkin (cs65 and cs66), while unresolved control performed one apply/zero checkins. Clean original cs16 restored. Later hardening/private operand refinements were replayed against captured fixtures rather than additional live merges.
- Inferred-move observation committed `5ff6317`: LM XML/machine seven-field observations, fractional similarity, separate safe source/destination identities and truthful completeness. Legacy selection/mutation intent remains unchanged. Focused tests/typecheck passed; no live mutation in this stage.
- Supplementary exact fileinfo-fields+XML and plain ls+XML observations from cs66 were captured with explicit approval and clean restoration. Parent pure-parser probes admit both; file revision979/revision changeset53 remain separate from loaded cs66. This does not reproduce the historical loaded-base failure; bounded diagnostics are the implemented correction, not a claim that its unknown root cause was fixed.
- Server owner reported the old resolution seam only checked JSON hash/readability/counts, not exact conflict coverage/result bytes. Approved a bounded owned helper for exact resultFile-only mappings, predispatch hashing and postcompletion JSON/result-byte revalidation, with closed semantic verification counts and changed/missing/extra input negatives. This is required for admitting the newly observed conflict-candidate + terminal-success profile; unknown identities or mutations remain uncertain with no retry.
- Merge owner must include representative live typed sandbox closeout validation (fresh synthetic branch, no reapplication of old uncertain operations), not only captured-fixture parser positives. Parent owns final aggregate gates and shared changelog/docs after all stages.

- Server stage live preflight found captured APPLY/RM also unadmitted in read-only analysis. Approved the exact observed three-field RM analysis profile with unchanged path/framing checks and an exact 071 regression; analysis must remain non-completing. Worker must pass focused checks and freshly reobserve target/contributors/immutable inputs before its one typed applying test. No native-apply bypass or replay authorized.

## Final integration and validation

- Server component committed `c6132b6`. One actual typed same-repository server apply created cs67 on a fresh target; loaded result bytes independently match the reviewed 54,361-byte input. Captured ADD/RM analysis/apply profiles, exact resultFile-only candidate coverage, bounded pre/post hashes, fixed unknown classes and CR/LF comments are tested. Sandbox independently restored clean original cs16. Development script/typecheck failures were corrected before live apply and are documented in its handoff; no applying replay occurred.
- Parent integration committed `aea61d4`: four new workflow/status/server suites wired into npm test; exact supplemental loaded-base metadata fixtures/regressions imported intentionally; public profile manual and linked contracts updated; all changes under Unreleased. An aggregate registration snapshot still expected the former server-comment description; corrected only that characterized description in `644ade8` and reran successfully.
- One independent review found two valid P1s: ambiguous nested suffix pairing (`/a.txt` versus `/dir/a.txt`), and ordinary CO readiness searching conflict words inside identities. Parent reproduced both with failing tests, fixed them in `9f0a46e` using most-specific unmatched bijection plus exact cwd correlation and structural ordinary section/row markers, then added foreign/extra-action/unknown/unresolved/preflight controls. The same reviewer performed only a targeted resolution/blast-radius check and returned OK: both P1s resolved, no new concrete defect found. No second broad review or new specialist was launched.
- At final source commit `9f0a46ea7e3b061ba58245dba8351fc2def3f4da`, full package-root `npm test`, tool-loading eval dry-run, `npm pack --dry-run` and diff whitespace checks pass. Package working tree/index clean on `fix/real-world-plastic-workflows`. Package version remains 0.8.4; no dependency change, push, release or main merge.
- Scoped public-content scan: 288 tracked files, no credential/private-key/actual local-machine identity candidates; tarball has 162 intended metadata/entry/docs/extensions/skills/source files. Tests/raw observations/session artifacts are excluded. Raw exact live receipts remain in managed local artifacts.

## Remaining boundaries

- Original consumer mutations were not replayed. Live typed validations use fresh synthetic sandbox targets and independently verified positives/negative controls. Later review corrections were verified by regression/full tests, not additional live merges.
- Profiles remain bounded Windows English/root-repository observations. No general client/localization/Xlink/alias/forced/cherrypick/directory-conflict/binary-conflict/atomicity or rollback guarantee is added.
- Expanded merged partial selection and private inclusion remain unsupported; observed unrelated private work can only be explicitly excluded when disjoint. Existing copied-only and ordinary recovery routes retain their separate policies.
- Exact fileinfo/ls asset metadata parses, but historical loaded-base rejection was not reproduced. Error granularity and retained failure summaries are fixed; an unknown historical root cause is not claimed solved. Existing 4 MiB historical input and new bounded reviewed-result limits remain enforced.
- Workspace plan/analysis artifacts remain local; no unrelated existing branches/worktrees or consumer project files were changed. All owned implementation changes are committed on the feature branch.

## Subsequent authorized release

After implementation acceptance, the user authorized completing release delivery. Published `@aefree/pi-plastic@0.8.5` from `da2369de9a8e75910d6177194215931c7c122943`, fast-forwarded/pushed main, reconciled tag/registry/provenance/release identity, and verified registry consumers. A hosted temporary-path alias issue required a test-only correction before publication; production guards were not relaxed. All three final CI platforms pass. The owned feature branch and release worktree are cleaned; unrelated work remains preserved. See [complete release result](2026-10-21-plastic-workflow-release-result.md) for exact evidence, corrections, inventory and remaining limits. The implementation-only version/authority statements above describe the earlier checkpoint, not the subsequent release state.

## Acceptance

- Representative repeated RP/CO/CP combinations (including source/meta file pairs and larger consumer-like sets) work through typed merge/checkin/closeout, not only pure parsers.
- KB/MB display does not become identity or resolution evidence; retain bounded section/row/path correlation.
- Mixed deletions/directories/private items get explicit scope rules and captured fixtures; never silently ignore unknown controlled work or include unrelated files.
- Unresolved text merges remain blocked despite FILE_CONFLICT/DO_MERGE and exit zero; no automatic merge replay, checkin retry, strategy change or shell fallback.
- Successfully emitted server changesets are not promoted to verified completion until the applying profile/identity is admitted; unknown operation diagnostics are bounded and sanitized.
- Inferred moves retain source/destination and completeness; observation support does not authorize changing add/delete intent.
- Patch/diff errors identify actionable bounded causes without exposing raw diagnostics, private identities or credentials. Retain the 4 MiB diff materialization guard unless a separately justified contract is designed.
- Tests cover positive and malformed/truncated/unknown/stderr/foreign-scope/race variants. Public fixtures are intentionally sanitized with provenance; raw observations remain local.

If missing evidence prevents a safe fix, report the exact remaining boundary instead of inventing producer semantics or claiming full resolution.
