# pi-codecks 0.12.1 release preparation

Date: 2026-09-16

## Status

Released after user authorization. PR #27 merged as `db8781e6c2950d51cca3228f0c0b1511d19b5a65`; annotated tag `v0.12.1`, GitHub release, and npm gitHead agree. npm latest is 0.12.1, with SLSA provenance metadata. The package working tree is clean on main.

## Release contents

Creation merges supplied tags into an existing tag-only footer, deduplicating case variants. Single and bulk content edits deduplicate trailing tag-only lines. Tag-only updates retain their existing metadata-only behavior. Prose and fenced/indented code preservation have regression coverage. No dispatch endpoint or payload-field shape changed.

## Packed inventory

`npm pack --dry-run --json`: 28 files, 183,039 compressed bytes, 898,325 unpacked bytes.

| Class | Files | Bytes | Consumer purpose / decision |
|---|---:|---:|---|
| Root metadata and entrypoint | 5 | 151,521 | Manifest, Pi registration, README, changelog, license; keep |
| src | 11 | 692,737 | Runtime TypeScript and credential helper; keep |
| skills | 6 | 24,934 | Loaded skills and operation references; keep |
| references | 2 | 9,384 | Public tool contracts and workflow guidance; keep |
| prompts | 1 | 881 | Loaded inbox prompt; keep |
| docs | 3 | 18,868 | Credential protocol, inbox behavior, testing guidance; keep |

Tests, evals, CI, packaging scripts, local state, and contributor-only assets are excluded from the consumer artifact. Authored TypeScript is the runtime, so no separate generated output is required. Development scripts in the manifest are repository-only commands.

## Validation evidence

- `npm run pack:validate`: passed, 28 intentional public files.
- `npm run pack:smoke`: passed neutral installation and extension/helper checks. This smoke uses a locally packed locked TypeBox dependency.
- Separate temporary snapshot of current tracked-file contents: registry-backed `npm ci --no-fund`, full `npm test`, and `npm run typecheck` passed; npm reported zero vulnerabilities.
- Lockfile scan: no local-path, workspace, or linked dependencies.
- Public repository scan: 92 tracked files checked for recognizable private keys, provider tokens, and machine-specific Windows profile paths; no matches.
- Independently extracted npm archive: all 28 packed files scanned for the same sensitive patterns; no matches. Manifest validation also checks public-path and private-material exclusions. Pattern scans are not exhaustive secret detection.
- `git diff --check`: passed.
- Packed integrity: `sha512-J/Yr4VPBUlPOHqsyetRJvQEgDui5jkzbFRnxJkLcFC0stpK0NOU43apg2g1wxkrtv1iQgSDClIZYhpEmrag5uA==`.

## Identity and publication

At preparation time, npm returned E404 for `@aefree/pi-codecks@0.12.1`; local and remote `v0.12.1` tags were absent; GitHub reported no release for that tag. There is no candidate npm gitHead or provenance to reconcile yet.

The existing `publish.yml` runs on a published non-prerelease GitHub release, uses a hosted Ubuntu runner with Node 24, environment `npm`, and `id-token: write`, then publishes with provenance. It checks tag/version alignment and refuses an existing npm version whose gitHead differs. No explicit long-lived publish token is supplied by the workflow.

The npm trusted-publisher configuration for `aefreedman/pi-codecks`, workflow `publish.yml`, environment `npm`, and actual publish authentication were not exercised or independently verified. Live Codecks integration tests were not run; this change concerns local content normalization and retains existing API shapes.

## Completed publication

- Repository protections required PR #27; it passed all four required checks and was squash-merged without bypassing protections.
- Final main commit passed Node 20/22/24 tests and package validation in run `35109567403` before tagging.
- GitHub release: https://github.com/aefreedman/pi-codecks/releases/tag/v0.12.1
- Trusted publication run `35109820200` succeeded, including repeated release validation and signed provenance publication.
- npm initially reported processing delays. Bounded read-only observation confirmed version 0.12.1, matching gitHead, latest dist-tag, and SLSA provenance metadata. No publication retry was performed.
- A neutral temporary project successfully installed `@aefree/pi-codecks@0.12.1` from npm and resolved its TypeBox runtime dependency.
- No release steps remain. Earlier preparation/authentication statements above describe the pre-publication evidence; real publishing and registry identity have now been verified.
