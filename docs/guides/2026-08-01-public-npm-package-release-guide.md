---
title: Public npm Package Release Guide
type: guide
date: 2026-08-01
status: ready
updated: 2026-08-01
scope: <workspace-root>
---
# Public npm Package Release Guide

## Purpose and Authorization Boundary

Use this guide to prepare and release an independently published Pi package under the `@aefree` npm scope. Each child package is its own repository; run validation and release operations from that package's manifest root.

This guide does not itself authorize version changes, publication, pushes, tags, releases, deprecation, or unpublishing. Obtain explicit authorization for the intended mutation. npm publication is effectively irreversible; prefer a corrective patch and deprecation over unpublishing except for severe incidents where npm policy permits it.

## Choose the Authentication Path

Use npm trusted publishing through OpenID Connect (OIDC) for steady-state CI publication. It avoids stored, long-lived npm write tokens and gives each authorized workflow a short-lived identity.

A package-level trusted publisher may not be configurable before a new package exists on npm. Treat the first release as a bootstrap when necessary:

1. Complete all readiness checks.
2. Publish the first version manually with the npm account's required OTP or other approved bootstrap authentication.
3. Verify the published version and `gitHead`.
4. Configure the trusted publisher in the package settings on npmjs.com.
5. Push the matching OIDC workflow.
6. Use trusted publishing for later versions.

Do not add a broad automation token merely to avoid an interactive bootstrap. If OIDC cannot be used for an established package, document why before adopting a narrowly scoped token fallback.

## Trusted Publisher Configuration

For GitHub Actions, configure the npm package with:

- exact GitHub organization or user;
- exact repository name;
- exact workflow filename, such as `release.yml`—not `.github/workflows/release.yml`;
- optional GitHub environment name when deployment protection is used;
- allowed action: `npm publish`, staged publishing, or both.

The workflow file must be under `.github/workflows/`. Fields are case-sensitive. npm does not fully validate the identity when settings are saved, so configuration mistakes may appear only during a real publish.

Verify these current requirements against npm documentation when implementing a workflow:

- GitHub-hosted runner; self-hosted runners are not currently supported;
- Node.js 22.14.0 or later;
- npm 11.5.1 or later;
- `permissions: id-token: write`;
- `package.json.repository.url` matches the authorized GitHub repository.

Trusted publishing authorizes publication only. It does not authenticate `npm ci` for private dependencies. Reusable workflows require special care because npm may validate the calling workflow identity, and OIDC permission must propagate through the caller.

A minimal workflow fragment is:

```yaml
permissions:
  contents: write
  id-token: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v7
        with:
          node-version: 22.19.0
      - name: Install npm with trusted publishing support
        run: npm install --global "npm@^11.5.1"
      # Run package validation before this step.
      - name: Publish to npm
        run: npm publish --access public
```

Do not supply `NODE_AUTH_TOKEN` to the OIDC publish step unless an explicitly reviewed fallback is intended.

## Prepare the Package

From the child repository's manifest root:

1. Confirm the branch, upstream synchronization, and working-tree state.
2. Confirm explicit release intent, final version, and dated changelog section.
3. Remove `private: true` only as part of the authorized release preparation.
4. Verify name, description, license, repository, homepage, bugs URL, engines, keywords (including `pi-package`), `pi` resources, and public scoped-package access.
5. Trace runtime imports and loaded resources. Every required dependency must resolve for a clean npm consumer; a local sibling installation is not registry evidence.
6. Scan all potentially packed source, docs, prompts, skills, agents, references, tests, fixtures, screenshots, binary assets, configuration, maps, declarations, and lockfiles for secrets or private data.
7. Run deterministic tests and package-specific eval dry-runs.
8. Run `npm pack --dry-run` and review every included path.
9. When practical, install the packed artifact into a neutral temporary consumer and verify that Pi loads its resources.

`npm publish --dry-run --access public` checks package construction and publication shape. It does not prove that OTP, token, OIDC identity, repository matching, or provenance will work during a real publish.

## Reconcile Release Identity

Treat these as one release identity:

- package name and version;
- reviewed source commit;
- npm `gitHead`;
- annotated Git tag;
- GitHub release.

Before the first attempt and every retry, inspect existing state:

```bash
npm view @aefree/<package>@<version> version gitHead --json
git rev-parse HEAD
git rev-list -n 1 v<version>
git ls-remote --tags origin "refs/tags/v<version>*"
gh release view v<version> --repo aefreedman/<repository>
```

A missing artifact may be created after authorization. An existing artifact may be skipped only when it resolves to the expected version and commit. Stop on mismatches. Never overwrite an npm version, move an existing release tag, or silently attach a GitHub release to another commit.

Annotated tags have an object ID and a dereferenced commit ID. Compare the dereferenced `refs/tags/v<version>^{}` value with the expected commit.

## Release and Recovery Order

Recommended order:

1. Finish all reversible validation.
2. Reconcile npm, tag, and GitHub release state.
3. Publish through the authorized authentication path.
4. Create or confirm an annotated tag for the published `gitHead`.
5. Create or confirm the GitHub release from that tag.
6. Verify registry metadata, provenance when expected, and a neutral consumer install.

Release automation should make the last three operations independently resumable. If publication succeeds and a later operation fails, rerun only after confirming npm `gitHead` matches the intended commit. A draft GitHub release does not make an npm package private; npm publication is already public unless staged publishing was explicitly used.

## Post-Publication Verification

Record at minimum:

```bash
npm view @aefree/<package>@<version> version gitHead dist.integrity --json
```

Also verify:

- the annotated tag dereferences to the npm `gitHead`;
- the GitHub release uses that tag and has the intended draft/public state;
- automatic provenance/attestations exist when expected;
- installation from npm succeeds in a neutral consumer;
- the child repository is clean and synchronized;
- the coordinating inventory records package name, version, publication date, and public status.

Automatic provenance is expected only under npm's current qualifying conditions, including trusted publishing from a public repository for a public package. A manual bootstrap release will not gain provenance retroactively after OIDC is configured.

## Failure Handling

- **OTP required:** obtain a fresh OTP for an authorized manual/bootstrap publish; do not store it.
- **OIDC identity rejected:** compare npm's owner, repository, workflow filename, environment, allowed action, runner, npm version, workflow permissions, and `repository.url` exactly.
- **Package version already exists:** compare its `gitHead`; reconcile matching partial success or stop on mismatch.
- **Publish succeeded but tagging failed:** verify npm `gitHead`, then create the missing annotated tag without republishing.
- **Tag exists but release is missing:** verify the dereferenced tag commit, then create only the GitHub release.
- **Bad public package:** prefer a fixed patch release and deprecate the bad version when appropriate. Rotate credentials immediately if sensitive data was exposed.
