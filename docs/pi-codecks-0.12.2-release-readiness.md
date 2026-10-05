# pi-codecks 0.12.2 release readiness

## Release completed

Published 2026-09-16 following explicit user authorization.

- PR: https://github.com/aefreedman/pi-codecks/pull/28 (merged).
- Release commit: `70d9979da2dd83942c8e1f5a8ce7034dd4ee6a75`.
- Annotated local/remote tag `v0.12.2` dereferences to that commit; npm gitHead matches.
- GitHub release: https://github.com/aefreedman/pi-codecks/releases/tag/v0.12.2.
- npm: `@aefree/pi-codecks@0.12.2`, latest dist-tag verified; SLSA provenance metadata present.
- Public CI passed on Node 20/22/24; protected mutation-enabled integration passed on the release commit (run 35116936848).
- Trusted OIDC publishing succeeded (run 35117200974). npm initially reported processing; registry identity was verified after propagation, without republishing.
- Fresh temporary consumer installed version 0.12.2 and its runtime dependency from npm successfully.
- Final release validation: full tests, typecheck, pack validation/smoke, dry-run inventory, tracked and extracted-tarball scans passed. CI performed locked clean installs.
- Final inventory: docs 3/20013 bytes, prompts 1/881, references 2/9384, root 5/154295, skills 6/24934, src 11/694810. All 28 files retain their purposes below. Scanned 93 tracked files and 28 extracted package files with no high-confidence secret/path matches.
- Local pi-codecks main is clean and matches the release commit. Local Test fixtures $6q1 and $6q2 were left Done, in Test, assigned to their creator, milestone empty.
- Deck removal remains unavailable by design; creator-only visibility across different users was not tested.

The following sections preserve the earlier preparation assessment; their pending steps and blockers are historical and superseded by the completion evidence above.

## Historical blockers

- Candidate changes remain uncommitted. The exact release commit has not been validated.
- Local live validation against the user-designated Test deck passed milestone, effort, priority, tags, and assignee removal with readback. Deck removal returned HTTP 500 for deckId:null; the tool correctly reported an indeterminate write. Readback confirmed the card retained its Test deck. Combined deck/assignee removal was not reached. Resolved for this release by the user's approved scope reduction: clearDeck is now an unavailable stub that rejects the whole batch before any network request. No deck-removal dispatch path remains in bulk normalization.
- Fixture $6q1 was reconciled and left in Test, assigned to its creator, milestone empty, status Done (not deleted). The revised npm run test:integration:bulk-clear passed all supported operations on $6q2, with readback and verified cleanup to the same state. It deliberately skips unavailable deck removal. It is opt-in and not part of credential-free npm test.
- Repository CONTRIBUTING.md and docs/testing.md also require a successful protected integration run on the exact main commit before release.
- Version finalization, remote delivery, and publication need explicit confirmation of the proposed release sequence.

## Corrections completed

- Added bulk milestone and assignee removal and an explicit clearEffort alternative to effort:null. clearDeck remains an explanatory unavailable stub; true rejects both preview and apply, including mixed batches and combined clearAssignee requests, before reads or writes.
- Added set/clear conflict checks and rejection of false-only clear requests.
- Documented that a card with neither deck nor assignee becomes a note visible only to its creator, including when one assignment is already absent.
- Replaced a flaky one-millisecond cooldown assertion with bounds on the recorded deadline. This changes only the test, not runtime timing.

## Candidate decision

Recommend 0.12.2 as a backward-compatible omission fix. Current package version remains 0.12.1 and the changes remain under Unreleased pending version confirmation. Preserve the existing source-distributed Pi extension and its runtime TypeBox dependency.

## Packed inventory

Measured using npm pack --dry-run --json on the candidate working tree (still labeled 0.12.1).

| Class | Files | Bytes | Consumer purpose | Decision |
|---|---:|---:|---|---|
| Root | 5 | 153641 | Extension registration, manifest, README, changelog, license | Keep |
| src | 11 | 694539 | Runtime implementation loaded by Pi | Keep |
| skills | 6 | 24934 | Skills and on-demand references | Keep |
| references | 2 | 9384 | Public workflow/tool references | Keep |
| prompts | 1 | 881 | Pi prompt resource | Keep |
| docs | 3 | 18868 | Credential protocol, inbox heuristics, testing guidance | Keep |
| Tests, scripts, evals, CI, local state | 0 packed | 0 | Repository development assets | Exclude |

## Validation

All commands ran from the pi-codecks manifest root. After stubbing deck removal, the full unit suite, typecheck, pack validation, packed smoke test, and diff check passed again; the revised focused live test also passed with cleanup verified.

- npm test: passed all 29 test scripts after correcting the timing assertion.
- npm run typecheck: passed.
- npm run pack:validate: passed; 28 intentional public files and packed-source sensitive-content checks.
- npm run pack:smoke: passed; actual tarball installed and loaded in a credential-free temporary consumer, including inert credential helper checks.
- npm pack --dry-run --json: completed; inventory above.
- git diff --check: passed.
- All 92 tracked working-tree files scanned for high-confidence private keys, npm/GitHub/AWS credential signatures and machine paths: no matches.
- Lockfile review: no local/link dependency entries.

These scans are bounded pattern checks, not proof that every possible secret is absent. Pack validation scans source represented by the tarball inventory; no separate general-purpose scan of extracted tarball bytes was performed. No isolated npm ci was run. The smoke test supplies the locked TypeBox tarball locally, so it is not independent proof of a fresh registry install.

## Authentication and existing identity

- Workflow: .github/workflows/publish.yml, triggered by publishing a non-prerelease GitHub release.
- GitHub-hosted Ubuntu, Node 24, npm environment, id-token:write, npm trusted publication with provenance; no explicit npm write token in the publish step.
- Exact npm trusted-publisher settings and environment protection were not inspected; real publication authentication was not exercised.
- npm latest: 0.12.1, gitHead db8781e6c2950d51cca3228f0c0b1511d19b5a65, registry provenance metadata present.
- Remote main and dereferenced v0.12.1 tag match that gitHead. GitHub release v0.12.1 exists and is latest.
- Protected integration for that existing commit passed: https://github.com/aefreedman/pi-codecks/actions/runs/35109567438. This is not evidence for the candidate changes.
- Proposed 0.12.2: registry returned E404; no remote v0.12.2 tag or GitHub release found.

## Next release sequence

1. Confirm 0.12.2 and authorization for branch/PR delivery and eventual publication.
2. Supported live clear checks now pass. Deck removal is explicitly excluded from release functionality. Any future implementation requires new API-contract evidence, such as an observed UI request; the public API guide documents creation but no update-removal contract (https://manual.codecks.io/api/).
3. Finalize manifest, lockfile, and changelog; validate and commit the candidate.
4. Push/open PR, pass public CI, integrate through the repository's established PR workflow, then require the protected mutation-enabled integration run on the exact main commit.
5. Reconcile the candidate version/tag/release again. Create the matching release tag and GitHub release only with publication authorization; this triggers npm publication.
6. Verify npm gitHead, tag target, GitHub release and provenance, plus a registry consumer installation.

No tag, GitHub release, push, or npm publication was performed. Existing published artifacts remain unchanged.
