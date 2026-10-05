---
title: "pi-plastic Merge Workflow Reliability"
status: accepted-ready-scope
packages:
  - pi-plastic
tags:
  - reliability
  - plastic-scm
  - session-review
---
# pi-plastic Merge Workflow Reliability

## P3 continuation: bounded implementation approved

Workflow `89369542-2023-402b-8875-e72ff161b728` writer `299cd590-1e11-4d60-b5e4-dbfa74127554` verified server-side success, repeated ALREADY_CONNECTED and deliberate FILE_CONFLICT in disposable sandbox branches from a non-workspace cwd. Parent approved implementing the dedicated tool after reviewing sanitized emitted records. Exact fixture/server identities remain in managed local evidence.

Contract: fully qualified same-repository/server source and target, nonempty message, zero-spawn command-only preflight. Before dispatch, bounded client help must establish required merge/noninteractive/machine-readable/separator syntax; this is not a server capability guarantee or universal version floor. One dispatch only, with no retry, workspace fallback or head unification.

Completed requires exit zero and exactly one well-framed root-mount CHANGESET matching requested target branch/repository. Server identity comes from explicit request context, not output verification. Source merge-link remains unverified. ALREADY_CONNECTED is protocol-reported no-op, not independently proven absence of effects. Conflict and unknown/nonzero/truncated/malformed/contradictory output preserve uncertain effects and any bounded valid identity. Random per-call separators and output truncation metadata protect parsing; unknown records, extra mounts/changesets and xlink-related output cannot produce completion.

No xlink policy is provided: unobserved server-side xlink effects remain possible. Concurrent target changes are not prevented and no rollback/global atomicity promise is made. Require public/native regression coverage, registration/discovery/docs, focused and full deterministic checks, and final Astra review before acceptance. No further live mutations assigned; preserve sandbox fixture state.

## P3 implementation and focused correction

Initial P3 commit `b5a5519` passed 21 writer-run test commands but Astra reproduced three P2 defects: cold JSON preflight spawned `cm version`, malformed/unknown records could still yield completed, and output bounds lacked process deadlines. Parent accepted all three after source inspection.

Correction `46a0dc7` makes formatting side-effect free, enforces record framing/schema and adds finite 3-second help/30-second merge deadlines with abort/timer cleanup. Public/native regressions cover text/JSON zero-spawn preflight, exact command count, malformed status/record rejection and timeout/no-replay behavior. Writer reports focused checks and all 21 package test commands passed; no new live operations. Parent verified clean final state and correction diff check. Astra is rechecking these findings plus the shared process/context blast radius; P3 acceptance remains pending. Corrective handoff overwrites the workflow's managed `implementation/plastic-p3.md`; original commit and review evidence remain in Git/session records.

## P3 acceptance

Parent accepts P3 at clean `46a0dc7` following Astra reviewer `0a673d0a-a8a9-4541-8acb-48715f37721a` confirmation that all three P2 findings are fixed with no new concrete regression in their changed blast radius. Reviewer independently passed merge-branches, process-lifecycle and mutation-execution tests, plus baseline diff and clean/index checks. Writer passed all 21 package test commands. Help-timeout/native-abort composition fixtures are not exhaustive; protocol/server/merge-link/xlink/concurrency/effect limits remain explicitly disclosed above. No new live operations during corrections/review. Feature branch remains unintegrated and unpublished.

## Ownership and starting state

Parent tracker: [Priority Package Fixes from Weekly Session Review](2026-09-14-priority-package-fixes-from-session-review-plan.md).

- Scope: P1, P2, P3. Work in the `pi-plastic` manifest root; shared plans remain in workspace `docs/plans/`.
- Prepared branch: `feat/merge-workflow-reliability`, created at `e425aba` from clean `fix/xlink-canonical-paths` (version 0.5.8). Preserve the completed xlink fixes in this baseline.
- Astra/low prep and parent verification confirmed clean worktree/index and unchanged HEAD. No implementation commits or tests; CLI inspection was limited to version/help, with no Plastic mutations.
- One implementation writer at a time, atomic behavior/test commits, top-level `Unreleased` notes. No version bump, push, release, branch integration, or live project merge is included.

## Review disposition and correction

Initial review at `a851c8b`: P1 cancellation path appeared sound; P2 root/not-found contract was incomplete. Parent verified and accepted the finding: parsed root rows still collapsed into `no-parent-or-not-found`. Require distinct outcomes and matched identity, plus root/no-row/malformed/ambiguous/explicit-target fixtures. Parent also flagged full qualified selector equality against local branch-name output: preserve repository scope separately from the observed name-field spelling and regression-test the real query contract.

Correction lane `plastic-correct` in workflow `483fdddc-e1cb-4940-9e90-ae68beb088c0` resumes the original writer. Correction handoff `bce94fee-89e9-424e-b0b5-f623ee793dea` received at `574f68d` (`fix: distinguish parent lookup outcomes`). Parent verified clean worktree/index, three-file correction scope and passing correction diff check. Writer reports distinct root/not-found outcomes, local name predicate with separately retained repository/server scope, malformed/ambiguous-row fixtures, and tracked/private/mixed cancellation plus failed/wrong-target switch stop-path tests. Focused mutation-execution, branch-query, tool-validation and registration checks passed, as did `npm test` (20 chained deterministic commands). No live operations occurred. Happy-path/update-disabled/already-on-target coverage was not broadened in this correction. P3 remains deferred. User-requested Astra/medium overall review follows all package corrections; P2 completion is not yet accepted.

## Final acceptance for ready scope

Astra/medium reviewer `b7299b3c-4827-43b8-ac0c-c3873517af11` accepted P1/P2 at clean HEAD `574f68d`. Parent accepts this bounded scope based on inspected diffs, writer validation and independent review. Root/not-found and qualified-name findings are corrected. The reviewer did not rerun full suites; successful closeout/update-disabled/already-on-target direct fixtures remain a stated coverage limitation, not an observed regression. P3 workspace-free execution is deferred, not complete. No integration, push or release occurred.

## Active implementation handoff

Writer lane `plastic-implement` in workflow `10333f8c-3cbe-439c-9a00-b4a8607a3b29` owns this package checkout. Parent reverified the recorded clean branch/baseline before launch. Writer handoff received at `a851c8b`; independent review and parent acceptance remain pending.

The user now supplies a dedicated Plastic tooling sandbox for testing. This supersedes prep-only restrictions on bounded live validation: the writer exclusively owns sandbox testing, inspects workspace/repository identity and existing state first, and confines mutations to clearly disposable test fixtures/branches. Preserve pre-existing work and existing project branches; report fixture provenance and final state. Keep exact local paths and server identities out of tracked artifacts. P3 implementation still requires parent acceptance of verified result/effect/capability evidence; ready P1/P2 work proceeds independently.

## P1 - Stop canceled closeout before update (ready)

One observed helper call continued into update after switching was canceled for pending private files. The later branch assertion stopped the merge, but was too late to prevent update on the original branch.

Source seams: `src/plastic-core.ts:switchBranch`, `mergeToBranch`, `toStructuredResult`.

- `mergeToBranch` explicitly uses `pendingChanges: cancel`, then updates before checking actual branch identity.
- Explicit cancel applies even to private-only files. Standalone defaulted policy can differ; preserve that distinction.
- Cancellation returns `strategy: cancel-with-pending`; it does not throw. The Markdown/JSON rendering's `ok: true` is not proof that switching happened.

### Accepted implementation direction

- [ ] Share a typed internal switch outcome between the public renderer and closeout helper; avoid parsing fenced JSON or prose.
- [ ] Return explicit canceled/blocked closeout details with `checkedIn: false` and bounded pending context before any update.
- [ ] After non-canceled switching, independently verify the actual target before update. Preserve checks after update, before checkin, and after checkin.
- [ ] Preserve already-on-target behavior and existing private/pending policies; no automatic shelving or policy relaxation.
- [ ] Exercise `mergeToBranch.execute` directly through the existing fake-spawn seam in `tests/plastic-mutation-execution.test.ts`, not only source-token assertions.

Acceptance fixtures: tracked-only, private-only, mixed pending, failed switching, wrong actual branch, update disabled, already-on-target, and successful command ordering. Canceled switching must dispatch no switch/update/merge/checkin/shelve mutation; failed or mismatched switching must dispatch no subsequent update/merge/checkin.

## P2 - Preserve lookup identity and diagnostics (partly ready)

Two observed calls could not resolve a parent. `resolveBranchParentName` suppresses command failures and normalizes away qualification while trying name variants. The exact historical cause is not established.

Official help confirms `{parent}` is a supported output field; do not diagnose it as inherently unsupported. `cm find` defaults to workspace repository unless an explicit repository scope is supplied. Parent-only output plus blank-line removal cannot distinguish a root branch with an empty parent from no matching row.

- [ ] Replace silent failure with typed resolved/no-parent/not-found/unsupported/command-failed outcomes and bounded redacted diagnostics.
- [ ] Use documented escaped queries and retain explicit repository/server identity for qualified selectors. Do not reuse comparison normalization as identity parsing.
- [ ] Return both branch identity and parent so root/no-row can be distinguished. Reject malformed or ambiguous rows; preserve qualification on resolved targets.
- [ ] Verify exact root serialization and name matching from authoritative examples or authorized read-only disposable fixtures before claiming successful parser repair.
- [ ] Require explicit target for unresolved lookup; never infer a parent by splitting the branch path.
- [ ] Cover qualified queries, quoting, root/missing branch, command errors, malformed/ambiguous output, and explicit-target bypass in `tests/plastic-branch-query.test.ts` and direct orchestration tests.

Ready now: bounded diagnostics and qualification-preserving query construction. Gate: exact success/root output fixtures. Do not hide that gate behind invented synthetic serialization. P2 uncertainty must not delay P1.

## P3 - Workspace-free merge (capability verified; execution contract pending)

Installed client **11.0.16.10371** help confirms workspace-less server-side merge support. This is not necessarily a newly introduced capability: official 7.x notes discuss merge-to and expanded server-side conflict handling in 2018. The 7.0.16.2077 preview milestone is not a justified production minimum.

### Verified contract facts

- Documented form: `cm merge br:/main/task@repo@server --to=br:/main@repo@server --merge -c=<message>`; `--destination` aliases `--to`.
- Target is a branch. The operation creates a changeset directly without a local checkin step.
- Omitting `--merge` prints conflicts rather than applying the merge. That is server analysis, distinct from the package's command-only preflight.
- `--shelve` changes the operation's effect; exclude it initially.
- An empty comment may launch `PLASTICEDITOR`; require a nonempty message and process non-interactive safeguards.
- Help exposes noninteractive resolution, merge type, XML and machine-readable options, but prep did not establish their complete combined result/exit semantics.
- Release notes describe concurrency/multiple-head and duplicate-dispatch hazards. Timeout or failure must not trigger retry, head unification, or a workspace fallback.

### Parent interface decision

Prefer a dedicated **`plastic_mergeBranches`** tool. Keep `plastic_mergeToBranch` workspace-based; its source/parent defaults and update/private/checkin options do not describe server-side merging.

Proposed initial schema: required fully repository/server-qualified `source` and `target` branch specs, required nonempty `message`, optional command-only `preflight`, and `format: text | json`. Restrict initial source/target to the same explicitly identified repository/server. No workspace-dependent defaults, parent inference, shelve, cherry-pick, conflict-policy override, or implicit execution-route fallback.

Do not reinterpret preflight as remote conflict analysis. A server-analysis option would need an explicit, separately validated contract. Process cwd may exist for launching the executable but must not establish repository identity or require a workspace.

### Contract gate before execution implementation

- [ ] Establish supported client/server floor and capability checks; local client help alone does not establish server support.
- [ ] Verify structured output records, attributable created changeset/merge-link identity, no-op semantics, and conflict exit behavior.
- [ ] Determine which failures can leave committed effects; do not promise rollback or atomic multi-repository behavior.
- [ ] Resolve permissions/triggers, xlink effects, and concurrent-target verification sufficiently to bound the initial route.
- [ ] Verify the full noninteractive argv combination and parser fixtures before implementing dispatch. No speculative merge or dry-run commands during research.

### Conditional implementation and proof

- [ ] Add typed preflight/completed/unsupported/conflict/uncertain outcomes, with no-op only if documented. Preserve dispatch state and any known changeset even when overall completion remains uncertain.
- [ ] Completed requires attributable exact target/changeset evidence; newest branch history alone is insufficient under concurrency.
- [ ] Wire core schema/export, `index.ts` registration/argument preparation, `src/plastic-tool-loading.ts` aliases, rendering, README and Plastic skill guidance together.
- [ ] Scope existing claims that every merge requires a loaded workspace to the workspace route. Preserve current guards for that route.
- [ ] Add synthetic no-workspace, qualification/message, unsupported capability, conflict, missing identity, timeout, concurrency, and no-fallback tests.

Live mutation validation is a separate authorization gate for a disposable repository. Do not test against active project branches. The user approved investigating/incorporating the feature, not arbitrary project mutations.

## Atomic implementation sequence

Run validation from `pi-plastic` using installed dependencies. Commands below are proposed, not prep results.

1. **`fix: stop merge closeout after canceled switching`** - typed switch seam, ordering regression, focused cancellation guidance and `Unreleased` entry. Run `npx --no-install tsx tests/plastic-mutation-execution.test.ts`, `npx --no-install tsx tests/plastic-tool-validation.ts`, and `npx --no-install tsx tests/plastic-extension-registration.test.ts`.
2. **`fix: preserve parent lookup identity and diagnostics`** - verified query/parser, fixtures, diagnostics, guidance. Run branch-query and mutation-execution tests with the same runner. If output serialization remains unverified, keep this commit diagnostic-only and record the repair gate.
3. After the P3 gate, **`feat: add explicit workspace-free branch merging`** - cohesive execution/result/discovery contract with tests and public guidance. Add a synthetic test to the manifest and run it with capability-diagnostics, extension-registration, dynamic-tool-loading, rendering and tool-validation tests.

After implementation, run `npm test`, inspect the final diff, and obtain a focused fresh-context reviewer under parent coordination. Do not run live test scripts without authorization. If installed test dependencies are missing, report the setup need rather than silently downloading a different toolchain.

## Evidence references

- Prep commands: `cm version`, `cm help merge`, `cm help find`, `cm help showfindobjects`, `cm help objectspec`; all succeeded. No merge command ran.
- [Find branch fields](https://docs.unity.com/en-us/unity-version-control/cli/cm-find/find-branches.md)
- [Repository-scoped find syntax](https://docs.unity.com/en-us/unity-version-control/uvcs-cli/find.md)
- [Merge reference](https://docs.unity.com/en-us/unity-version-control/uvcs-cli/merge.md) (search corroboration; installed help supplied the inspected syntax)
- [7.x release notes](https://docs.unity.com/en-us/unity-version-control/release-notes/7.md)
- [9.x release notes](https://docs.unity.com/en-us/unity-version-control/release-notes/9.md)

## Progress and handoff

| Item | Status | Implementation commits | Remaining gate |
| --- | --- | --- | --- |
| P1 | Accepted | `d352622`, `574f68d` | Stop-path regressions and package checks; Astra accepted |
| P2 diagnostics/identity | Accepted | `d6a5432`, `a851c8b`, `574f68d` | Local name predicates with qualified repository scope and bounded diagnostics |
| P2 success/root parser | Accepted | `a851c8b`, `574f68d` | Distinct root/not-found outcomes and malformed/ambiguous regressions |
| P3 | Accepted bounded route | `b5a5519`, `46a0dc7` | Local capability gate and attributable protocol result; server/effect limits disclosed |

Astra/low prep child: `32572b86-1c73-438d-9bf8-671d9b1e76c1`. Parent accepted the dedicated-tool direction, not unverified execution semantics. Implementation child `8c893989-5e24-4f46-92cf-f1ca36a4c585` handed off clean HEAD `a851c8b`. Parent verified the three commits, clean worktree/index, three-file scope (core, mutation-execution tests, changelog), and baseline-to-HEAD whitespace check.

Writer reports passing mutation-execution, branch-query, tool-validation, extension-registration tests via `npx --no-install tsx`, plus full `npm test` and diff checks. Read-only sandbox query with `limit 10 on repository '<sandbox-repspec>'` and `{name}|{parent}` returned exit 0, root `/main|`, and child `<branch>|/main` rows. Sandbox remained clean on its original branch; no files, branches, changesets, or merges were created. The initially rejected `--repository` flag was corrected to documented query scoping and is not unsupported-capability evidence. P3 execution remains deferred without verified effect/result semantics. Independent review is outstanding; this is not final acceptance.
