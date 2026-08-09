---
title: "Rebuild Pi OnePassword for Least-Privilege Agent Secrets"
status: "complete"
packages:
  - "pi-onepassword"
  - "pi-codecks"
tags:
  - "refactor"
  - "security"
---
# Rebuild Pi OnePassword for Least-Privilege Agent Secrets

## Decision

Replace the current guard-only `pi-onepassword` implementation with a small trusted integration layer for using 1Password references without placing resolved secrets in model-visible channels.

The rebuilt package will:

- use dedicated, least-privilege 1Password service accounts for unattended workflows;
- let trusted operation-specific integrations resolve `op://...` references internally;
- keep resolved values out of tool arguments, tool results, prompts, session history, project files, command arguments, and diagnostics;
- strip 1Password authentication credentials from generic Pi Bash subprocesses;
- expose no general-purpose model-facing secret reader.

The package will use Pi's normal trusted-extension model. It will not attempt to create an OS-level sandbox around Pi or protect secrets from arbitrary code already executing as the same operating-system user.

This plan authorizes planning and later implementation work in `pi-onepassword`; it does not authorize access to a live vault, creation or rotation of service-account tokens, publication, release, push, or version changes.

## Why the Rebuild Was Required

At the start of this work, the package prevented obvious unsafe access but provided no supported way for trusted integrations to use 1Password:

- `extensions/bash-op-guard.ts` replaces Pi's Bash tool and strips service-account, Connect, and session credentials from Bash subprocesses.
- `extensions/shared/bash-op-guard-core.ts` blocks textual `op` and `op://` references. This is useful defense in depth but is bypassable and is not an authorization boundary.
- `extensions/shared/onepassword-read.ts` resolves references through a bare `op` executable from `PATH`, accepts ambient authentication, and returns plaintext to its caller.
- `AGENT_OP_ALLOWED_VAULTS` duplicates a weaker client-side form of authorization already provided by service-account grants.

The rebuild should preserve the useful environment isolation while adding a narrow path for trusted integrations.

## 1Password Behavior Relevant to the Design

An `op://...` reference identifies a value without containing that value. The reference can safely be stored in configuration or passed to a trusted integration, subject to whether its vault, item, and field names are themselves considered sensitive metadata.

The resolution mechanism matters:

- `op read <reference>` resolves the value in the `op` subprocess and writes plaintext to stdout. A trusted extension that captures stdout receives the secret in Pi process memory even if it never enters model context.
- `op run -- <program>` resolves references and injects values directly into the child process. Prefer this when the downstream program can consume an environment variable without returning it.
- The 1Password SDK can resolve values directly inside a trusted integration. This is appropriate when the integration itself must make the downstream API request.
- The 1Password MCP server and Agentic Autofill demonstrate a stronger non-disclosure pattern: authorized operations use credentials without returning them to the agent. They are useful design precedent but are not required infrastructure for this package.

Service accounts provide the primary least-privilege boundary. Their server-side grants restrict accessible vaults, Environments, and actions, and they cannot access built-in Personal, Private, or Employee vaults. Service-account access and permissions are immutable; changing them requires replacing the service account.

Re-query the configured `1password` documentation docset before implementation, especially:

- `Package/009-secure-ai-access`
- `Package/020-mcp-server`
- `Package/026-concepts`
- `Package/032-get-started`

## Security Model

### Trusted computing base

The design trusts:

- the Pi host process;
- installed Pi extensions, including `pi-onepassword` and integrations that deliberately consume its helpers;
- the configured 1Password executable or SDK dependency;
- user-level `pi-onepassword` configuration;
- the operating-system user running Pi.

### Protected channels

The design keeps secrets out of:

- model prompts and responses;
- model-supplied tool arguments;
- normal tool results and details;
- Pi session history;
- project files and tracked configuration;
- shell command text and command arguments;
- generic Pi Bash child-process environments;
- logs, diagnostics, errors, tests, and fixtures.

### Explicit non-goals

The package does not claim to protect against:

- malicious or compromised Pi extensions running in the host process;
- arbitrary same-user process inspection, debugging, or memory access;
- deliberate bypass of the Bash command-text guard;
- direct use of separately installed personal 1Password facilities outside this package;
- a compromised operating-system account.

These limitations must be stated in public documentation. The package reduces accidental and model-mediated exposure; it is not a sandbox.

## Target Architecture

### 1. Dedicated service-account identity

Use a separate 1Password service account for each meaningful automation trust domain. Grant it only the required automation vaults and minimum actions.

For unattended workflows, the Pi host may receive `OP_SERVICE_ACCOUNT_TOKEN` through its trusted launcher or user environment. This is accepted by the trusted-extension model. The package must prevent that token and related 1Password credentials from propagating into generic Bash subprocesses.

Trusted helpers must explicitly select service-account authentication by supplying `OP_SERVICE_ACCOUNT_TOKEN` and removing conflicting Connect and session variables from the 1Password invocation environment. Authentication and vault access should otherwise follow 1Password's documented service-account behavior.

### 2. References and optional logical bindings

Operation-specific integrations may use configured `op://...` references directly. A reference is an identifier, not the secret value.

Logical aliases such as `codecks-api` may be supported when they improve usability or avoid exposing sensitive item metadata, but they are configuration convenience rather than the primary authorization boundary. The service account's server-enforced grants define maximum authority.

Model-facing tools must not accept arbitrary downstream destinations, executable paths, or operation types merely because they accept a secret reference. The tool's fixed behavior must prevent a resolved value from being redirected to an attacker-controlled destination.

### 3. Small trusted integration API

Provide narrow internal helpers for trusted package consumers:

1. A preferred `op run`-style helper that injects configured references only into a specific bounded child process.
2. An SDK or `op read` helper for integrations that must consume a value in trusted TypeScript code and immediately perform a fixed downstream operation.
3. Pure helpers for reference validation, environment sanitization, timeout handling, error normalization, and redaction.

The public model-facing surface must not include a general `onepassword_read_secret` tool. Helpers that return plaintext are internal trusted-code APIs and must be named and documented accordingly.

If the CLI is used, configure or resolve its executable through trusted user-level configuration, validate that it is an absolute path, and never let tool arguments or project configuration select the executable.

### 4. Operation-specific tools

Model-facing tools should perform complete useful operations, for example:

- verify that a configured Codecks credential authenticates successfully;
- execute a fixed read-only API operation using an internally resolved token;
- run a bounded integration process with only its required secret environment;
- report whether a configured reference can be resolved without returning its value.

Each tool must return only useful redacted results such as operation name, logical binding or safe reference label, success/failure category, downstream status class, and timing.

The first deterministic end-to-end test should use a local fake authenticated service with one fixed read-only endpoint and an inert sentinel credential. This isolates `pi-onepassword` behavior from external API, network, and account failures while proving internal credential consumption and non-disclosure.

Codecks is the preferred first real consumer because `pi-codecks` already has a demonstrated token requirement, credential-free deterministic coverage, and optional read-only account-backed tests. Treat it as a separate integration step rather than the foundation of the helper tests. Its exact ownership and request contract must be agreed with that package before implementation.

### 5. Simple approval behavior

Do not add a custom authorization-lease or broker protocol.

- Read-only operations backed by an explicitly configured service account may run unattended.
- Consequential or mutating operations use the owning tool's normal Pi confirmation policy.
- Non-interactive modes follow the owning tool's existing fail-closed rules for operations requiring confirmation.
- The service account's immutable grants remain the maximum authorization boundary.

Model intent is not authorization for mutations, but credential use does not need a second approval system when the service account and operation are already configured for unattended read-only use.

### 6. Bash defense in depth

Retain the current Bash environment sanitizer so generic child processes do not inherit:

- `OP_SERVICE_ACCOUNT_TOKEN` and suffixed variants;
- `OP_CONNECT_TOKEN`;
- `OP_SESSION` and suffixed variants.

Make credential-name matching case-insensitive on Windows.

Retain or simplify obvious `op` and `op://` blocking if it remains compatible with Pi's Bash tool and other extensions. Document it only as accidental-use prevention. Tests should demonstrate that runtime command construction can bypass lexical detection so no security claim depends on it.

## Configuration

Use a small user-level package configuration outside project files. It may contain:

- an absolute trusted `op` executable path when using the CLI;
- safe integration metadata;
- optional logical aliases mapped to `op://...` references;
- fixed operation settings such as a Codecks account name or approved API origin;
- timeouts and response-size limits.

It must not contain the service-account token. The token is supplied by the trusted launcher or user environment and sanitized from generic Bash children.

Project-local configuration may select a known integration profile or non-secret operation input, but it must not select executable paths or arbitrary downstream destinations. Because user-level configuration is part of the trusted computing base rather than an OS security boundary, documentation must not claim that it is protected from arbitrary same-user modification.

## Scope

### In scope

- Replace the ambient `onepassword-read.ts` API with deliberate trusted integration helpers.
- Support explicit service-account authentication through the SDK or trusted `op` subprocesses.
- Preserve and correct Bash credential sanitization.
- Add a local fake authenticated service for deterministic end-to-end validation.
- Add one representative real consumer integration after the helper boundary is proven.
- Add deterministic tests for non-disclosure, authentication selection, error redaction, and Bash behavior.
- Update README and `CHANGELOG.md` under `## Unreleased`.
- Provide non-destructive migration guidance for existing configuration.

### Out of scope

- A separate broker, daemon, privileged helper, or local IPC protocol.
- OS-level isolation from Pi, installed extensions, or same-user processes.
- Custom authorization leases or persistent-grant infrastructure.
- Accessing, inventorying, creating, rotating, or deleting live 1Password resources.
- Managing the user's personal desktop identity.
- A general-purpose replacement for 1Password CLI.
- A model-facing raw-secret reader.
- Release, publication, push, or version changes without separate authorization.

## Implementation Phases

### Phase 0 — Characterize the legacy behavior

1. Record the current package commit, active extension, tests, packed-file inventory, and README claims.
2. Add inert tests for lexical-guard bypass, Windows environment-name casing, ambient authentication, bare `PATH` lookup, and plaintext helper return behavior.
3. Keep all tests synthetic; do not invoke a real 1Password installation.

**Exit criteria:** the current behavior and reasons for replacement are reproducible without credentials.

**Progress (2026-08-09): complete.** Inert tests characterize lexical-guard bypass, Windows credential-name casing, ambient authentication, bare `PATH` lookup, and plaintext helper returns. `tests/phase-0-legacy-characterization.md` records the baseline package facts and packed inventory.

### Phase 1 — Choose the simplest supported transport

1. Re-query current 1Password documentation for service accounts, Environments, secret references, `op read`, `op run`, and the SDK.
2. Build small fake-backed examples for:
   - `op run` passing a referenced value to a fixed trusted child;
   - SDK or internal `op read` resolution followed immediately by a fake downstream request.
3. Supply `OP_SERVICE_ACCOUNT_TOKEN` explicitly and remove conflicting Connect and session variables from the 1Password invocation environment.
4. Choose `op run` when the downstream integration naturally consumes environment variables; use the official SDK or internal `op read` when trusted TypeScript must consume the value.

**Exit criteria:** one trusted integration transport is selected and its plaintext exposure points are documented accurately.

**Progress (2026-08-09): complete.** The package follows 1Password's documented model: least-privilege service accounts define vault authority, secret references identify values, `op run` is preferred for fixed trusted child commands, and the SDK or internal `op read` is reserved for trusted code that must consume plaintext. Credential-free tests verify the package's invocation shape, removal of conflicting Connect and session inputs, and non-secret public results without attempting to reimplement or prove 1Password internals. `tests/phase-1-transport-decision.md` records the decision and documentation sources.

### Phase 2 — Implement shared helpers

1. Define small typed contracts for reference input, trusted executable configuration, bounded child execution, internal resolution, normalized errors, and redacted results.
2. Implement service-account-only environment construction.
3. Implement cancellation, timeouts, output limits, and redaction.
4. Correct Windows case-insensitive environment sanitization.
5. Do not add broker, IPC, lease, or daemon abstractions.

**Exit criteria:** fake-backed tests prove that secrets stay out of model-visible results, logs, arguments, and generic Bash environments.

**Progress (2026-08-09): complete.** Production helpers now validate secret references, trusted executables, and fixed child contracts; construct an explicit service-account invocation environment; run bounded `op run` processes with cancellation, timeout, output limits, process-tree termination, and non-secret normalized results; and remove 1Password credentials from generic Bash case-insensitively. Deterministic tests cover invocation shape, credential and reference non-disclosure, conflicting environment removal, bounded settlement, and normal versus forced process termination. The API remains bounded if termination fails; as with ordinary process control, a deliberately detached descendant may escape the original process tree and is outside the package's guarantee.

### Phase 3 — Prove the boundary, then integrate one real consumer

1. Implement a local fake authenticated service with one fixed read-only endpoint, deterministic success and failure responses, and an inert sentinel credential.
2. Exercise the trusted helper end to end against the fake service, accepting only the reference or logical binding and minimum non-secret operation input.
3. Verify that resolution, downstream authentication, redaction, timeout, cancellation, and malformed-response handling are attributable to `pi-onepassword` rather than an external service.
4. Confirm that neither the model-facing tool nor generic Bash receives the credential.
5. After the helper boundary passes, agree with the owning package on one real read-only consumer integration.
6. Use a Codecks authentication check by default because `pi-codecks` already supports explicit read-only account-backed validation without `CODECKS_TEST_DECK`; select another consumer only if it is demonstrably smaller or safer.
7. Keep real account-backed validation optional and separately authorized.

**Exit criteria:** the deterministic fake-backed operation passes without exposing the secret, and the real-consumer contract is defined independently of those core tests.

**Progress (2026-08-09): complete.** A package-owned operation uses the production bounded `op run` helper to call one literal loopback `GET /v1/identity` endpoint through a fake `op` resolver and inert sentinel credential. It returns only category, status class, and bounded timing. Deterministic tests cover successful authentication, rejection, missing service-account configuration, malformed and oversized responses, timeout, cancellation, adversarial error content, fixed-destination enforcement, and non-disclosure through results, errors, arguments, traces, and generic Bash. Separately, `pi-codecks` now owns a no-argument read-only identity child with a fixed official API destination, method, query, credential environment name, bounded response, and exit contract; `pi-onepassword` owns reference injection, bounded execution, credential sanitization, and redacted result mapping. The trusted launcher supplies the absolute Codecks child path through user-level configuration because the packages do not yet share a released runtime dependency; that path is not model-facing. Live account validation remains optional and separately authorized.

### Phase 4 — Remove misleading legacy behavior

1. Remove or replace `extensions/shared/onepassword-read.ts`; do not preserve its ambient-identity API as public compatibility.
2. Remove `AGENT_OP_ALLOWED_VAULTS` as an authorization claim.
3. Keep the Bash sanitizer and simplify the textual guard if useful.
4. Rewrite documentation to distinguish safe references, plaintext resolution, trusted integration code, service-account grants, and the package's non-goals.
5. Provide migration guidance without reading or printing existing credentials.

**Exit criteria:** no package documentation describes lexical filtering, reference syntax, or user-level configuration as an OS security boundary.

**Progress (2026-08-09): complete.** The obsolete ambient plaintext helper and legacy allowlist authorization claim are gone. The Bash guard now blocks only obvious command text mentioning `op` or `op://` and is documented as bypassable accidental-use prevention with possible false positives. Current documentation distinguishes references from resolved plaintext, service-account grants from package checks, trusted integration code from model-facing tools, and user-level configuration from OS isolation. Migration guidance explicitly provides an integration-author recipe rather than a nonexistent drop-in raw-reader replacement, keeps legacy consumers in place until operation-specific adapters exist, and never asks users to reveal or persist credentials.

### Phase 5 — Validation and release readiness

1. Run deterministic package and extension-harness tests.
2. Add focused behavioral cases for choosing operation-specific tools and refusing to reveal credentials.
3. Run a packed-consumer test from the package manifest root.
4. Scan source, tests, fixtures, docs, configuration examples, lockfiles, and packed files for sensitive material.
5. Run `npm pack --dry-run` and review every included file.
6. Update `README.md` and `CHANGELOG.md` under `## Unreleased`; do not bump the version during implementation.
7. Perform live validation only after separate authorization identifies a dedicated test service account, exact operation, and evidence-retention policy.

**Progress (2026-08-09): complete.** The package now has deterministic unit, real-extension harness, supported-surface contract, typecheck, bounded sensitive-content scan, packed-manifest, and neutral packed-consumer tests. The consumer tarball contains nine intentional runtime, documentation, legal, and manifest files totaling 41,671 unpacked bytes; tests, fixtures, characterization records, validation scripts, lockfile, and TypeScript configuration remain repository-only. The packed smoke test installs the generated artifact offline without sibling-package paths and loads the installed Bash extension plus trusted Codecks and 1Password helpers. The Codecks owner package also passes its full tests, typecheck, packed-manifest validation, and packed-consumer smoke test. A separately authorized live run subsequently passed service-account authentication, non-disclosing reference resolution, and the fixed Codecks identity request. Provider, registry, publication, tag, release, push, and version checks remain intentionally unrun because they require separate authorization or are not part of implementation validation.

### Authorized local live-validation follow-up

The user authorized a local live authentication check and confirmed that a dedicated service account already exists. Repository-only `scripts/live-codecks-readonly-auth-check.ts` now runs the real bounded `runCodecksReadonlyAuthCheck()` path against the fixed sibling `pi-codecks` identity client. It accepts only the absolute `op` executable path, Codecks account, 1Password reference, and service-account token from the trusted process environment; emits exactly one redacted JSON result; and is excluded from the published tarball. Deterministic tests cover its real helper wiring through a fake process without network or credentials, including exact `op run -- <node> <fixed-client>` arguments, environment-only reference/token/account injection, silent npm invocation, fail-closed configuration, and output non-disclosure. Full package validation still passes.

Session `019fe841-1f60-7434-ba60-d4578e7d30e2` successfully exercised existing `pi-codecks` card search using the session's ambient authentication, but it did not invoke the new `pi-onepassword` service-account or fixed identity path and therefore is not live evidence for this change. Initial authorized attempts exposed only redacted configuration, authentication, and availability failures. To make the validation repeatable without credential-bearing command history, repository-only `scripts/live-codecks-readonly-auth-check.ps1` now locates `op` and Node, reuses process-, user-, or machine-level account/reference/service-token inputs, prompts with masked input only when values are missing, removes one matching outer pair of straight quotes from references copied from 1Password, strips conflicting Connect/session inputs, safely probes service-account authentication and reference injection, runs the fixed TypeScript launcher, emits one redacted staged report, and restores every process variable it changes. The wrapper and launcher remain excluded from the tarball, and existing user or machine environment variables do not need to be deleted.

**Live result (2026-08-09): passed.** The user ran the wrapper outside the Pi/model session with the dedicated service account. The retained redacted evidence was `status: success`, `onePasswordAuthExit: 0`, `referenceResolutionExit: 0`, and `liveResult.category/status: authenticated/success` with a bounded duration of 1,526 ms. This proves the intended local path authenticated the 1Password service account, resolved and injected the configured reference without disclosing it, and completed the fixed Codecks identity request. No credential, reference, account, executable path, child output, or vendor diagnostic was retained.

## Test Strategy

Deterministic tests must cover:

- explicit service-account authentication and failure without it;
- removal of conflicting Connect and session inputs before invoking 1Password;
- `op run` child injection without secret-bearing command text or captured output;
- fixed destination and operation enforcement;
- rejection of model-selected executable paths and unsupported operations;
- omission of tokens and resolved values from tool content, details, logs, errors, snapshots, and command arguments;
- removal of 1Password credentials from generic Bash environments;
- case-insensitive credential-name sanitization on Windows;
- timeout, cancellation, malformed response, oversized response, and adversarial error redaction;
- obvious-command guard behavior and documented lexical bypass limitations;
- clean installation and packed-consumer execution.

All fixtures use inert sentinel values and fake `op` and downstream adapters.

The current package registers only the Bash guard and exposes no model-facing secret operation or skill, so provider-backed agent behavior is not a meaningful package-local test target. Deterministic supported-surface tests instead verify that raw-secret exports are absent, references remain identifiers, missing service-account configuration fails closed, operation-specific helpers return only redacted status, and the Bash guard remains defense in depth. If a model-facing operation-specific consumer is registered later, add behavioral cases proving that an agent chooses it instead of direct `op` or raw Bash, never asks to reveal or persist the value, and reports missing service-account configuration without personal-account fallback.

## Acceptance Criteria

- [x] The package's trusted-extension threat model and non-goals are documented explicitly.
- [x] The default package exposes no general-purpose model-facing secret reader.
- [x] Unattended resolution explicitly uses a dedicated service account and does not fall back to personal authentication.
- [x] Service-account grants define the maximum accessible 1Password scope.
- [x] `op://...` references may identify configured secrets without their resolved values entering model-visible channels.
- [x] A local fake authenticated service proves end-to-end internal credential consumption and useful redacted results without network or account dependencies.
- [x] At least one real read-only consumer contract is defined separately, and its separately authorized live validation passed with redacted evidence only.
- [x] The service-account token and resolved values are absent from generic Bash child environments, tool output, session history, logs, errors, command text, and command arguments.
- [x] Windows credential-name sanitization is case-insensitive.
- [x] Any remaining command guard is documented only as accidental-use prevention.
- [x] No broker, IPC, privileged-service, or custom lease infrastructure is introduced without a separately demonstrated requirement.
- [x] Unit, extension, supported-surface contract, packed-consumer, sensitive-content, and tarball checks pass; provider-backed behavior is not applicable without a model-facing operation or skill.
- [x] The authorized live check performed only the intended read-only vault and Codecks identity operations; no credential mutation, publication, push, tag, release, or version bump occurred.

## Failure Signals

The rebuild must not ship if:

- a normal supported workflow returns a resolved secret to model context;
- a generic Bash child inherits a 1Password service-account, Connect, or session credential;
- a trusted helper invokes 1Password with conflicting Connect or session credentials alongside the selected service-account token;
- a model-facing tool can choose an arbitrary executable or downstream destination;
- secret-bearing values appear in arguments, logs, errors, tool details, tests, fixtures, or snapshots;
- documentation claims that references, lexical blocking, or user-level files provide process isolation;
- the implementation introduces a broker or authorization subsystem without a concrete requirement that the simpler trusted-extension model cannot meet;
- tests require a personal 1Password account or pass only in the parent workspace.

## Resolved Architecture Decisions

1. **Process model:** use trusted in-process extensions and bounded `op` subprocesses; do not build a broker.
2. **Secret use:** prefer `op run` for fixed trusted child commands; use the SDK or internal `op read` only when trusted code must consume the value directly.
3. **Authorization:** rely on immutable service-account grants for unattended read-only access and the owning tool's normal confirmation policy for consequential operations.
4. **Configuration:** use user-level package configuration for references and integration metadata; keep tokens in the trusted launcher environment, not files.
5. **Raw access:** expose no model-facing raw-secret tool.
6. **Bash guard:** retain environment sanitization and keep textual blocking only as defense in depth.
7. **Platforms:** keep helpers cross-platform and test Windows environment semantics explicitly; no platform-specific daemon or IPC work is required.
8. **Validation target:** use a local fake authenticated service for deterministic end-to-end proof.
9. **First real consumer:** use a fixed read-only Codecks authentication check unless consumer ownership review identifies a smaller demonstrated integration; keep live validation optional.

## Recommended Next Action

Live validation is complete. Return to the user checkpoint on whether to prepare releases or integrate the dedicated branches. Release preparation must reconcile exact source commits, final versions, changelogs, package identities, registry state, authentication, and fresh validation separately. Do not publish, push, tag, create releases, or bump versions without explicit authorization.
