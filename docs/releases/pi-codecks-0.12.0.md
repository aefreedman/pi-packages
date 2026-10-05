---
title: pi-codecks 0.12.0 release evidence
status: published
package: pi-codecks
version: 0.12.0
date: 2026-09-15
tags: [release, validation, credentials]
---

# pi-codecks 0.12.0

Published successfully through GitHub Actions npm trusted publishing. Registry `latest` is `0.12.0`; isolated Pi installation, registry signatures, provenance attestations, and all 28 published files were verified.

## Release identity

- npm: [@aefree/pi-codecks@0.12.0](https://www.npmjs.com/package/@aefree/pi-codecks/v/0.12.0)
- Source, registry `gitHead`, and dereferenced tag: `17df91896c4316c5dd1661029e5152d1310832fc`
- Annotated tag: `v0.12.0`; tag object `0fe0eb97ef26bbef2e835a80f33084a8134cc5e2`
- [Release PR #26](https://github.com/aefreedman/pi-codecks/pull/26), merged through required squash-PR rules.
- [Public GitHub Release](https://github.com/aefreedman/pi-codecks/releases/tag/v0.12.0), neither draft nor prerelease.
- Registry integrity: `sha512-pmDU6eFQ9U+plhxbE2HgVZx+7Pqar+a+b3kN2pkxkKl+sw5g8smSQMFAmv9ohsBTlPfH5wVAqZTV59pQKV7LKw==`

## Blockers and corrections

No unresolved publication blockers.

The independent release safety assessment identified two README issues: a relative SECURITY.md link broken in the npm artifact, and an omitted batch-tool entry. Both were corrected before the release PR; related wording now distinguishes optional built-in reuse from operation-only third-party helpers.

Added a protected live integration assertion using two already-created disposable fixture cards. It verifies multi-sequence retrieval, full run-tagged content, and duplicate-position ordering without adding mutation scope. The exact release commit passed that assertion.

npm initially returned 404 after accepting publication. The successful publish log explicitly reported package processing. No publication retry occurred. Subsequent registry reads and installation confirmed availability and matching identity.

## Validation evidence

- Clean detached checkout: `npm ci`, all 29 `npm test` suites, `npm run typecheck`, `npm run pack:validate`, `npm run pack:smoke`, `npm run pack:dry-run`, and `npm publish --dry-run --access public --ignore-scripts` passed. The temporary checkout was removed afterward.
- `npm audit --json`: zero reported vulnerabilities.
- [PR public CI](https://github.com/aefreedman/pi-codecks/actions/runs/34961523297): required Node 20/22/24 tests and package validation passed.
- [Final-main public CI](https://github.com/aefreedman/pi-codecks/actions/runs/34961710587): clean installs, all Node versions, package validation, smoke, and inventory passed for `17df918`.
- Local typecheck passed on final `main`.
- [Protected live integration](https://github.com/aefreedman/pi-codecks/actions/runs/34961710491): mutation-enabled success for `17df918`. Checked log evidence for actual candidate checkout and `card_get_batch resolves two live fixture sequences with full content and duplicate order`.
- [Trusted publish](https://github.com/aefreedman/pi-codecks/actions/runs/34961949989): clean install, tests, package checks, version/source identity, dry run, and actual provenance-enabled publication all passed.
- Fresh isolated `pi install -l npm:@aefree/pi-codecks@0.12.0` succeeded, with a separate temporary Pi configuration directory and Codecks/OP environment variables removed from the child process. The user's Pi installation and credential settings were not changed.
- `npm audit signatures` in that consumer verified registry signatures and attestations for both installed packages.
- Compared all 28 installed package files byte-for-byte against `git show v0.12.0:<path>`: exact match. Loaded the published extension and session-start registration with network calls forbidden; core, batch, and dynamic-loading tools registered successfully.
- Final package worktree is clean on `main` at `17df918`.

## Packed content

These are actual registry-installed bytes, not Windows checkout dry-run bytes. Line-ending differences explain differing local dry-run sizes.

| Class | Files | Bytes | Consumer purpose | Decision |
| --- | ---: | ---: | --- | --- |
| Root | 5 | 148882 | Extension entrypoint, manifest, README, changelog, license | Keep |
| src | 11 | 675777 | Runtime modules and bundled credential helper | Keep |
| skills | 6 | 24147 | Loaded skill instructions and supporting references | Keep |
| docs | 3 | 18718 | Public helper protocol, testing and workflow guidance | Keep |
| references | 2 | 9276 | Public Codecks tool/workflow contracts | Keep |
| prompts | 1 | 881 | Registered prompt | Keep |

Repository-only tests, scripts, workflows, contributor/security documents, release instructions, lockfile, private workspace plans, and local state are excluded. Security guidance is linked through its public repository URL. Runtime imports/resources were checked; TypeBox resolves from npm and no lockfile entries depend on local/sibling workspaces.

## Safety review and hosted controls

Independent read-only release assessment run: `6282799a-5e22-49e9-b548-57359250cf89`. Its bounded public-tree and reachable-history probes found no high-confidence secret patterns or private user paths; packed-content validation passed. Parent verified the reported documentation corrections. These are targeted checks, not a guarantee of formal secret absence.

Effective `main` rules require squash PRs, linear history, Node 20/22/24 checks, and package validation; deletion and force pushes are blocked. Environment policies were observed as `main` for `codecks-integration` and `v*` tags for `npm`, without extra reviewer gates. The classic branch-protection endpoint returned 403, but the effective rules API supplied the applicable rules. Some administrative security-feature flags were not exposed by the available token; no settings were modified or protections bypassed.

Authentication was actually exercised by the established OIDC publish workflow, using its `npm` environment and provenance configuration. Provenance is registered with SLSA v1 and was verified by npm in the fresh consumer. Transparency log entry: [2844249027](https://search.sigstore.dev/?logIndex=2844249027).

Real 1Password access was not exercised; built-in helper behavior remains covered by inert credential-free fixtures. The protected live integration uses its dedicated Codecks test identity and disposable scope. Credential reuse remains disabled by default.

## Recovery state

Publication, annotated tag, GitHub Release, registry metadata, provenance, and consumer contents all agree. No recovery action remains. Do not republish or move `v0.12.0`; subsequent changes require another release version.
