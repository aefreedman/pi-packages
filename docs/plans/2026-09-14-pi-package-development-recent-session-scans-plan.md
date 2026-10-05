---
title: "pi-package-development Recent Session Scan Reliability"
status: complete
packages:
  - pi-package-development
tags:
  - reliability
  - session-review
  - diagnostics
---
# pi-package-development Recent Session Scan Reliability

## Ownership and starting state

Parent tracker: [Priority Package Fixes from Weekly Session Review](2026-09-14-priority-package-fixes-from-session-review-plan.md).

- Scope: S1 only, in the `pi-package-development` manifest root. Shared planning stays in workspace `docs/plans/`.
- Prepared branch: `feat/recent-session-scan-reliability`, created from clean `main` at `b6a66e8`.
- Astra/low prep and parent verification confirmed unchanged HEAD, clean worktree/index, and no implementation commits. No builds/tests or personal-session inspection ran during prep.
- One implementation writer at a time, atomic behavior/test commits, top-level `Unreleased` notes. No version bump, push, release, or integration is included.

## Review disposition and correction

Initial review at `02c7c24`: BLOCK. Parent verified and accepted the P1 defect at `src/pi/session-corpus.ts:112-116`: directory entries accumulated without bounds before entry/deadline checks. Require bounds during enumeration, bounded retained state, safe iterator closing, honest partial discovery and injectable large/slow/cancelled-enumeration tests. A later check after sorting does not satisfy bounded work.

Correction lane `sessions-correct` in workflow `483fdddc-e1cb-4940-9e90-ae68beb088c0` resumes the original writer. Preserve event-time and copied-history semantics. Correction handoff `96dcf3b0-7b1d-445e-aa5c-d71d92c1759c` received at `9d29d13` (`fix: bound session directory enumeration`). Parent verified clean worktree/index, three-file correction scope, and passing `git diff --check 02c7c24..HEAD`. Writer reports streaming enumeration checks and injectable limit/deadline/cancellation/iterator-cleanup regressions; build passed, 44 focused tests passed, and 69 package tests passed. Partial discovery only promises ranking over observed candidates, not globally deterministic coverage. User-requested Astra/medium overall review follows all package corrections; parent acceptance remains pending.

## Final acceptance

Astra/medium reviewer `b7299b3c-4827-43b8-ac0c-c3873517af11` accepted bounded S1 at clean HEAD `9d29d13`. Parent accepts this scope based on inspected diffs, writer validation and independent review. Streaming enumeration corrects the blocking materialization defect. Metadata/OS I/O bounds remain cooperative, partial discovery cannot promise globally newest files, and discard-budget combinations are not exhaustively tested. No provider evals, personal scans, new manifest API or global join model were introduced. No integration, push or release occurred.

## Active implementation handoff

Writer lane `sessions-implement` in workflow `10333f8c-3cbe-439c-9a00-b4a8607a3b29` owns this package checkout. Parent reverified the recorded clean branch/baseline before launch. Implement bounded S1 with synthetic sessions and focused deterministic checks; no personal corpus scans or provider-backed evals. Writer handoff received; independent review and parent acceptance remain pending. Shared plan updates and final acceptance stay parent-owned.

## Evidence and corrections

A weekly scan exhausted 128 MB on older logs before selecting any recent events. A targeted scan also truncated two files on oversized records. Current `src/pi/session-corpus.ts:scanSessionCorpus` confirms both issues.

- Discovery is recursive and enumeration-ordered; it stops admitting files at `maxFiles`, before the final lexicographic sort. Changing only the final sort will not fix discovery starvation.
- Existing `session` file/directory and `projectFolder` root selectors already narrow scans without copying files. Include/exclude session IDs apply after reading, so do not describe them as byte-saving discovery filters.
- Unterminated oversized records stop the remaining file scan, whereas oversized newline-terminated records are skipped. Both need a shared framing policy and consistent record-budget accounting.
- A bounded-stream cutoff must not be mistaken for actual EOF and parsed as a complete unterminated record.
- Changing processing order can change which copied record owns a tool result. Preserve proven-lineage dedup and disclose unresolved joins; do not invent ancestry to repair correlation.

## Parent scope decisions

Use existing file/directory/root selectors; **defer a new multi-source manifest API**. A single cross-root report with cross-report dedup may justify it later, but the current fix does not require that expansion.

Implement bounded discovery scheduling and discard/resume framing. Add only counters needed to expose their omissions. Do not redesign global dedup, infer identity from filenames/mtime, tail-read without header/context, or inspect private sessions for fixtures. A larger correlation repair needs a separate parent scope decision.

## S1a - Bounded discovery and scheduling (ready)

- [ ] Preserve direct explicit-file selection, original canonical paths, identity hashing, relative parent links, and no-follow traversal.
- [ ] Separate bounded metadata discovery from admitted-file count: retain at most `maxFiles` best candidates while inspecting more entries within existing entry/time ceilings.
- [ ] Rank observed file candidates by descending mtime with a fixed code-point canonical-path tie-break. Use a bounded heap or sorted container; do not accumulate an unbounded candidate list.
- [ ] Use a bounded directory queue and deterministic entry ordering where complete enumeration permits it. Directory mtime can prioritize traversal but is only a hint, not proof of descendant recency.
- [ ] Check cancellation/deadlines around filesystem operations. Reserve scan time for reading already admitted files; define a discovery sub-budget and report exhaustion separately from the overall deadline.
- [ ] Preserve the caller-visible `maxFiles` content-read ceiling and `maxBytes` accounting. Metadata does not count as content bytes, but its work is separately bounded.
- [ ] Set incomplete discovery for candidate omissions, unreadable directories, entry limits, or discovery-time exhaustion. Do not erase discovery incompleteness when subsequent reads complete successfully.

File/filename/directory times only schedule work. Event timestamps remain authoritative; do not exclude old-created files or include old messages because a file was recently copied.

Implementation choice: the prep suggested a discovery time slice of at most one quarter of remaining time. Treat that as a tunable proposal to justify with tests, not an external API contract. Global newest-file completeness cannot be promised under a partial metadata walk; disclose the observed subset.

### Proof required

Synthetic fixtures cover a recent candidate encountered after older candidates with `maxFiles: 1`, old history exhausting the content budget, nested directories, stable ties, metadata failures, explicit selectors, and misleading mtimes versus message timestamps. Test both admission and processing, not only final sorting. Budget-limited traversal must remain visibly incomplete.

## S1b - Recover after oversized records (ready)

- [ ] Replace divergent giant-line paths with a bounded two-state framer: accumulating up to the existing 1 MiB record limit, or discarding through LF.
- [ ] Scan chunks by offsets; never accumulate the discarded record body. Count one omission per oversized record, not per chunk.
- [ ] Resume parsing the rest of the same chunk after LF. Keep physical line numbering accurate, including actual EOF without a newline.
- [ ] Count discarded bytes against `maxBytes` and each nonblank oversized attempt once against the record budget. Define this accounting in tests and output guidance.
- [ ] Preserve blank lines, CRLF, UTF-8, threshold behavior, and valid unterminated-record parsing only at verified actual EOF.
- [ ] At cancellation, deadline, or content cutoff, do not parse residual partial buffers. Preserve before/after fingerprints and changed-source incompleteness.
- [ ] An oversized first nonblank header cannot establish native format. A later session-like record must not silently substitute for the missing header.
- [ ] An omitted oversized record at actual EOF is an omission; distinguish it from a truncated unread suffix.

### Proof required

Cover multiple chunks/records, same-chunk recovery, threshold minus/equal/plus one, CRLF/UTF-8, oversized headers, actual EOF, byte cutoff mid-record, and abort/record/byte budgets while discarding. Later valid recent events must remain inspectable with correct physical line locators when remaining budgets permit.

## S1c - Coverage and reordered-history regressions (bounded follow-through)

- [ ] Add per-source/aggregate oversized-record counts while retaining existing unsupported-record incompleteness. Document overlap instead of summing them as separate omissions.
- [ ] Expose bounded discovery counts such as candidates seen/omitted and entries visited; distinguish admitted files from attempted reads. Unknown unvisited files stay unknown.
- [ ] Verify reversed-mtime partial mirrors/forks retain proven identity, preserve independent repeats, and never create guessed joins or false completeness.
- [ ] Exercise same-ID/different-payload records. Extraction currently suppresses repeated keys while corpus reports identity conflicts; disclose skipped conflicts if needed rather than calling them successful dedup.
- [ ] Keep new public diagnostics free of paths, mtimes, native IDs, and raw record content. Verify `session-evidence.ts` privacy/size/locator gates and the 8 KiB response cap.

Source seams: `src/pi/session-corpus.ts`, `session-analysis.ts`, affected extraction/accounting and `session-evidence.ts`. Existing tests include corpus identity/forks, event-time windows, budget/cancellation, accounting mirrors/ancestry, and evidence privacy/size guards.

Counter names and minimal extraction changes are implementation decisions to validate against affected consumers. If a regression requires a new cross-source join model, stop that expansion, preserve explicit incomplete coverage, and report the bounded finding to the parent.

## Atomic implementation sequence

Commands run from `pi-package-development`; these are proposed checks, not prep results.

1. **`fix: prioritize bounded recent session candidates`** - scheduling, discovery bounds/counters, synthetic tests, and precise guidance for existing selectors.
2. **`fix: resume session scans after oversized records`** - bounded framer, accounting, and EOF/cutoff/locator regression tests.
3. **`fix: disclose session extraction omissions after reordered scans`** - only corrections demonstrated by affected mirror/conflict regressions; focused public behavior/limitations guidance and `Unreleased` notes. Fold documentation into preceding commits if no separate extraction fix is warranted.

After each affected change:

- `npm run build`
- `node --experimental-strip-types --test tests/session-corpus.test.mjs`
- For extraction/evidence changes: `node --experimental-strip-types --test tests/session-accounting.test.mjs tests/session-evidence.test.mjs tests/session-extraction-repairs.test.mjs tests/session-analysis-behavior.test.mjs`

Include passing behavior tests with each atomic fix. Parent coordinates a focused fresh-context review and final package validation; inspect the manifest before invoking broader tests/evals and distinguish provider-backed work from deterministic checks. No release preparation belongs in these commits.

## Progress and handoff

| Item | Status | Implementation commits | Evidence / remaining gate |
| --- | --- | --- | --- |
| S1a scheduling | Accepted | `2104dcc`, `02c7c24`, `9d29d13` | Admission/ties plus streaming enumeration bounds and iterator cleanup tested |
| S1b framing | Accepted | `2104dcc` | Bounded discard/resume and EOF framing tested |
| S1c coverage | Accepted | `2104dcc`, `2b3d8dd` | Counters and canonical copied-history ownership; no global join model |
| Multi-source manifest | Deferred | None | No demonstrated need for API expansion |

Astra/low prep child: `f5747210-01f5-4a8e-a4a2-9d7c71464af4`. Parent accepted the smaller scope and required honest bounded-coverage semantics. Implementation child `2f37711c-afb2-43c5-8640-fac03ed3ec26` reported completion at `02c7c24`. Parent verified the three commits, clean worktree/index, four-file scope (corpus source, corpus/evidence tests, changelog), and passing `git diff --check b6a66e8..HEAD`.

Writer-reported validation: `npm run build` passed; the five focused corpus/accounting/evidence/extraction/analysis test files passed (43 tests); `npm test` passed (68 tests); `git diff --check` passed. No provider-backed evals or personal-session scan ran. Scheduling and framing landed together in `2104dcc`, followed by canonical copied-history identity correction `2b3d8dd` and deterministic tie regression `02c7c24`; review must check that ownership normalization preserves established lineage semantics. Discovery remains bounded subset evidence, not a global newest-file guarantee. Fresh-context review is outstanding; this handoff is not final acceptance.
