---
title: Session tooling — spec and release summary
status: complete
packages:
  - pi-package-development
  - pi-unity
tags:
  - session-analysis
  - release
---

# Session tooling — spec and release summary

## Outcome

Investigation, implementation, validation and authorized publication are complete. Both packages are published with npm provenance; registry `gitHead`, annotated tags and remote main match the tested commits. Published-consumer checks passed. Both local checkouts are clean on main; their task branches were deleted locally and remotely.

| Package | Release | Exact release commit |
|---|---|---|
| `pi-package-development` | [0.5.0](https://github.com/aefreedman/pi-package-development/releases/tag/v0.5.0) | `b6a66e89107e3f784fedc317d68fd697268d3a18` |
| `pi-unity` | [0.12.1](https://github.com/aefreedman/pi-unity/releases/tag/v0.12.1) | `82fff1fcbe29d73262841f85e461d180dead351e` |

## Implemented spec

**Analyzer:** an evidence workbench, not an automated diagnosis engine. Correct native identity, copied-history deduplication, event-time filtering and strict call matching; preserve independent executions and disclose unsupported/incomplete evidence. Bounded scan/query tools provide paginated observations with scoped, expiring references. Arbitrary names, paths and payloads remain hidden by default; exact local locators require explicit opt-in and user authorization. Remove canned diagnoses and source-marker “fixed” claims.

**Unity:** accept valid normalized-JSON-only evidence and reject inconsistent/contradictory artifacts. Separate inspection success from test success. Surface Pipeline rejection/timeout as native failure with bounded, redacted CLI diagnostics; preserve uncertain effects without automatic retry or fallback. Document serial independent single-selector tests, stopping on failure/uncertainty. Match existing Windows project aliases by physical path so connected discovery does not misclassify an open copy as closed.

**Dependencies:** package-local Pi baseline 0.85.1 resolves patched `brace-expansion` 5.0.9 and `undici` 8.9.0. Full/production audits and the published-consumer audit are clean. Consumer-managed older Pi hosts require separate updating; installed host and peer compatibility ranges were not changed.

## Verification

- Exact-commit clean installs: analyzer 66 tests; Unity 17 test programs. Actual tarballs and published npm installations passed native extension/resource and synthetic behavior checks. Packed inventories: analyzer 63 files; Unity 30. Repository/packed signature scans found no credential/private-path matches; development assets excluded.
- Linux, Windows and macOS CI passed for both releases. Unity's first Windows run exposed the alias mismatch; the fix passed a failing-before/passing-after regression and all three CI platforms.
- Live smoke on Unity 6000.5.5f1 / Pipeline 0.6.0-exp.1 / CLI 1.0.0-beta.9: inspection, read-only eval, serial EditMode fixtures (9 + 12 passing tests), and exact normalized-only artifact inspection passed. Results remain in the selected project's Logs. No fallback, PlayMode tests or source/scene edits.
- Analyzer [publication workflow](https://github.com/aefreedman/pi-package-development/actions/runs/34496540897) initially hit npm propagation delay after successful publishing; later exact-identity reconciliation passed and skipped republishing. Unity [publication workflow](https://github.com/aefreedman/pi-unity/actions/runs/34496540427) passed.
- These checks do not establish model reliability, investigation-efficiency gains or exhaustive live-platform coverage.

## Deferred and separate work

- Workflow authority/live-writer prompts remain parked at `c673aed`, behavior unverified; three-root delegation contract unimplemented.
- Plastic backend discovery remains unchanged at `d4b20cc`, blocked pending trusted non-GUI executable and actual invocation evidence.
- Unimplemented: UTF-8 Python guidance, broader Unity lifecycle/model regressions, semantic asset-merge guidance and analyzer/manual benchmarks.
- Narrative guidance was preserved on compound-package remote main `5bb4812`; its local checkout was removed. No migration into another package planned.
- The authorized project Pipeline upgrade to 0.6.0-exp.1 is separate from npm delivery; its Plastic review/check-in was not performed.

## Cleanup

Consolidated this investigation's three documents here and deleted duplicates. No stale compound references were found in local Pi settings/editor workspace. Temporary validation checkouts/consumers were removed; managed evidence retained. Unrelated plans, deferred branches and installed runtimes were left untouched.
