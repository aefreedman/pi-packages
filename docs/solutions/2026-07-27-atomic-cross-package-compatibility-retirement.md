---
title: Coordinating Breaking Changes Across Package Boundaries
status: validated
created: 2026-07-27
---

# Coordinating Breaking Changes Across Package Boundaries

## Symptom

A package-local breaking change cannot be validated or released independently because another package provides a shared registry, alias, runtime service, fixture, schema, or copied resource.

## Root cause

The affected behavior is a package-set contract rather than a single-repository contract. Integrating one package early can leave consumers or providers referring to a removed surface.

## Resolution pattern

1. Inventory every owner, consumer, copied artifact, registration, test fixture, and public reference before editing.
2. Create a package-set manifest with integration branches, base commits, task commits, validation commands, generated-output policy, and explicit skips.
3. Keep each removal/change commit on its task branch until all package-local gates pass.
4. Validate the exact combined task-commit composition, including both supported load orders and owner-absent diagnostics where a shared service remains.
5. Fast-forward recorded integration branches only after the package-set gate passes; stop if a branch moved, is dirty, or needs a non-fast-forward merge.
6. Record blockers, remediation commits, rerun evidence, and final integration commits in a parent ledger.

## Verification

- Every package builds, tests, and packs at its recorded task commit.
- The combined composition exposes each surviving capability exactly once.
- Removed aliases, providers, and copied artifacts are absent from source, package contents, and runtime inventory.
- Consumers fail with a structured diagnostic when a required surviving provider is absent.

## When to apply

Use this for shared runtime contracts, registries, provider/consumer APIs, migration formats, cross-package aliases, or distributed compatibility layers. Use ordinary repository-local delivery for genuinely independent changes.

## Limits and tradeoffs

Atomic coordination increases planning and validation cost. It is justified only when intermediate package states would be invalid, unsafe, or misleading.

## Anti-patterns

- Integrating one package because its local tests pass while the package-set contract remains unresolved.
- Discovering dependent owners only after deleting a shared surface.
- Rebasing or improvising merges to force the package set through a moved integration branch.

## Evidence

Validated during July 2026 package coordination, where a distributed compatibility contract required several owners to reach a jointly valid state before the consumer gate could pass.
