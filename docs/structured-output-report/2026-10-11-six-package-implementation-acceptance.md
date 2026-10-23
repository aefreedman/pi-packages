---
title: "Six-package structured-output implementation acceptance"
status: complete
tags:
  - structured-output
  - codemode
  - acceptance
packages:
  - pi-codecks
  - pi-plastic
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
---
# Six-package implementation acceptance

**Subsequent authorized delivery:** all six packages were released on 2026-10-12 after a separate user confirmation. See [release execution](2026-10-12-six-package-release-execution.md). This report preserves the exact implementation-stage acceptance and its then-applicable no-merge/no-publication boundary.

**Accepted 2026-10-11** for the approved bounded implementation scope. All six package feature branches are committed and clean. Parent independently executed focused/current-host or complete package gates, inspected dry-pack results, and verified final refs, unchanged release versions and clean indexes. One independent source reviewer identified a Unity-docs P1; the same writer fixed it and the same reviewer returned **OK, no issues found** on the targeted recheck.

This is local implementation acceptance, **not** authorization to merge, push, release, publish, bump versions or update installed consumers. No live Codecks/Plastic/Unity backend operation or provider-backed behavioral trial was performed.

## Final repositories

| Package | Feature branch | Exact accepted HEAD | Commits | Unchanged version |
|---|---|---|---|---|
| pi-codecks | feat/structured-output-corrections-2026-10-09 | `6e2c6e3b12321eb1103c4a322e68c668858ce06c` | 3 | 0.16.0 |
| pi-plastic | feat/structured-output-corrections-2026-10-09 | `edfc38058f8e68b7fc76cb3ae09b73e1bb371b10` | 3 | 0.8.0 |
| pi-project-artifacts | feat/structured-output-contracts-2026-10-09 | `803a0e0361a4f4f2191139d6af3bd3440e2bd92a` | 2 | 0.1.3 |
| pi-file-discovery | feat/structured-output-contracts-2026-10-09 | `061ee74ae8453c53a21bd9dfdb196e81a94adba4` | 2 | 0.1.5 |
| pi-unity-docs | feat/structured-output-contracts-2026-10-09 | `060c6860b1061af37aa37d16ea206930ec31ed8c` | 6 | 0.6.4 |
| pi-package-development | feat/structured-output-contracts-2026-10-09 | `7d6520986d08846ffa952638fbe8dfbd6ba1b84c` | 5 | 0.5.4 |

**21 commits total.** Runtime alignment was separated from coherent contract/producer/regression/documentation changes; the Unity reviewer correction is its own atomic commit. Sole writers serialized shared registration/service/projector/test surfaces in each independent repository. No sibling-package or installed-consumer changes were made by writers. Workspace planning/research/acceptance documents remain separate from child package commits; unrelated pre-existing workspace edits were preserved.

## Delivered scope

### Codecks — targeted corrections

Get/search now guard exact admitted identity fields, including nested summaries, error candidates and suggested references, before generic descriptive clipping. Ignored metadata and non-emitted rows do not create recursive guard failures. Batch uses the same admitted-path policy; existing source counts, ordered outcomes and projection errors remain.

Validation dependencies and loaded-runtime receipt labels were aligned to Pi 1.1.0. Current get/search, batch and domain host fixtures pass. Public clipping/rollout wording was corrected; no additional domains, discovery migration or credential behavior were added. Existing DTO schemas and numeric ceilings remain unchanged.

### Plastic — direct status presentation

Registered status now returns useful bounded text/parseable JSON instead of only count summaries. Machine/XML rows come from the validated DTO; standard external lines, merge-hint counts, omissions and read uncertainty remain explicit. Presentation trimming does not shrink native DTO capacity or resurrect excluded references. Requested raw diagnostics remain opt-in, bounded and source-labelled.

Presentation is capped at 32,768 UTF-8 bytes, independent of the 131,072-byte native DTO. Other Plastic tools, effects and backend behavior remain unchanged.

### Four smaller packages — all 20 assigned tools

- **Artifacts, 8:** search/describe; todo validate/list/inspect/allocate/create/transition. Typed metadata summaries, exact hashes/paths, explicit preview/freshness coverage and same-operation recovery/mutation observations. Allocation remains a next-ID observation, not reservation, and journal recovery effects survive later refusal/failure. Rollback/containment/privacy and provider compatibility remain.
- **File discovery, 1:** complete native search matrix/candidates, per-cell completion/partial/error states, filter/degradation provenance, exact paths and independent search/projection/presentation omissions. No broader scan, activation or replay mechanism. TypeBox is now declared as a required production dependency for public standalone schema imports; Pi peers remain optional. Isolated supported bare-ESM consumption passed.
- **Unity docs, 7:** search/symbol/show/info/validate and both build tools. Native JSON parse/shape failures and SQL/selection failures are not empty-success evidence; same-query source coverage distinguishes completed zero matches, partial coverage and positively observed corpus exclusion. Page identities are qualified; heading fallback is disclosed. Bounded supervised capture/cancellation and build publication/configuration stages retain conservative effects. Native unresolved intended profiles now fail before unintended fallback while valid selector precedence and legacy behavior remain.
- **Package development, 4:** session analyze/query and eval review/bootstrap. Schema-2 session observations are distinct from the native tool envelope; privacy, opaque refs, expiry/cursors and locator opt-in remain. Review findings are not execution failure. Scaffold confirmation and stage/rollback effects remain; generated evals are not treated as sandboxes.

No separate historical skill-evals lane was created; its active tools belong to package-development. `pi-unity` was not part of this delivery.

## Bounds and architecture retained

| Family | Native DTO | Direct presentation | Important additional boundary |
|---|---|---|---|
| Codecks get/search | 65,536 bytes | Existing independent presentation behavior | Published identities remain exact; descriptive clipping is separate |
| Plastic status | 131,072 bytes | 32,768 bytes | Raw opt-in excerpt 8,192 bytes; native/display row accounting separate |
| Artifacts | 65,536 bytes | 32,768 bytes | Renderer details 65,536 bytes; exact hashes, scoped refs and sample gates |
| File discovery | 65,536 bytes | Existing 8,000-unit report and 32,768-byte host ceiling | Whole wrapper 131,072 bytes; resource/query/root caps retained |
| Unity docs | 262,144 bytes | 65,536 bytes | Details independently bounded; process capture has its own limits |
| Session tools | 32,768 bytes | 8,192 bytes | Replaces combined-wrapper 8 KiB limit; bounded details retained, page/index/privacy/expiry unchanged |
| Eval tools | 32,768 bytes | 8,192 bytes | 100 native findings versus 50 displayed; total/returned/omitted disclosed |

Byte ceilings refer to compact UTF-8 JSON or the documented content channel, not arbitrary internal memory. Exact per-field/count/resource policies are in package-owned references.

All new adapters declare output schemas and validate native facts before returning structured content. Useful direct content is independent. Actual failures keep native error status and structured `ok:false` where possible; no-DTO host failures may reject. Codemode returns the DTO directly, while `ctx.executeTool` returns an outcome wrapper. Source/capture/projection completeness and effects are not conflated with success. Output errors cannot authorize retry or imply that prior effects vanished.

Foreign hooks may alter/drop DTOs; producers do not repair or police them. Ordinary transcript messages do not acquire a separate structured-content persistence guarantee. Dynamic metadata uses typed bounded structures, not raw frontmatter/transport dumps. No universal output framework, forced filtering, telemetry, benchmarking project or new behavioral-eval infrastructure was added.

## Evidence: owner execution versus parent execution

Owners ran their relevant offline suites, actual Pi 1.1.0 host fixtures and dry-pack checks; their handoffs retain exact commands, versions, test counts where meaningful, failed attempts and limits. Parent execution is separate evidence, not relabeling those receipts:

| Package | Independently executed parent gates, all exit 0 at accepted head |
|---|---|
| Codecks | Typecheck; get/search/batch producer suites; all three corresponding current-Pi host suites; pack manifest validation; isolated packed-consumer smoke; dry-pack |
| Plastic | Typecheck; status presentation and XML suites; 455-turn current-Pi host fixture; dry-pack |
| Artifacts | `npm test` including build/offline/current-host fixtures; dry-pack |
| File discovery | `npm test` including build, 26 Node tests and four TypeScript fixtures/current-host path; dry-pack |
| Unity docs | `python tests/native-observations.test.py` (15 tests) and `npm test` at corrected head; dry-pack |
| Package development | `npm test` including build, 89 tests/current-host path and isolated inert fake-process runner regression; dry-pack |

Parent verified packed runtime/reference inclusion and excluded private/development paths. Dry-pack counts: Codecks 105, Plastic 160, artifacts 56, discovery 42, Unity docs 11, package-development 42. These are inclusion checks, not publication or universal secret-absence guarantees. Owner public-content scans are bounded pattern evidence; no broader security guarantee is claimed.

Parent receipts, logs, scope manifests and captured diffs are retained locally under ignored `archive/structured-output-parent-validation/`, including `final-repository-receipts.json`. Public documentation does not embed private session source paths or user/card bodies. Runtime-managed writer/reviewer artifacts supply detailed handoffs; this acceptance is the durable public-safe synthesis.

## Review finding and recovery

One consolidated fresh reviewer (`0a35cca6-121d-41e8-9ef0-b825e77dd328`) found one P1: an explicitly requested unresolved Unity profile could fall back to all enabled docsets and falsely report native success. Parent verified the source contradiction. The retained Unity writer resumed (`517864dd-0db8-4bc9-ba97-eb3962f9eab1`) and committed the native-only pre-fallback guard plus focused precedence/legacy fixtures as `060c686`.

Parent reran Python observations and the full Unity-docs suite at that head. The same retained reviewer resumed (`3aeb2159-deaf-49d9-9221-0f1f719d1e71`) for a three-file correction/blast-radius recheck and returned **OK, no issues found**. Other package source verdicts remained unchanged. Review is source evidence, not independent reviewer test execution; parent tests provide that separate execution evidence.

## Failed records remain failed

- Initial implementation workflow `9a085a05-e8cb-4078-8611-3173f012b968` failed in handoff-summary serialization because it emitted an undefined error field, after all six writers completed but before review dispatch. All clean committed handoffs were preserved. Parent captured refs/diffs and continued only the pending review through the same subagent protocol; no implementation replay or CLI/foreground fallback.
- Some worker default-encoding edits truncated owned files. They were disclosed, targeted clean-base UTF-8 restoration/reconstruction was performed, and affected final suites reran. Empty/truncated-test invocations were not counted as passing evidence.
- Stale loader/dependency-layout and verifier-condition fixtures failed before test execution. They were corrected to current public Pi loading/package resolution and real supported ESM imports; no legacy compatibility wrapper was introduced.
- Parent parallel gates were cancelled by a reviewer completion notification. Completed exit-zero receipts remained credited individually; unfinished calls were recorded as interrupted. Parent checked clean refs/process state before rerunning only unfinished gates.
- Original Codecks packed-consumer smoke timed out at 240 seconds and later returned Windows child status `0xC0000142`. One explicitly stated isolated parent attempt with a longer host deadline passed at the same head in **17.85 seconds**. This supplies a current passing packaging gate; it neither erases the earlier failure nor proves its root cause.
- An existing generated-runner regression was clarified as an inert fake-CLI/disposable-root test. No actual provider-backed trial, generated extension execution or real agent launch was authorized by that clarification.

Detailed failed compiler/assertion/provisioning/fixture attempts remain in owner handoffs. They are not retrospectively converted to passes.

## Remaining limits and next authority boundary

No known implementation blocker remains in the accepted scope. This is synthetic/offline/current-host and source-review evidence, not live operational effectiveness, measured context savings, full platform-matrix execution, RPC/JSON CLI wire proof, final-hook enforcement, filesystem readback of every effect, sandboxing or universal privacy/secret absence. Unknown external users of oversized legacy details may observe documented bounded summaries/omissions. Native page/selection/effect policies remain deliberately conservative.

The feature branches are ready for a separate integration/release decision. Nothing has been merged, pushed, published or installed globally. Package release versions are unchanged. Do not replay failed/uncertain user mutations based on these receipts.

Related: [implementation plan](../plans/2026-10-01-pi-structured-output-five-package-plan.md), [delivery board](2026-10-09-six-package-delivery-board.md), [research](2026-10-09-structured-output-research-report.md), [targeted council](2026-10-09-targeted-updates-council-memo.md), [constraint council](2026-10-09-legacy-constraints-council-memo.md).
