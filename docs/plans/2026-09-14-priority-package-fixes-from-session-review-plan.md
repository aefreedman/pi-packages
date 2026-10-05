---
title: "Priority Package Fixes from Weekly Session Review"
status: complete
packages:
  - pi-unity
  - pi-plastic
  - pi-package-development
tags:
  - reliability
  - session-review
  - diagnostics
  - plastic-scm
---
# Priority Package Fixes from Weekly Session Review

## Final U3/P3 acceptance

Both remaining features are parent-accepted after Astra/medium overall review and focused corrections/rechecks:

| Package | Final clean feature HEAD | Delivered feature | Validation |
| --- | --- | --- | --- |
| pi-unity | `f7ea7c6` | Optional eval dispatcher-timeout forwarding (`053db3b`) with strict descriptor correction (`f7ea7c6`) | Writer: all 17 executables. Astra: CLI/registration suites and seven independent malformed/duplicate/refreshed/omitted-option checks. |
| pi-plastic | `46a0dc7` | Dedicated workspace-free merge (`b5a5519`) with zero-spawn/parser/deadline correction (`46a0dc7`) | Writer: all 21 commands. Astra: merge-branches, process-lifecycle and mutation-execution suites plus defect reproductions/recheck. |

Final Unity reviewer `b59937a9-cf61-482b-8312-a96022878413` returned ACCEPT; Plastic acceptance from `0a673d0a-a8a9-4541-8acb-48715f37721a` stands. Parent reverified both branches/HEADs and clean indexes/worktrees. No integration, push, version change or release.

Important corrected finding: installed Pipeline 0.6 already consumes eval timeout as server wait; stale test prose led to an erroneous intermediate blocker. Actual dispatcher source and source-only official 0.7 comparison resolved it. Timeout cannot cancel already-started code; shorter host waits may win. Plastic completion proves attributable root-target changeset output, not source merge-link/server-wide effects, concurrency exclusivity or rollback. See package plans for full limits.

Environment state: authorized Unity Editor remains open on unchanged Pipeline 0.6; no live eval or project upgrade. Plastic sandbox retains disposable fixture branches/files/checkins/merge and is clean on a fixture conflict-target branch; no destructive cleanup. Session-scanner acceptance remains unchanged at `9d29d13`.

The original workflow receipt embeds superseded first handoffs. Revised handoff files and final Git/review evidence are authoritative. Historical continuation/pending/blocked sections below are retained as chronology and superseded by this final acceptance.

## U3/P3 continuation

User authorized completing the remaining features through subagents. Workflow `89369542-2023-402b-8875-e72ff161b728`, mission `b662f71a-e8dd-4de7-a430-328417ed985d`, sequences Unity contract verification/implementation, then Plastic sandbox contract verification/implementation, then one fresh Astra/medium overall review. Each writer must submit verified contracts to the parent through supervisor dialogue before implementing uncertain execution semantics. Genuine contract blockers remain reportable; no guessed flags or replay/fallback.

Parent verified clean feature HEADs `1203663` and `574f68d` before launch. Each lane exclusively owns its user-designated test environment, preserves pre-existing work and reports final state. Prior accepted scope below stands; new work is not accepted yet. No Git integration, push, version change or release is authorized. Shared planning remains parent-owned.

Unity U3 handoff `cdc826c4-613f-4610-8745-340cd4fa6167` completed without package changes at clean `1203663`. Live descriptor and official docs established positional binding evidence, but installed Pipeline `0.6.0-exp.1` validates and then ignores handler timeout in compiler/execution code. Parent directly inspected the compiler path and accepts withholding an ineffective public control. Upstream effective timeout semantics are now the blocker, superseding the earlier binding-only uncertainty. The authorized Editor remains open/reachable; no eval or persistent project edits occurred. Plastic P3 is next in the sequential workflow; final Astra review remains pending.

**Correction to the U3 blocker above:** registry release notes prompted inspection of the actual installed server dispatcher. `BasePipelineServer` consumes eval timeout as the non-detached main-thread wait budget; old fixed-wait test commentary was stale. Parent verified source and approved follow-up `69d11c12-f440-4405-ae82-2fd59d03bb83` to implement explicit server-wait forwarding with descriptor/capability gating and no replay. Compiler execution is not forcibly cancelled. Pipeline 0.7 is available, but upgrading the project is neither necessary for this verified 0.6 behavior nor authorized. Plastic contract implementation is also approved with bounded attributable-output/effect semantics detailed in its plan. Final review must use the corrected Unity handoff, not the superseded no-change report.

## Final accepted delivery

Ready scope is implemented, committed and parent-accepted following Astra/medium review and focused rechecks. Final reviewer `ec6096ba-7a61-4765-910f-205edeed06ff` returned ACCEPT; prior Plastic/session acceptance stands. Parent independently verified all final branches/HEADs and clean worktrees/indexes.

| Package | Accepted HEAD | Scope | Validation |
| --- | --- | --- | --- |
| pi-unity | `1203663` | U1/U2 plus U3 descriptions | Writer: 17 deterministic executables passed. Astra: 16 active-state plus six terminal checks passed independently. |
| pi-plastic | `574f68d` | P1/P2 | Writer: 20 deterministic test commands passed. Astra: actual diff/test review accepted. |
| pi-package-development | `9d29d13` | Bounded S1 | Writer: build, 44 focused tests, 69 package tests passed. Astra: actual diff/test review accepted. |

**Deferred, not implemented:** U3 eval server-timeout forwarding (CLI argument binding unverified) and P3 workspace-free merge execution (server/result/effect contracts unverified). Session manifest API remains intentionally deferred. Residual test/identity/filesystem/cooperative-I/O limits are recorded in package plans.

No integration, push, version bump, release or publication occurred. No live project mutations occurred. All changes remain on prepared feature branches. Shared plan edits remain workspace documentation rather than child repository content. Historical sections below preserve the review/correction sequence; this final acceptance section supersedes earlier pending/blocked handoff labels.

## Purpose and ownership

Coordinator tracker for the package reliability work identified in the September 7-14, 2026 session review. The user requested subagent-managed updates, feature branches in every package, atomic commits, and an initial Astra/low preparation pass.

The prep pass is complete. Detailed implementation scope now lives in the three linked package plans; this file owns cross-package progress, decisions, and delivery gates. The completed Plastic xlink diff fix remains excluded.

## Package plans and verified branches

| Package | Authoritative implementation plan | Feature branch | Baseline | Prep / implementation |
| --- | --- | --- | --- | --- |
| pi-unity | [Unity evidence reliability](2026-09-14-pi-unity-session-evidence-reliability-plan.md) | `feat/session-evidence-reliability` | `0241f72` from `main` | `1203663` / accepted ready scope |
| pi-plastic | [Plastic merge reliability](2026-09-14-pi-plastic-merge-workflow-reliability-plan.md) | `feat/merge-workflow-reliability` | `e425aba` from `fix/xlink-canonical-paths` | `574f68d` / accepted P1/P2 |
| pi-package-development | [Recent-session scanning](2026-09-14-pi-package-development-recent-session-scans-plan.md) | `feat/recent-session-scan-reliability` | `b6a66e8` from `main` | `9d29d13` / accepted S1 |

All feature branches were created during prep. The parent independently verified unchanged baseline HEADs, clean package worktrees/indexes, and the branch names after all three agents completed. No source changes, implementation commits, broad tests, or live Unity/Plastic mutations occurred during prep. The Plastic baseline includes the already-fixed xlink changes.

## Priority and progress

IDs beginning P refer to Plastic work items, not their priority labels.

| ID | Priority | Planned update | Readiness | Implementation commits |
| --- | --- | --- | --- | --- |
| U1 | P1 | Preserve correlated terminal Unity test evidence and artifacts | Accepted | `f92e74c`, `b374b5e`, `2128fe2`, `a1d4712`, `87a18e5`, `1203663` |
| U2 | P1 | Select one primary historical result and verified artifact links | Accepted | `f92e74c`, `3efa68a`, `87a18e5` |
| P1 | P2 | Stop canceled branch closeout before update | Accepted | `d352622`, `574f68d` |
| P2 | P2 | Parent-lookup identity and diagnostics | Accepted | `d6a5432`, `a851c8b`, `574f68d` |
| P3 | P2 | Dedicated workspace-free branch merge | Accepted bounded route | `b5a5519`, `46a0dc7` |
| S1 | P2 | Bounded recent-session scheduling and oversized-record recovery | Accepted; manifest API deferred | `2104dcc`, `2b3d8dd`, `02c7c24`, `9d29d13` |
| U3 | P2 | Eval deadline clarity and forwarding | Accepted | `f92e74c`, `053db3b`, `f7ea7c6` |

## Preparation decisions

1. **Keep Unity uncertainty non-passing.** Preserve existing normalized outcomes and validation. Contradictory counts belong in bounded typed diagnostics, not invalid authoritative summaries. Limit U1 to correlated terminal evidence rather than a universal transport journal.
2. **Inspect one historical result.** Default to newest JSON and only verified linked artifacts, XML if no JSON, or log-only context if neither result format exists. A malformed newest result must not silently select older passing evidence. Explicit path behavior stays strict.
3. **Fix workspace merge sequencing independently.** P1 must not wait for workspace-free merge research. Verify actual target before update and preserve pending-file policy.
4. **Use a dedicated `plastic_mergeBranches` direction for P3.** Installed help confirms server-side workspace-free merge. Require explicit qualified branches and a nonempty message; preserve the workspace helper. Initial preflight remains command-only, not remote merge analysis. Final dispatch/parser work waits for verified result/effect/capability contracts.
5. **Preserve parent-lookup repository identity.** `{parent}` is documented; the historical failure's exact cause remains unproven. Remove suppression and qualify queries; verify root/success output before claiming parser repair.
6. **Keep session-scanner scope small.** Improve both candidate admission and reading order, and recover after giant records. Use existing file/directory/root selectors rather than introducing a manifest API. No new global dedup/correlation model.
7. **Do not guess eval flags.** Pipeline 0.6 documents an eval `timeout` in milliseconds, but its relation to the reported main-thread deadline and CLI argument binding remains unverified. Do not borrow run_script's `timeout_ms` parameter.

## Contract and infrastructure gates

| Gate | Current evidence | Required next evidence |
| --- | --- | --- |
| P2 output parsing | Read-only sandbox confirmed scoped query and exact root/child rows | Gate resolved for implemented parser; independent review pending |
| P3 execution | Installed client 11.0.16.10371 help and official release notes confirm workspace-free merge | Supported client/server bounds, structured completion/conflict/uncertain-effect semantics and attributable changeset identity |
| U3 forwarding | Installed 0.6 server dispatcher consumes eval timeout for non-detached wait; positional binding supported by docs/descriptor | Implementation/public regressions and independent review; no claim to abort started code |

U3 follow-up web research failed with **"No search provider available"**. The agent stopped that research without an alternate provider. Record recovery/evidence before continuing that path; U1/U2 and verified timeout-description work are not blocked by it.

Implementation-session authorization: the user supplied a dedicated Plastic tooling sandbox for bounded testing and a specific local Unity project for behavior checks, explicitly permitting that Unity project to open/close as necessary. The Plastic writer exclusively owns sandbox testing; the Unity writer exclusively owns the authorized Editor copy. Inspect initial identity/state, preserve pre-existing work, and record final state. Plastic mutations stay on disposable test-only fixtures/branches; Unity permission does not include changing/saving project assets, settings, or packages. Exact local paths remain in the delegated task/runtime evidence rather than tracked documentation. No releases or publication. Do not retry or change routes after a possibly effectful failed dispatch.

## Delivery management

- Assign one implementation writer per package checkout; separate packages can proceed independently. Shared tracker and plan synthesis remain parent-owned.
- Read the package plan and verify its recorded branch/HEAD/state before assigning a writer. Preserve pre-existing work; no reset or automatic return to main.
- Use atomic commits for coherent behavior plus passing regression coverage. Package plans define proposed commit boundaries and focused validation commands.
- Prioritize U1/U2, P1, and S1. Resolve remaining contracts without blocking independent fixes. Keep contract-gated features separate from ready work.
- Run validation from each package manifest root. Record exact commands, results, changed HEAD, reviewer findings/disposition, and intentionally omitted live checks in its package plan.
- Use focused fresh-context review and bounded delivery; request a checkpoint before a second broad review/specialist or material scope expansion beyond the approved package prep and implementation lanes.
- Keep unreleased work under each package's top-level `Unreleased` changelog section. No version bumps, pushes, releases, publication, or cross-repository integration. Any later local integration must be separately recorded and verified.
- Do not commit child package contents or gitlinks into the workspace repository. Shared plan files remain under workspace `docs/plans/`; unrelated untracked files are untouched.

## Evidence limits and prep provenance

The initial session review examined 21 recently modified top-level native session files; a supplemental pass removed copied-history duplicates for bounded incident counts. Nested children were not exhaustively reviewed. Observations included five uncertain terminal test calls, three unrelated-artifact conflicts, two parent-lookup failures, one canceled-switch/update sequence, and nine eval main-thread timeouts. These are not a complete weekly census or proof of current live service state.

Source inspection confirmed the affected implementation seams. Earlier focused pi-unity triage reported full package tests passing at `0241f72`; the later preparation pass did not rerun them. Distinguish that existing baseline evidence from future regression validation.

Prep workflow: `fbaa88b5-83a5-44cc-93e2-c845908923bb`; all three children ran `openai-codex/gpt-6-astra:low` and completed:

- Unity: `e8205264-f551-4532-bcc0-d049e8b8dff2`
- Plastic: `32572b86-1c73-438d-9bf8-671d9b1e76c1`
- Package development: `f5747210-01f5-4a8e-a4a2-9d7c71464af4`

Runtime-managed drafts remain local evidence. The linked plans are the sanitized parent synthesis and authoritative handoff; do not require personal session paths to execute them. Keep private logs, machine paths, project identities, and real server data out of package fixtures and documentation.

## Initial review disposition and final review gate

Initial fresh-context review `0f033597-202d-4813-adc1-5f639884e97e` returned BLOCK. Parent inspected the cited source and accepted:

- Unity P1: direct failed/cancelled terminal evidence was attributed before correlation validation; fix ordering and prove public artifact/native-finalizer outcomes and missing U1/U2 error cases.
- Session scanner P1: directory enumeration accumulated entries without checking bounds until afterward; enforce limits during iteration and regression-test large/slow/cancelled enumeration.
- Plastic P2: root/no-parent and no-row/not-found remained collapsed despite verified row serialization; distinguish and test them. Parent additionally flagged qualified selector equality against local name fields for correction with repository identity retained separately.

Correction workflow `483fdddc-e1cb-4940-9e90-ae68beb088c0` resumes the same three sole writers (`unity-correct`, `plastic-correct`, `sessions-correct`) on the recorded feature checkouts. No new live operations or history rewrites are assigned. New correction commits must include meaningful tests. One final overall fresh-context reviewer runs afterward using the user-requested `openai-codex/gpt-6-astra:medium`. Review and parent acceptance remain pending; earlier implementation-complete labels describe candidate handoffs, not accepted delivery.

Session correction received at `9d29d13`: writer reports build, 44 focused tests and 69 package tests passing, including injected bounded enumeration/cleanup checks. Parent verified clean state, three-file correction scope, and correction diff check. Final Astra review remains pending.

Plastic correction received at `574f68d`: distinct root/not-found, qualified scope/local name predicates, and stop-path regressions. Writer reports focused tests and all 20 deterministic package test commands passing. Parent verified clean state, three-file correction scope and correction diff check. No new live operations; final Astra review remains pending.

Unity correction received at `a1d4712`: four forward-only corrective commits add correlation/contradictory-record validation and public U1/U2/native-finalizer/persistence/no-replay regressions. Writer reports focused checks and 17 deterministic package test executables passing. Parent verified clean state, commit list, two-file correction scope and baseline diff check. Windows directory-denial fixture remains a documented limitation; no live operations occurred. All correction handoffs are now available for the user-requested Astra/medium final review.

## Astra overall verdict and focused follow-up

Astra/medium review `b7299b3c-4827-43b8-ac0c-c3873517af11` accepted Plastic P1/P2 at `574f68d` and bounded S1 at `9d29d13`; parent accepts those scopes with their documented coverage limitations. P3 remains deferred. Unity at `a1d4712` is BLOCKED by four accepted findings: schema-invalid passing artifacts with excess Passed records, contained NUnit alias identity mismatch, runner-error/cancellation misclassification, and stale registered inspection guidance.

Workflow `9e1d530c-eea7-40a9-8eef-e874bf80c217` is Unity-only: original writer fixes those cases in new atomic commits with public regressions, then the same Astra/medium reviewer rechecks only the changes and prior findings. No third broad review or new specialist is introduced. Parent final delivery acceptance awaits this gate; deferred U3/P3 contracts are unchanged.

Final Unity correction received at `87a18e5`: writer reports all four Astra findings addressed and all 17 deterministic package test executables passing. Parent verified clean state, six-file correction scope and baseline diff check. The same Astra/medium reviewer is rechecking the fix scope before acceptance.

## User checkpoint required

Focused Astra recheck `b08c62ae-2b6c-4593-b5a3-03d3afbda0f0` confirms three Unity findings fixed but reproduces a new P1 at `87a18e5`: diagnostic skipped/inconclusive/unknown records are treated as failed-test evidence. A running response with a skipped record becomes failed and bypasses the pre-existing-active-run guard, permitting a second test dispatch. No live dispatch occurred; reproduction was synthetic. Fix requires explicit failure-status recognition, active-state precedence, and public preflight/polling regressions.

After three review passes, the user approved one additional bounded Unity fix/recheck cycle. Workflow `26fb2d8a-1990-443a-bd03-086de14f9321` resumes the original Unity writer and same Astra/medium reviewer for active-state precedence, explicit failure evidence, and public preflight/polling regressions. Unity is not accepted; that focused correction is active. Plastic P1/P2 (`574f68d`) and S1 (`9d29d13`) retain acceptance, with unchanged clean HEADs verified by Astra. U3/P3 remain deferred. No integration, release or push is authorized.

Approved active-state correction received at `1203663`: writer reports explicit active-state precedence, recognized Failed evidence, public zero-dispatch preflight and terminal-only polling regressions, with all 17 package executables passing. Parent verified clean state, four-file correction scope and baseline diff check. Same-Astra recheck is pending; no live operations occurred.

## Completion record

Initial prep and plan split complete. Implementation workflow `10333f8c-3cbe-439c-9a00-b4a8607a3b29`, mission `eea0d6eb-95f7-44b6-ac76-a46fed98e413`, launched three independent sole-writer delegates after parent reverified all recorded branches, clean worktrees, and baseline HEADs. One fresh-context read-only reviewer follows the implementation handoffs; parent owns acceptance and finding disposition. The user additionally requested a final overall fresh-context review with `openai-codex/gpt-6-astra:medium`. Run that final gate after disposition and correction of the current review findings, against the final package HEADs. This explicitly authorizes the additional overall reviewer; no publication or integration authority changes.

| Lane | Checkout / isolation | Authority and independent contract | Next gate | Managed handoff |
| --- | --- | --- | --- | --- |
| unity-implement | `pi-unity` prepared feature checkout | Package edits/atomic commits; U1/U2/U3, exclusive authorized Unity copy | Focused regressions, package checks, review | `implementation/pi-unity.md` |
| plastic-implement | `pi-plastic` prepared feature checkout | Package edits/atomic commits; P1/P2/P3, exclusive Plastic sandbox | P1 regressions; parent contract acceptance before P3; review | `implementation/pi-plastic.md` |
| sessions-implement | `pi-package-development` prepared feature checkout | Package edits/atomic commits; bounded S1, synthetic fixtures only | Build/corpus/evidence checks, review | `implementation/pi-package-development.md` |

The checkout paths are distinct repositories, not concurrent writers in one worktree. Shared plans remain parent-owned. Session-scanner handoff received at `02c7c24`: writer reports build, 43 focused tests, and 68 package tests passing. Parent verified clean state, commit list, four-file scope, and baseline-to-HEAD whitespace check. Independent review and acceptance remain pending. Unity (`f92e74c`) and Plastic (`a851c8b`) handoffs also received; parent verified clean states and baseline diff checks. Both writers report full package tests passing; details and evidence gaps are in their package plans. Sandbox checks were read-only, and Unity Editor/project state was unchanged. The single fresh-context reviewer is active across all three candidates, with explicit attention to acceptance coverage rather than existing-suite passes. No candidate is finally accepted yet. Record commits, validation, accepted findings, and remaining gates after each handoff.
