---
title: "Pi 1.2.0 native tool namespace coverage"
status: draft
tags:
  - discovery
  - codemode
  - namespaces
packages:
  - pi-codecks
  - pi-plastic
---
# Pi 1.2.0 native tool namespace coverage

Companion to the [pending native discovery migration plan](2026-09-29-pi-native-discovery-plan.md). These notes capture the 2026-10-13 compatibility review and proposed acceptance coverage, not delivered integration evidence or authorization to implement.

## Observed baseline

The installed Pi 1.2.0 changelog and complete `docs/extensions.md` and `docs/codemode.md` were reviewed. Current Codecks and Plastic registrations retain package-specific loaders and do not declare native tool namespaces. The migration plan already calls for namespace metadata; incorporate the new alias contract into that work rather than creating a parallel discovery system.

- Tool namespaces use `{ name, aliases, description, instructions }`. Pi 1.2.0 adds aliases, matched by codemode's `describeNamespace()` and the `namespace` option of `searchTools()`.
- Namespace descriptions provide compact routing metadata. Longer instructions are retrieved on demand; tool-specific safety requirements must remain available without relying on a namespace lookup.
- Native `tool_search` and codemode discovery are distinct interfaces. Namespace-filtered `searchTools()` does not establish a model-facing namespace filter on standalone `tool_search`; recheck the latest API before implementation.
- `reachesTools(input)` declares possible nested tool reachability as `"all"` or input words that may identify tools/namespaces. Pi uses it for late registration/MCP readiness and recognizing replacement codemode/tool-search tools. It is not a permission or ownership boundary.
- No production replacement codemode/tool-search orchestrator was found in the reviewed workspace source. Package loader tools activate registrations; do not add `reachesTools` mechanically to every loader or ordinary domain operation.
- Pi 1.2.0 emits input constraints in codemode declarations. Existing integer/bound/length/pattern schemas benefit automatically. Structured failures can still resolve data: consumers must inspect `ok` and separately handle no-DTO rejection.

## Proposed registration coverage

Choose stable Codecks and Plastic namespace names and useful package/domain aliases during implementation. Preserve public tool names and current execution validation. A namespace must not impersonate an MCP server or imply that ranking verifies package ownership.

Keep Codecks profile selection model-only as proposed in the migration plan. Keep forbidden, hidden, disabled, and opt-in raw/debug tools out of default discovery. Namespace adoption must not make them reachable.

Unity and Unity Docs are possible later adopters of the same conventions, not additions to this Codecks/Plastic migration's implementation scope.

## Proposed real-host acceptance checks

Use isolated current-stable host sessions, local scripted providers, and fake transports; no credentials, paid calls, MCP connections, or real mutations are needed.

1. `describeNamespace()` resolves the canonical namespace and each alias to the same intended tools/instructions. Test documented identifier normalization and unknown namespace behavior against the actual host.
2. `searchTools(query, { namespace, limit })` returns only callable tools in the selected namespace. Exercise canonical names, aliases, bounded results, unknown namespaces, and a competing unrelated namespace.
3. Deferred tools remain callable before model discovery; model-only and hidden tools remain uncallable. Explicit registry exclusions survive namespace search and restoration.
4. Namespace discovery does not activate model declarations by itself; native `tool_search` activation remains separately tested through its actual result contract.
5. Essential safety guidance remains available in normal and codemode-only loadouts, including when a script calls a deferred tool without first requesting namespace instructions.
6. `describeTool()` exposes representative integer, minimum/maximum, string/array bounds, patterns, and schema-declared defaults. Assert semantic constraints rather than brittle whole-declaration snapshots; do not invent schema defaults merely to obtain tags.
7. Structured child errors remain errors in native receipts even if a script catches them or returns successfully. Retain existing hook/redaction and no-DTO rejection coverage.
8. If the design later introduces a replacement orchestrator or late tool registration, add focused `reachesTools` readiness coverage then. Do not claim MCP readiness from offline non-MCP fixtures.

## Related version-pinning concern

Consumer compatibility and validation reproducibility are separate. Packages generally declare wildcard Pi peers, while development manifests and lockfiles select an exact validation runtime. Workspace policy requires current-stable validation, not hand-maintained copies of that version in every assertion and script.

A separate maintenance improvement could derive expected host versions from each owning package's manifest, let lockfiles preserve exact installed dependencies, and use one explicit current-stable baseline check per validation workflow. Refresh that baseline deliberately; do not run tests against a floating `latest` dependency on every invocation, silently relax the latest-stable policy, or rewrite historical regression fixtures. Pinning changes are not authorized by this documentation reorganization.

## Sources and limitations

- Installed Pi 1.2.0 `CHANGELOG.md`: namespace aliases, `reachesTools`, constraint declarations, and structured-failure description correction.
- Installed Pi `docs/extensions.md`: tool exposure, namespaces, nested execution, and reachability contracts.
- Installed Pi `docs/codemode.md`: namespace discovery, declarations, and script failure semantics.
- Workspace `pi-codecks/index.ts`, `pi-plastic/src/pi/register.ts`, and existing real-host structured-output fixtures.

These are source/documentation observations. Namespace adoption and the acceptance checks above have not been implemented or run. Revalidate latest-stable APIs when scheduling the migration; preserve the original plan's explicitly historical 0.99.1 evidence.
