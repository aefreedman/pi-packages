---
title: Deterministic Provider Arbitration Spike
type: research
status: completed
completed: 2026-07-25
workspace: pi-packages
related_plan: docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md
prototype: docs/research/prototypes/pi-provider-arbitration-spike.mjs
---
# Deterministic Provider Arbitration Spike

## Question

How should an exclusive capability such as version-control workflow selection choose among independently installed providers without depending on registration order, detector completion order, package priority, or Git/Plastic-specific logic in `pi-workflow`?

The contract must cover no providers, incompatible providers, no match, one match, nested matches, equal ties, explicit invocation/project overrides, detector failure, hybrid Git/Plastic workspaces, and operations spanning multiple workspace roots.

## Decision

Use a capability-specific **exclusive workspace-provider arbiter** in `@aefree/pi-workflow/contracts`. Do not place selection semantics in the generic capability-registry kernel.

For implicit selection:

1. Resolve and canonicalize the operation target once for this arbitration call.
2. Read a fresh compatible-provider snapshot from the session-scoped registry.
3. Run every compatible detector independently and concurrently under one bounded arbiter deadline.
4. Normalize thrown exceptions, timeout, and invalid results into structured detector issues.
5. If any detector is indeterminate, return `indeterminate`; do not execute a provider-specific read or mutation.
6. If all detectors report `no_match`, return `no_match`.
7. If exactly one provider matches, select it.
8. If several providers match, select the provider whose canonical workspace root is the nearest/deepest enclosing root of the target.
9. If multiple best candidates have equal root depth, return `ambiguous` and execute none.

Never break ties with provider priority, confidence, registration order, completion order, package name, or lexicographic provider ID. Provider IDs may sort diagnostics only.

For explicit selection:

1. Invocation override takes precedence over project override.
2. Run only the named compatible provider's detector.
3. Select it only when it positively claims the target.
4. Reject missing, incompatible, non-applicable, failed, timed-out, or invalid overridden providers.
5. Never silently fall back to another provider after an override is rejected.

An override expresses provider choice, not authorization. It cannot widen paths, permit an unrequested mutation, bypass provider preflight, or suppress normal operation safety checks.

## Scope

This policy applies to provider kinds that require exactly one workspace owner, initially `kind: "vcs"`. It is not the selection policy for additive providers such as independent validators, artifact profiles, or evidence collectors.

## Critical Distinction: Applicability Is Not Readiness

A detector answers only:

> Does this provider own the target, and what is its nearest enclosing workspace root?

It does not answer whether every provider command is currently operational.

For example, `.plastic/plastic.workspace` can establish that Plastic owns `/repo/game` even when `cm` is missing, unauthenticated, or temporarily failing. The arbiter must still select Plastic over an enclosing Git root. A later Plastic preflight or operation may return `executable_missing` or another readiness failure, but the workflow must not fall back to Git and risk operating on the wrong repository.

Likewise, Git detection should support `.git` directories, `.git` files used by worktrees, and enclosing repositories without requiring command readiness to define ownership. Providers may use bounded CLI evidence when local markers are insufficient, but CLI failure is not interchangeable with verified `no_match`.

This distinction resolves an inconsistency in current guidance:

- `pi-compound-game-dev/references/_shared/vcs-detection.md` treats successful `cm status` as Plastic detection and otherwise checks only a local `.git` directory.
- `pi-compound-game-dev/agents/research/cg-vcs-history-analyzer.md` uses `cm status`, then worktree-aware `git rev-parse --show-toplevel`, and chooses the closest root when both appear active.
- `pi-plastic/src/plastic-workspace.ts` already provides the stronger ownership primitive for Plastic: canonical nearest-marker discovery with `found`, `not_found`, and `unavailable` outcomes.

The extracted provider contract should use ownership detection and leave operational readiness to the selected provider.

## Contract

### Provider record

```ts
interface ExclusiveWorkspaceProvider {
  id: string; // Stable capability ID, e.g. "vcs.git" or "vcs.plastic"
  kind: "vcs";
  contractVersion: 1;
  detect(request: DetectionRequest): Promise<DetectionResult>;
  resources: readonly PackageResourceRef[];
}

interface DetectionRequest {
  targetPath: string;       // Absolute canonical operation target
  context: ExecutionContext; // Fresh execution context
  signal: AbortSignal;      // Owned by the arbiter deadline
}

type DetectionEvidence = {
  kind: "workspace_marker" | "bounded_command" | "project_config";
};
```

Package name and version come from registry provenance rather than provider-authored fields.

### Detector result

```ts
type DetectionResult =
  | {
      outcome: "match";
      workspaceRoot: string; // Canonical nearest enclosing root
      evidence: readonly DetectionEvidence[];
    }
  | { outcome: "no_match" }
  | {
      outcome: "unavailable" | "error";
      code: string;
      retryable: boolean;
    };
```

Expected environmental failures should be returned structurally. Public results carry a constrained machine code and retryability, not raw CLI/error text. Human summaries and remediation come from trusted contract-owned mappings. The arbiter converts thrown exceptions, timeouts, and malformed results into generic issues with outcomes `error`, `timeout`, or `invalid_result` without propagating unsanitized exception messages.

Detectors must be:

- read-only;
- target-scoped;
- bounded and cancellable through the one arbiter-owned deadline signal shared by all implicit detectors;
- free of ambient-cwd assumptions;
- deterministic for one canonical target and filesystem state;
- responsible for returning their nearest enclosing workspace root;
- explicit about `no_match` versus inability to determine ownership.

### Arbitration request

```ts
interface ArbitrationRequest {
  targetPath: string;
  operation: "read" | "mutate";
  invocationOverride?: string;
  projectOverride?: string;
  detectorTimeoutMs: number;
}
```

`operation` is retained for provenance and downstream safety policy. It does not make an incomplete provider decision valid for reads.

### Arbitration outcomes

```ts
type ArbitrationResult =
  | {
      outcome: "selected";
      basis: "override" | "sole_match" | "nearest_workspace";
      targetPath: string;
      candidate: RankedCandidate;
      overrideSource?: "invocation" | "project";
    }
  | { outcome: "no_providers"; targetPath: string }
  | { outcome: "incompatible_only"; targetPath: string; incompatible: ProviderCatalogEntry[] }
  | { outcome: "no_match"; targetPath: string }
  | {
      outcome: "ambiguous";
      targetPath: string;
      tiedCandidates: readonly RankedCandidate[];
      allCandidates: readonly RankedCandidate[];
    }
  | {
      outcome: "indeterminate";
      targetPath: string;
      candidates: readonly RankedCandidate[];
      issues: readonly DetectorIssue[];
    }
  | {
      outcome: "override_rejected";
      reason:
        | "invalid_override_id"
        | "override_missing"
        | "override_incompatible"
        | "override_not_applicable"
        | "override_detector_failed";
      providerId?: string; // Omitted when the supplied override ID is invalid
      overrideSource: "invocation" | "project";
    }
  | {
      outcome: "registry_invalid";
      reason: "duplicate_provider_id";
      providerIds: readonly string[];
    };
```

Only `selected` authorizes provider-specific execution. All other outcomes permit only explicitly provider-neutral local behavior and diagnostics.

## Ranking and Path Rules

- Preserve both the user-supplied logical target and canonical target in execution provenance.
- Arbitrate using the canonical target.
- Require every matched root to be absolute, canonical, and an ancestor of or equal to the target.
- Reject non-containing roots as `invalid_result`; do not merely rank them last.
- Rank by root depth/ancestor distance. The deepest root wins.
- Equal best depth is ambiguous even if candidate roots differ.
- Sort candidate and issue arrays by stable provider ID only to make diagnostics and tests reproducible.
- Never cache selection across tool/workflow invocations or reload.
- Resolve again immediately before a mutation.
- If constrained operation scope forbids canonical-path escape, reject the escaped target before provider arbitration.

The canonicalization implementation must handle Windows drive-letter case, UNC paths, junctions, symlinks, Git worktree `.git` files, and unavailable paths. Those are path-contract fixtures, not reasons to weaken arbitration.

## Hybrid and Nested Workspaces

Given:

```text
/repo                 Git root
/repo/game            Plastic root
/repo/game/Assets/x   target
```

The Git candidate comes from `pi-workflow`'s small built-in root detector, not a `pi-git` package. The Plastic candidate comes from the specialized provider. Plastic wins because `/repo/game` is nearer to this operation's target. A separate operation under `/repo/docs` selects ordinary Git when Plastic reports `no_match`, even in the same Pi session.

The same rule handles:

- Git child inside a Plastic parent;
- nested Git repositories;
- nested Plastic workspaces;
- future workspace providers without hard-coded VCS priority.

Each provider returns only its nearest root. The arbiter compares one normalized candidate per provider.

## Detector Failure Policy

A detector failure is not `no_match`. Without an override, any issue makes the result `indeterminate`, even if another provider matched, because the failed provider might own an equal or nearer root.

This research intentionally rejects provisional provider-specific reads. Read-only VCS commands against the wrong root can still produce misleading history/status, expose unrelated repository data, or lead later workflow decisions toward an unsafe mutation. Provider-neutral filesystem search may continue if its own contract permits it, but output must disclose that VCS ownership was unresolved.

A successful explicit override is complete without running unrelated detectors. The named provider must still positively match the target. This gives users a deterministic recovery path when another detector is broken without silently guessing.

## Operation and Multi-Target Scope

Registry state is session-scoped, but selection is operation-scoped. Never infer a persistent active VCS from the Pi session's startup cwd. Every VCS-sensitive step supplies or derives its target and arbitrates freshly, allowing one workflow to use Git in a coordination root and Plastic in a nested Unity workspace.

Arbitrate every canonical target independently. One atomic VCS operation is permitted only when all targets select the same provider ID and canonical workspace root.

Otherwise return:

- `multi_target_unresolved` if any target is not selected;
- `cross_workspace` if selected targets differ by provider or root.

Do not split one requested atomic mutation across providers implicitly. A higher-level workflow may explicitly divide its work into separately authorized target-scoped operations and coordinate their results.

## Override Semantics

Override precedence is:

```text
invocation override > project override > implicit arbitration
```

The arbitration contract receives the effective inputs but does not define storage. Requirements for the eventual configuration design:

- invocation overrides apply only to the current request;
- override IDs must match the capability-owned stable-ID grammar before lookup or diagnostics; invalid raw values are never reflected;
- project overrides identify their source file and configuration root in provenance;
- no override is stored in registry state;
- reload does not convert an invocation override into session state;
- project configuration is provider-choice policy, not mutation authorization;
- provider IDs are stable capability IDs, not npm package names.

A project override may deliberately select an enclosing provider over a nearer provider when both positively match. This is the explicit escape hatch; implicit selection always uses nearest root.

## Diagnostics and Provenance

Human-readable output should be derived from one versioned structured result. Record:

- logical and canonical target;
- operation class;
- registry and workflow contract versions;
- candidate provider ID, owner package/version, root, and contract-allowlisted evidence kind;
- selected basis;
- validated override ID, source, and configuration source when applicable;
- incompatible catalog entries;
- detector issue code, stage, timeout/error classification, and retryability;
- final execution gate;
- safe remediation and remaining uncertainty.

Do not include raw CLI output, detector-supplied evidence paths/details, credentials, server selectors, environment variables, invalid raw override values, or unsanitized exception payloads. Public evidence is rebuilt from a capability-owned allowlist rather than copied structurally from providers. Provider ID sorting is presentation normalization, not selection.

## Prototype

`docs/research/prototypes/pi-provider-arbitration-spike.mjs` implements a pure fixture arbiter with fake providers and no Pi dependency.

It verifies 36 scenario assertions including:

- no providers and deterministic multi-entry incompatible-only catalogs;
- all `no_match` and sole match;
- Git-parent/Plastic-child nearest-root selection;
- target outside the child workspace;
- equal-root ambiguity;
- reverse registration and detector-completion order;
- invocation override precedence;
- invalid/non-reflected, missing, incompatible, non-applicable, and failed overrides;
- one match plus detector failure;
- one shared deadline signal, observable detector cancellation/resource cleanup, and timeout classification;
- thrown errors, malformed discriminated-union fields/evidence, non-containing roots, filesystem-root containment, and duplicate provider IDs;
- allowlisted public evidence with detector-supplied sensitive path details discarded;
- ownership selection followed by selected-provider preflight failure with zero enclosing-provider fallback calls;
- same-workspace atomic operations, rejected cross-workspace atomic operations, and operation-scoped routing between a Git coordination root and nested Plastic workspace.

Observed output:

```json
{
  "ok": true,
  "cases": 36,
  "hybridSelection": "vcs.plastic:/repo/game",
  "equalRootTie": [
    "vcs.git",
    "vcs.plastic"
  ],
  "detectorFailure": "indeterminate",
  "operationScopedRouting": [
    "vcs.git",
    "vcs.plastic"
  ],
  "ownershipBeforeReadiness": "vcs.plastic",
  "multiTarget": "cross_workspace"
}
```

Run with:

```bash
node docs/research/prototypes/pi-provider-arbitration-spike.mjs
```

## Required Implementation Tests

The extracted contract package must add table-driven tests for:

| Case | Expected outcome |
|---|---|
| No registered providers | `no_providers` |
| Only incompatible versions | `incompatible_only` |
| All compatible detectors report no match | `no_match` |
| One match | `selected/sole_match` |
| Git parent plus Plastic child | `selected/nearest_workspace` for child target |
| Target outside nested child | enclosing provider selected |
| Equal best root depth | `ambiguous` |
| Match plus any detector issue | `indeterminate` |
| Detector timeout/throw/malformed root | structured issue, no execution |
| Valid invocation override | `selected/override` |
| Invocation and project override | invocation wins |
| Invalid/missing/incompatible/nonmatching override | `override_rejected`, raw invalid value omitted, no fallback |
| Valid override while another detector is broken | selected; unrelated detector not run |
| Reverse registration/completion order | semantically identical result |
| Two targets, same provider/root | combined selection allowed |
| Two targets crossing provider/root | `cross_workspace` |
| Same session: Git coordination target then nested Plastic target | each operation selects from its explicit target; startup cwd does not pin VCS |
| Reload or changed target | fresh target resolution and detection |
| Symlink/junction alias | same canonical decision and disclosed logical path |
| Detector evidence with sensitive path detail | only allowlisted kind enters public result |
| Plastic marker with missing `cm` | Plastic ownership selected; readiness fails later with zero Git fallback calls |

Packed Pi integration tests must cover ordinary Git-only, Plastic-only, Git coordination root with nested Plastic workspace, no-VCS, missing specialized provider package, incompatible provider version, duplicate provider ID, both extension load orders, reload, and JSON/human diagnostic parity.

## Consequences

Benefits:

- deterministic behavior independent of package/load timing;
- no Git/Plastic priority hard-coded in orchestration;
- safe handling of nested and hybrid workspaces;
- explicit recovery through validated overrides;
- clear separation of ownership, readiness, and operation authorization;
- stable machine-readable diagnostics.

Costs:

- every exclusive provider needs a strong nearest-root detector;
- any unresolved implicit detector blocks provider-specific reads as well as writes;
- canonical path handling needs substantial cross-platform fixtures;
- workflows spanning roots require explicit decomposition.

These costs are preferable to silently selecting the wrong VCS backend.

## Evidence

- `docs/plans/2026-07-25-refactor-game-dev-modular-package-decomposition-plan.md` — requires execution-time provider snapshots, exactly one active VCS provider, deterministic ambiguity handling, and structured diagnostics.
- `docs/research/2026-07-25-pi-registry-ownership-lifecycle-spike.md` — establishes session-scoped registry ownership, fresh execution context, contract-version catalogs, and immutable snapshots.
- `pi-compound-game-dev/references/_shared/vcs-detection.md` — current Plastic-first shell policy and Git-parent/Plastic-child rationale.
- `pi-compound-game-dev/references/_shared/repo-research-efficiency.md` — current marker/CLI fast-pass policy.
- `pi-compound-game-dev/agents/research/cg-vcs-history-analyzer.md` — current closest-root behavior and ambiguity block for history analysis.
- `pi-plastic/src/plastic-workspace.ts` — canonical nearest Plastic workspace discovery and typed unavailable/not-found distinction.
- `pi-plastic/tests/plastic-workspace.test.ts` — nested Plastic marker and Git-only fixtures.
- `docs/research/prototypes/pi-provider-arbitration-spike.mjs` — executable arbitration fixture.
