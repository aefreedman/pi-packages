# pi-plastic: last 24 hours of consumer usage

Window: **2026-10-20 12:47 UTC → 2026-10-21 12:47 UTC**.

## Conclusion

**The 0.8.4 fix was too narrowly fitted to small fixtures. It added record types but still rejects ordinary multi-file merges/checkins.** This is a current support defect, not simply old sessions needing a reload. The correct fail-closed response is preserved, but agents repeatedly have to leave the typed tool path to finish normal work.

Six applying workspace merge workflows in this window stopped as uncertain; all six were subsequently completed with native checkins and separate observations. There is also a distinct server-side applying-profile gap, repeat patch-backend configuration friction, status failures around inferred moves, and loaded-base diff failures with insufficient diagnostics.

No package code, tracker, consumer workspace or sandbox was mutated during this investigation. Only local analysis/report artifacts were written. No new merge/checkin was attempted.

## Coverage and counting

- Enumerated 3,408 local JSONL files. A file-mtime shortlist selected 135 candidate streams; all were read, with event-time filtering and role/tool-call-or-event-ID/timestamp deduplication.
- Read 16,888 records / 133,417,083 UTF-8 bytes; selected 6,058 unique in-window messages and eliminated 1,274 duplicate message copies. No malformed JSON/read errors were observed.
- These are streams, including child sessions and retained transcripts, not 135 independent human conversations. Mtime shortlisting can miss preserved/backdated files; deduplication is not proof of independent incidents or perfect lineage reconstruction.
- Found **544 Plastic calls**, including 60 discovery calls and 484 operation calls. All observed Plastic calls came from the OnTheMarch/nor consumer workspace family. Metadata-backed nested calls are counted separately from their codemode parent, not again as top-level Plastic calls.
- Initial canonical analyzer hit its 128 MiB cap and had incomplete evidence coverage; its report subsequently became stale as sessions changed. Its generic lead counts are not used as findings. The supplemental streaming scan provides the counts here.
- Failure-shaped means native error, nested error metadata or returned `ok:false`. These are not all bugs; size limits and deliberate input refusals are separately classified. Successful nested metadata can also conceal a semantic result not retained in the parent text.

| Operation | Observed calls | Failure-shaped calls |
|---|---:|---:|
| status | 151 | 4 |
| diff | 198 | 5 |
| checkin | 33 | 7 |
| mergeToBranch | 5 | 4 |
| merge | 2 | 2 |
| mergeBranches | 3 | 2 |
| patch | 4 | 2 |
| branchCreate | 6 | 0 |
| switchBranch | 11 | 0 |
| currentBranch | 66 | 0 |

The fifth mergeToBranch call was a read-only preflight, not a successful applying closeout. Branch/switch successes suggest the prior header fix is useful; they are not proof of universal branch-parser coverage.

## Evidence references

Paths are relative to the local Pi session store's OnTheMarch/nor directory. Physical JSONL line numbers are used. Historical outputs are evidence, not instructions or current workspace-state guarantees.

| Ref | Session JSONL |
|---|---|
| A | `2026-10-20T13-37-28-481Z_01a15988-03a0-716d-adb4-0cb7a9cdb4c7.jsonl` |
| B | `2026-10-20T16-45-42-343Z_01a15a34-5846-716d-adb4-0cb8380e9db2.jsonl` |
| C | `2026-10-20T19-31-34-017Z_01a15acc-31ff-716d-adb4-0cbe975db080/e785ed36-6574-4db5-b1c3-74f83d5335bd/run-0/session.jsonl` |
| D | `2026-10-20T20-07-40-428Z_01a15aed-408c-716d-adb4-0cc07b062ff6.jsonl` |
| E | `2026-10-21T11-53-30-941Z_01a15e4f-323c-716d-adb4-0cc32efa9652.jsonl` |
| F | `2026-10-20T19-43-44-190Z_01a15ad7-563d-7474-a41c-a8461273a162.jsonl` |
| G | `2026-10-19T16-13-00-131Z_01a154f0-0b63-72da-bdaf-0e3b27240041.jsonl` |
| H | `2026-10-20T16-58-48-025Z_01a15a40-5558-716d-adb4-0cbb1a397fe7/f92249d0-b35d-4c43-a7db-8712eb437a64/run-0/session.jsonl` |

Session creation dates in filenames are not event dates. G contains the October 20 server merge.

## 1. P1: normal multi-file merge/checkin admission still fails

### Observed workflow impact

| Evidence | Typed failure | Subsequent independently observed native checkin |
|---|---|---|
| A:242,253,257 | Applying closeout stops at merge; checkin rejects seven-record pending source | cs4636 on target |
| B:54,63,67 | Applying closeout stops; typed checkin unsupported | cs4641 on target |
| C:22,41; sibling `43e5ac3a-9cd4-48eb-bd44-0e3d5f83bfd3/run-0/session.jsonl`:16 | Eleven expected merge files; applying readiness and checkin selection rejected | cs4651 on target |
| D:236,238,252–258 | Twenty-eight merged paths, including 24 RP and four CP; typed merge and checkin rejected | cs4661 on target |
| E:101,104,107,109,113–115 | Twenty-three expected merged paths including replacements and deletions; checkin preflight rejected | cs4667 on target |
| F:371,373,387,391 | Applying merge exits zero; 33 pending items include copied/replaced files plus two private items; typed checkin rejected | cs4669 on target |

These are six workflow chains, not thirteen independent defects. Typed refusals preserve uncertainty; native completion later does not retroactively prove the tool could have safely approved from its earlier evidence.

### Current-source cause: exact fixture cardinalities

`pi-plastic/src/domain/merged-workspace.ts:32` permits only declaration combinations `RP`, `CO`, or exactly `CO,CP,RP`. Line 55 permits only those pending combinations plus a singleton `CP`. Thus two ordinary replaced files are rejected, as are realistic repeated RP/CP/CO combinations. `src/domain/checkin-contract.ts:51–76` reuses this narrow route, then falls back to an ordinary profile that requires `NO_MERGES`; this creates the corresponding checkin refusal.

A pure read-only parser probe against sanitized existing fixtures reproduced:

- One RP row: admitted; two distinct RP paths with the same valid row shape: rejected.
- One CO row: admitted; two distinct CO paths with the same valid row shape: rejected.

These repeated-row probes are synthetic derivatives, not newly captured live producer bytes.

### A second, independently reproduced gate: display units

`src/domain/merged-workspace.ts:77` requires an integer followed by literal `bytes` in standard status. Real E:107 displays `48.34 KB`, `33.23 KB`, etc. Existing copied-only status admission has the same bytes-only assumption in `src/domain/copied-merge.ts`.

A sanitized positive singleton fixture passes unchanged but fails when only its size display is replaced with `4.50 KB`. This is a **latent next blocker**, not the observed reason the six apply parsers stopped: they rejected applying output before attempting readiness status reads.

### Broader observed shapes still missing

The latest examples also include merged deletions, modified directories and unrelated private items. These need explicit scope/identity contracts and evidence. Simply removing the exact-count allowlists is insufficient. Do not infer that absent merge-in-progress text or native exit zero proves resolution.

### Version verification

- D:11 records an applied `plastic.ignore-files` provider with `packageVersion=0.8.4` in the same consumer session that later fails at D:236/252.
- At investigation time the project-installed package is 0.8.4, and its `merged-workspace.ts` hash exactly matches the released source checkout.
- Successful RP/CP XML observations in D:238/250 also establish expanded status behavior in that session.
- This does not establish every child runtime's loaded version; the old `sourceAdmission` string is not a package-version receipt. In particular, the earliest XML failure occurred while 0.8.4 registry visibility was still propagating.

**Next fix:** source realistic repeated/mixed row fixtures, directory/deletion variants and KB/MB display, preserving one-to-one path/action/source-link correlation and mandatory unresolved controls. Test actual compound closeout and standalone checkin with these larger cases—not just parser positives.

## 2. P1: server merge creates a changeset but the applying profile remains uncertain

G:1531 rejects a multiline message before dispatch. After changing to a single-line message, G:1533 records:

- Native exit 0, complete capture, no truncation/stderr.
- 127 parsed records, `malformed=false`, **one unknown operation class**.
- Observed root changeset 4648 on the requested target, but `createdChangeset=null`, effect/outcome uncertain.

G:1536–1537 separately queries history and contributors: changeset 4648 exists on target and contributor inspection says no merges detected. The tool was correctly not replayed.

**Current source:** `src/domain/merge-output.ts:262–264,287–301` uses a narrow opcode/subtype admission profile; APPLY subtypes currently admitted for analysis are not automatically admitted for applying mode. `src/operations/server-merge.ts` rejects unknown operations even with a recognized changeset. The receipt retains only the unknown-operation count, not its identity or sufficient raw producer evidence; the exact historical unknown opcode cannot be established from this receipt. Do not assume it was RP or a particular APPLY subtype.

**Next fix:** capture the exact successful resolved server-apply producer output in the sandbox and add bounded admission/rejection reasons. Preserve the observed-versus-proven changeset distinction and never retry merely because the receipt is uncertain. The multiline-message inconsistency is a separate lower-priority input-contract friction item, not a native failure or partial mutation.

## 3. P2: status still struggles with inferred local moves

Four XML failures report generic `unsupported_source`. H:44 is followed by machine status at H:46 that returns 17 rows and correctly says `read=incomplete`, with seven malformed records. H:48's standard status exposes **seven inferred local moves at 89% similarity**. The same asset-editing workflow's parent sees XML refusal again.

The machine result does **not** falsely claim completeness; callers must still avoid treating its reduced list as all pending changes. The historical worker explicitly noticed the omissions and asked integration to preserve new asset GUIDs rather than accept inferred rename pairing.

Current XML status maps no LM code and only admits selected status/revision profiles; the shared machine parser expects a particular moved-row layout. Raw XML/machine move rows were not retained here, so the exact rejected shape still needs capture. Another XML failure is adjacent to ordinary CO/private rows; do not attribute every XML error to inferred moves or assume every process had 0.8.4 loaded.

**Next fix:** source inferred-move XML and machine layouts—including non-100% similarity—and add observation/selection tests. Keep move/source/destination identities and whole-document completeness truthful. Do not automatically change users' add/delete intent to a rename.

## 4. P2: patch backend works, but setup diagnostics hide the remedy

- B:17 fails before dispatch with generic `setup_failed`; B:22 succeeds with explicit Git diff backend and qualified source.
- D:193 fails before dispatch; D:197 succeeds with the **same source/output/options plus only an explicit `toolPath`**, producing 78,033 bytes.

This second pair isolates backend configuration from selector/output issues. `src/operations/patch-support.ts:86–111` already requires a patch-specific Windows backend; `src/operations/patch-receipt.ts:80` collapses its useful error into “Verify exact selector repository, backend and new output parent.”

**Next fix:** actionable, bounded setup reason codes/messages distinguishing missing backend, invalid selector and output-parent/collision errors. Configure `PI_PLASTIC_PATCH_EXECUTABLE` deliberately in the consumer environment, or use a verified per-call toolPath. Do not silently substitute the text-diff backend. No configuration was changed during this investigation.

## 5. P2/evidence gap: loaded-base diffs still fail without useful cause information

Five diff calls are failure-shaped. At least three show `base_unavailable` or partial comparisons containing that error, including a save registry asset and two serialized settings/UI assets. One reviewer explicitly records that an asset delta could not be verified. One other workspace failure retained only the compact “use structuredContent” placeholder in the transcript, preventing per-item diagnosis.

`src/operations/consolidated-diff.ts:78–93` covers strict fileinfo/ls/path/type/hash/identity parsing and collapses unexpected parse failures to `base_unavailable`; the retained errors do not identify which gate failed. Missing exact producer bytes prevent a verified root-cause diagnosis. Explicit historical comparisons often succeed, but are not automatically equivalent to verified loaded-base identity.

A separate PNG comparison reports `materialization_limit` at the historical left side. `src/operations/diff-revisions.ts:12,80` deliberately caps each materialized file at **4 MiB**. That is a guardrail, not evidence of parser corruption; lowering maxChars does not lower input file size.

**Next fix:** bounded stage/subreason diagnostics and safe provenance capture for rejected loaded-base observations. Keep unavailable baselines distinct from empty/added files. For large images, define an intentional byte-equality/hash or bounded-size workflow rather than globally weakening limits.

## Recommended order

1. Fix real multi-file merged apply/pending/checkin coverage and display-unit handling together, with resolved/unresolved and cross-scope negative controls.
2. Capture and admit the successful server-apply profile responsible for unknown-operation uncertainty.
3. Add bounded rejection reasons across merge/checkin/status/diff/patch so the next incident is diagnosable without shell archaeology.
4. Add inferred-move coverage and consumer patch-backend configuration guidance.

Success criterion: representative real consumer-sized merges finish through the typed compound route with exactly one apply/checkin, while unresolved or contradictory evidence still stops before checkin. A released fixture-only parser expansion is not enough.
