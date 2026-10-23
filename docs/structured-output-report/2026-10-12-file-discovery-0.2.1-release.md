---
title: "File discovery 0.2.1 corrective release"
status: complete
tags:
  - release
  - file-discovery
---
# File discovery 0.2.1 corrective release

User explicitly authorized release of the TypeBox packaging correction. Only `pi-file-discovery` is affected; no installed project/global packages or sibling repositories are changed.

**Completed.** [0.2.1 GitHub release](https://github.com/aefreedman/pi-file-discovery/releases/tag/v0.2.1), npm gitHead, annotated remote tag peel and successful publisher match `8eb6292b8d759c6c2c4587d309488d8de58ff901`. Published standalone and host-peer-suppressed actual Pi checks passed; package warnings are zero. Final identity check: 2026-10-12 14:21 UTC. Local main is clean and synchronized.

## Correction and release identity

- Required host-provided `typebox` moved from dependencies to peerDependencies with the mandatory `"*"` range; devDependencies pins 1.3.27, matching supported latest stable Pi 1.1.0. The peer is not optional, preserving normal standalone npm installation.
- Actual host test now loads the package manifest instead of a direct extension file and asserts zero package warnings. The new assertion first reproduced the reported warning before the manifest correction. Direct-file loading had missed that warning.
- Added host-aligned dependency regression and a disposable peer-suppressed packed-host selection; standalone bare ESM consumer still verifies required peer resolution with no Pi SDK installed.
- Single final release commit `8eb6292b8d759c6c2c4587d309488d8de58ff901`, version 0.2.1 and dated changelog. Eight files, 40 insertions/15 deletions; no discovery runtime algorithm/schema changes.
- Clean initial main and origin/main were `4c23ec265655f0ae13186f025d31f066b443553a`. Verified fast-forward integration and normal main push succeeded. Release branch `release/0.2.1` retained. Main was observed unprotected; no rules/settings changed.
- Initial registry version, local/remote v0.2.1 tag and GitHub release were absent; npm/GitHub absence probes were E404/404, not successful artifacts.

## Validation and exposure

Exact final commit was git-archive-materialized outside the workspace. Clean npm ci, full npm test (27 Node tests and four TypeScript fixtures including actual Pi host), dry pack and actual pack passed. Repository-only tests/evals/scripts/workflows/lockfile/governance/dependencies are excluded from the tarball. Bounded key/token/concrete Windows profile/development-path marker scans found zero hits in 83 tracked repository files and 42 packed files; this is not universal secret-absence proof. No binary assets are shipped; authored source, source maps and declarations are intentional consumer surfaces.

Fresh production-only packed standalone consumer passed using required TypeBox 1.3.36 and registry capability dependency 0.1.1, with no Pi SDK peers or workspace resolution. Fresh peer-suppressed packed installation contained no physical TypeBox/Pi SDK peers and passed the actual Pi 1.1.0 host direct/codemode/nested/failure/hook/transcript tests with zero package warnings. No provider or live backend calls executed.

Local ignored receipts: `archive/file-discovery-0.2.1-release/` (isolated ci/test logs, dry/actual pack, inventory, separate exposure scans, standalone/peer-suppressed installation and runtime logs).

The table describes the validated Windows pre-publication tarball. Published inventory is identical (42 files); differences are only CRLF/LF, with no unexplained content differences.

| Packed class | Files | Bytes | Purpose / decision |
|---|---:|---:|---|
| dist | 28 | 162,688 | Public Node exports, declarations and supported source maps; keep |
| src | 8 | 75,724 | Pi adapter runtime imports and supported source/debugging contracts; keep |
| extensions | 1 | 8,385 | Registered Pi extension; keep |
| skills | 1 | 2,094 | Loaded discovery skill; keep |
| README | 1 | 6,553 | Installation, dependency ownership and user guidance; keep |
| CHANGELOG | 1 | 3,790 | Public version history; keep |
| LICENSE | 1 | 1,092 | MIT terms; keep |
| package.json | 1 | 2,855 | Identity, exports, resources and dependency declaration; keep |
| Development/config/dependencies | 0 | 0 | Repository-only; exclude |

## Hosted gates and publication

[Exact-SHA Validation run 38261135833](https://github.com/aefreedman/pi-file-discovery/actions/runs/38261135833) completed successfully: Windows22, macOS22 and Ubuntu22/24, all four positively checked. Fresh npm/tag/release reconciliation again confirmed absence before artifact creation. Annotated v0.2.1 was created and normally pushed at the validated SHA; remote peel matched. One stable [GitHub release](https://github.com/aefreedman/pi-file-discovery/releases/tag/v0.2.1) was created, triggering publication. Established publication route is stable GitHub release → release.yml → npm trusted OIDC publish in environment npm, with id-token write and supported Node/npm. No direct local publish, credential fallback, workflow retry or tag movement is authorized by this execution plan. [Publication run 38261403867](https://github.com/aefreedman/pi-file-discovery/actions/runs/38261403867) passed on attempt 1. Full logs distinguish the earlier dry-run from real publish at 14:14 UTC: provenance signed, transparency entry [3229328899](https://search.sigstore.dev/?logIndex=3229328899), and explicit real `+ @aefree/pi-file-discovery@0.2.1`. This exercised actual OIDC authentication, not a dry-run claim.

Registry visibility initially returned E404 despite successful real publish and the log's processing notice. The initial failed read and four bounded read-only propagation E404 probes remain failed visibility evidence. Version appeared at 14:19 UTC with the exact expected gitHead; no publication retry occurred.

Fetched the explicit public 0.2.1 tarball once, verified SHA-512 against registry integrity, and compared all 42 published files against the validated tarball: differences only CRLF/LF. Separate bounded scan of published bytes found zero marker hits. Fresh normal standalone install/runtime passed without Pi SDK peers. Fresh peer-suppressed install/runtime passed the actual Pi 1.1.0 host suite without physical TypeBox/Pi SDK packages or package warnings. No runtime failure/retry or new execution-tool download was needed.

Decoded registry SLSA metadata matches repository, release.yml, v0.2.1, resolved commit, GitHub-hosted builder, run/attempt and downloaded subject SHA-512. This is source/digest consistency, not independent cryptographic signature/certificate/transparency verification. Annotated tag object `cea6103eec8211fca7ad3db4bad5a72ad07d0f1b` peels to the validated SHA. npm gitHead, remote main/tag, stable release, publisher attempt 1 and clean synchronized local main positively reconciled at the final checkpoint.

Receipts include `published-registry-final.json`, `published-pack.json`, published standalone/peer-suppressed logs, `published-consumers-and-content.json`, `attestations.json`, `provenance-statement.json`, hosted CI jobs, full publication log, propagation probes and `final-identity.json` under the local ignored audit directory.

## Limits

All release gates and publication/published consumers are complete. Do not repeat publication or move the release tag. Bounded scans are not universal secret-absence proof. Any advertised provenance/source/digest reconciliation is distinct from independent cryptographic signature/certificate/transparency verification. No global installed-consumer or user-project package reconciliation has been performed.
