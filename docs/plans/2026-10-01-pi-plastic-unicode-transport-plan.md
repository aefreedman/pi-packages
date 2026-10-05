---
title: "Pi Plastic Unicode-safe observation transport plan"
status: implemented
tags:
  - pi-plastic
  - unicode
  - transport
packages:
  - pi-plastic
---
# Unicode-safe Plastic observation transport

## Delivered status-only tranche

Implemented in `18b4bf1` on `feature/unicode-xml-status`, based on `ac38954` after the earlier status/branch-read pilot was fast-forwarded into local `main`. The user subsequently authorized fast-forward integration into local `main` at `18b4bf1`; the working tree is clean. No push, release, package version change or installed update.

The approved API is explicit `source: text | machine | xml`; omission preserves the existing `machineReadable` route/default. XML uses one `status --xml --encoding=utf-8 --fullpaths` observation, strict bounded raw UTF-8, `@xmldom/xmldom` 0.9.12 with all-warning rejection and DTD/entity denial, truthful XML v2 success/error envelopes alongside unchanged v1 routes, and synthesized presentation from that same observation. XML is workspace-wide even from a subdirectory, with absolute paths and actual CLI spelling preserved. XML short and includeRevId requests are rejected before dispatch; per-item base revisions are unavailable, not inferred from workspace changeset or machine output.

Live local-source registered-adapter verification on Windows cm 11.0.16.10371 proved exact raw/DTO Unicode identities, CH/AD/DE/LD/MV/PR records, text-file/directory flags and moved destination/source direction. Latin, combining, Japanese and emoji filenames were compared to their known originals. Unknown codes/revision types/important structures fail closed; other platforms/configurations are not claimed. Controlled tests used only owned synthetic scratch records; original sandbox branch, changeset, file hashes and status were restored. The dedicated test branch and fixture-baseline changeset 18 intentionally persist in the sandbox repository.

One fresh independent read-only review found no blockers. Parent full suite/typecheck, real file-loaded Pi host (30 deterministic local turns, zero network), production audit, pack dry-run (67 intended files) and whitespace checks passed. Existing v1 status, branch reads, mutation selection and generic adapter regressions passed unchanged. New public fixtures are synthetic; raw captures remain local.

Remaining limits: literal U+FFFD triggers xmldom's warning and is unsupported under the approved strict policy; numeric reference form is accepted if otherwise valid. Whole-document synchronous DOM parsing cannot be interrupted midparse (abort is checked at boundaries). Capture/document is capped at 1 MiB, stderr 64 KiB, depth 16, records 20000 and process timeout 30 seconds; compact DTO stays 500 rows/131072 UTF-8 bytes. There is no fallback or usable partial XML result. Bounds are producer-stage only; RPC and post-foreign-hook enforcement remain unclaimed.

A pre-existing dev-only Pi SDK/minimatch/brace-expansion advisory was not introduced or fixed by this tranche; production audit is clean. Pre-existing branch-read test fixtures contain local repository metadata and need a separate public-fixture hygiene decision. These disclosures do not imply a clean full dependency audit or metadata-free entire repository.

Branch-query and mutation-targeting Unicode rollout, broader structured outputs and further platform/configuration acceptance remain separately scoped. The following research/design sections retain the original reasoning and checkpoints; their resolved choices are recorded above.

## Scope and authorization

The user requested a separate Unicode plan while authorizing the status pilot and `plastic_currentBranch` / `plastic_branchExists` structured output for delivery now. The user subsequently approved status-only Unicode/XML implementation after the research checkpoint, including the explicit opt-in XML source, XML-specific v2 DTO, maintained parser dependency, and controlled sandbox validation. The work is on `feature/unicode-xml-status`, based on `ac38954` after fast-forward integration of the three-tool pilot into local `main`. Release, publication, installed-package updates, branch-query migration and mutation-targeting migration remain out of scope.

Baseline: status pilot `0c222c4` and narrow UTF-8/safety fixes `d051a95` on `feature/status-structured-output`. See the [pilot handoff](2026-10-01-pi-plastic-structured-output-handoff.md). The [remaining structured-output plan](2026-10-01-pi-plastic-structured-output-expansion-plan.md) is a separate delivery lane.

## Verified diagnosis

Local Windows cm 11.0.16.10371 emitted OEM-437-compatible bytes in machine-readable status. Raw captures before decoding established:

| Filename characters | UTF-8 expected | Machine output observed |
|---|---|---|
| `ü-é` | `c3 bc 2d c3 a9` | `81 2d 82` |
| Japanese pair | Full UTF-8 sequences | `3f 3f` (`??`) |
| Emoji | Full UTF-8 sequence | `3f 3f` (`??`) |

`status --machinereadable --includeRevId --fieldseparator=<U+001F> --encoding=utf-8` succeeded but emitted the same bytes. Success alone does not establish encoding support. Local `cm help status` documents encoding with XML; `status --xml --encoding=utf-8` preserved the exact controlled ASCII, Latin, Japanese and emoji names. Source filenames are intact: the machine formatter loses some characters before package decoding. Merely selecting an OEM decoder cannot restore substituted names.

Separately, the package independently decoded each byte chunk, corrupting valid split UTF-8 sequences. `d051a95` fixes that with streaming decoding and regression coverage; this does not solve the CLI formatter problem.

Current status protection excludes U+FFFD paths everywhere and `?` paths on Windows, reports read incompleteness and retains parsed totals. Those safeguards catch demonstrated losses but cannot prove every OEM byte combination is distinguishable from valid UTF-8. POSIX literal `?` filenames remain supported. Existing checkin/diff selection behavior was deliberately not changed by the pilot.

## Objective

Obtain exact reusable workspace identities from a supported Unicode-preserving source, without encoding guesses, silent backend fallback, extra status snapshots or weakening failure/partial-read semantics.

Initial implementation scope should be read-only status observation. Do not automatically substitute a new parser into checkin/diff targeting or branch queries: those consumers need separate identity/selection acceptance.

## Preferred design direction and checkpoints

1. Inspect representative XML from supported installed cm versions/platforms. Verify actual stdout bytes, XML encoding declaration, exit/stderr behavior and field semantics; do not infer compatibility from one successful invocation.
2. Design an explicit XML observation route using documented UTF-8 output. Prefer a selected primary route, not machine-read then XML recovery. Decide whether the public API gains an explicit source option or changes the implementation behind `machineReadable`; approve the choice and schema compatibility before code.
3. Specify source provenance separately from the logical status variant. The existing `data.mode="machine"` means machine-status observations today; XML must not silently claim unit-separator parse evidence. Decide additive source/diagnostic fields versus a new schema version/variant. Preserve format independence and requested short/revision scope.
4. Confirm XML can supply ordinary/moved/deleted/private/directory identities and genuine base revisions, including `0`, absent and `-1` no-base distinctions. Do not manufacture fields absent from XML. Preserve source/destination direction and parsed-before-projection counts.
5. Select a maintained parser only after dependency/security review. Disable external entities, DTD/network resolution and expansion; impose explicit document/record/depth/string/capture limits with timeout/cancellation behavior. Do not use ad-hoc regex as a general XML parser. Obtain approval before dependency addition or broader subprocess bounding changes.
6. Preserve one observation snapshot for DTO and presentation. Specify deliberate core string/text compatibility and raw diagnostic behavior; XML changes must not silently degrade renderers or trigger metadata commands on text calls.
7. Fail closed on unsupported/malformed XML, encoding disagreement, lossy identities, capture truncation, cancellation or command failure. No automatic alternate-mode attempt. Decide and expose safe partial observations, if any.

A checkpoint is required after XML shape/capability research and before transport/API/parser implementation. Raw local captures remain temporary; public fixtures must be sanitized synthetic records with no real paths, repository/server names or workspace metadata.

## Validation

- Deterministic XML fixtures: empty, mixed statuses, moves, deletes, directories, spaces, combining marks, non-Latin, emoji, literal replacement characters and platform-specific filename constraints.
- Parser failures: missing/wrong fields, invalid revisions, malformed/truncated documents, unknown elements/records, encoding mismatches, hostile entity/DTD input, oversized/deep documents and bound overflow.
- Streaming tests: every multibyte chunk boundary, incomplete stream end, stdout/stderr separation, drains/limits, abort/timeout and listener/process cleanup.
- DTO tests: exact identity equality, no clipping, parsed totals versus omissions, source-specific diagnostics/provenance, native error receipts and no false complete-empty status.
- Registration/core regression: unchanged other adapters, aliases/order, string presentation, shared abort/injected transport and no duplicate status snapshot.
- Real Pi host: deterministic local provider, fake executable, finalizer/codemode plus nested consumer and SDK event serialization; no network/paid trial. RPC remains unclaimed unless separately tested.
- Exact local-source sandbox: exclusively created fixtures, raw-byte verification plus DTO equality to original names, cleanup in `finally`, absence checks and baseline restoration. Do not turn a safe-exclusion result into Unicode success evidence.
- Run manifest-root typecheck, focused tests and full suite; review package/dependency/tarball hygiene. No release/version bump.

## Consumer rollout

After status Unicode acceptance, inventory every identity-bearing CLI consumer: pending selection for checkin/diffs, branch status/query identities, workspace/list/review/shelveset references. Record source encoding, deliberate scope and loss policy for each. Migrate mutation targeting only under explicit separate authorization, with regression proof that targets are neither broadened nor rewritten incorrectly.

The immediate branch-read structured-output work may proceed with bounded, truthful observations and fail-closed identities. It must not claim that status XML research establishes Unicode support for branch queries.

## Completion criteria

Exact live Unicode round-trips on each claimed platform/CLI configuration; supported source and encoding documented; deterministic malformed/host/cancellation coverage; no silent fallback or fabricated identity; existing consumers preserved unless explicitly migrated; current guards relaxed only when the new source proves their replacement safe. Record remaining unsupported configurations rather than claiming universal Unicode support.
