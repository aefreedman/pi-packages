---
title: "Add Provider-Neutral Codecks Credential Resolution"
status: "completed"
packages:
  - "pi-codecks"
  - "pi-onepassword"
tags:
  - "feature"
  - "security"
---
# Add Provider-Neutral Codecks Credential Resolution

## Decision

Make credential resolution in `pi-codecks` provider-neutral. `pi-codecks` will own an asynchronous credential-provider boundary and will not import, depend on, or contain behavior specific to 1Password, Bitwarden, or another credential manager.

Preserve environment variables as the default compatibility provider. Users who want the current behavior may continue using:

- `CODECKS_TOKEN` or `CODECKS_API_TOKEN`;
- `CODECKS_PROFILE_<PROFILE>_TOKEN` or `CODECKS_PROFILE_<PROFILE>_API_TOKEN`;
- the existing account, profile, and API-base variables.

Users who want a credential manager may explicitly select a bounded external-helper provider. Manager-specific packages or local adapters implement the helper protocol independently. `pi-onepassword` will be the first adapter and validation consumer, not a dependency of `pi-codecks`.

This plan authorizes design and later implementation in `pi-codecks` and `pi-onepassword`. It does not authorize access to live credentials, credential mutation, publication, release, push, or version changes. Any live validation requires a separate checkpoint and must retain only redacted evidence.

## Problem

`pi-codecks` currently resolves credentials synchronously from `process.env` in `src/codecks-core.ts`. It supports direct and profile-specific token variables and deliberately rejects `TOKEN_REF` and `TOKEN_OP_REF` values because Codecks should not execute 1Password-specific logic.

The completed `pi-onepassword` rebuild proved that a dedicated service account can resolve and inject a Codecks token without returning it to the model, but the proof is a fixed identity operation rather than the credential source used by normal Codecks tools. Making routine Codecks tools import `pi-onepassword` would solve only one user's setup while coupling every Codecks installation to one credential manager.

The desired boundary is dependency inversion:

- `pi-codecks` defines what credential material it needs;
- users select how trusted host code supplies it;
- credential-manager adapters depend on a stable protocol, while Codecks does not depend on those adapters;
- model-facing Codecks tool schemas and results remain credential-free.

## Goals

- Keep existing environment-variable authentication working without requiring a new package or migration.
- Add an explicit provider selection that can support 1Password, Bitwarden, OS keychains, enterprise vaults, or local trusted adapters.
- Keep tokens out of model-supplied arguments, tool results/details, session history, command arguments, logs, diagnostics, fixtures, and tracked configuration.
- Preserve existing Codecks account/profile/API-base behavior and all current tool semantics.
- Fail closed when an explicitly selected provider is missing, malformed, unavailable, or timed out.
- Keep provider choice and helper paths in trusted launcher or user-level configuration, never model-facing tool input.
- Test normal package loading and environment authentication without any credential-manager package installed.

## Non-Goals

- Building a general-purpose secret broker, daemon, lease system, or credential-management product.
- Making `pi-codecks` understand `op://`, Bitwarden item identifiers, or another manager's reference syntax.
- Exposing a model-facing tool that retrieves or prints a credential.
- Protecting credentials from malicious installed extensions or arbitrary same-user process inspection.
- Replacing Codecks mutation confirmation or authorization policy.
- Requiring every credential manager to implement Codecks HTTP semantics.

## Target Architecture

### 1. Codecks-owned credential-provider port

Move token discovery behind an internal asynchronous contract owned by `pi-codecks`:

```ts
type CodecksCredentialRequest = Readonly<{
  account: string;
  profileKey?: string;
  signal: AbortSignal;
}>;

type CodecksCredential = Readonly<{
  token: string;
  providerId: string;
}>;

interface CodecksCredentialProvider {
  readonly id: string;
  resolve(request: CodecksCredentialRequest): Promise<CodecksCredential>;
}
```

The exact public types may change during implementation, but the boundary must remain internal trusted code. A resolved token must never be copied into model-visible tool content or details.

Separate account and API-base resolution from token resolution. Account/profile/base URL may remain synchronous and non-secret; only authenticated request paths await the selected credential provider.

### 2. Environment provider remains the default

When `CODECKS_CREDENTIAL_PROVIDER` is absent or set to `environment`, preserve current precedence:

1. profile-specific `TOKEN` or `API_TOKEN`;
2. global `CODECKS_TOKEN` or `CODECKS_API_TOKEN`.

Existing environment-only users must not need `pi-onepassword`, a helper module, or new configuration. Existing missing-account, missing-token, invalid-profile, and unsupported-reference failures must remain actionable and credential-free.

This compatibility path is intentionally less isolated: its token is ambient within the Pi process and may be inherited by generic subprocesses. Do not add Codecks-specific sanitization to `pi-onepassword`; that would couple the packages without creating a provider-neutral isolation boundary. Users who need narrower credential exposure should select an external helper.

`TOKEN_REF` and `TOKEN_OP_REF` remain unsupported by the Codecks core. A credential-manager adapter owns its own reference configuration instead of teaching `pi-codecks` manager-specific syntax.

### 3. Explicit external-helper provider

When `CODECKS_CREDENTIAL_PROVIDER=external-helper`, trusted user or launcher configuration supplies an absolute `CODECKS_CREDENTIAL_HELPER_MODULE` path. `pi-codecks` invokes that JavaScript module with the current absolute Node executable, without a shell and without model-selected arguments.

Use a small versioned protocol:

- send non-secret request metadata such as protocol version, service name, account, and optional profile over bounded stdin;
- receive exactly one bounded `{"version":1,"credential":"..."}` response over stdout;
- never place the credential in argv, inherited Codecks token variables, stderr, diagnostics, or persisted files;
- cap runtime, stdout, and stderr; discard helper stderr from public errors;
- reject extra output, malformed JSON, unsupported versions, empty credentials, oversized responses, and nonzero exits with fixed redacted categories;
- terminate the helper process tree on timeout or cancellation using the package's established bounded-process conventions.

A configured external helper is authoritative. If it fails, `pi-codecks` must not silently fall back to ambient environment credentials. Users choose the environment provider explicitly or by default when no provider is configured.

The helper path is trusted configuration, not authorization or an OS isolation boundary. It must be absolute and must never be accepted through a model-facing tool parameter. The first implementation does not discover installed packages or infer adapters. Each adapter publishes a stable package-relative helper path and its own setup guidance; users or trusted launchers resolve that path to an absolute value.

### 4. Manager-specific adapters remain separate

`pi-onepassword` may ship a non-registered `.mjs` helper implementing the neutral protocol. It can use the package's trusted service-account and reference handling, but it must not add a model-facing raw-secret operation.

Other packages can implement the same protocol using another manager. Their internal authentication variables, references, CLI invocations, SDKs, and user guidance remain outside `pi-codecks`.

The neutral helper protocol returns a credential to trusted `pi-codecks` memory because Codecks must construct its authenticated HTTPS request. This is intentionally narrower than ambient process injection but is not memory isolation. JavaScript strings cannot be reliably zeroed; implementations must keep the value short-lived and unreferenced after the request scope.

### 5. Resolution lifetime

Resolve credentials lazily once per top-level Codecks tool operation. Extend the existing `AsyncLocalStorage<OperationContext>` used by `runWithAbortSignal()` with one shared credential promise. Retries and multi-request work within that operation await the same promise; concurrent callers are naturally deduplicated.

Do not cache credentials across top-level operations or Pi sessions. This avoids TTL, invalidation, persistence, shutdown cleanup, and token-rotation ambiguity. The operation's existing `AbortSignal` bounds provider resolution, and the credential becomes unreferenced when the operation context is released.

### 6. Do not use `pi.events` for credential transport

Pi's shared event bus is fire-and-forget: `emit` does not await handlers or collect responses, handler failures are not returned to the caller, and global untyped channels introduce collision and load-order risks. It is not an authentication request/response boundary.

A future in-process provider registry could be considered if multiple packages demonstrate that subprocess helpers are inadequate. That would require a versioned host-global registry, unique provider IDs, owner-scoped cleanup, async request semantics, and duplicate-registration policy. It is not required for the first implementation.

## Configuration and Precedence

Proposed non-secret selector variables:

- `CODECKS_CREDENTIAL_PROVIDER=environment|external-helper`;
- `CODECKS_CREDENTIAL_HELPER_MODULE=<absolute .js/.mjs path>` when using the helper provider.

Existing account/profile/API-base variables remain unchanged. Existing token variables remain valid only for the environment provider.

Provider selection precedence:

1. explicit `CODECKS_CREDENTIAL_PROVIDER`;
2. `environment` when the selector is absent;
3. no automatic inference from helper paths, references, installed packages, or active Pi extensions.

This avoids surprising credential-source changes when an optional package happens to be installed.

## Implementation Phases

### Phase 0 — Characterize current credential behavior

1. Enumerate every `getConfig()` and authenticated request call site.
2. Lock current direct/profile environment precedence, error wording, profile normalization, custom API-base behavior, and no-token failure into deterministic tests.
3. Verify which generic process tools can inherit current Codecks environment variables and document environment-provider limitations accurately.
4. Measure authenticated request count per representative read-only and mutation tool without making live calls.

**Exit criteria:** current compatibility behavior and refactor boundaries are observable before changes.

**Progress (2026-08-09): complete.** Characterization tests now lock direct and profile token precedence, account/profile/API-base behavior, missing-token and invalid-profile errors, `TOKEN_REF`/`TOKEN_OP_REF` rejection, retry sharing, concurrent same-operation and distinct-operation resolution counts, and behavior outside an operation context without live network.

### Phase 1 — Introduce the provider-neutral core

1. Separate base configuration from credential resolution.
2. Add the async provider contract and environment provider.
3. Update authenticated request paths while preserving tool schemas and public results.
4. Extend the existing operation context with a lazy shared credential promise so each top-level tool operation resolves at most once.
5. Keep package loading independent of any optional adapter and add no session-level credential cache.

**Exit criteria:** all existing tests pass through the environment provider, and an isolated packed `pi-codecks` install works with no credential-manager package.

**Progress (2026-08-09): complete.** `pi-codecks` now separates non-secret base configuration from async credential resolution, preserves the environment provider as the absent-selector/default path, fails closed for unsupported selectors, and shares one lazy credential/config promise through the existing operation context with no session cache. Authenticated query, exact-read, dispatch, and upload-signing paths await the provider; URL formatting and velocity cache setup remain credential-free. Full tests, typecheck, packed-manifest validation, neutral packed smoke, and dry-run inventory pass without any adapter package. Implementation commit: `pi-codecks` `443561c`.

### Phase 2 — Add and harden the external-helper protocol

1. Implement direct bounded Node helper execution with no shell.
2. Add protocol/version validation, timeout, cancellation, output limits, process-tree termination, and redacted failures.
3. Prove explicit helper selection never falls back to environment tokens.
4. Add fake helpers for success, rejection, malformed output, oversized output, stderr disclosure attempts, timeout, cancellation, and adversarial paths.
5. Verify secrets never appear in argv, tool content/details, errors, logs, snapshots, or fixtures.

**Exit criteria:** a fake credential helper can support normal Codecks requests while all public evidence remains credential-free.

**Progress (2026-08-09): complete.** `pi-codecks` now invokes an explicitly selected absolute `.js`/`.mjs` helper with the current Node executable, no shell, no helper arguments, one bounded v1 stdin request, and one bounded credential response. The runner strips Codecks token/reference/provider variables case-insensitively, never falls back to environment tokens, propagates operation cancellation, bounds timeout/stdout/stderr, handles hostile stream and termination races, and reports only fixed credential-free errors. Deterministic tests cover success through normal requests, protocol/path/env/argv shape, no fallback, malformed/extra/oversized/empty/wrong-version output, disclosure attempts, nonzero exits, timeout/cancellation, hostile streams, process termination, operation sharing, and installed-tarball success/fail-closed behavior. Full validation passes. Implementation commit: `pi-codecks` `b3afd92`.

### Phase 3 — Adapt `pi-onepassword`

1. Implement the neutral helper module without registering it as a Pi tool.
2. Reuse explicit service-account selection, conflicting-auth removal, reference normalization, timeout/cancellation, and redaction behavior.
3. Keep the service-account token and manager reference in trusted launcher/user configuration; do not pass them through Codecks tool arguments.
4. Replace or supplement the fixed identity-only proof with normal `pi-codecks` request coverage through the neutral provider boundary.
5. Keep `pi-onepassword` usable without `pi-codecks`, and keep `pi-codecks` usable without `pi-onepassword`.

**Exit criteria:** deterministic tests prove the adapter protocol and normal Codecks request path without network or real credentials.

**Progress (2026-08-09): complete.** `pi-onepassword` now ships a stable non-registered `extensions/integrations/codecks-credential-helper.mjs` adapter with no `pi-codecks` dependency. It validates one bounded v1 request, normalizes copied references, explicitly selects service-account `op run --no-masking`, removes conflicting 1Password and ambient Codecks inputs case-insensitively, invokes a fixed current-Node child, emits one credential JSON only on success, and fails silently/nonzero under invalid input, timeout, cancellation, output limits, stream errors, and hostile lifecycle behavior. An overall abort controller bounds open stdin and stalled termination. Credential-free tests and installed-tarball smoke execute the real adapter with a fake `op`; all package validation passes. Implementation commit: `pi-onepassword` `e3f2b29`.

### Phase 4 — Documentation, packed-consumer validation, and optional live check

1. Document environment authentication as the compatibility/default path.
2. Document explicit external-helper selection and fail-closed behavior.
3. Provide adapter-author guidance that does not require Codecks internals or manager-specific changes in `pi-codecks`.
4. Test packed `pi-codecks` without adapters, with a fake helper, and with the packed/local `pi-onepassword` adapter.
5. Review `npm pack --dry-run`, sensitive-content scans, runtime dependencies, and cross-platform process behavior.
6. Request a separate checkpoint before any live account-backed validation, publication, push, release, or version bump.

**Exit criteria:** both environment and helper workflows are documented, packed, deterministic, and independently installable.

**Progress (2026-08-09): complete.** `pi-codecks` now documents default environment and explicit external-helper workflows, adapter protocol, migration, ambient-environment limitations, fail-closed behavior, and security non-goals. Its repository-only live launcher requires both exact external-helper selection and explicit `PI_CODECKS_ALLOW_LIVE_VALIDATION=1` before provider or fetch execution, uses one fixed identity query, and emits only a redacted result. The superseded fixed identity client/contract is removed. `pi-onepassword` documents and ships the stable adapter path, migrates its PowerShell wrapper to the normal `pi-codecks` provider/request path with process-only case-sensitive restoration, and removes the old fixed identity orchestrator and fixtures. A neutral tarball-only composition smoke installs both generated packages without local links, runs installed production Codecks/provider and 1Password adapter bytes through inert fake `op` and fetch, and proves success plus fail-closed behavior. Both package suites, typechecks, sensitive-content checks, manifests, independent packed smokes, composition smoke, dry-run inventories, PowerShell parser/behavior tests, and diff checks pass. Implementation commits: `pi-codecks` `7020eca`; `pi-onepassword` `9995cba`.

During Phase 4 implementation, a direct repository launcher invocation occurred before its authorization gates were added and inherited an ambient environment credential, resulting in one unintended successful read-only identity request. No credential, account data, response body, or diagnostic was displayed. The launcher was immediately changed to require exact external-helper selection plus an explicit live-validation acknowledgement before any helper or fetch call; deterministic tests prove ambient tokens cannot bypass either gate. No subsequent live/default request was made.

A later user-authorized normal-tool test in Pi session `019fe99d-42c1-70f4-8e23-404928a68780` reached the new provider but returned the fixed unavailable-helper error. A wrapper rerun with a freshly prompted service-account token returned only `not_authenticated`, revealing that the outer PowerShell boundary had discarded the inner launcher's already-safe category and bounded duration. The launchers now validate and preserve only the exact allow-listed category/status/duration schema, clamp duration to 60 seconds, and retain fixed invalid-configuration defaults for absent, malformed, multiline, or expanded output. Tests prove unavailable and malformed outcomes remain redacted. Diagnostic commits: `pi-codecks` `0dd84b3`; `pi-onepassword` `ce47a41`. The next user rerun safely narrowed the outcome to `malformed_response`, proving helper/reference execution and a successful HTTP response while leaving account/token pairing versus identity-shape interpretation unresolved. Multiline ad hoc PowerShell overrides caused parser errors, so the reusable wrapper now provides `-PromptForCodecksAccount`, `-PromptForReference`, and `-PromptForServiceAccountToken` switches for one-command masked overrides with tested restoration (`pi-onepassword` `333d5e9`). The forced-input rerun again returned `malformed_response`, showing that the live classifier still conflated an explicit empty authenticated identity with a structurally malformed response. The Codecks launcher now maps only a structurally valid `_root.loggedInUser` value of `null`, `undefined`, or literal `""` to `authentication_rejected`; missing roots/relations, whitespace, malformed values, and unresolved nonempty identities remain `malformed_response`. The PowerShell boundary preserves this existing allow-listed category without protocol expansion. Classification commits: `pi-codecks` `de89440`; `pi-onepassword` `14e3e8e`. The next forced-input rerun returned `authentication_rejected` in 2,223 ms. This confirms that the provider, helper process, 1Password service-account authentication, secret-reference resolution, fixed child, request transport, and Codecks HTTP path all completed; the fixed logged-in-user identity read did not authenticate for the entered account. The remaining ambiguity is whether the resolved Codecks credential/account pair is invalid or that credential can perform ordinary reads without a logged-in-user identity. To test the actual target path rather than infer from the identity probe, `pi-onepassword` now provides source-only `scripts/start-pi-codecks-external-helper.ps1`: it prompts for the three values, validates the sibling development `pi-codecks` package, and starts a regular interactive `pi --extension <absolute-package-path>` process with the explicit external-helper environment and no secret argv. This loads the local package for that run only without global/project installation or settings mutation, then restores the invoking process exactly. Deterministic fake-process tests cover exact argument boundaries, fully qualified override rejection, package-manifest validation before prompts, sanitization, quote normalization, Windows/POSIX restoration, exit propagation, and no live acknowledgement (`pi-onepassword` `bbf2839`). A normal `codecks_card_get` rerun in child Pi session `019febc7-4411-733a-95f2-08bb42d60768` loaded the local development package and returned the ordinary credential-free `not_found` result for the requested card. The user then confirmed that the card exists in the entered account and is accessible through the environment provider, invalidating the apparent helper-path success. The root cause was 1Password CLI's default `op run` stdout masking: the fixed child serialized the injected token into the private protocol, but the real CLI replaced it with its masking placeholder while the simplistic fake `op` returned the inert token unchanged. The adapter now invokes documented `op run --no-masking -- <fixed current-Node child>` so plaintext is available only on its bounded private stdout channel to trusted `pi-codecks`; no secret enters argv, stderr, diagnostics, or model-visible output. Unit, packed, and neutral composition fakes now mask by default and prove the exact flag/order is required to preserve the inert credential (`pi-onepassword` `1d5108c`). Terra's intermediate review found no remaining must-fix issue. The user then confirmed that the corrected normal `codecks_card_get` path works. No card body, credential, account, reference, identity, masking placeholder, or vendor diagnostic was retained as validation evidence.

## Test Strategy

Deterministic tests must cover:

- unchanged direct and profile-specific environment precedence;
- explicit `environment` selection and absent-selector compatibility;
- explicit helper selection with no ambient-token fallback;
- absolute helper-module validation and no shell execution;
- one protocol request and one bounded response;
- timeout, cancellation, malformed output, extra output, nonzero exit, and size limits;
- exactly one lazy provider resolution per top-level operation, including concurrent and multi-request paths, with no cross-operation retention;
- credential omission from args, public results/details, errors, logs, snapshots, and fixtures;
- normal Codecks read and mutation policy behavior after async credential resolution;
- packed `pi-codecks` operation without `pi-onepassword` installed;
- packed adapter composition without local sibling imports or links.

All credential-shaped fixtures must be inert sentinels. No deterministic test may require a personal account, service account, network call, or installed credential-manager CLI.

## Failure Signals

Do not ship if:

- installing or loading `pi-codecks` requires `pi-onepassword` or another manager package;
- existing environment-only setups stop working without explicit migration;
- selecting a helper silently falls back to an ambient token;
- the model can choose a provider, helper path, secret reference, or credential value through tool arguments;
- a credential appears in command arguments, public output, details, diagnostics, logs, session history, tests, or packed examples;
- helper execution uses a shell or accepts arbitrary arguments;
- malformed or unavailable optional adapters prevent core package loading;
- credentials are cached across top-level operations or retained after the operation context is released;
- documentation claims process isolation from trusted extensions or same-user inspection.

## Resolved Decisions

1. **Resolution lifetime:** resolve lazily once per top-level tool operation through the existing async operation context. Share one promise across retries and multi-request work; do not add a session cache, TTL, persistence, or cross-operation retention.
2. **Helper distribution:** require an explicit absolute `.js` or `.mjs` helper path for the first version. Adapters publish stable package-relative paths and setup guidance. Do not auto-discover installed packages or teach `pi-codecks` package-manager layouts.
3. **Environment exposure:** preserve environment authentication as the default compatibility path and document its ambient-process limitations. Do not add Codecks-specific environment sanitization to `pi-onepassword`; users seeking narrower exposure select the external helper.
4. **Protocol metadata:** version 1 returns only `{"version":1,"credential":"..."}`. Do not add expiry, refresh hints, leases, automatic re-resolution, or automatic 401 retries. A later version may add metadata only after a demonstrated provider requirement.

## Acceptance Criteria

- [x] `pi-codecks` has no runtime or package dependency on `pi-onepassword` or another credential manager.
- [x] Existing direct and profile-specific environment credentials remain the default compatible path.
- [x] Users may explicitly select an external helper, and helper failure never falls back to environment credentials.
- [x] Provider/helper/reference configuration is absent from model-facing tool schemas.
- [x] Normal Codecks tools resolve credentials only inside trusted code.
- [x] Tokens remain absent from command arguments, tool output/details, sessions, logs, errors, fixtures, and tracked configuration.
- [x] `pi-codecks` loads and passes packed-consumer tests without any adapter installed.
- [x] A fake external helper proves success and all bounded failure modes without credentials or network.
- [x] A separate `pi-onepassword` adapter composes through the neutral protocol without introducing a reverse dependency.
- [x] Environment and external-helper workflows have accurate migration and security documentation.
- [x] Live access is limited to the disclosed accidental read-only identity request and later separately authorized validation; no publication, push, release, or version bump occurred.

The earlier bounded Sol review preceded discovery of the real CLI masking defect. A final tightly bounded Sol review of `pi-onepassword` `bbf2839..1d5108c` found no must-fix security or correctness issues in the corrected CLI ordering, private bounded transport, argument/output constraints, fail-closed lifecycle, or masking-faithful tests. Its only finding was the plan's stale pending-retest state, corrected here after the user's successful normal-tool confirmation. The review ran no tests, builds, packaging, network calls, live credential operations, or session inspection.

## Recommended Next Action

Request a user checkpoint before verified local fast-forward integration of the completed `pi-codecks` and `pi-onepassword` feature branches and this coordination branch. Preserve the feature branches. Do not publish, push, tag, release, or bump versions without separate authorization.
