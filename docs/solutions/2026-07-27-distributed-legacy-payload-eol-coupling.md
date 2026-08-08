---
title: Preserving Byte-Sensitive Fixtures Across Platforms
status: validated
created: 2026-07-27
---

# Preserving Byte-Sensitive Fixtures Across Platforms

## Symptom

A byte-identity or checksum test fails on one platform even though the tracked artifact was not intentionally changed.

## Root cause

Checkout or generation settings can change line endings or encoding in the working copy. Raw-byte tests then observe different bytes from the unchanged repository object.

## Resolution pattern

1. Confirm whether the tracked object and intended artifact are unchanged before changing an expected hash.
2. For an intentionally retained byte-sensitive artifact, declare its required representation with repository attributes, such as LF line endings.
3. Add a focused regression that checks the worktree representation has no unexpected carriage returns or encoding changes and matches the intended digest.
4. If the artifact is only historical compatibility baggage, prefer retiring byte-parity requirements in favor of current behavioral contracts.

## Verification

- Compare tracked-object and worktree hashes and byte counts.
- Run the focused representation test on each supported platform where practical.
- Run the consuming package or integration test after the representation fix.
- Confirm no payload text was changed merely to satisfy checkout behavior.

## When to apply

Use this for deliberately frozen fixtures, snapshots, signatures, binary-compatible assets, or externally specified byte formats. Do not apply it to ordinary prose or generated files that should be normalized by the normal build process.

## Limits and tradeoffs

Repository attributes preserve an existing byte contract; they do not make that contract desirable. Distributed historical snapshots create ongoing coordination cost and should be retired when a current canonical behavior can replace them.

## Anti-patterns

- Updating an expected checksum before proving the underlying artifact changed intentionally.
- Hand-editing generated output to repair a platform conversion.
- Treating a checkout conversion as a reason to copy historical content into another package.

## Evidence

Validated during the July 2026 package-coordination work, where platform EOL conversion affected retained compatibility fixtures across multiple package owners.
