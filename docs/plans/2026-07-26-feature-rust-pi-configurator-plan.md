---
title: "Rust Pi Configurator"
status: "done"
packages: []
tags:
  - "feature"
---
# Rust Pi Configurator

## Goal

Build `pi-configurator` as an independent Rust application that safely switches project-local Pi settings between known package configurations.

This is a catalog-driven settings configurator for the maintained `@aefree/pi-*` packages. It is not a general package manager, remote package discovery service, build system, or artifact installer.

The operator chooses:

1. a structured package profile;
2. required and optional packages;
3. **Safe (Git)** or **Dev (Local)** as the default source mode; and
4. optional per-package Git/local overrides.

The configurator checks dependencies, incompatible packages, inherited global state, and resource ownership; previews the exact managed settings change; and atomically updates `.pi/settings.json` after confirmation. Active Pi sessions load changed package configuration after `/reload`; Pi remains responsible for fetching configured Git packages.

## Product Boundary

### In scope

- A standalone Rust binary with Ratatui and headless commands.
- A built-in catalog covering the maintained `@aefree/pi-*` packages.
- Bundled and user-authored structured package profiles.
- Known Git source strings stored in the catalog and copied into Pi settings without online lookup.
- Machine-local absolute path bindings for development repositories.
- Safe/Git, Dev/Local, and mixed per-package source selections.
- Global and project settings inspection using characterized Pi precedence and filter semantics.
- Dependency, prerequisite, replacement, conflict, and compatibility checks.
- Prevention of simultaneous old/new Compound Game Dev alias ownership.
- Deterministic preview, exact-byte stale-write protection, backup, atomic settings replacement, verification, guarded rollback, and bounded recovery.
- Windows and macOS path/configuration support.

### Explicitly out of scope

- Online npm or Git discovery.
- `npm view`, `git ls-remote`, cloning, fetching, downloading, packing, installing, or building packages.
- Remote metadata caches, SRI checks, remote commit verification, or authenticated cache provenance.
- Immutable package generations, artifact hydration, archive extraction, or package lockfiles.
- Running package scripts or package-controlled commands.
- Source-content fingerprints as an apply authorization requirement.
- Arbitrary third-party packages or dynamic package catalogs.
- Global Pi settings mutation.
- Package publication, Git pushes, or release management.
- Automatic Pi launch, trust-file mutation, or AI-provider access.
- npm source selection in the initial implementation. The catalog may reserve an optional npm field for a later schema version or compatible extension.

## Core Safety Invariants

The reduced scope must still preserve these properties:

- Only cataloged packages may be managed.
- Profiles and local source files reject unknown fields and unknown package IDs.
- Unrelated project settings and unmanaged package entries retain their meaning and order.
- Global settings are read-only evidence.
- A local source is usable only when its configured physical path exists and its `package.json` name matches the catalog package ID.
- A Git source is copied only from the reviewed built-in catalog; no user value is treated as a remote source command or URL to resolve.
- Plan/preview performs no writes, builds, installs, package scripts, provider calls, or network access.
- Apply requires explicit mutation confirmation, rechecks the exact settings preimage, writes a backup, and verifies the exact postimage.
- Rollback never overwrites foreign settings bytes.
- Shareable output redacts absolute local paths and unrelated settings values.

“Safe (Git)” means the cataloged remote configuration rather than a local development checkout. It does not claim that a mutable remote branch was cryptographically verified by the configurator. Catalog maintainers should use pinned Git refs when stability requires them.

## Structured Data

### Toolkit catalog

The bundled catalog is the authority for package identity and compatibility facts:

```json
{
  "schemaVersion": 1,
  "packages": [
    {
      "id": "@aefree/pi-game-dev",
      "category": "game-development",
      "sources": {
        "git": "https://github.com/aefreedman/pi-game-dev.git",
        "npm": null
      },
      "dependencies": ["@aefree/pi-repo-search"],
      "conflicts": [],
      "replaces": [],
      "resourceInventory": []
    }
  ]
}
```

The exact Git value must use a Pi-supported source form. It is rendered into project settings without network resolution. The optional npm field is data-only future capacity and does not enable npm behavior.

The catalog also records:

- package category and description;
- dependency-only versus Pi-resource role;
- required dependencies;
- conflicts and replacements;
- platform and prerequisite diagnostics;
- static compatibility-relevant resource ownership and aliases; and
- current conflict or replacement identities when an actively supported package transition requires them.

### Package profiles

Profiles define portable package composition and never contain machine paths:

```json
{
  "schemaVersion": 1,
  "id": "game-dev-full",
  "name": "Game Dev Full",
  "requiredPackages": [
    "@aefree/pi-repo-search",
    "@aefree/pi-project-artifacts",
    "@aefree/pi-workflow",
    "@aefree/pi-game-dev",
    "@aefree/pi-unity"
  ],
  "optionalPackages": [
    "@aefree/pi-codecks",
    "@aefree/pi-plastic"
  ],
  "excludedPackages": []
}
```

Load profiles from:

1. bundled `catalog/profiles/*.json`;
2. project-local `.pi/pi-configurator/profiles/*.json`; and
3. an explicit `--profile-file <path>`.

Custom profiles may reference only built-in catalog package IDs. They cannot redefine package sources, dependencies, conflicts, or resource ownership. Duplicate profile IDs block with a diagnostic rather than invoking override precedence.

Initial bundled profiles remain:

- `toolkit-core`;
- `project-management`;
- `game-dev-full`;
- `unity-dev`;
- `workstation`; and
- `toolkit-full`.

### Machine-local package paths

Local paths are machine-owned configuration and are not inferred from repository names or a shared root:

```json
{
  "schemaVersion": 1,
  "packages": {
    "@aefree/pi-repo-search": "<workspace-root>/pi-repo-search",
    "@aefree/pi-project-artifacts": "<workspace-root>/pi-project-artifacts",
    "@aefree/pi-game-dev": "<workspace-root>/pi-game-dev"
  }
}
```

The default file lives under the OS user configuration directory selected by the Rust platform-directory API. An explicit `--local-sources <path>` overrides that location. Windows and macOS therefore use independent files with the same schema and package IDs but different absolute paths.

The configurator does not scan arbitrary directories or infer roots. It validates only configured paths. A missing local mapping blocks only when that package is selected in Dev/Local mode.

Ship `pi-configurator/docs/configure-local-sources.md` plus a generated template containing every catalog package with a `null` path. The instructions must let a user point an agent at the document and ask it to:

1. inspect only workspace locations supplied by the user;
2. match repositories by `package.json` name;
3. write the machine-local source file;
4. validate every configured physical path;
5. report missing or duplicate matches;
6. avoid modifying package repositories; and
7. avoid committing or publishing the machine-local file.

### Project selection

A selection consists of:

- profile ID or explicit profile file;
- enabled optional packages;
- default source mode: `git` or `local`; and
- per-package source overrides.

The TUI may retain the current selection in memory. Persisting a reusable project selection file is follow-up work unless it is needed for headless parity.

## Settings Model

- Read global and project settings independently.
- Use the already characterized Pi 0.82.1 source identity, project-over-global precedence, filter, and inherited suppression behavior.
- Preserve configured, inherited, enabled, disabled, selected, dependency-selected, and effective states as distinct concepts.
- Replace existing managed entries in place.
- Preserve relative order and values of unmanaged entries.
- Append new managed entries in deterministic catalog-ID order.
- Render Git mode from the cataloged Git source string.
- Render Local mode from the exact configured machine-local package path.
- Do not emit package entries for dependency-only packages that do not expose Pi resources.
- Reject malformed settings, duplicate object keys, duplicate same-scope identities, unsupported source forms, unknown managed aliases, and unsafe inherited conflicts.
- Keep exact proposed settings bytes internal. Public JSON contains a redacted managed patch and hashes rather than unrelated settings values or absolute paths.

## Compatibility Model

The existing pure planner remains the single authority used by the TUI and headless commands. It evaluates:

- profile closure;
- required and optional packages;
- dependency-only roles;
- platform/prerequisite diagnostics;
- conflicts and replacements;
- project/global source identity precedence;
- static compatibility-relevant resource ownership; and
- legacy/new Compound Game Dev ownership.

Package-carrier extension filenames are not global resource identities. Tools, commands, prompts, skills, agents, themes, and explicit aliases participate in collision checks where Pi semantics make their names globally relevant.

Unknown or dynamically declared compatibility-relevant resources block only when they prevent a reliable ownership decision for a selected package configuration.

## TUI Scope

The TUI remains the primary experience and is richer than a single toggle, but it does not own package preparation or network activity.

### Views

1. **Overview**
   - project and settings status;
   - selected profile and default source mode;
   - inherited global packages;
   - blocker/warning summary; and
   - previous apply/rollback status.

2. **Profiles**
   - bundled and project-defined profiles;
   - required, optional, and excluded packages;
   - composition/dependency reasons; and
   - profile validation diagnostics.

3. **Packages**
   - package category and selection reason;
   - required versus optional state;
   - Git/local source toggle;
   - resolved cataloged Git source or machine-local path status;
   - dependency/conflict effects; and
   - local path validation results.

4. **Settings**
   - current managed entries;
   - inherited and disabled entries;
   - proposed additions, replacements, removals, and suppressions; and
   - redacted exact-change preview.

5. **Review**
   - final package/source matrix;
   - blockers and warnings;
   - compatibility result;
   - exact-byte guard status; and
   - explicitly confirmed apply action.

6. **Recovery**
   - backup and transaction status;
   - verified rollback availability; and
   - foreign-settings refusal diagnostics.

### Interaction requirements

- Keyboard navigation, package search/filter, profile selection, optional-package toggles, and per-package Git/local toggles.
- Immediate deterministic recalculation after relevant changes.
- Accessible status indicators that do not depend only on color.
- Bounded text rendering and usable narrow-terminal fallback.
- Panic-safe terminal restoration.
- No background npm/Git workers or network opt-in controls.

## Headless Commands

```text
pi-configurator inspect --project . --json
pi-configurator plan --project . --profile game-dev-full --mode git --json
pi-configurator plan --project . --profile game-dev-full --mode local --local-sources <path> --json
pi-configurator apply --project . --plan plan.json --plan-digest <digest> --yes
pi-configurator rollback --project . --transaction <id> --yes
pi-configurator recover --project . --json
```

Headless and TUI frontends use the same application services and produce identical plans for identical inputs.

There is no `prepare` command because the configurator does not fetch, build, pack, install, or materialize packages.

## Apply, Rollback, and Recovery

Use a compact settings transaction rather than a package-generation transaction:

1. Resolve and physically validate the project and settings path.
2. Acquire the configurator operation lock.
3. Block if a prior transaction requires recovery.
4. Read global/project settings and compare exact preimage hashes with the plan.
5. Revalidate selected local path bindings and package identities.
6. Require TUI confirmation or headless `--yes` for the exact plan digest.
7. Write an exact settings backup and compact transaction journal.
8. Recheck the settings preimage immediately before replacement.
9. Write the approved bytes to a same-directory temporary file, flush it, and atomically replace/create `.pi/settings.json` using supported Windows/macOS primitives.
10. Re-read and verify the exact postimage.
11. Mark the transaction complete or expose bounded recovery guidance.

The journal needs only transaction ID, project identity, settings-existed sentinel, exact preimage/postimage hashes, backup path/hash, plan digest, state, and timestamps. States are `planned`, `backup-written`, `switch-intent`, `switched`, `complete`, `rollback-intent`, `rolled-back`, and `recovery-required`.

Rollback is allowed only when current settings still match the recorded postimage. It restores the exact backup bytes or prior absence. If current settings match neither preimage nor postimage, the configurator stops without writing.

The tool targets deterministic process-crash recovery. It must not claim power-loss durability on a platform where parent-directory flush guarantees are unavailable.

## Implementation Plan

### Phase A: Remove superseded package-manager scope

- [x] Remove network npm/Git discovery, remote metadata cache, SRI validation, and related process execution from the active application path.
- [x] Remove remote cache/process schemas and documentation that imply online verification or artifact preparation.
- [x] Simplify source evidence to cataloged Git or validated machine-local path.
- [x] Retain strict JSON, canonical hashing, settings semantics, catalog/profile validation, dependency planning, compatibility evaluation, redaction, and deterministic headless inspect/plan behavior.
- [x] Update schemas and fixtures to the narrowed contracts.
- [x] Keep unsupported mutation commands blocked until Phase C.

Validation:

- [x] `inspect` and `plan` spawn no npm/Git processes and perform no network access or writes.
- [x] Existing Pi semantics, compatibility, deterministic planning, privacy, and no-write tests remain green.
- [x] No cache, generation, artifact, preparation, or remote-integrity field remains required by a plan.

### Phase B: Profiles and machine-local source bindings

- [x] Finalize the built-in catalog’s exact Pi Git source for every active package and legacy aliases for migration detection.
- [x] Implement embedded bundled, project-local, and explicit profile-file loading with duplicate-ID and unknown-package rejection.
- [x] Implement the machine-local source schema, platform default location, and `--local-sources` override.
- [x] Validate configured local paths physically and verify matching `package.json` names.
- [x] Implement Git, Local, and mixed per-package source resolution.
- [x] Add the local-source template and agent-facing configuration instructions.
- [x] Keep dirty local Git state outside authorization; it does not block Dev mode.

Validation:

- [x] Portable profiles are independent from platform-specific local-source files; Windows path behavior is covered and macOS uses the same strict platform-directory/path contract.
- [x] Missing, duplicate, wrong-package, malformed, relative, and physically escaping local paths produce bounded blockers only when selected.
- [x] Git-only plans require no local-source file.
- [x] Mixed plans select exactly one source per managed package and preserve dependency-only roles.
- [x] Game Dev profiles always block old/new alias co-activation.

### Phase C: Atomic settings apply and rollback

- [x] Implement the compact transaction journal and configurator lock.
- [x] Implement exact-byte project/global preimage and postimage guards, exact backup, same-directory atomic replace/no-clobber create, and post-write verification.
- [x] Implement headless `apply`, `rollback`, and `recover`.
- [x] Require explicit mutation confirmation while allowing active Pi sessions; direct operators to `/reload` after a successful change.
- [x] Refuse stale plans, stale local bindings, and foreign current settings observed by final guards.
- [x] Preserve unrelated settings and restore exact prior bytes/absence on guarded rollback.

Validation:

- [x] Failure before replacement leaves the preimage intact.
- [x] Successful replacement yields the exact planned postimage.
- [x] Recovery classifies current preimage, postimage, and foreign bytes without guessing from timestamps.
- [x] Rollback refuses foreign settings observed by its final guard and requires explicit mutation confirmation.
- [x] Windows temporary-file, flush, replace/create, backup, and absent-file behavior passes focused integration tests; the implementation uses the same portable contracts on macOS. Native macOS build and terminal confirmation is recorded as non-blocking follow-up validation.

### Phase D: Ratatui application

- [x] Implement the six bounded views above using the same planner and transaction services as headless commands.
- [x] Implement profiles, optional packages, package search/filter, Git/local source toggles, explicit package/assertion consent, settings preview, review/apply, and recovery interactions.
- [x] Recalculate the plan after every relevant state change and refresh/invalidate evidence after mutation attempts.
- [x] Add state-machine tests for navigation, profile/source changes, blockers, confirmation including narrow terminals, resize fallback, and terminal restoration guards.
- [x] Keep transaction ownership outside the UI.

Validation:

- [x] TUI state/render tests cover profile and optional selection, package filtering, source switching, blockers, preview, apply confirmation, and recovery controls without manual JSON editing.
- [x] TUI and headless plans are byte-identical for identical inputs.
- [x] No mutation is reachable without review and explicit confirmation, including narrow-terminal fallback.
- [x] Quit, Ctrl+C, panic, and resize restoration behavior is covered by RAII/state tests and Windows validation. A native macOS terminal walkthrough remains non-blocking follow-up validation.

### Phase E: Documentation and pilot

- [x] Update README quick start, profile/local-source setup, Safe/Dev switching, settings preservation, TUI controls, and recovery documentation.
- [x] Add the agent-facing local-source configuration guide and null-valued template.
- [x] Run formatting, strict Clippy, all 88 unit/integration tests, secret review, and a Windows release build. Native macOS build and terminal validation remains a documented follow-up rather than an implementation blocker.
- [x] Pilot against synthetic projects and disposable temporary copies before requesting a real consumer settings change.
- [x] Keep npm sources, third-party catalogs, package installation, and broader distribution as explicit follow-up work.

## Acceptance Criteria

- [x] Bundled and user-authored structured profiles can select only cataloged packages.
- [x] Every active cataloged package has a reviewed Git settings source embedded in the binary catalog.
- [x] Each machine can provide independent exact local paths without changing portable profiles or the built-in catalog.
- [x] The operator can choose Git, Local, or mixed sources and immediately see dependency and compatibility consequences.
- [x] Missing local mappings block only selected Local packages.
- [x] Inherited global state and old/new Game Dev ownership cannot silently produce an incompatible effective configuration.
- [x] Preview is deterministic, redacted, read-only, and offline.
- [x] Apply changes only project `.pi/settings.json`, preserves unrelated settings, and requires exact-plan mutation confirmation.
- [x] Stale or foreign settings observed by the final guards prevent apply/rollback; non-cooperating writers racing after the final portable filesystem guard remain explicitly outside V1.
- [x] The TUI provides profile, package, source, settings, review, and recovery workflows through the same core as headless commands.
- [x] npm can be added later without being implemented, advertised, or contacted by V1.

## Deferred Work

- npm source rendering and any required release-selection policy.
- Online Git/npm validation or update checks.
- Package fetching, building, packing, installation, or immutable generations.
- Third-party catalogs or package-defined compatibility metadata.
- Saved project selections beyond what headless parity requires.
- Global settings mutation.
- Native macOS release-build and terminal walkthrough evidence.
- Package-manager distribution beyond the public source repository and local Cargo installation.
- Generation garbage collection, artifact locks, SBOMs, and provenance systems that are irrelevant while the tool only edits settings.

## Implementation Evidence and Realignment

Implementation commits in the independent child repository include:

- `2d07827` — remove superseded package-manager scope; embed the closed catalog; implement Git/Local profiles and machine-local bindings;
- `7c46d14` — add guarded exact-byte settings apply, rollback, and recovery;
- `3ec62db` — add the six-view Ratatui application over the same planning and transaction services;
- `142c274` — improve TUI readability across terminal themes;
- `5da5be0` — add Manual as the non-destructive default with explicit No Action intent and active-session-safe settings mutation; and
- `d5b684f` — prepare public repository metadata and installation guidance.

The independent repository was merged to `main` at `ce85379` and published publicly at `https://github.com/aefreedman/pi-configurator`. The coordination work was merged to its local `main` branch at `98cfb99`.

The completed implementation retains strict duplicate-key JSON, deterministic hashing, characterized Pi 0.82.1 settings semantics, complete catalog/profile audits, compatibility planning, redacted deterministic plans, physical path validation, exact no-op protection, and guarded transaction recovery. The superseded online discovery/cache/process and package preparation/generation code has been removed.

Final Windows evidence is 88 passing tests, strict Clippy, formatting, focused Manual/Local no-op validation, a gitleaks scan with no findings, and an optimized release build installed as the global command. Native macOS build and terminal behavior remains follow-up platform evidence and does not block completion of the implemented Windows baseline. Phase 0 research remains useful historical evidence, but its package-manager spikes no longer gate this plan.

## Completion Record

The planned V1 product boundary is implemented, validated on Windows, merged to `main`, and available from the public repository. Manual is the startup default; untouched packages use explicit No Action intent; inherited, project, npm, Git, Local, and generated suppression state is preserved unless the operator selects an action; apply and rollback retain exact-byte guards without requiring Pi to stop; and active sessions receive `/reload` guidance.

This plan is complete. Native macOS build and terminal validation, npm source rendering, online validation, package installation, third-party catalogs, and broader binary/package-manager distribution remain follow-up work and do not reopen this implementation plan.

## References

- `docs/research/2026-07-26-rust-pi-configurator-phase-0-spikes.md` — Pi semantics, catalog audit, and historical package-manager spikes.
- `docs/decisions/0002-explicit-game-dev-package-composition.md` — supported Game Dev package composition and old/new ownership constraints.
- `docs/plans/2026-07-26-pi-game-dev-post-implementation-release-cutover-and-migration-plan.md` — consumer cutover context.
- Installed Pi `docs/packages.md` and `docs/settings.md` — package sources, filters, identity, and project/global settings behavior.
