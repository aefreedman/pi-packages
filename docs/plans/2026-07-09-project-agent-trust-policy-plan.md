---
title: "Project-Agent Trust Policy Improvement Plan"
status: "done"
packages:
  - "pi-subagents"
tags:
  - "feature"
---
# Project-Agent Trust Policy Improvement Plan

## Objective

Replace `pi-subagents`' repeated per-invocation project-agent confirmation with a trust-aware policy that:

- honors Pi's existing project-trust decision
- does not re-prompt for trusted projects or already approved project agents in the same session
- keeps a real guard for repository-controlled agent prompts that Pi has not trusted
- fails closed when an untrusted project agent is requested without interactive UI
- distinguishes project-agent trust from model/tool permissions and from user-global agents

## Implementation Status

- [x] Exposed canonical project roots from agent discovery.
- [x] Added a session-scoped, single-flight trust gate with source metadata.
- [x] Integrated `ctx.isProjectTrusted()` before every child execution path.
- [x] Made untrusted non-interactive execution fail closed.
- [x] Updated `pi-subagents` and Compound guidance/changelogs.
- [x] Added policy, concurrency, source-origin, and nested-root tests.
- [x] Passed package tests, extension bundling, pack dry-runs, diff checks, and secret scans.

## Current Behavior and Evidence

The current gate lives in `pi-subagents/extensions/index.ts:887-963`:

- `confirmProjectAgents` defaults to `true`
- any selected agent classified as `project` prompts when UI is available
- the gate does not call `ctx.isProjectTrusted()`
- approval is not cached, so repeated invocations can prompt repeatedly
- when UI is unavailable, the confirmation block is skipped and execution proceeds

Pi already exposes `ctx.isProjectTrusted()` (`docs/extensions.md`, `ExtensionContext`) and stores canonical project trust decisions. Pi's security documentation makes two important distinctions:

1. Project trust controls loading project-local resources; it is not a sandbox.
2. `.pi/agents/` and `.pi/subagents.json` are `pi-subagents` conventions, not currently listed among Pi core's trust-triggering project resources.

Therefore, simply deleting the package gate or relying only on `ctx.isProjectTrusted()` would leave direct project-agent definitions without a fallback trust decision in projects that contain no other Pi-protected resource.

## Proposed Policy

Apply this matrix only when at least one requested agent resolves to a project source (`project-local`, `project-config-path`, or `project-package`). User-local and user-package agents continue without this gate.

| Pi project trusted | UI available | Session decision | `confirmProjectAgents` | Result |
|---|---:|---|---:|---|
| yes | any | any | any | Allow without an extra prompt |
| no | yes | approved | any | Allow without another prompt |
| no | yes | denied | any | Deny without another prompt |
| no | yes | none | true/unset | Prompt once for this canonical project root, then cache the decision for the session |
| no | yes | none | false | Deny with remediation; do not treat a model-supplied flag as trust authorization |
| no | no | any/none | any | Deny unless Pi reports the project trusted, with guidance to restart using saved trust or `--approve` |

### Compatibility Decision

Keep `confirmProjectAgents` for one compatibility cycle, but redefine it as **whether interactive fallback confirmation is permitted for an otherwise untrusted project**:

- `true` or unset: permit one interactive confirmation per project/session
- `false`: do not prompt; deny untrusted project-agent execution

It must no longer act as a model-call bypass for untrusted project content. Update its tool description and documentation, and record the semantic hardening in the changelog.

## Scope

### In scope

- trust-aware execution gating in `pi-subagents`
- session-scoped approval/denial caching
- fail-closed non-interactive behavior
- canonical project-root identification in discovery details
- source-aware prompt/reporting text
- package and Compound workflow documentation updates
- focused unit and extension-level tests

### Out of scope

- treating project trust as a filesystem/process sandbox
- changing Pi core's list of trust-triggering resources
- persisting a second package-owned trust database
- automatically editing `~/.pi/agent/trust.json`
- resolving package-agent registry lifecycle cleanup; retain that as a separate follow-up
- changing agent tool permissions or model-selection policy

## Implementation Plan

### 1. Expose the canonical project root from discovery

Update `pi-subagents/agents.ts`:

- expose the nearest project `.pi` root (the parent of `.pi`) in `AgentDiscoveryResult`
- canonicalize it with the existing realpath/case-normalization helpers
- preserve `null` when no project root exists
- keep current source-detail classification and precedence unchanged

This gives the trust cache a stable key and avoids keying decisions to arbitrary nested `cwd` values.

### 2. Extract a testable trust gate

Create a small module such as `pi-subagents/project-agent-trust.ts` containing:

- policy input/result types
- a pure policy evaluator for the matrix above
- a session-scoped decision cache keyed by canonical project root
- a single-flight map so concurrent requests cannot open duplicate confirmation dialogs
- helpers that summarize requested project agents by name, source detail, package, and source path

Suggested decisions:

- `allow-pi-trusted`
- `allow-session-approved`
- `confirm-required`
- `deny-session`
- `deny-noninteractive`
- `deny-confirmation-disabled`

Keep UI rendering outside the pure evaluator so policy tests do not depend on TUI components.

### 3. Replace the inline confirmation block

Update `pi-subagents/extensions/index.ts`:

1. Discover and resolve the requested agents as today.
2. Determine whether any selected agent is project-scoped.
3. Call the trust gate before launching any child process or creating delegation prompt files.
4. Pass `ctx.isProjectTrusted()`, `ctx.hasUI`, the canonical project root, and the compatibility flag.
5. If confirmation is required, show one prompt listing the project root and selected project-agent origins.
6. Cache both approval and denial for the current extension/session instance.
7. Return a structured error result for denial, including safe remediation:
   - trust the project and restart
   - use Pi's explicit `--approve` for a non-interactive run
   - install/use a user-scoped agent when project control is not desired
8. Preserve project-agent confirmation details in result metadata for diagnostics.

Do not prompt for user-scoped agents even when the caller uses `agentScope: "both"`.

### 4. Handle project-package agents without redundant prompts

Use the same source-aware gate rather than a blanket special case:

- when Pi reports the project trusted, project-package agents run without another prompt
- an untrusted or ambiguously classified project-package agent still receives the once-per-session fallback gate
- include package name and registration source in the prompt so the user can distinguish package agents from `.pi/agents` files

Do not assume every `project-package` classification proves current Pi trust because registry entries can be stale or a local package path can be classified from workspace containment. The separate registry-lifecycle follow-up remains necessary.

### 5. Make non-interactive behavior fail closed

Add an explicit pre-launch error when project agents are requested and:

- Pi does not report project trust, and
- no interactive confirmation can run

The current `ctx.hasUI` check must no longer mean "skip the guard." Document that `--approve`/saved Pi trust is the supported unattended path.

### 6. Update documentation and Compound guidance

Update:

- `pi-subagents/README.md`
- `pi-subagents/EXPLAINER.md`
- `pi-subagents/skills/using-subagents/SKILL.md`
- `pi-compound-game-dev/references/_shared/subagent-execution-profiles.md`
- Compound planning/review/resolution references that currently say to keep project-agent confirmation enabled

New guidance should say:

- use `agentScope: "both"` when project agents are intended
- rely on automatic Pi trust when the project is trusted
- leave fallback confirmation enabled for direct untrusted project-agent definitions
- do not set `confirmProjectAgents: false` as a trust bypass
- expect at most one fallback decision per project/session

### 7. Changelog and release handling

During implementation, both `0.5.0` release commits became present on `origin/main`. The trust-policy changes therefore remain under `## Unreleased` without rewriting the pushed release sections or bumping versions prematurely.

- describe the behavior as trust integration and non-interactive hardening, not sandboxing
- retain unrelated concurrent Unreleased work
- choose one later SemVer target only when the next release is explicitly prepared
- rerun package safety and packed-file review before that release

## Test Plan

### Pure policy tests

Add a table-driven test suite covering:

- user-only requests bypass the project gate
- trusted project agents allow without prompting
- untrusted interactive requests prompt once
- session approval suppresses subsequent prompts
- session denial suppresses subsequent prompts and execution
- `confirmProjectAgents: false` denies rather than bypasses untrusted content
- untrusted non-interactive requests fail closed
- mixed user/project requests apply the project gate
- project-package agents include package/source metadata

### Concurrency and path tests

- simultaneous requests for one project share one confirmation promise
- nested working directories resolve to one canonical project cache key
- separate project roots receive separate decisions
- path case and symlink variants do not create duplicate decisions where platform APIs permit canonicalization

### Extension integration tests

Using a mocked extension/tool context or extracted preflight helper, verify:

- `ctx.isProjectTrusted()` is consulted
- denial occurs before `spawn()`/temp prompt creation
- approval allows the existing single, parallel, and chain paths
- parallel requests containing several project agents produce one prompt
- structured denial details contain project root, requested origins, reason, and remediation

### Regression validation

- existing agent discovery, precedence, model/thinking, output-contract, child-process, and rendering tests remain green
- extension bundle validation passes
- `npm pack --dry-run` contains the new module/tests/docs and no private artifacts
- secret scan and `git diff --check` pass

## Acceptance Criteria

- Trusted projects never receive the package's redundant project-agent confirmation.
- An untrusted project receives at most one fallback confirmation decision per Pi session.
- Untrusted project agents cannot run silently in non-interactive mode.
- `confirmProjectAgents: false` cannot be used by a model/tool call to bypass project trust.
- User-scoped agents remain unaffected.
- Project-package prompts, when required, identify their package origin.
- No child process starts before the trust gate returns an allow decision.
- Documentation clearly distinguishes Pi project trust, package fallback confirmation, and the absence of a sandbox.

## Risks and Mitigations

- **`.pi/agents` alone may not activate Pi core trust:** retain the package-owned once-per-session fallback prompt.
- **Behavior change for callers using `confirmProjectAgents: false`:** document it as a security hardening and provide Pi trust/`--approve` remediation.
- **Stale package-agent registrations:** do not infer trust solely from `project-package`; handle registry cleanup separately.
- **Repeated or concurrent UI prompts:** canonical session cache plus single-flight confirmation.
- **False sense of sandboxing:** use "input trust" language consistently and cite Pi's security model.
- **Release-history churn:** implement before pushing the prepared `0.5.0` commits and amend that release target once.
