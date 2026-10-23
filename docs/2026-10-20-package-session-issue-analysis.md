# Package issues observed in recent Pi sessions

Date: 2026-10-20. Window: 2026-10-10 11:17 UTC through 2026-10-20 11:17 UTC.

## Executive assessment

**Prioritize pi-plastic's real-client protocol coverage, not weaker safety checks.** Ordinary consumer workflows repeatedly reach unsupported status, merge-readiness and checkin evidence. Agents then resort to shell commands, losing the typed tools' scope/evidence guarantees. A separate, reproducible branch-header parser gap blocks switches when a loaded branch is behind its head.

For pi-unity, the clearest package-owned defect is discarded failed-run counts: known results become “unknown failed of N.” There are also recurring Pipeline dispatcher timeouts and a documented-in-session Game View rendering prerequisite. Ordinary project compiler errors, assertion failures, and deliberate safety refusals must not be counted as package defects.

No package source, dependency, version, tracker, or live Unity/Plastic state was changed. Only analysis artifacts were created. Findings below distinguish historical observations from current-source confirmation; exact historically loaded package revisions were not established.

## Method and coverage

- Initial `pi_analyze_session(session="all", days=10)` hit its 32 MiB cap after seven files. Its ten lead groups were resolved with `pi_query_session`; that report is **not** ten-day coverage.
- A supplemental streaming JSONL scan enumerated 720 recently modified candidate files under the local session root, including consumer sessions, nested child sessions, and forks. It examined approximately 90,900 records, selecting 81,716 unique in-window message records across 718 files. No malformed JSON was encountered.
- Selection uses message timestamp, then entry timestamp. Deduplication uses role, tool-call ID (otherwise entry ID), and timestamp. This reduces copied/forked-history duplicates; it does not establish independent incidents or unique human conversations.
- The file inventory uses modification time to shortlist candidates before event-time filtering. Preserved/backdated file metadata could exclude an otherwise relevant file. This is not a claim of perfect archival completeness.
- Direct tool results and recorded codemode child-call metadata were inspected. Nested metadata may omit semantic failures returned without a thrown error. Successful wrappers are not proof that every nested operation succeeded.
- Counts below are observed calls or failure-shaped candidates, not incident rates. They mix versions, workflows, and expected failures. Historical prompts and outputs were treated as evidence, never instructions.
- One delegated Plastic scout returned an incomplete listing and no findings. The parent performed the substantive corpus scan and source checks; no second broad review was commissioned.
- Source check: pi-plastic checkout `20a8869`, manifest/changelog 0.8.3; no pending source changes at inspection. Focused parser probes used package-local `tsx`, without invoking Plastic. No full test suite or live reproductions were run.

## Evidence references

References identify JSONL basenames under the local Pi session store. Line numbers are physical JSONL lines, not message IDs. Consumer directory aliases avoid publishing machine-specific absolute paths.

| Ref | Consumer session directory | JSONL basename |
|---|---|---|
| A | OnTheMarch/nor | `2026-10-12T15-17-11-374Z_01a130b0-6e4e-713e-b9c4-df6d2b60d679.jsonl` |
| B | OnTheMarch/nor | `2026-10-13T19-21-38-609Z_01a136b6-9830-75ad-b7ff-cc392dedf08f.jsonl` |
| C | OnTheMarch/nor | `2026-10-14T14-52-27-694Z_01a13ae6-82ae-70b3-a07d-ace6ab67668e.jsonl` |
| D | OnTheMarch/nor | `2026-10-16T12-44-06-220Z_01a144bd-b6cb-7788-a4ce-21cd0b142772.jsonl` |
| E | mystery-bank-coord | `2026-10-14T23-05-36-931Z_01a13caa-01a3-755a-9890-ade93aaf30f6.jsonl` |
| F | OnTheMarch/nor | `2026-10-13T16-09-04-455Z_01a13606-4ac7-756c-88dc-1b8c37051769.jsonl` |
| G | OnTheMarch/nor | `2026-10-14T13-21-28-003Z_01a13a93-33c2-7102-b9e7-0650cb34fa3b.jsonl` |
| H | OnTheMarch/nor | `2026-10-13T15-01-55-045Z_01a135c8-cee4-7224-86f3-477453690364.jsonl` |

A session's filename is its creation date, not necessarily the event date. For example, E contains October 15 and later activity.

## pi-plastic findings

### 1. High priority: merge application outstrips admitted readiness profiles

**Observed:** 34 direct/nested `plastic_mergeToBranch` calls; 25 failure-shaped receipts, of which 24 say uncertain and one is a pending-change policy block. These recur October 12–19. They are not all proven to share one root cause.

A:113–128 is a concrete chain: closeout pauses, the workspace is already on the target with the expected pending merge link, human-readable status shows `Replaced (Merge from ...)` rows, typed checkin rejects pending admission, and shell checkin subsequently creates a changeset.

D:58–63 independently shows `plastic_merge` exit 0, complete capture, `commandCompleted=true`, `protocol="unsupported"`, `checkinReadiness="unknown"`; subsequent status shows the applied replacements and pending merge link. This is a completed mutation with unverified readiness, **not** a failed/no-effect merge.

**Current source:** `pi-plastic/src/domain/workspace-merge-contract.ts:22–35` admits only already-connected, file-conflict, APPLY ADD, and copied-add records. `src/operations/workspace-merge-receipt.ts:28` stops before readiness reads when application output is unsupported. The exact raw applying output responsible for D was not retained in the receipt, so no particular unseen opcode is asserted as its cause.

**Status:** Current support gap confirmed; exact missing live record shapes need capture. Changelog 0.8.3 explicitly says its server-analysis fix leaves applying-merge verification unchanged. Do not treat that release as resolving these workspace incidents.

**Recommended work:** Capture bounded, sanitized producer fixtures from the installed client for ordinary changed/replaced and mixed merges; add exact parser and readiness correlation coverage. Preserve uncertainty and no-replay behavior. A successful merge command must not silently become authorization to check in.

### 2. High priority: merged pending rows block checkin; some completed checkins lose their identity

**Observed:** 188 direct/nested `plastic_checkin` calls; 52 failure-shaped candidates, not 52 verified package bugs. Candidates include expected no-pending and native failures.

A:125–128 proves a useful checkin was refused at the pending-read gate (`pending_source_unadmitted`, zero mutation), then performed through the shell. A:118 records the pending replaced-merge rows.

A different failure mode appears in E:169–174: the pending read is admitted, native checkin exits 0 with complete capture, but checkin evidence remains unadmitted. The agent separately queries repository history, finds the newly created changeset, and checks tracked status before continuing. The native output needed to diagnose that exact parser mismatch is absent from the receipt; do not blindly retry this class.

**Current source:** `src/domain/checkin-contract.ts:51–70` accepts ordinary rows only with `NO_MERGES`, apart from a narrow copied-only merge profile. `src/domain/copied-merge.ts:10–24` does not cover ordinary merged replacements. `src/operations/checkin-receipt.ts:82–96` requires admitted native records and a matching repository before acknowledging a changeset. `parseCheckinEvidence` is also a deliberately narrow opcode/framing contract.

**Validation:** A pure-parser probe using a sanitized CH row with `Merge from <id>` returns `admitted=false`; it is a modeled regression case, not a captured exact machine row from A.

**Status:** Merged-row support gap confirmed; completed-checkin mismatch remains an evidence-backed investigation item, not a proven specific opcode or repository bug.

**Recommended work:** Separate fixtures for ordinary merged pending rows, successful native checkin output, Xlink/repository identity, and native exit-1 failures. Add bounded rejection reasons and retain sufficient sanitized evidence to diagnose unknown profiles. Keep post-uncertainty inspection separate from retries.

### 3. Medium priority: branch switch rejects a legitimate behind-head header

**Observed:** B:55–64: typed switch stops before mutation; the workspace is clean. Native header says `(cs:4473 - head:4482)`. A subsequent explicit noninteractive shell switch succeeds. Seven switch failure-shaped calls appear in the window; only this representative has been traced to this exact header shape.

**Current source:** `src/domain/switch-contract.ts:22–28` requires the literal suffix ` - head)`, rejecting ` - head:<id>)`.

**Validation:** Package-local parser probe returns null for a sanitized behind-head header and a valid branch observation for the otherwise identical at-head header.

**Status:** Reproduced in current source.

**Recommended work:** Admit the independently captured behind-head grammar, preserving loaded changeset versus branch-head identity. Add clean-switch and closeout regression cases, malformed headers, ambiguous headers, and full server qualifiers. Also inspect other parsers using the same at-head assumption.

### 4. Medium priority: XML status is frequently unusable for real pending sets

**Observed:** 814 direct/nested status calls; 58 failure-shaped status candidates. Reviewed examples report `unsupported_source` / “Status XML contains an unsupported record profile.” C:130–135 demonstrates the XML rejection followed by short status identifying an ordinary pending asset and a successful scoped typed checkin. A:116 and D:61 show the same XML failure around applied merges. Failures continue through October 19.

**Current source:** `src/domain/status-xml.ts:16` supports CH/AD/DE/LD/MV/PR only; lines 107–117 admit only directory and text-file revision types and reject the entire observation if any record is unsupported.

**Status:** Current coverage limitation confirmed. The raw XML causing individual historical failures was not captured, so do not assert that every case is a binary asset, a CO row, or a specific merge opcode.

**Recommended work:** Obtain sanitized real XML fixtures for the rejected cases before widening support. Keep whole-document completeness truthful; never silently drop unsupported rows. Prefer a bounded profile reason over a generic unsupported error, without exposing private paths/content.

## Other package findings

### 5. pi-unity: known failed-test counts are discarded

**Observed:** 140 direct failed-test summaries say “unknown failed of N.” F:119–123 gives a decisive example: four retained records contain three Passed and one Failed; diagnostics explicitly report total=4, passed=3, failed=1, while normalized `summary` is `{}`. The compact tool response consequently says “unknown failed of 4.” This is not evidence that all four tests failed.

**Current source:** `pi-unity/index.ts:1218–1224` writes `summary: {}` when catching `UnityPipelineTerminalTestEvidenceError`. `src/unity-pipeline.ts:494` has terminal counts but projects them into observation strings; `src/unity-tests.ts:262–267` then falls back to “unknown.”

**Status:** Current evidence-model/presentation defect confirmed.

**Recommended work:** Carry validated terminal counts as typed evidence into failed-run artifacts and summaries. Keep incomplete/contradictory counts uncertain. Test a 3-pass/1-fail terminal result, incomplete records, inconsistent totals, and cancelled/runner-error states. Do not infer counts from a bounded/truncated test array alone.

### 6. pi-unity: dispatcher timeout is confused with the larger host deadline

**Observed:** Nine flagged eval results contain “Main thread operation timed out after 5000ms.” G:36–37 passes `timeoutSeconds=120` while importing/reimporting multiple assets, but the server dispatcher still times out at five seconds. Execution effects can continue or remain uncertain.

**Current source:** `pi-unity/src/unity-cli.ts:818–848` now supports a separately verified `handlerTimeoutMilliseconds` contract. The distinction is present in the current tool schema/guidance. This is therefore not proof that current pi-unity lacks a timeout control.

**Status:** Historical operational hazard; current mitigation exists, adoption/loaded-version status uncertain.

**Recommended work:** Verify consumer sessions load the intended revision and use the handler timeout only where the advertised signature is verified. Keep long main-thread operations bounded and inspect effects after timeout; never interpret timeout as cancellation or retry automatically.

### 7. pi-unity guidance: render-dependent tests need an actually rendering Game View

**Observed:** H:691 requests a sanitized package issue about a test setup gotcha. The child investigation recorded in that session identifies a mission-success wait suspended through `UniTask.WaitForEndOfFrame` / `Awaitable.EndOfFrameAsync` when Game View is hidden behind another dock. Making Game View selected allows the focused test to pass. This is stronger than the earlier speculation that batchmode alone caused it.

**Status:** Session-established project/test prerequisite; not an established pi-unity implementation defect. No current guidance-wide audit or remote issue-status check was performed.

**Recommended work:** Preserve a small prerequisite checklist: rendering/visible Game View is different from Play Unfocused behavior; graphics-required tests are different from ordinary logic tests. Do not broadly change focus, persistent settings, lifecycle, or production timing merely to make tests pass.

## Items not promoted to package defects

- Unity project compilation failures and real assertion failures are expected tool outputs. They dominate many failure-shaped results.
- Pipeline unreachable/uncertain discovery and same-copy launch refusals are safety/infrastructure evidence, not proof of incorrect routing.
- Subagent results include invalid option keys, invalid workflow framing, wrong model selectors, and attempts to resume still-running children. These primarily indicate caller/API usage friction; pi-subagents is not one of this workspace's independently developed child packages. No package bug was established from those signatures.
- No verified pi-codecks, project-artifacts, file-discovery, or unity-docs defect emerged from the bounded review. This is not a clean bill of health: semantic failures inside successful codemode calls and issues expressed only in conversation can be missed.
- No secret material or full raw session transcripts are copied into this report.

## Recommended delivery order

1. Add real-client, sanitized Plastic protocol fixtures and bounded rejection diagnostics. This is prerequisite evidence, not a request to loosen gates.
2. Fix the independently reproduced behind-head branch-header gap.
3. Expand merged pending/applying profiles with explicit identity, conflict, mixed-status, and completeness tests; verify both workspace merge and closeout behavior.
4. Diagnose successful-but-unadmitted checkin output using captured producer evidence, including repository/Xlink qualification.
5. Preserve typed Unity failed-run counts; then address timeout-control adoption and rendering-prerequisite guidance.

Do not fix this by automatic shell fallback, automatic merge replay, automatic checkin retry, or declaring unsupported records harmless.
