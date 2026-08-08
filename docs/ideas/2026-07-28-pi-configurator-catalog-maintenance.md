---
title: pi-configurator catalog maintenance
date: 2026-07-28
type: idea
---

# pi-configurator catalog maintenance

## Question

Is `pi-configurator/catalog/toolkit-catalog-v1.json` detailed enough to justify its ongoing manual maintenance while the Pi packages are under active development?

## Current rationale

The catalog is a closed, offline trust boundary rather than just a list of packages. It supplies the configurator's reviewed facts for:

- package identity and Git source;
- dependencies, conflicts, replacements, prerequisites, consent, and platform support;
- each package's static Pi resource ownership; and
- conditions for resources registered only under known environment conditions.

This data supports guarantees that the configurator otherwise cannot make without network access, package execution, or scanning arbitrary package directories:

- It maps Pi resource filters to the affected resource through `sourcePath` or `activationOwnerPath`.
- It reports which cataloged resources are enabled or disabled in existing settings.
- It detects duplicate non-extension resource owners across a proposed selection and existing configuration.
- It can preserve or suppress inherited package settings without guessing about the package inventory.

Relevant implementation and documentation:

- `pi-configurator/README.md` — closed-catalog, offline configurator boundary.
- `pi-configurator/docs/architecture.md` — catalog authority and static resource ownership.
- `pi-configurator/src/domain/settings.rs` — translates resource inventory paths into Pi filter effects.
- `pi-configurator/src/domain/planner.rs` — detects resource-owner collisions.
- `pi-configurator/catalog/schemas/toolkit-catalog-v1.schema.json` — requires a closed resource inventory and declares `dynamicCompatibilityResources: "forbidden"`.

## Maintenance concern

The current catalog has 24 packages and 233 resource records (about 101 KB / 2,795 lines). It has no generator or synchronization tool. Adding, removing, or renaming a public tool, command, skill, prompt, agent, extension, or relevant activation condition therefore requires a separate manual catalog update.

This is not required for internal implementation changes, but it is required whenever the public Pi resource surface or its loaded path changes. That is a poor fit for frequent package development, particularly for packages with many tools.

There is also substantial mechanical repetition: package ownership, precedence text, source paths, activation owner paths, and inventory constants. The catalog is currently an additional manually maintained compatibility contract, not a derived artifact.

## Decision framing

The detailed catalog is justified only if the configurator must retain its strongest guarantees: exact filter-aware resource reporting and resource-name collision prevention. Otherwise the detailed inventory costs more than it returns.

Possible directions:

1. **Preserve the guarantees; automate the data.** Define package-owned manifests and generate or validate the embedded catalog from them for configurator releases.
2. **Reduce the configurator's guarantees.** Retain stable package-level facts (identity, source, dependencies, conflicts, consent, prerequisites), but no longer claim exact resource inventory, filtered-resource effects, or collision analysis.
3. **Split stable and volatile metadata.** Keep package-level policy in the configurator catalog; keep resource inventories with their owning packages and aggregate them only when building/releasing the configurator.

## Open questions

- Is collision detection across public Pi resources a requirement worth maintaining?
- Is precise reporting of existing `settings.json` resource filters required, or would package-level state be sufficient?
- Should local-development mode deliberately accept weaker inventory guarantees than bundled/released Git mode?
- If resource inventory remains authoritative, where should the source manifest live and what validation should prevent drift?
- Should the configurator catalog be updated only with package releases, rather than every package-development change?
