---
title: "Fix pi-plastic Xlink Diff Repository Resolution"
status: implemented
packages:
  - pi-plastic
tags:
  - fix
  - plastic-scm
  - diff
  - xlinks
---
# Fix pi-plastic Xlink Diff Repository Resolution

## Purpose

Ensure workspace diffs retrieve each file's exact base revision from its owning repository, including files reached through xlinks. An unresolved repository must produce an explicit unavailable-base outcome rather than a plausible diff against unrelated content.

This workspace-level plan belongs under `docs/plans/`. Implementation, regression tests, and public guidance belong in `pi-plastic`. No version bump, release, publication, or push is included.

## Implementation outcome

Implemented on `pi-plastic` branch `feat/xlink-diff-repository-resolution` in four atomic commits:

- `c61f242` - qualify pending diff base revisions and add collision coverage.
- `b6042e3` - document xlink base resolution and the unavailable-base limitation.
- `d26d9ee` - use documented repository/server selectors, traverse to the enclosing workspace root, and extend xlink regression coverage.
- `164ae12` - make workspace-root discovery lazy for empty-base and no-candidate requests.

The implementation uses request-scoped, cached ancestor xlink queries because status does not expose per-record ownership. It emits `revid:<id>@rep:<repository>@repserver:<server>`, preserves cloud server suffixes, and resolves moved files from their source ancestry. Added/private comparisons do not resolve historical ownership.

Validation: the worker ran the focused workspace-diff tests and full `npm test` suite successfully after the final correction. Package dry-run inspection passed before the final source/test-only correction. The parent inspected that final correction and confirmed clean package status and `git diff --check`. One independent reviewer identified selector verification and eager-discovery issues; both were corrected, with the final narrow fix verified directly by the parent rather than another review round.

Authorized read-only local xlink checks successfully materialized the same known revision from parent and beneath-mount working directories with identical nonempty byte hashes. This validates qualified retrieval, not a complete live end-to-end pending-diff run. No project-specific content, identities, paths, or raw logs were committed in the package.

Remaining limitation: deleted/moved records beneath a missing ownership ancestor deliberately return unavailable rather than risk fetching parent-repository bytes. The checklist below is the original execution scope, not a claim that every proposed evidence variant was exercised. No push, merge, release, or version bump was performed.

## Evidence and diagnosis

A session result at 2026-09-14 00:01:59 UTC (September 13 evening local time) showed `plastic_workspaceDiff` invoked from a coordination workspace for four C# files beneath a Unity xlink. The returned base for a PlayMode test file began with a Markdown transcription heading. The tool presented this as an ordinary changed-file diff; the agent subsequently rejected it as invalid. This establishes incorrect base content, not merely a reported CLI failure. The recent-log investigation was bounded and does not establish a total incident count.

Current source in `pi-plastic/src/plastic-core.ts` explains the failure:

- `parseMachineReadablePendingItems` retains a numeric revision ID but does not retain an owning repository identity.
- `diffPendingWorkspaceFile` constructs `revid:${pendingItem.revisionId}` (line 3198 at investigation time).
- `materializeRevision` invokes `cm cat` using the original caller's working directory.
- Both default-base `diffFile` and `workspaceDiff` use this shared path.

A bare revision ID loses the repository context needed for xlinked files. If another repository contains that number, retrieval can succeed with unrelated bytes. Source line numbers are navigation hints; verify the named functions before implementation.

## Scope and constraints

- Fix automatic workspace-base selection for changed, moved, and deleted files, preserving exact revision identity.
- Preserve empty-base behavior for added and explicitly included private files.
- Preserve explicit revision request semantics; review their repository handling without silently rewriting caller-supplied qualified selectors.
- Support mixed parent-repository and xlinked-repository files in one bounded workspace diff.
- Preserve text-only execution, binary detection, output limits, temporary-file cleanup, and one status snapshot per workspace-diff request.
- Keep repository lookup bounded and reuse resolved identities within a request. Do not introduce account-wide repository scans or long-lived stale mount caches.
- Keep committed evidence and fixtures synthetic: no private session excerpts, server identities, or absolute machine paths.

## Phase 1 - Verify Plastic's identity contract

- [ ] Read applicable package guidance and the existing diff tests before editing.
- [ ] Inspect the installed CLI's status and revision-spec contracts. Determine whether machine-readable status exposes reliable repository/server identity for each ordinary and moved record.
- [ ] Verify the supported repository-qualified `cm cat` revision syntax with a read-only known-file comparison. Do not assume a syntax from an example or rely solely on changing cwd into an xlink.
- [ ] If status lacks sufficient identity, identify a bounded path-to-repository query that handles nested and partial xlinks, moves, and deleted files whose current path or parent no longer exists.
- [ ] Establish the base-revision owner for moves crossing a repository boundary; if Plastic represents these as add/delete records, preserve that representation.
- [ ] Record a synthetic representative status fixture and the expected owning repository for each record type.

**Gate:** the implementation has a verified way to bind a base revision to its repository and server. If that cannot be established for a record, return an explicit unavailable-base result; never retry an unqualified ID against the caller's repository.

## Phase 2 - Preserve identity through materialization

- [ ] Extend the internal pending-item/base-revision representation with the verified identity fields, retaining repository/server context through parsing, normalization, and file selection.
- [ ] Use one shared resolver to produce an exact repository-qualified base spec for both default-base `plastic_diffFile` and `plastic_workspaceDiff`.
- [ ] Use the status revision ID together with its owning repository. Do not replace it with a branch tip or latest changeset, which may differ from the workspace base.
- [ ] Handle moved and deleted bases without requiring the destination to exist in history or the deleted path to exist on disk.
- [ ] Preserve explicit-revision, added-file, and private-file paths and avoid unnecessary repository lookups for empty bases.
- [ ] Keep path normalization portable across Windows and POSIX, including spaces and separator differences.
- [ ] Preserve existing bounded per-file outcome behavior. Surface missing, ambiguous, malformed, or failing identity resolution as failure for the affected comparison, with enough context to identify the requested file.
- [ ] Make resolved base identity inspectable through appropriate structured metadata without introducing unbounded raw output or exposing private configuration in generic errors.

**Gate:** no automatic pending-file comparison materializes a bare revision ID using an assumed caller repository.

## Phase 3 - Regression coverage

Add focused behavior tests through the existing CLI/mock seams:

- [ ] Parent and xlinked repositories contain the same revision number with different content. From the parent cwd, both tools retrieve the xlinked file's C# base rather than the parent's Markdown base.
- [ ] One workspace-diff request includes parent files and files in two different xlinked repositories with colliding IDs; each comparison receives the correct base.
- [ ] The same repository name on different servers cannot collapse into a single identity or cache entry.
- [ ] Nested and partial xlinks resolve the actual base owner using verified CLI behavior.
- [ ] Changed, moved, and deleted records preserve exact base content, including deletion of the containing directory where supported.
- [ ] Ordinary non-xlinked files continue to work; added/private files still compare against an empty base.
- [ ] Explicit repository-qualified revision requests remain authoritative.
- [ ] Missing or malformed identity, CLI failure, and ambiguous ownership produce an unavailable-base result and never trigger an unqualified fallback.
- [ ] Binary content, output truncation, cleanup, and one-status-snapshot behavior remain intact.

The collision test must assert retrieved content and command repository qualification, not merely a success flag or a changed label. Use focused additions to existing tests rather than duplicating unrelated diff coverage.

## Phase 4 - Validation and guidance

- [ ] Run the focused regression tests and the package's required build/type-check/test commands from `pi-plastic/`, as defined by its manifest.
- [ ] Where a suitable existing xlink workspace is available, perform a read-only check from the parent cwd and compare the result with an independently retrieved, explicitly repository-qualified base. Record remaining live-evidence gaps if unavailable; do not create or edit production xlinks to obtain test evidence.
- [ ] Update package-facing diff guidance and tool descriptions as needed to state automatic xlink base behavior and actionable ownership-resolution failures. Do not recommend changing cwd as a verified fix unless the CLI evidence supports it.
- [ ] Add an entry under `## Unreleased` in `pi-plastic/CHANGELOG.md` without changing the package version.
- [ ] Run `git diff --check` and inspect changed files for private paths, session material, and credentials.

## Acceptance criteria

- [ ] A colliding numeric revision ID in the parent repository cannot cause either automatic workspace-diff tool to return unrelated base bytes.
- [ ] Every materialized pending-file base is tied to the exact status revision and verified owning repository/server.
- [ ] Mixed-repository requests resolve each file independently while maintaining bounded execution and output.
- [ ] Unsupported or uncertain ownership is visible as a failed comparison, never as a successful or empty diff.
- [ ] Moved/deleted behavior and explicit revision semantics remain correct under the verified Plastic contract.
- [ ] Focused regression coverage and required package validation pass; any unavailable live xlink evidence is reported explicitly.

## Risks and decisions

The exact metadata and selector syntax depend on the CLI contract and must be verified before implementation. If status output does not expose ownership directly, prefer a narrowly scoped authoritative lookup over path-prefix guessing. Repository-boundary moves and deleted xlink roots may lack enough information for safe automatic materialization; report that limitation explicitly rather than substituting another base. Cwd changes alone are not sufficient proof of correct repository selection.
