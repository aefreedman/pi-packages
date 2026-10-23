---
title: "Six-package structured-output implementation board"
status: complete
packages:
  - pi-codecks
  - pi-plastic
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
---
# Six-package implementation board

User authorized subagent implementation on feature branches with atomic commits. Latest stable Pi checked immediately before dispatch: **1.1.0**. No pushes, merges, releases, package-version bumps, installed-consumer updates, live backend operations or provider-backed trials are authorized.

## Topology and ownership

Overall delivery is **multi-seam**, partitioned into six independently testable repository-owned components. Each component owns all of its package contract/adapter/producer/test/documentation surfaces; a sole writer serializes internal changes. Splitting concurrent internal writers would overlap canonical registration, shared projectors/service contracts, runtime validation and host fixtures; no internal parallel writers or child fanout are authorized. Cross-package integration is an evidence-only parent stage after committed handoffs, not another implementation owner or shared framework.

Existing child checkouts were clean. Distinct repository roots are the isolation paths; no two writers share a cwd. Feature branches were created before first source mutation. Workspace unrelated changes remain untouched.

| Lane | Repo / isolated cwd (workspace-relative) | Base | Branch | Exclusive contract/decision | Next gate / durable handoff |
|---|---|---|---|---|---|
| codecks | pi-codecks/ | 5dd4fac2c59d53e1bfe424c60cc022c50ca735eb | feat/structured-output-corrections-2026-10-09 | Published identity guards, latest-Pi validation and adjacent contract docs | Focused projector/host tests; atomic commits + managed report |
| plastic | pi-plastic/ | 33eb9024bdfd0593d541afd715a0c401b22d4cc5 | feat/structured-output-corrections-2026-10-09 | Bounded useful direct status presentation, unchanged DTO/effect boundaries | Offline status/host tests; atomic commits + managed report |
| artifacts | pi-project-artifacts/ | c5608dac5402a46417391b01e6e3cc055ee73b9f | feat/structured-output-contracts-2026-10-09 | Eight tools, metadata/lifecycle/recovery/effect contracts | Family fixtures and actual host; atomic commits + managed report |
| discovery | pi-file-discovery/ | 576f7c1f0f039bce625eb2157be46a33b193e263 | feat/structured-output-contracts-2026-10-09 | One full search matrix/candidate contract | Search/provider/bounds and host; atomic commits + managed report |
| unity-docs | pi-unity-docs/ | ff345f9e208d8290e69f37fad90663ea0acc91ad | feat/structured-output-contracts-2026-10-09 | Seven lookup/page/info/validation/build contracts and native producer observations | Offline capture/SQLite/build-stage/host fixtures; atomic commits + managed report |
| package-development | pi-package-development/ | 7d5bf6531dbbe4d3eb9eed4c5a5501e0ba7c4a91 | feat/structured-output-contracts-2026-10-09 | Four session/eval tools, separate channel budgets, privacy and scaffold effects | Synthetic sessions/evals and actual host; atomic commits + managed report |

Each lane may update only its own package and local validation dependencies/locks to current stable Pi. Core/service compatibility, resource limits, exact references, useful content, privacy and authorization gates remain. Bounded fixture writes and local scripted providers are permitted for tests; no real tracker/VCS/Unity mutation or live cache rebuild/config change.

## Final gate

After all six settled handoffs: one fresh consolidated source reviewer, parent finding disposition, parent exact-head focused validation, then durable delivery summary. Findings go to the same retained repository writer; no concurrent replacement writer. A tooling/runtime failure preserves partial changes/commits and is reported as a blocker, never grounds for silent CLI/foreground fallback. No main-branch integration is requested.

Scope authority: [four smaller-package plan](../plans/2026-10-01-pi-structured-output-five-package-plan.md), [targeted Codecks/Plastic council](2026-10-09-targeted-updates-council-memo.md), [approved constraint amendments](2026-10-09-legacy-constraints-council-memo.md).

## Subsequent release outcome

After separate user confirmation, all six packages were released on 2026-10-12. See [final release execution](2026-10-12-six-package-release-execution.md) for published versions/commits, normal integration, CI, consumer checks and preserved exceptions. The following entries describe the completed implementation stage before release authorization, not current release branches.

## Implementation and acceptance progress

All six sole writers completed committed, clean feature-branch handoffs. No merges, pushes, releases or package-version changes occurred.

| Repository | Initial implementation HEAD | Parent validation |
|---|---|---|
| pi-codecks | 6e2c6e3b12321eb1103c4a322e68c668858ce06c | Typecheck; get/search/batch producer tests; get/search, batch and domain current-Pi host fixtures; pack manifest validation passed. Parent isolated packed-consumer smoke passed in 17.85 seconds; original worker timeout/late Windows child failure remains failed historical evidence. |
| pi-plastic | edfc38058f8e68b7fc76cb3ae09b73e1bb371b10 | Typecheck, status presentation/XML fixtures and 455-turn current-Pi host gate passed. |
| pi-project-artifacts | 803a0e0361a4f4f2191139d6af3bd3440e2bd92a | Parent npm test passed; compiled entry and host fixtures included. |
| pi-file-discovery | 061ee74ae8453c53a21bd9dfdb196e81a94adba4 | Parent npm test passed; owner isolated production-only bare-ESM packed import passed. |
| pi-unity-docs | e1c191347d80661cd5fc7cb3ae506e4a0d517201 | Initial parent suite passed; accepted P1 corrected in final HEAD 060c6860b1061af37aa37d16ea206930ec31ed8c. Fresh parent Python/npm gates passed and same-reviewer targeted recheck returned OK. |
| pi-package-development | 7d6520986d08846ffa952638fbe8dfbd6ba1b84c | Parent npm test passed; compiled current-Pi host and safe fake-process runner regression included. |

### Preserved orchestration and validation failures

- Initial workflow `9a085a05-e8cb-4078-8611-3173f012b968` failed after all six writer handoffs at `emit.handoffs[0].error must be a JSON value; received undefined`. No reviewer had launched. Parent verified clean heads and captured owned base-to-head diffs before same-protocol recovery; no writer replay or alternate execution mode.
- One consolidated reviewer then completed as run `0a35cca6-121d-41e8-9ef0-b825e77dd328`. Five source verdicts were OK/OK with notes; one P1 in Unity-docs explicit/configured unresolved-profile fallback was accepted after parent source verification. No second broad reviewer is authorized.
- Parent parallel validation was interrupted by the reviewer completion notification. Completed exit-zero receipts were retained; unfinished Codecks/Plastic/discovery gates were not credited. Parent inspected process state and clean refs, then reran only unfinished gates with that stated interruption hypothesis; all passed.
- Worker Codecks packed-consumer smoke timed out at 240 seconds and later failed with child status `0xC0000142`; no original success is claimed. One parent isolated longer-deadline run passed with exit zero at the same clean head. This establishes a successful current gate, not the original failure's root cause.
- Writer editing/harness/provisioning failures are retained in their bound handoffs, including targeted UTF-8 recoveries. Failed records were not reclassified as passing.

Parent exact-head receipts/logs and captured review patches are local ignored evidence under `archive/structured-output-parent-validation/`. Handoffs remain bound runtime artifacts. Unity-docs retained writer resumed from `4767fa74-33c9-4179-a6db-bb820102d58c` as `517864dd-0db8-4bc9-ba97-eb3962f9eab1`; the correction is committed at 060c6860b1061af37aa37d16ea206930ec31ed8c. Parent correction gates passed and the same reviewer rechecked as 3aeb2159-deaf-49d9-9221-0f1f719d1e71 with no remaining issues. All six final dry-pack checks and final clean/ref/unchanged-version checks passed. Local implementation acceptance is complete; no branches were merged or pushed. See [final acceptance](2026-10-11-six-package-implementation-acceptance.md) for the exact accepted heads, 21 commits, evidence and limits.
