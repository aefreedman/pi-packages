---
title: "Codecks modular refactor before structured-output expansion"
status: complete
tags:
  - pi-codecks
  - architecture
  - refactor
  - parallel-delivery
packages:
  - pi-codecks
---
# Codecks modular refactor before structured-output expansion

## Decision and sequencing

Refactor the package's internal layout first, then resume the [Codecks structured-output rollout](2026-09-29-pi-0.99-followup-plan.md). The completed `card_get` and `card_search` contracts stay intact; further tool-contract migrations are paused until the refactor passes its acceptance gate.

This document records the requested plan and order of work. It does not itself launch workers or authorize tracker mutations, pushes, publication, version changes, installed-package updates, or cross-package implementation. Safety Rails and native discovery migration remain separate plans.

## Completion and acceptance

The refactor is complete and parent-accepted at `ea9ce1b059c18ac228c06ecadd0651d8cdb96f3e`. On subsequent explicit user authorization, `pi-codecks/main` was fast-forwarded to that exact validated commit; `refactor/modular-codecks-core` remains preserved at the same HEAD. The package checkout was clean after integration. Six atomic refactor/integration commits sit above the original accepted baseline (`3e59ea8`):

| Commit | Delivery |
| --- | --- |
| `aa510b6` | Canonical shared runtime/contracts/helpers and Pi composition foundation |
| `134b1bd` | Canonical entity operations/definitions and source removal |
| `7298b22` | Canonical conversation operations/definitions and source removal |
| `f305a58` | Canonical card read/write/bulk operations/definitions and source removal |
| `dcafd37` | Canonical report operations/definitions and source removal |
| `ea9ce1b` | Final facade/catalog, raw metadata owner, architecture tests/docs and pack validation |

`src/codecks-core.ts` is now a 51-line established-export/test-hook facade rather than a roughly 14,000-line implementation. `index.ts` is 219 lines of lifecycle/profile/discovery/registration composition. Domain operations and metadata live under `src/tools/{cards,entities,conversations,reports}`; raw fallback has an explicit owner. Runtime state, cohesive cross-domain helpers, neutral output primitives and Pi adaptation have canonical separate owners. The accepted registration order, 47 core tool definitions, two existing native structured contracts, legacy interfaces and schemas remain unchanged. The package-facing ownership guide is `pi-codecks/docs/architecture.md`.

### Final independent evidence

Parent reran all seven acceptance gates against exact clean HEAD `ea9ce1b` on Node 24.13.0 and latest-stable package-local Pi 0.99.2:

- `npm run typecheck` and the complete `npm run test:unit` suite passed, including foundation, four domain extraction and modular-architecture tests.
- Standalone actual Pi/codemode host passed: 21 scripted turns, 42 local provider calls, 27 fake Codecks fetches and zero real transports.
- Actual Pi lifecycle smoke passed startup/new/fork and seven settled tool turns with no network.
- Dry-run pack, manifest validation and isolated packed-consumer smoke passed. The manifest includes 84 intentional public files and every runtime source module; no sibling checkout is required.
- Accepted-base-to-final whitespace check passed and the package remained clean at the same HEAD.

Full parent execution logs are local-only under `archive/codecks-modular-refactor-parent-final/`. The final integrator also reported passing exact-head gates, 438 unchanged original declaration bodies (the remaining `__test` is recomposed from canonical owners), and unchanged independent metadata/output-schema hashes. Text correspondence is supplementary evidence, not compiler-API AST proof.

One fresh source-only reviewer independently examined the exact diff and resolved a 66-module/335-edge local import graph, reporting no missing local imports, cycles, duplicate runtime state, facade/domain backdoors or concrete P0/P1/P2 findings. Verdict: **OK with notes**, with test execution explicitly left to the parent. Reviewer run `86de67ae-22d6-44c0-adc1-11a8cff31485` initially failed required file-only report delivery despite saving its structured verdict. Parent rendered that exact saved summary into the missing managed report, then revived the same reviewer solely to verify/finalize delivery; recovery run `bc52f3c9-adf2-450c-bfba-5cf5ca11beb9` completed with the unchanged verdict. This was not a second review or an execution-mode fallback. Original workflow failure records remain preserved, not relabeled successful.

### Handoff and limits

The refactor prerequisite is satisfied. The structured-output rollout is ready to resume with batch retrieval next; this delivery adds no further structured tool contracts and does not itself start that work. Safe future parallel delivery now has exclusive domain ownership, frozen shared runtime/interfaces and a sole composition integrator.

No live Codecks tests were needed, despite authorization to use the Test deck if necessary. No live writes, paid-provider tests, optional Safety Rails tests, package version changes, pushes, releases or globally installed consumer updates occurred. The later authorized fast-forward into `main` changed only local branch integration, not the accepted tree or validation evidence. Managed domain worktrees/handoffs remain retained; no destructive cleanup was performed. Review/import correspondence was textual and covered literal module dependencies rather than arbitrary computed imports. These evidence limits do not hide a known acceptance blocker.

## Baseline and problem

The user authorized local integration before refactoring. `pi-codecks/main` was fast-forwarded to `3e59ea8120a899c032146607f902768f13bccf20`, and the clean branch `refactor/modular-codecks-core` was created from that accepted baseline. Both feature branches remain preserved. At branch allocation no refactor implementation had started; completed delivery and evidence are recorded above. No push, release, version bump or installed-package update occurred.

At the inspected rollout HEAD `3e59ea8120a899c032146607f902768f13bccf20`, `src/codecks-core.ts` is approximately 14,000 lines and contains credentials, transport, pacing, operation state, query/normalization helpers, presentation, and nearly all domain operations. `index.ts` holds a large tool-configuration table plus registration and lifecycle composition.

Some concerns are already separate: external credential helpers, 1Password handling, profile sessions, response bounds, renderers, tool loading, velocity calculations, and the two structured-output projections. Preserve these established owners rather than duplicating them. Search currently imports shared projection/error vocabulary from `card-get-output.ts`; that infrastructure needs a neutral home.

The main problem is coupled ownership, not file size alone. Updating unrelated tool families still requires edits to the same core and registration files, making parallel workers conflict and encouraging incidental changes to shared safety behavior.

## Execution topology

The user requested completion of this plan. This is multi-seam work: shared runtime/composition must settle before independently owned domain extractions. Delivery uses one asynchronous workflow, a sequential foundation writer, two isolated domain writers per wave, a sole integration owner between waves, and one fresh read-only final reviewer. The parent owns acceptance and reruns final gates.

| Lane | Repository / starting ref | Exclusive claim | Isolation / authority | Next gate and handoff |
| --- | --- | --- | --- | --- |
| Foundation | `pi-codecks`, `refactor/modular-codecks-core` at `3e59ea8` | Shared runtime/contracts, internal helper boundaries and Pi composition seams; preserve domain bodies | Sole writer in package checkout; local atomic commits only | Verified baseline and foundation; managed ownership/interface report with bounded domain packets |
| Entities | Same repository, verified foundation ref | Entity modules, local definitions and tests | Managed worktree allocated before mutation; no edits to frozen shared files | Focused characterization/typecheck; durable captured patch and integration instructions |
| Conversations | Same repository, verified foundation ref | Conversation modules, local definitions and tests | Separate managed worktree; no edits to frozen shared files | Focused characterization/typecheck; durable captured patch and integration instructions |
| Cards | Same repository, verified first-wave integration ref | Card read/write/bulk modules, local definitions and tests | Managed worktree in second bounded wave | Focused characterization/typecheck; durable captured patch and integration instructions |
| Reports | Same repository, verified first-wave integration ref | Report/cache entry points and local definitions/tests | Separate managed worktree in second bounded wave | Focused artifact/provenance characterization; durable captured patch and integration instructions |
| Integration | Package checkout, latest verified ref | Apply exact owned patches, core facade, shared registry, manifest/harness wiring, changelog and final architecture documentation | Sole checkout writer after all wave children settle; no non-fast-forward/cross-lane merge | `git apply --check` before applying each captured patch; atomic integration commits, combined validation and managed report |
| Review | Integrated package tree | Read-only architecture/correctness/evidence review | Fresh context, no source edits | Evidence-backed findings and final verdict; parent dispositions any findings |

Execution began under workflow `83d77c09-2fad-4e4d-af38-30e8216a4d3a`, mission `a39983d0-5e22-4a42-8acd-90d35570629c`. That workflow failed after the successful foundation handoff because its evidence helper emitted an undefined optional `outputPathMapping` field, which the workflow JSON boundary rejected. No domain lane had launched. Parent verified the failed receipt, saved structured result and clean package HEAD `aa510b6`, then corrected optional-field serialization and launched same-protocol continuation `96c04eba-136f-4bbc-817d-4659e68180d8` on the same mission. The continuation consumes the completed foundation result without rerunning its worker; all remaining children stay within one coordinated workflow. Parent npm registry checks confirmed both Pi validation packages at latest stable `0.99.2` before launch; existing pins match. The initial package checkout was clean at `3e59ea8`.

Foundation checkpoint: worker `f9b722b9-5f1b-438b-9838-d5adba8410c9` reported all seven baseline gates passing at `3e59ea8`. The parent accepted the proposed shared-runtime/composition boundary through supervisor request `8d2fb497-8933-47bc-a390-89ebb75a9f21`, conditional on canonical singleton state, cohesive cross-domain helpers, frozen dependency interfaces before lane allocation, transitional-only central metadata, explicit final owners for raw wrappers/identity validation, and preserved test behavior. This is a boundary approval and worker-reported baseline, not final independent acceptance.

Foundation delivery: `aa510b68b086dcc9914a423be11d40bc6f0ebc89` establishes neutral output primitives, canonical runtime/context/pacing/credential owners, cohesive cross-domain helpers, raw tool ownership and Pi composition seams. The worker reported all seven foundation gates passing, preserved baseline metadata/output-schema hashes and source correspondence, and supplied four exclusive domain packets. Parent inspection confirmed the managed handoff, canonical context ownership, transitional catalog and characterization coverage; domain allocation can proceed. Remaining core/domain bodies and central metadata are deliberately transitional and must disappear during integration. The optional TypeScript compiler-API inspection failure and codemode structured-output wrapper limitation were handled within the same worker protocol, with no installs or source behavior changes.

Managed worktree paths and base commits are recorded in workflow handoffs before each isolated worker mutates files. Applying captured lane patches into the owned package branch is the integration method; it does not authorize merging or deleting foreign branches. Infrastructure/setup failure stops the workflow without changing execution protocol. The parent does not concurrently edit the package checkout while a writer owns it.

First-wave delivery: entity and conversation extraction handoffs were applied as checked owned patches, then integrated in commits `134b1bd3f52f58cfc33037339592b82fc4595250` and `7298b22eb63cb9e63530ae68a91858d6bce12c05`. The integrator reported all seven combined gates passing, retained baseline schema/metadata hashes and unchanged foundation interfaces, and removed the original domain bodies/metadata rather than retaining duplicates. Parent read all three managed handoffs and confirmed the clean checkout at `7298b22`. Cards/reports are the second bounded isolated wave; final acceptance and independent review remain pending.

Second-wave fixture checkpoint: cards worker `542e6db1-9589-400a-9199-51e97631cada` reported Windows ESM rejection of an absolute `C:` module specifier in its generated temporary test. Parent approved `pathToFileURL(...).href` conversion within the same owned test/tsx protocol, preserving the partial owned files and requiring full focused revalidation. This is a fixture correction, not a production behavior or dependency change.

## Goals

- Separate shared runtime infrastructure, domain operations, output contracts, and Pi adaptation.
- Keep related operation logic, input metadata, output projection and tests within a clear domain boundary.
- Make `index.ts` a small composition/lifecycle entry point and `codecks-core.ts` a thin facade for existing exports.
- Establish stable, narrow interfaces so independent domain workers can extend structured contracts without changing shared infrastructure.
- Preserve all externally observable behavior during extraction. Smaller files are useful only when dependency direction and ownership improve.

## Non-goals

- No new structured-output contracts beyond the completed card-get/search implementations during this refactor.
- No new tracker operations, API/SDK migration, authentication redesign, discovery migration, concurrency increase, retry policy, or security-extension coupling.
- No new public package subpath API or broad dependency-injection/framework rewrite.
- No gratuitous moves or renaming of already cohesive modules, documentation, skills, or tests.
- No older-Pi compatibility layer. Preserving the package's existing core interface is distinct from supporting older Pi versions.

## Proposed ownership map

Names are provisional; dependency mapping should determine the smallest useful extraction. Do not create empty files or a file per trivial helper merely to match this tree.

```text
index.ts                         # Extension composition and lifecycle
src/
  runtime/
    credentials.ts               # Credential configuration/cache coordination
    transport.ts                 # HTTP, pacing, bounded responses, retry policy
    operation-context.ts         # Abort/profile/workspace/request accounting
  contracts/
    common.ts                    # Bounded projection and common error vocabulary
  tools/
    cards/
      reads.ts
      writes.ts
      bulk.ts
      schemas.ts
      outputs.ts
    entities/                    # Decks, milestones, Runs, users
      reads.ts
      writes.ts
      schemas.ts
      outputs.ts
    conversations/
      reads.ts
      writes.ts
      schemas.ts
      outputs.ts
    reports/
      tools.ts
      schemas.ts
      outputs.ts
  pi/
    register-tools.ts             # Shared Pi execution/result adapter
    tool-catalog.ts               # Composition of domain-owned definitions
  codecks-core.ts                 # Existing export facade, no business logic
```

Keep bounded transport and credential-provider implementations in their existing modules when appropriate. Domain normalization, query selection, and presentation helpers should live with their actual owners; shared helpers belong in a neutral module only when real callers justify sharing.

Raw query/dispatch fallback and diagnostics need explicit owners after dependency inspection, not an accidental catch-all module. Keep their behavior and availability unchanged.

### Dependency direction

- Shared contracts must not import a particular tool's output module.
- Runtime modules must not import domain tools, Pi registration, or the facade.
- Domains use narrow runtime/query/helper interfaces, not the facade as a backdoor to other domains.
- Cross-domain collaboration must be explicit. Extract genuinely shared entity resolution/card query helpers before launching dependent domain lanes; do not duplicate them in every lane.
- Pi adaptation composes domain definitions and structured-output adapters. Domain operations must not own extension lifecycle or security hooks.
- The facade re-exports established names; runtime and domain modules must not import it. This avoids circular imports and duplicate initialization.

## Invariants that must survive

1. **Shared process-level controls:** one request-rate gate, server cooldown and account-scan queue for the extension runtime. Moving imports must not create a limiter/cache per domain or per tool.
2. **Operation isolation:** abort signal, selected credential profile, workspace root, progress callbacks, request counts and queue measurements retain operation-scoped semantics. Nested calls must neither leak nor lose context.
3. **Credential behavior:** provider selection, caching/generation invalidation, error classification, ORG/PERSONAL restrictions and task/session restoration remain unchanged. No credentials or private configuration enter output contracts.
4. **Request semantics:** physical requests, pacing, bounded-response handling, allowed read retries and non-idempotent write uncertainty remain unchanged. Refactoring is not permission to dispatch more requests or replay a write.
5. **Domain safety:** exact target/payload validation, forbidden operations, bulk preview fingerprints, per-record outcomes, hand drift/readback checks and conversation lifecycle restrictions remain intact.
6. **Observation semantics:** missing/null/false/zero distinctions, valid references, scan completeness and source counts versus emitted samples remain intact.
7. **Existing interfaces:** tool names, parameters, activation/ownership behavior, core exports, text/json presentations, renderers, native status, receipts and the two public structured schemas retain their contracts.
8. **Artifacts:** only actual caller-authorized artifacts are created; paths, containment, atomic writes and provenance are unchanged.
9. **Lifecycle and packaging:** no import-time dispatch or duplicate tool registration. Public-reference registration/unregistration and reload behavior remain correct. Default tests and consumers do not require sibling checkouts.

## Delivery stages

### 1. Baseline and dependency map — sequential

- Confirm current branch/HEAD and clean package state before allocation. Expected starting point is `refactor/modular-codecks-core` at `3e59ea8`, matching accepted `main`; stop if concurrent work has changed the intended base.
- Use the prepared package-local refactor branch; leave pilot and rollout branches preserved. Use atomic commits, not a squash of behavioral changes into extraction.
- Inventory exports, domain helpers, shared mutable state, import-time side effects, tests that rely on internal hooks, and registration metadata.
- Record an explicit source-to-owner map, dependency interfaces and reserved shared files. Prove baseline typecheck, full offline suite, actual Pi/codemode host behavior, lifecycle smoke and pack checks from the package manifest root.
- Target latest stable Pi; verify the selected runtime. Historical Pi 0.99.2 evidence is not permission to leave a stale validation pin. Any required tooling maintenance stays isolated from source moves.

**Gate:** baseline evidence and ownership map accepted; shared state has one identified owner and every planned lane has a bounded edit surface.

### 2. Shared seams and composition — sequential foundation owner

- Extract operation context and shared runtime state with unchanged lifetime/initialization behavior.
- Extract shared projection/error definitions from card-get into a neutral contract module while preserving both existing schema contracts.
- Extract reusable entity/query helpers only where the dependency map demonstrates need. Publish internal interface signatures for the domain lanes.
- Establish a domain-definition composition seam for Pi registration, so domain input/output additions do not require every worker to edit `index.ts`.
- Preserve existing core exports through the facade as moves occur. Avoid circular imports, wrappers that change outcomes, or text parsing to reconstruct native payloads.
- Add targeted characterization tests for newly exposed seams and shared-state identity. Keep changes mechanical; unexpected behavior fixes must be separately diagnosed and committed.

**Gate:** existing baseline tests pass after foundation extraction; interfaces and shared files are frozen for the next wave. Foundation failures block dependent workers.

### 3. Domain extraction — bounded parallel waves

Only launch parallel writers after stage 2. Each worker gets a distinct worktree based on the same verified foundation and an explicit edit allowlist.

| Owner | Exclusive scope | Key characterization |
| --- | --- | --- |
| Cards | Card reads, writes, bulk operations and their local helpers/definitions | Partial scans, valid observations, preview/apply identity and uncertain outcomes |
| Entities | Deck/milestone/Run/user operations and local helpers/definitions | Target resolution, description updates and observed metadata |
| Conversations | Thread/inbox reads, lifecycle writes and diagnostics | Turn-taking heuristics, author restrictions and mutually exclusive/open-thread rules |
| Reports | Report/cache entry points and local definitions, reusing existing velocity modules | Numerical/provenance equivalence, path containment and atomic artifact writes |

These are logical owners, not a mandate to launch four workers at once. Start with a bounded wave of two independent domains; widen only if the foundation and integration evidence justify it and the operator agrees. Split the large cards lane into read/write/bulk waves if needed, with no concurrent ownership of shared card helpers.

Domain workers extract existing behavior only. They do not add the pending structured schemas during this stage. If an interface is insufficient, report the required change to the foundation/integration owner rather than editing frozen runtime code, importing the monolith, or duplicating helpers.

Reserve `index.ts`, the core facade, registration composition, package manifest/lockfile, shared runtime/contracts, shared host harness, and changelog for the integrator. Domain-local tests stay with their lane. Shared registry/facade additions are handed off as bounded declarations for integrator application.

**Gate per lane:** exact diff and atomic commit evidence, export/import map, focused passing characterization, unchanged behavior claims with source support, and documented residual coupling.

### 4. Integration and acceptance — one owner

- Integrate only verified package-local fast-forward-compatible results, or apply owned lane changes using an explicitly agreed integration method. Conflicting/non-fast-forward merges need separate authorization; do not resolve them by silently overriding another lane.
- Ensure final composition includes each existing tool exactly once, including optional diagnostics and aliases, with unchanged activation/ownership behavior.
- Remove extracted business logic from the facade, dead helpers and accidental duplicate state. Do not leave two implementations behind as a permanent fallback.
- Run combined validation against the actual final tree, not only isolated lane results. Inspect packed contents for newly missing modules, accidental private assets and sibling-layout assumptions.
- Use one bounded independent architecture/correctness review if authorized. Ask for a checkpoint before a second specialist or broad review. Review focuses on dependency direction, shared-state lifetime and preserved contracts, not stylistic file-size targets.
- Record final commits, execution evidence, limitations, and a stable ownership map. No push, release, version bump or installed-package update is implied.

**Gate:** accept the refactor before reactivating the structured-output rollout.

## Validation and failure signals

| Evidence | Passing condition | Failure signal |
| --- | --- | --- |
| Typecheck/import graph | All moved modules resolve; domains do not import the facade; no newly circular dependencies | Missing exports, cycle-dependent initialization or duplicate runtime instances |
| Registration characterization | Same tools, parameter schemas, loading mode, ownership and lifecycle behavior | Missing/duplicate tools, changed default activation or incomplete unregister/reload |
| Transport/context characterization | Unchanged request counts/pacing; cross-domain operations share controls and isolate operation context | Extra requests, limiter duplication, credential/profile leakage or broken cancellation |
| Domain regression suite | Existing safety, observation, preview and uncertainty tests pass without weakened assertions | Text/status/count changes, fabricated defaults, lost fingerprints or replayed writes |
| Actual Pi/codemode host | Standalone card-get/search contracts and direct/nested receipts remain correct | Loader-dependent failures, text-only success masking native failure or schema drift |
| Lifecycle smoke | Exact package resources load and restore correctly in the actual host | Duplicate registration, stale lifecycle state or changed ownership |
| Pack manifest/smoke | All runtime modules are included and consumers need no sibling checkout/private environment | Missing moved files, unexpected packed assets or installation-layout coupling |

Use synthetic offline credentials, fake transport, and a local scripted provider. No live tracker operations or paid provider trials are required. Existing source-oriented tests may need import-path updates; do not replace behavioral checks with snapshots of file names merely to make the suite pass.

Timeout, missing evidence, unexplained test divergence or shared-state uncertainty blocks integration. Preserve partial diffs and report the smallest next decision; do not switch execution protocols or repair unrelated behavior silently.

## Definition of done and structured-output handoff

- Core and extension entry points are composition/facade modules, not owners of domain business logic.
- Each domain has a clear owner and can add an input/output contract plus local tests without modifying another domain or shared runtime.
- Shared state and helpers have one canonical implementation; dependency direction is documented and acyclic.
- Existing behavior and both delivered structured contracts pass the final combined validation.
- Publish/install checks include every moved runtime dependency and exclude private material.
- The structured-output plan is updated with the refactor evidence and resumed ordering. Batch retrieval remains the next functional contract candidate, but it runs against the accepted domain boundaries.

Future parallel structured-output workers may own separate domains. The integrator continues to own registration composition, shared contracts, manifest changes and combined tests; development parallelism never increases live API concurrency.

## Related plans

- [Structured domain-tool output and Codecks rollout](2026-09-29-pi-0.99-followup-plan.md)
- [Codecks SDK/API improvements](2026-09-28-pi-codecks-sdk-api-improvements-plan.md) — broader API work stays separate
- [Native discovery migration](261013-tool-search-update/2026-09-29-pi-native-discovery-plan.md) — activation behavior is preserved here
- [Safety Rails structured-output follow-up](2026-09-30-pi-safety-rails-structured-output-plan.md) — no implementation dependency
