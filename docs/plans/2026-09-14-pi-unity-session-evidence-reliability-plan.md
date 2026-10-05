---
title: "pi-unity Session Evidence Reliability"
status: complete
packages:
  - pi-unity
tags:
  - reliability
  - diagnostics
  - session-review
---
# pi-unity Session Evidence Reliability

## Pipeline 0.7 pre-ship addition

User-approved compile flag/compatibility update is accepted at clean `1d55096`, following `aea3c52` and parent-requested compile-only scope correction. Explicit boolean `compilationFailed: true` rejects direct/polled recompile success; absent/false remains compatible. Parent reviewed actual diffs and verified the shared test/status failure helper is unchanged. Regression tests cover direct/polled compilation and unchanged test-result normalization. Writer reports focused checks and all 17 package executables passing; parent verified clean worktree and diff check. No live Unity operation or upgrade.

README documents 0.7 standing-error/console recovery and the non-development Player define requirement. Deferred console/wait/dynamic-discovery work is saved in [Pipeline 0.7 follow-up ideas](../ideas/2026-09-14-pipeline-07-followups.md). No version bump, integration or publication.

## Final U3 acceptance

Parent accepts U3 at `f7ea7c6` following Astra/medium recheck `b59937a9-cf61-482b-8312-a96022878413`: ACCEPT, no remaining concrete P0/P1/P2 in correction scope. Reviewer independently passed CLI/registration suites and seven actual inspector/dispatcher synthetic checks covering malformed/duplicate/order-dependent descriptors, refreshed invalidation and omitted-option compatibility. Writer passed all 17 package executables. Parent reverified exact feature branch/HEAD and clean worktree/index.

Delivered commits: `053db3b` timeout forwarding and `f7ea7c6` strict descriptor correction. The optional handler timeout controls non-detached server dispatcher wait, not termination of already-started code; a shorter host timeout may win. Forwarding requires explicit compatible advertised evidence, with no replay/fallback. Installed 0.6 dispatcher source and source-only 0.7 comparison establish this distinction; prior upstream-blocker claims below are superseded.

No live eval or project upgrade occurred. The authorized Editor remains open; user may close it normally. No Git integration, push, version bump or publication. Prior U1/U2 acceptance stands. This section supersedes historical pending/blocked handoff labels below.

## Final accepted delivery

Parent accepts U1/U2 and U3 description-only work at `1203663` on `feat/session-evidence-reliability`. Astra/medium recheck `ec6096ba-7a61-4765-910f-205edeed06ff` returned ACCEPT with no concrete introduced P0/P1/P2 findings. It independently exercised 16 active-state preflight/dispatch/polling combinations and six terminal classification/count cases through the actual Pipeline runner with synthetic dependencies. All passed. Prior correlation, schema consistency, alias and guidance findings remain closed.

Parent reverified final HEAD, branch and clean worktree/index. Writer reports full `npm test` (17 deterministic executables) and focused checks passing; reviewer independently ran only the stated focused cases, not full suites. No live Unity operation, integration, push, version change or release occurred.

U3 server-timeout forwarding remains deferred pending verified CLI binding, not complete. Residual limitations: missing stable run identity, Windows permission-denial fixture omission, filesystem changes between link checks/reads, and focused rather than exhaustive public state combinations. Starting/partial-failure combinations have independent synthetic reviewer evidence. Historical handoff sections below record superseded states; this section and the progress table are authoritative.

## U3 corrected contract: implementation approved

The earlier no-forwarding conclusion below was incorrect and is superseded. Parent fetched the official package registry (latest `0.7.0-exp.1`), whose 0.5 release notes describe command-specific server waits, then directly inspected installed `BasePipelineServer.cs:2490-2555`. The actual server extracts eval's timeout and supplies it to `Dispatcher.Invoke` for non-detached requests. Old test commentary about a fixed 60000 ms wait is stale; lack of compiler consumption does not imply lack of server-wait consumption.

Parent approved writer follow-up `69d11c12-f440-4405-ae82-2fd59d03bb83` to implement optional `handlerTimeoutMilliseconds` (1..86400000, matching installed validation), using verified positional binding with refreshed descriptor/raw-argv capability evidence when supplied. Existing omitted-option behavior and host/CLI `timeoutSeconds` remain unchanged. This controls the server wait, not termination of already-started code; timeouts remain uncertain and never trigger replay/fallback. No project upgrade or live eval is assigned. Public/native argument, gating and timeout regressions, package checks and Astra review remain required.

U3 implementation received at `053db3b` (`fix(eval): forward verified Pipeline dispatcher timeout`), seven package files including CLI/public registration tests and docs. Writer reports focused checks and all 17 deterministic executables passing. Parent verified clean state, commit identity, seven-file scope and baseline diff check. Managed `implementation/unity-u3.md` now contains the corrected handoff and supersedes its earlier no-change contents. Source-only official 0.7 comparison confirms the same server-wait mechanism; the authorized project remains on 0.6, open/reachable, with no eval or persistent project edits. Astra has the final handoff for review; acceptance pending.

Astra overall review at `053db3b` returned BLOCK on one accepted P2: catalog parsing drops malformed entries, truncates arrays and coerces invalid required fields, so malformed evidence can pass the exact-signature gate. Parent verified source; reviewer independently reproduced one fake dispatch where zero was required. Workflow `044c7d59-e061-4fa8-b435-e5caa5aa8474` resumes the same Unity writer for strict authoritative descriptor validation and public/native malformed/duplicate/refreshed-loss regressions, then the same Astra reviewer for a focused recheck. Plastic remains accepted at `46a0dc7`. No live operations assigned.

Correction handoff `9439bce1-23ec-4691-b19f-b7d158289367` received at `f7ea7c6`. Strict verified descriptors are now separate from display normalization; malformed, oversized and duplicate descriptors cannot authorize timeout forwarding. Writer reports parser-to-dispatch/native regressions, refreshed signature/exec.argv loss checks, server/host timeout no-replay tests and all 17 package executables passing. Parent verified clean HEAD and correction diff check. Same-Astra recheck is pending; no live operations occurred.

## Superseded U3 investigation: erroneous upstream blocker

The follow-up writer found a stronger blocker in installed Pipeline `0.6.0-exp.1`: eval validates its `timeout` parameter (1..86400000 ms), but the compiler path passes it into a function that does not consume it; synchronous execution also receives no timeout. Installed tests describe an independent hardcoded 60000 ms dispatcher wait. Parent accepts withholding forwarding rather than exposing an ineffective control; final independent review must verify the source evidence. This finding applies to the inspected version, not all future Pipeline versions.

Official CLI examples and Pipeline connectivity documentation support command-tail forwarding and required-then-optional positional binding; the live descriptor lists code then timeout. Binding syntax alone is insufficient to establish effective deadline control. Future implementation requires an upstream handler/compiler/execution path that actually consumes the timeout with defined semantics, then renewed descriptor/CLI validation.

The user-authorized Editor was opened for inspection, initially transiently unreachable and later reachable. No eval or asset/settings/package save/mutation was performed; the Editor is left open rather than force-closed. Exact local evidence is retained in the managed workflow handoff, not tracked package fixtures. No forwarding implementation is accepted or assigned.

## Ownership and starting state

Parent tracker: [Priority Package Fixes from Weekly Session Review](2026-09-14-priority-package-fixes-from-session-review-plan.md).

- Scope: U1, U2, U3 only. Work in the `pi-unity` manifest root; shared planning stays in workspace `docs/plans/`.
- Prepared branch: `feat/session-evidence-reliability`, created from clean `main` at `0241f72` (version 0.13.0).
- Astra/low prep and parent verification confirmed unchanged HEAD, clean worktree/index, and no implementation commits. No tests or Unity operations ran during prep.
- One implementation subagent writes this checkout at a time. Use atomic behavior/test commits and top-level `Unreleased` notes. No version bump, push, release, or live Editor mutation is included.
- Preserve exact-copy identity, correlation checks, lifecycle authorization, strict non-passing uncertainty, and no replay or route fallback after dispatch.

## Review disposition and correction

Initial review at `f92e74c`: BLOCK. Parent verified and accepted the P1 direct failed/cancelled attribution-before-correlation defect at `src/unity-pipeline.ts:553-556`. Accepted missing public-tool/native-finalizer, persistence-failure, invalid-count/record and automatic-artifact error regression coverage for correction. Existing suite passes did not prove these requirements.

Correction lane `unity-correct` in workflow `483fdddc-e1cb-4940-9e90-ae68beb088c0` resumes the original writer. Require new atomic U1/U2 fix-and-test commits; preserve original history. U3 forwarding stays deferred. Correction handoff `baf63031-a532-4012-ae82-ca5c2f11b232` received at `a1d4712`. New commits: `b374b5e` correlation/contradictory-record fix plus public U1 tests; `3efa68a` public primary-artifact selection tests; `2128fe2` pre-dispatch/no-artifact regression; `a1d4712` persistence-failure/no-replay regression. Parent verified clean worktree/index, two-file correction scope, commit list and passing baseline-to-HEAD diff check. Writer reports focused registration/pipeline/unity-tests checks and all 17 deterministic package test executables passing. Tests now drive the registered tool and native finalizer and validate stored normalized artifacts. Automatic artifact error/link/tie/fallback paths are covered; portable Windows directory-permission-denial coverage remains explicitly omitted. No live operations occurred. User-requested Astra/medium overall review follows all package corrections; parent acceptance remains pending.

## Astra overall review and final correction

Astra/medium reviewer `b7299b3c-4827-43b8-ac0c-c3873517af11` reviewed exact HEAD `a1d4712` and returned BLOCK. Parent accepts its four source/reproduction-backed findings: P1 excess Passed records can produce schema-invalid passing artifacts; P2 contained NUnit aliases compare canonical targets to lexical links; P2 runner errors are overstated as test failures and failed counts can erase cancellation; P2 registered `latestFromLogs` description still advertises independent newest files.

Workflow `9e1d530c-eea7-40a9-8eef-e874bf80c217` resumes the sole Unity writer for these four fixes with public regressions, then resumes the same Astra/medium reviewer for a fix-only recheck. No broad review expansion, live operations or speculative forwarding. Earlier direct-correlation finding is corrected; final acceptance remains blocked on these newly demonstrated cases.

Final corrective handoff `9c2a163b-2b5f-4100-85be-4c73d4ad4efd` received at `87a18e5` (`fix: align Unity terminal evidence contracts`). Writer reports shared count/record consistency validation, canonical contained-alias identity comparison, distinct runner-error/test-failure/cancellation outcomes, and corrected registered selection guidance, with public regressions. Parent verified clean state, six-file correction scope, commit identity and passing baseline diff check. Focused pipeline/unity-tests/registration/package-validation checks and all 17 deterministic test executables reportedly passed. No live operations. Same-reviewer Astra recheck remains pending; these are candidate corrections, not final acceptance.

## Focused Astra recheck: blocked pending checkpoint

Recheck `b08c62ae-2b6c-4593-b5a3-03d3afbda0f0` at clean `87a18e5` confirms excess-record validation, contained aliases, and schema guidance fixed. Classification remains blocked by a new P1 in the correction's blast radius: `testFailureEstablished` uses diagnostic `testFailures()` entries as actual failure evidence, including Skipped/Inconclusive/Unknown. A raw running response with a skipped record normalizes to failed, bypasses the pre-existing-active-run guard, and allows a new dispatch. Reviewer reproduced one dispatch where zero was required, using an in-memory fake Pipeline only.

Required next slice: recognized failure-status evidence distinct from diagnostic collection; preserve starting/running states despite partial counts/records; regress completed skipped/inconclusive/unknown classification, active preflight rejection with zero dispatch/artifact, and polling through partial records to actual terminal status. Keep all other corrections and no-replay guards intact.

Three review passes have now occurred (initial review, requested Astra overall review, focused Astra recheck). The user approved one additional bounded fix/recheck cycle. Workflow `26fb2d8a-1990-443a-bd03-086de14f9321` resumes the same Unity writer and Astra/medium reviewer. Scope is active-state precedence and explicit failed-test evidence, with public preflight/polling regressions including partial actual failures as well as skipped/inconclusive/unknown records. No live operations; Unity remains unaccepted until that gate passes. Plastic and session-scanner acceptances remain unchanged.

Active-state correction handoff `b1d12d4e-9cf3-4f45-bdf5-888d0e9a9025` received at `1203663` (`fix: preserve active Pipeline test state`). Writer reports explicit starting/running precedence, diagnostic-only broad failure collection, and explicit Failed-record evidence, with normalization/public native preflight/polling regressions. Focused pipeline/registration/unity-tests and all 17 deterministic package executables reportedly passed. Parent verified clean worktree/index, four-file scope, commit identity and baseline diff check. No live operations. The approved same-Astra recheck remains pending; acceptance is not yet claimed.

## Active implementation handoff

Writer lane `unity-implement` in workflow `10333f8c-3cbe-439c-9a00-b4a8607a3b29` owns this package checkout. Parent reverified the recorded clean branch/baseline before launch. Writer handoff received at `f92e74c`; independent review and parent acceptance remain pending.

The user now permits focused behavior testing in one designated local Unity project, including opening/closing that exact Editor as necessary. This supersedes prep-only lifecycle restrictions below. The writer exclusively owns that test environment, must inspect initial state and applicable guidance, preserve unsaved/pre-existing work, use supported lifecycle tools, and report final state. Project asset/setting/package changes are outside scope. U3 forwarding still requires parent acceptance of verified contract evidence.

## U1 - Durable terminal test evidence (ready)

Five distinct observed calls returned "terminal but lacks passing evidence" without useful details or an artifact path. In `src/unity-pipeline.ts`, both direct and polled completion paths throw before `index.ts:runUnifiedUnityTests` reaches artifact creation. Failed/canceled terminal paths also lose evidence.

### Accepted implementation direction

- [ ] Factor correlated terminal handling so direct and polled paths use the same checks. Preserve available request correlation before attributing any terminal result to this request.
- [ ] Introduce a narrowly scoped typed terminal-evidence error/result. The connected wrapper handles only this outcome; unrelated pre-dispatch/transport/identity exceptions remain explicit and are not turned into fictitious run artifacts.
- [ ] Reuse existing normalized outcomes (`uncertain`, `tests_failed`, `cancelled`), not a second artifact family. Mark actual test failures only when evidence establishes them.
- [ ] Preserve bounded typed status, reason, reported counts, selection, available correlation, elapsed time, and retained records. Do not store raw response objects or secrets. Missing fields remain absent rather than invented zeros.
- [ ] Keep contradictory observations in a validated optional diagnostic field, not authoritative summary/count fields. Existing validation rejects inconsistent counts even on uncertain artifacts; do not weaken it. If no consistent summary is supportable, leave it empty and preserve observations separately.
- [ ] Validate successful count evidence too: negative/fractional/unsafe counts or record contradictions must not produce an invalid passing artifact. Do not substitute a weaker `passed >= total` test.
- [ ] Write a no-overwrite artifact beneath the exact-copy project root and return its actual path, compact diagnostics, and non-passing status through the public tool and native `tool_result` finalizer.
- [ ] If persistence fails, surface that failure with bounded original evidence, without claiming a file exists or dispatching again.

Relevant seams: `src/unity-pipeline.ts:runUnityPipelineTests`, `UnityPipelineOperationDetails`, `index.ts:runUnifiedUnityTests`, the `tool_result` finalizer, and normalized-result creation/validation. Existing normalized schema-v1 outcomes suffice; any additive diagnostics must be bounded and validated end-to-end.

### Proof required

Direct and polled fixtures cover missing, zero, inconsistent, fractional, negative, and record-conflicting counts. Through registered tools/native finalization, uncertain evidence remains `isError`, retains an inspectable artifact path, and validates without misrepresenting observations as authoritative counts. Failed tests differ from incomplete evidence. Persistence failure remains explicit; pre-dispatch rejection writes no current-run artifact. Assert one test dispatch and no extra lifecycle action/fallback.

This is not a universal transport/timeout journal. Bring broader post-dispatch journaling to the parent as a separate scope decision.

## U2 - One primary historical result (ready)

Three distinct observed follow-ups mixed unrelated newest XML and JSON. `index.ts:buildArtifactInspectionReport` independently selects each type; its subsequent conflict rejection is correct. Fix selection, not the conflict checks.

### Accepted selection policy

- [ ] Any explicit nonblank artifact path disables automatic selection and automatic link expansion. Preserve strict explicit multi-path validation.
- [ ] With all paths omitted and latest selection enabled, select one newest top-level Logs JSON by mtime with a deterministic filename tie-break. Keep the existing candidate universe; do not add recursive discovery.
- [ ] Invalid, oversized, or unreadable newest JSON fails visibly with its path. Never select an older passing result or XML to hide that failure.
- [ ] For valid JSON, follow only its validated project-relative NUnit and log backend-artifact links. Resolve relative to the project root and verify canonical containment, including symlinks/junctions. Correlation `statusPath` is diagnostic data, not an artifact link.
- [ ] Missing, malformed, escaped, or unreadable linked evidence fails explicitly while preserving primary-result provenance. Do not recruit unrelated replacement files. Existing XML consistency checks remain in force.
- [ ] If there is no JSON, select one newest XML without an unrelated log. If neither exists, select log/text-only context without establishing a passing test outcome.
- [ ] No candidates or disabled latest selection with no explicit paths must establish no valid result. Do not turn directory permission errors into apparent absence.
- [ ] Explain the selection and links in output/guidance. Historical recency and stored links are not proof of current-run identity or unchanged file contents.

No JUnit parser, arbitrary backend-link traversal, or public selection API expansion belongs in this slice.

### Proof required

Controlled-mtime fixtures cover unrelated XML/log contamination, valid links, missing/escaped links, corrupt newest JSON, XML-only/log-only directories, equal mtimes, no candidates, permission errors, explicit conflicts, and latest selection disabled. Canonical-link tests account explicitly for platform support. Retain primary provenance in all failures.

## U3 - Timeout layers (partly ready; forwarding blocked)

Nine distinct eval calls hit a 5000 ms main-thread deadline despite longer outer timeouts. Current `index.ts` and `src/unity-cli.ts:dispatchUnityPlanningInspection` forward host/CLI timeouts only. `run_script` separately sends `--timeout_ms`; that does not establish eval syntax.

Prep fetched the official [Pipeline 0.6 runtime eval documentation](https://docs.unity3d.com/Packages/com.unity.pipeline@0.6/manual/commands/runtime.html#eval): eval has a `timeout` parameter, default **5000 milliseconds**, and `MainThreadRequired = true`. This proves an eval-handler parameter exists, not that it controls the reported scheduling/server deadline or how it binds alongside CLI `--timeout`.

- [ ] Ready: clarify outer host/CLI waits versus handler/server deadlines in descriptions and guidance; retain bounded uncertain-effect diagnostics with no replay.
- [ ] Blocked: verify CLI argument binding, dispatcher/main-thread deadline behavior, and capability/version bounds using official or read-only local evidence before forwarding a server parameter.
- [ ] Classify timeout layers only from verified discriminators; otherwise report unknown. Arbitrary `5000` text is not a reliable classifier.
- [ ] Add server forwarding only after the parent records the verified contract and accepts the route.

The follow-up web query failed with "No search provider available"; the agent stopped research without an alternate provider. No live Unity/project package was queried. Recover the research capability or use an explicitly authorized evidence route; do not guess a flag.

## Atomic implementation sequence

Commands run from `pi-unity`; use installed dependencies. These are proposed validation commands, not prep results.

1. **`fix(tests): preserve correlated terminal Pipeline evidence`** - typed terminal handling, normalized diagnostic validation, public/native response plumbing, and regression coverage together. Run `npx --no-install tsx tests/unity-pipeline.test.ts`, `npx --no-install tsx tests/unity-tests.test.ts`, and `npx --no-install tsx tests/unity-registration.test.ts`.
2. **`fix(artifacts): inspect one latest result and verified links`** - selection policy, bounded containment, synthetic history/link tests, and affected tool guidance. Run registration tests and unity-tests when shared normalization changes.
3. **`docs(unity): explain terminal evidence and artifact provenance`** - remaining focused README/skill updates and `Unreleased` notes; no unrelated rewrites. Run registration and `tests/unity-package-validation.test.ts` with the same runner. Fold this into preceding commits if too small to stand independently.
4. **`fix(eval): clarify timeout layers without replay`** - verified description/diagnostic improvements and host/CLI timeout tests, not speculative server flags. Run `tests/unity-cli.test.ts`, registration tests, and package validation where guidance changes.
5. Conditional server-forwarding commit only after U3's contract gate is resolved, with capability/argument-binding tests and public guidance together.

Each behavior commit includes its passing regression tests. After implementation, run package `npm test`, inspect the final diff, and obtain one focused fresh-context review under parent coordination. Do not launch Unity merely to add validation during this prep.

## Progress and handoff

| Item | Status | Implementation commits | Evidence / remaining gate |
| --- | --- | --- | --- |
| U1 | Accepted | `f92e74c`, `b374b5e`, `2128fe2`, `a1d4712`, `87a18e5`, `1203663` | Public artifact/native-finalizer tests plus independent Astra state/count/classification checks |
| U2 | Accepted | `f92e74c`, `3efa68a`, `87a18e5` | Public selection/error/contained-and-escaping-alias regressions; permission limitation recorded |
| U3 descriptions/diagnostics | Accepted description-only scope | `f92e74c` | No handler forwarding |
| U3 server forwarding | Accepted | `053db3b`, `f7ea7c6` | Verified dispatcher contract, strict descriptor gate, public regressions and independent Astra checks |

Astra/low prep child: `e8205264-f551-4532-bcc0-d049e8b8dff2`. Parent accepted the bounded approach, not implementation completion. Implementation child `e94bb0ad-bc3c-4e5d-9a9e-f05ee840d446` handed off clean HEAD `f92e74c`. Parent verified clean worktree/index, nine-file scope, and baseline-to-HEAD whitespace check. U1/U2/U3 description changes were bundled in one commit rather than the proposed independent behavior boundaries; final atomicity disposition remains pending.

Writer reports passing focused pipeline, unity-tests, registration, CLI and package-validation tests via `npx --no-install tsx`, full `npm test`, and diff checks. These passes do not by themselves establish all planned acceptance cases: the reviewer is explicitly checking new regression coverage, artifact validity/persistence, native finalization, and historical-link failures.

Read-only local contract inspection found installed Pipeline `0.6.0-exp.1` eval `timeout` in milliseconds and a separately documented 60000 ms scheduler wait. CLI beta.9 help establishes the global timeout in seconds, not post-command same-name argument binding. Parent withheld forwarding approval pending parser evidence or a harmless exact-copy probe. No live probe ran; the authorized project was not open/reachable, no Editor state/assets/settings/packages were changed, and another project was left untouched. Server forwarding remains blocked. Existing missing stable-run-identity limitations remain explicit; correlation conflicts must reject before attribution. Independent review is outstanding; this is not final acceptance.
