---
title: "Plastic diffRevisions source and contract checkpoint"
status: implemented
packages:
  - pi-plastic
tags:
  - structured-content
  - diff-revisions
  - source-checkpoint
---
# diffRevisions source and contract checkpoint

## Authorization and state

The user selected the recommended next tool, starting with source/contract verification. Work remains direct, without subagents; independent review is deferred. Clean `feature/diff-revisions-structured-output` was created at `bd77896`, stacked on the delivered code-review feature. No source/test/package edits or implementation commit occurred during this checkpoint. Main remains `18b4bf1`; seven schema-bearing tools remain delivered. No integration, push, release, version/dependency/global installation change, pending-workspace diff rollout or Plastic mutation.

The sections below retain the pre-implementation checkpoint required by the expansion roadmap. The user subsequently approved the contract and selected-tool safeguards; implementation/acceptance is recorded in the final section.

## Inspected owners

- `src/operations/diff.ts`: explicit pair validation, two historical materializations, portable comparison and existing text/fenced JSON presentation.
- `src/domain/revisions.ts`: current selector predicates, separate pending-base/xlink machinery (not selected).
- `src/diff/text.ts`: byte-preserving export, binary detection, ASCII-safe operands, portable backend, label normalization and temporary cleanup.
- `src/execution/process.ts`: terminal result/capture/timeout flags and shared injected process context.
- `src/presentation/diff-results.ts`: 8000/default, 500/min, 20000/max body characters; 24000-character legacy JSON envelope; existing version lookup/cache.
- `tests/plastic-diff-workflow.test.ts`, relevant package skill references and installed CLI help.

## Source evidence

Windows cm 11.0.16.10371 `help cat` documents `cm cat <revspec> --file=<output-file>`, file-at-changeset and branch selectors, and repository/server-qualified actual revision IDs. It also documents semicolon `revspec;output_file` collections. Consequently `--file` is a destination write, never an input selector. Only new package-owned absolute ASCII-safe temporary destinations outside the workspace are acceptable. No `cm diff`, `--raw`, workspace destination or manual historical export was dispatched during this checkpoint.

The existing typed route needs two `cat` exports and, for nonbinary bytes, one configured GNU/POSIX `diff -u`. Binary comparison is internal exact byte equality and does not invoke diff. Branch/label/item/path selectors can be mutable; successful cat supplies command-selected bytes, not independently resolved immutable revision/repository identity. Additional metadata commands must not manufacture that identity or silently pin selectors.

Available local text backends were GNU diffutils 2.8.7 and 3.12. The existing focused diff-workflow test passed serially against each explicitly selected executable, without changing persistent environment/settings. Tests cover Unity YAML, logical Unicode labels/operands, unchanged text, NUL and invalid-UTF-8 binary cases, large-output projection and temporary cleanup. This is local synthetic-file backend evidence, not live historical materialization or another-platform acceptance. npm registry recheck confirms existing Pi SDK/tui pins still select stable 1.0.0.

## Demonstrated delivery blockers

### Selector guard accepts output redirection and malformed tokens

Pure predicate probes, never dispatched, show that current `isValidDiffRevisionSpec` accepts `revid:17;C:/Fictional/output.txt` and a file-qualified branch selector containing a newline. The documented semicolon export syntax means raw selectors can introduce their own output destinations despite the intended package-owned destination. The guard also accepts itemid/serverpath forms without establishing immutable file-revision identity. Do not publish every accepted string as an observed resolved revision or send unsafe probes to cm.

The selected tool needs a bounded safe subset before either core or registered dispatch: reject inline output destinations/collections, NUL/control/lone-surrogate input, leading-option tokens, incomplete/unsupported selectors and oversized identities. Preserve supported legitimate file/global forms deliberately; do not tighten the shared selector predicate for unrelated tools under this task. Reject rather than trim, clip, guess changeset-to-revid mappings or query for replacement selectors. Exact supported grammar must be table-tested before production changes.

### Legacy comparison loses failure evidence

Deterministic injected-process probes reproduced these current `runPortableTextDiff` results:

| Injected terminal/output | Current returned result |
|---|---|
| Null terminal code/signal, empty output | successful text `changed:true` |
| Timeout then null terminal close | successful text `changed:true` |
| Exit 0 plus stderr warning | successful `changed:false` |
| Exit 1 with no hunks | successful `changed:true`, empty excerpt |
| Exit 1 with malformed UTF-8 stdout | successful `changed:true`, replacement-decoded excerpt |

These are observed semantic gaps in the existing primitive, not failures of subagent infrastructure. `spawnAndCollect` normalizes null close to 1 and retains timeout/truncation flags, while the current diff consumer does not preserve/check enough evidence. Historical file materializations are also fully read without a size gate. Wrapping this result in a success DTO would misrepresent capture and comparison certainty.

## Approved bounded contract — retained checkpoint proposal

1. Select only `plastic_diffRevisions`. Keep its existing arguments/aliases/default cwd, `maxChars` body bounds, portable backend override/PATH selection and core/native text/fenced JSON behavior for supported successful inputs. No GUI diff, pending selection, base/xlink resolution, fallback backend or retry. The existing legacy JSON version lookup/cache may remain presentation-only; no new metadata query in text or typed observation.
2. Assemble one explicit comparison observation before rendering: two safe historical exports to exclusive package-owned temporary files; internal binary equality or one `diff -u`. Preserve the full exact requested selectors, annotate them as requested/command-selected rather than resolved immutable identities. Do not invent repository/server verification, revisions, paths, timestamps or totals.
3. Add a closed versioned `action:"diff-revisions"` success/error schema. Success distinguishes changed text, unchanged, and binary-different (unchanged may be binary), with deliberate binary classification basis, source byte counts, backend/comparison basis, bounded excerpt and observed-versus-projected completeness. Failed materialization/backend/capture/abort never returns changed/unchanged success. Error may identify known left/right/comparison stage but must not infer not-found or nodata from English stderr.
4. Proposed input selector bound: 4096 UTF-16 code units each, rejecting unsupported/unsafe values without truncating identities. Proposed retained materialization limit: 4 MiB per side, checked on the completed regular file before bounded reading. This is a retained/read-memory limit, **not a hard on-disk transfer quota**; cat may write more before completion/termination and rejection. Temporary cleanup remains mandatory. Do not claim mid-export file-size enforcement.
5. Proposed source capture: 1 MiB diff stdout, separate 64 KiB stderr, 30-second per-command timeout initiation with existing termination escalation/cleanup context. Preserve exact terminal code/signal, raw-byte/fatal-UTF-8 and capture evidence in a source-specific route rather than globally rewriting collectors. Reject timeout, signal/null terminal, malformed/decoded/partial streams, overflow, unexpected stderr and inconsistent/non-unified exit-1 output. Verify expected backend exit 0/1 semantics and supported unified output, without treating excerpt truncation as backend failure.
6. Requested body bound remains 8000/default, 500/min, 20000/max UTF-16 code units; proposed compact DTO ceiling 131072 UTF-8 bytes. Publish actual normalized source-text counts separately from projection/truncation markers and raw-capture counts; do not rename legacy `totalChars` into a stronger guarantee. Clip excerpt content only, on safe Unicode boundaries, never identity fields. Keep the DTO equal across text/JSON presentation even when legacy JSON must project further after escaping. Excerpts are review evidence, not guaranteed applyable patches.
7. Sanitize errors <=256 characters and return native `isError:true` plus `ok:false`. Do not expose raw stderr, temporary paths, executable coordinates or a universal raw-result blob in producer DTOs. No hard synchronous comparison/parser deadline, disk quota, RPC, foreign-hook enforcement, other backend/platform or immutable-identity claim.

## Implementation acceptance if approved

The user approved the bounded contract and the targeted selector/terminal/capture/materialization gate fixes together before coding; these are required to avoid certifying existing false-success results. Keep unrelated diffFile/workspaceDiff primitives and mutation selection unchanged, or stop for explicit scope expansion if isolation is not feasible.

Validation must include exact two-cat/zero-or-one-diff observations, no workspace destinations or metadata recovery, supported selector grammar and rejection before writes, source UTF-8/Unicode equality, binary unchanged/different, genuine unified hunks, clean unchanged, missing/nodata export failure without guessed classification, signal/null/timeout/stderr/stream/spawn/overflow failures, file-size and excerpt/envelope boundaries, surrogate-safe projection, temporary cleanup and core presentation regressions. Use existing known historical fixtures for read-only live verification if they can supply the required cases; do not create/check in fixtures without separate authorization. Positive live content/selector equality not exercised must remain explicitly unverified. Parent full suite/typecheck, file-loaded Pi consumers, production audit/public pack checks and docs updates remain required. Independent review remains deferred under the authorized direct workflow.

## Delivered implementation and acceptance

Implemented `3e03a3f` on clean `feature/diff-revisions-structured-output`, stacked on `bd77896`. Exactly eight tools now own schemas. The user approved the checkpoint safeguards after clarification; direct execution continued without subagents, and independent review is explicitly deferred. Main stays `18b4bf1`; no integration, push, release, version/dependency/global installation change or other diff-tool migration.

New source-specific owners are `src/execution/diff-revisions-command.ts`, `src/operations/diff-revisions.ts` and `src/pi/diff-revisions-output.ts`; the existing core `diffRevisions` delegates assembly/presentation and its registry entry owns the closed versioned schema. Shared selector predicates, `runPortableTextDiff`, generic process collection, diffFile/workspaceDiff selection/base/xlink routes and GUI-diff blocking remain unchanged. One legacy stress fixture was corrected to include a valid unified hunk header; unrelated production adapters were not refactored.

The DTO identifies exact requested selectors and materialized byte lengths/classification, not resolved revisions: per-side `resolvedIdentity:null`, top-level `resolvedIdentities:null`, `qualifierVerified:false`, explicit-selector-pair scope. Success differentiates backend text changed/unchanged and internal byte-equality binary outcomes. It publishes structurally validated hunk counts, raw diff stdout byte count/normal terminal code, and optional normalized UTF-16 excerpt counts (`countBasis="normalized_diff_utf16"`) separating retained source, omitted source and marker characters. This validates captured external-backend evidence, not independently recomputes its algorithm or proves atomic/immutable selection. Strict English GNU unified/no-final-newline syntax is supported; unverified variants fail closed.

Implemented bounds match the proposal: selectors 4096 code units, retained/read file bytes 4 MiB per side (late completed-file check, not a disk-transfer quota), command stdout 1 MiB/stderr 64 KiB/per-command timeout initiation 30 seconds, body 8000/default–500/min–20000/max code units, DTO 131072 UTF-8 bytes, errors <=256 characters. Excerpt projection is surrogate-safe and may shrink further for serialized byte limits; identities remain intact. Legacy successful core text/fenced JSON and CLI-version lookup/cache/body/complete-JSON limits are preserved through the same observation, with format-independent DTOs. No retry, alternate source/backend, workspace/status read, identity metadata query, raw diagnostics or temporary coordinates are added to the producer envelope. Known input/left/right/comparison/cleanup/producer stages classify errors without English nodata/not-found inference. Failed/unverified source, terminal, capture, UTF-8, hunks, file limits or cleanup cannot return changed/unchanged success.

Parent final full suite/typecheck passed. Focused tests cover dangerous selector rejection before writes/dispatch; accepted global/file forms; byte classification including invalid-UTF-8 binary and exact file-size boundary; genuine unified syntax/counts/no-final-newline; null/signal/timeout/stderr/malformed/fatal-UTF-8/decoded/premature/stream/spawn failures; stdout/stderr inclusive/over-cap behavior; native JSON cache/core strings; normalized excerpt/count/byte-envelope relationships and surrogate safety; cleanup and ignored-SIGTERM escalation/listener/timer cleanup. File-loaded Pi 1.0.0 finalizer/codemode/nested/event-JSON/policy-hook/native-error/selective-context consumers passed 109 deterministic local turns with zero host network/provider charges. Existing backend/workspace/unrelated adapter regressions passed. Production audit is clean; the existing high indirect development brace-expansion advisory persists. Final 82-file pack dry-run/path/content hygiene and whitespace checks passed. Package remains 0.7.6; SDK/tui stable 1.0.0 was rechecked and dependencies unchanged.

Read-only fixture discovery used narrow revision-ID queries over existing known sandbox files; an unsupported tab-format probe failed and was replaced by a deliberate scalar-ID discovery query, not a runtime fallback. Actual known file revision IDs were supplied as such, never guessed from changeset numbers. Six registered historical probes on GNU 2.8.7 verified genuine changed/unchanged/global/file-at-changeset pairs, native JSON and failed-left-export stopping before the right/backend commands. Five successes used two cat exports plus one text comparison; failed materialization stopped at one cat. Package-owned exported bytes matched independently read existing original files exactly; all destinations were removed, and selector/status bytes were unchanged before/after. One additional positive registered comparison on explicitly selected GNU 3.12 used exactly two cat exports plus one diff, with no fallback. No workspace file, branch, revision or fixture history was mutated.

Live binary/nodata cases, arbitrary Unicode CLI-selector round-trip correctness, other backends/platforms, RPC and foreign post-hook enforcement remain unverified. Binary/Unicode-label/UTF-8-hunk/failure cases have deterministic fixture and actual local backend/host evidence, not fabricated live coverage. Other diff tools retain their older selector/process semantics and require their own separately selected migration; pending-path exact selection/genuine base-revision gates remain unresolved.
