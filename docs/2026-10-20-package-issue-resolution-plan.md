# Package session issue resolution

## Authority

User authorized subagents, simultaneous Plastic/Unity work, feature branches, and unrestricted Plastic testing in the dedicated `plastic-tool-sandbox` workspace. That authorization does not extend to mutation of other consumer workspaces, pushes, releases, publication, or version bumps. Sandbox server operations must remain confined to the sandbox repository; do not modify unrelated repositories, account configuration, or credentials.

Existing unrelated workspace documentation changes are preserved. Investigation: [session evidence](2026-10-20-package-session-issue-analysis.md).

## Lane board

| Lane | Repository / isolation | Branch | Ownership / decision | Next gate / handoff |
|---|---|---|---|---|
| Plastic A: branch identity | `pi-plastic`, exclusive writer during stage A | `fix/session-protocol-coverage` | Switch and branch-create header parsers/tests; observed behind-head grammar only. | Focused passing tests and committed handoff before B starts. |
| Plastic B: XML status | `pi-plastic`, exclusive writer after A | same branch | XML parser, XML output schema, status XML tests/fixtures; binary and CO/CP/RP observation only. | Focused passing tests and committed handoff before C starts. |
| Plastic C: resolved merge/checkin | `pi-plastic`, exclusive writer after B; exclusive sandbox ownership | same branch | Coupled apply/pending/link/checkin correlation contract and tests; native RP events. | Resolved versus unresolved negative controls; committed handoff before parent integration gate. |
| Unity terminal test evidence | `pi-unity`, exclusive package writer | `fix/terminal-test-evidence` | One tightly coupled data-flow seam: normalized terminal counts through Pipeline error, artifact projection, and user summary. Preserve uncertainty. | Regression tests, manifest-root validation, committed handoff. |
| Parent coordination / integration | workspace root; package edits only after each package writer has finished | `work/session-issue-resolution`; existing package feature branches | Accept plans, inspect component handoffs, perform dependent Plastic closeout validation/public guidance, Unity guidance and final package checks. No competing writers. | One bounded fresh specialist review of completed package changes, then affected fixes and final validation. |

Plastic is multi-seam: evidence stage completed on cm 11.0.16.10468. Accepted the returned A/B/C ownership plan. Run independent component writers serially on the existing feature branch to avoid divergent cross-lane merges and overlapping fixture/schema ownership. Each stage commits its own durable handoff before the next starts; parent handles integration only after C. A owns switch-contract/branch-create-contract and corresponding tests; B owns status-xml/status-output and XML tests; C owns workspace-merge/checkin contracts, operations and schemas plus new merged-workspace correlation. Shared changelog and closeout integration tests remain parent-owned after C. The Unity failed-count change is single-seam because the producer, caught error, and artifact consumer must carry the same typed evidence contract together. Timeout/Game View issues are a later guidance seam, not silently included in that writer's scope.

## Acceptance criteria

- Branch switches accept independently observed behind-head headers without confusing loaded changeset and head identity.
- Ordinary live-observed merge/status/checkin records can be admitted with explicit completeness and repository/scope checks; malformed or unknown profiles remain unsupported.
- A completed but unverified mutation is never replayed or retried automatically.
- Native checkin evidence preserves correct repository/changeset identity, including Xlinks where independently proven.
- Unity failure artifacts retain consistent reported terminal counts even when record projection is bounded; missing or contradictory counts do not manufacture passing evidence.
- Guidance distinguishes host deadline, advertised dispatcher wait, and cancellation; render-dependent prerequisites do not authorize settings/lifecycle mutations.
- Tests cover positive behavior plus malformed, mixed, incomplete, conflicting, and cross-scope evidence where relevant.
- Public package fixtures/docs contain no credentials, private project paths, raw consumer transcripts, or machine-local evidence files. Changelogs use Unreleased; versions remain unchanged.

## Progress and evidence

- Plastic live planning: 102 bounded native receipts on cm 11.0.16.10468; 23 sanitized fixture candidates. Sandbox restored to original branch/cs16 clean. Reproduced XML binary/CO/CP/RP, behind-head headers, native RP checkin success, and resolved/unresolved text-merge contrast. Xlinks remain unsupported: no independent second-repository fixture exists.
- Plastic A committed `93c2457`; switch/branch-create focused tests and typecheck passed. B committed `aa796a4` (XML observations) and C committed `d200851` (resolved merge/native checkin correlation); both handed off clean with focused passing tests and sanitized producer fixtures.
- Parent integration committed `9533e67`: new-profile closeout independently rechecks machine pending plus the next full loaded-target observation before checkin, preserving ledger/schema agreement; registered text/JSON and core regression cases cover replacement, changed text, mixed, unresolved, later source/readiness changes, unknown native success output and retained changeset after final-read failure. Added both new suites to package npm test.
- Parent full `npm test` at Plastic `9533e67`: passed (typecheck and all suites). Documentation-size guard initially rejected expanded prose; shortened it without relaxing the guard, then documentation tests passed. No live mutation replay was performed.
- Both package dry-runs passed; source/fixture public-safety inspection found no raw consumer transcripts or private identities in the scoped package changes. Exact diff artifacts were supplied to the reviewer because its read-only tool ceiling cannot run Git.
- One independent review completed: no Plastic blockers; one valid Unity P1 for skipped-record contradictions. Parent reproduced it with a failing registration test, added a combined skipped/inconclusive retained lower-bound check, and added immediate/polled negative and positive normalized-bucket cases. Counts are withheld on contradiction, while retained records and non-passing outcomes survive. Fix committed `d43a1df` on the Unity feature branch; full `npm test` passed again at that final source state. No second broad review was launched.
- Delivery heads: Plastic `9533e67` on `fix/session-protocol-coverage`; Unity `d43a1df` on `fix/terminal-test-evidence`. No merges into main, pushes, version bumps, dependency changes, publication, or live Unity operations.

## Residual scope

- Plastic positively supports only the captured new singleton replacement, singleton changed-text and one-each CO/CP/RP mixed merge combinations/cardinalities. Existing copied-only cardinalities are preserved. Broader ordinary merge combinations may still stop conservatively; this is not a claim that every historical uncertain checkin/closeout has been eliminated.
- Forced/cherrypicked policies, merged moves/deletes/directories, binary conflicts, Xlink/multi-repository success, aliases and other client/localization profiles remain unsupported/unverified.
- Live sandbox producer evidence and offline typed/registered/core fixture tests were used; the fixed compound operation was not newly executed against a live server. No consumer workspace was mutated. The evidence stage's verified clean original sandbox branch/cs16 restoration is the last live sandbox observation.
- Unity partial/missing/contradictory counts intentionally remain unknown. Tests are synthetic offline package tests, not a live Unity integration run.
- Workspace investigation/planning artifacts remain local/uncommitted; unrelated pre-existing workspace documentation changes were preserved.
- Unity terminal counts committed `3fd55d9`; parent inspected the producer/error/artifact/summary diff. Reported counts require complete consistent aggregates and retained-record compatibility, never inference from truncated records.
- Unity guidance committed `a8543c1`: removed automatic Play Unfocused changes, distinguished Game View rendering from focus policy, and clarified dispatcher/host deadlines. Unity 6000.6 WaitForEndOfFrame cached official documentation independently confirms Editor Scene/Game View and batchmode prerequisites; guidance requires exact-version/API verification rather than generalizing all async overloads.
- Parent `npm test` from `pi-unity` at `a8543c1`: passed (typecheck and all suites). Log retained in local temp, not the package. No live Unity operation was dispatched.

## Delivery

Keep package changes on feature branches, commit only owned files, report exact validation and unresolved evidence gaps. No merge into main or publication is required for this delivery. Retain sandbox probe receipts outside package repositories unless intentionally sanitized for public regression fixtures.
