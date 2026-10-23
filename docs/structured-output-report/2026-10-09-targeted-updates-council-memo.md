---
title: "Council: balanced Codecks and Plastic structured-output updates"
status: recommendation
tags:
  - council
  - structured-output
  - codemode
packages:
  - pi-codecks
  - pi-plastic
---
# Council: balanced targeted updates

## Question and scope

What is the smallest worthwhile update to Codecks and Plastic that improves correctness, clarity, consistency and correct use of Pi architecture, without spending time on marginal optimizations?

User priorities: fix actual implementation problems; investigate codemode guidance without presuming agent misuse; defer low-value optimization and revisit it only when evidence warrants it.

This memo is advice, not implementation, dependency-update, live-operation or release authorization. The [research report](2026-10-09-structured-output-research-report.md) supplies the broader evidence and limitations. The council independently inspected relevant current source, package guidance and installed Pi architecture documentation. No tests or live operations were run.

## Outcome

**Converged after one pass:** two advisors completed; four action agreements; no material recommendation-changing disputes remain. The two-pass cap was not exhausted because another round would add ceremony rather than evidence.

Recommend one bounded maintenance slice across the two independent repositories:

1. Restore useful bounded Plastic status presentation.
2. Prevent Codecks from clipping published reusable identities into substitutes.
3. Align Codecks validation with latest stable Pi.
4. Correct nearby stale/inconsistent contract documentation; add guidance only where a concrete gap remains.

Do not make this a codemode optimization or architecture project.

## Fix now

### Plastic: direct-call content

`pi-plastic/src/pi/status-output.ts:133–149` computes requested presentation but returns count summaries in model-facing content, retaining presentation only in `details.rawResult`. This is a direct-consumer problem independent of token savings.

Return useful text/JSON presentation with paths/statuses/moved paths, applicable standard merge hints, uncertainty and omission disclosure. Keep the DTO separate. Establish a bounded content policy; do not blindly expose all legacy raw output or reintroduce unsupported identities that the structured projection deliberately withheld.

Acceptance: synthetic offline direct-content tests for standard/machine/XML, requested text/JSON, moved paths, merge hints, omitted rows and byte bounds. Keep existing status/host tests for DTO parity, native errors, hooks and transcript behavior. Run from `pi-plastic/` without live backend operations.

### Codecks: exact published identities

Get/search use generic string clipping for identity-bearing fields (`pi-codecks/src/card-get-output.ts`, `src/card-search-output.ts`, `src/contracts/common.ts`). This conflicts with the no-substitute-reference promise. Batch already protects oversized identities, but its unrestricted recursive key-name scan is **not** the ideal implementation to copy.

Use narrowly enumerated or schema/path-aware identity checks on data actually admitted to the public projection. Include published nested relation identities, get error candidates and `suggestedCardRef`. Do not reject an entire result because of harmless unknown transport fields or rows outside projection limits. Preserve malformed-type, absent/null and descriptive-text behavior; oversized admitted identities should fail explicitly through the existing contract-error path instead of becoming different references.

Acceptance: exact-bound and oversized identity fixtures; nested/error/reference cases; descriptive clipping still works; ignored fields and non-emitted rows do not create new failures; existing get/search/batch receipt semantics remain consistent. No universal projector redesign or broad batch refactor is required unless focused evidence proves it necessary.

### Codecks: validation baseline

Development dependencies select Pi 1.0.0 and selected host receipts hard-code that label; research found installed/latest Pi 1.1.0. This is required validation maintenance under workspace policy, not evidence of incompatibility.

Recheck latest stable at implementation time, align dependencies/lockfiles and affected fixtures, derive reported runtime labels from the loaded runtime, and run the existing affected projector/host suites. No package release-version bump. Preserve direct/codemode/non-codemode consumers, `ok:false` versus rejected promises, single execution, hooks, final-event serialization and transcript-boundary regressions.

## Clarify now, without duplicating guidance

The council rejected the premise that selective-consumption examples are missing:

- `pi-plastic/docs/2026-10-06-safety-and-receipts.md`, “Read a native result,” already selects changed paths and emits completeness.
- `pi-codecks/references/codecks/card-get-output.md` already selects card reference/effort and checks `ok`; it separately documents native rejection, hooks and no replay.
- Both `skills/using-codecks/SKILL.md` and `skills/using-plastic/SKILL.md` route readers toward structured-contract guidance.

Parent source checks also confirmed actionable documentation inconsistencies: `card-search-output.md:3` still says all remaining tools stay legacy despite the completed domain rollout; get/search clipping guidance needs to distinguish descriptive text from reusable identities. Correct those nearby statements alongside the implementation. Update runtime-specific claims only against the runtime actually validated.

A short skill pointer or native-return/error clarification is reasonable **if inspection establishes a remaining gap**. Do not duplicate complete references or enlarge every tool description by default.

Preserve Pi ownership:

- Native schema-declared calls return the DTO directly in codemode, not an MCP-style wrapper.
- `ctx.executeTool` returns an outcome wrapper; it is a different consumer API.
- Useful ordinary `content` remains necessary; structured data is not automatically model context.
- Structured failures can resolve as `ok:false`; no-DTO failures can reject.
- Foreign hooks may alter/remove DTOs. Do not bypass them, restore redacted data or duplicate DTOs into `details` to repair persistence.
- Mutation uncertainty never grants replay permission.

## Defer or reject

- **Forced filtering:** printing a small whole result can be sensible. The sampled scripts do not establish agent misunderstanding.
- **Benchmarks, telemetry and more session studies:** potentially useful later, but unnecessary to fix these source-confirmed defects.
- **New behavioral-eval infrastructure or exhaustive runtime matrices:** existing focused offline and actual-host fixtures supply the needed acceptance seams.
- **Tool-discovery migration, package-specific orchestration wrappers or universal schemas:** Pi already owns discovery/native execution; no demonstrated gap justifies changing that architecture.
- **Broader package rollout in this slice:** four smaller active repositories remain separate work. The local historical skill-evals checkout was removed; its active tools remain owned by package-development.

## Accepted and rejected feedback

Accepted both advisors' narrow correctness fixes, current-runtime validation maintenance, published-location-only identity guards and minimal adjacent documentation corrections. Accepted the caution that bounded content must not expose unsafe/unadmitted values.

Refined the earlier suggestion to copy batch identity protection: reuse the policy, not its unrestricted recursive scan. Refined the earlier guidance investigation: correct demonstrated contradictions first; existing examples are substantial, so more examples are conditional rather than assumed necessary.

Rejected interpreting whole-response printing as incorrect usage or evidence that instructions are missing. Rejected expanding this decision into optimization, discovery or framework work.

## Owner decisions and change conditions

The next owner decision is whether to authorize this bounded implementation scope. A writer handoff is not implied by council completion. Presentation budgets and exact public identity locations should be recorded during focused implementation, without unrequested transport or schema expansion.

Confidence is high in the source-backed scope recommendation, lower in operational impact: no council tests were executed, historical usage is incomplete, and latest-stable status must be rechecked. More work becomes justified by a reproducible current consumer failure despite existing guidance, evidence that another verified host path already supplies the missing content, a documented identity admission exception, or a small fixture-backed comparison showing worthwhile selective-emission savings. None is presently established.

## Council provenance

No executable `council-*` profiles were available, so the skill-prescribed fallbacks were used:

| Advisor | Context | Run |
|---|---|---|
| `oracle` | Explicit fork; context-aware, inherited conversation | `a3d2731f-12f2-4882-8ce1-df3dfa2f22a8` |
| `reviewer` | Profile/runtime default, not explicitly overridden; known mode not independently asserted | `2809af2d-afd5-4fef-8cd4-edd66807c0e0` |

Workflow: `7d5ace5d-cc12-49e0-9829-6178fb827504`. One independent pass, structured reports, two-pass cap, no cross-examination needed. Advisor artifacts remain retention-managed; this memo is the durable synthesis. Advisors stayed read-only. Findings are recommendations, not release authority or freshly executed runtime proof.
