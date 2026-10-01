---
title: "Codecks structured domains — accepted delivery"
status: complete
tags:
  - pi-codecks
  - structured-content
  - acceptance
packages:
  - pi-codecks
---

# Codecks structured domains — accepted delivery

Parent accepted the completed Codecks rollout at **`6e3cb84568f6b83aa442992db925769f9cef8eab`**, on `feat/structured-codecks-domains`. This is implementation acceptance, not authorization to merge into `main`, push, publish, change versions or update installed consumers. Package `main` remains `ea9ce1b059c18ac228c06ecadd0651d8cdb96f3e`.

## Delivered scope

**42 native contracts; seven explicit exclusions; no pending assigned Codecks tool.** The accepted card-get/search pilots are preserved. Batch is the third foundation contract; the remaining domains contribute cards (15), entities (9), conversations (11) and reports (4). Definitions supply real producer seams, closed bounded v1 schemas and matching projectors; schema presence alone does not count as implementation.

The public authoritative roster and consumer guidance are in `pi-codecks/references/codecks/structured-output-index.md`, with domain references alongside it. Exclusions remain presentation-only `codecks_card_get_formatted`, arbitrary raw `codecks_query`/`codecks_dispatch`, optional diagnostics `codecks_debug_logged_in_user_resolvable_participation`/`codecks_debug_logged_in_user_resolvables`, and out-of-scope profile/discovery `codecks_profile_select`/`codecks_tool_search`. Their legacy availability is unchanged.

Native payloads originate in operations, not rendered text/private Pi details. Producer validation ends at the execute adapter; it does not police foreign hooks or require Safety Rails. Existing core interfaces, input aliases, request policy, canonical pacing/credential/cache/ALS ownership and no-replay policy are preserved. The separately approved opt-in shared done-transition observation callback captures pre-default facts during the same scan; default history/velocity callers retain legacy behavior.

Batch preserves all 25 input positions/duplicates with explicit lookup/projection outcomes, separate source/projected counts, existing 65,536-byte per-card bounds and a 2,097,152-byte aggregate ceiling. Domain receipts distinguish observed source facts/calculations and definite/indeterminate effects. Output errors retain bounded valid reconciliation identities/keys/fingerprints/genuine artifacts, explicit compaction and uncertainty; they never authorize replay. Registered attachment errors now have bounded native errors while legacy core preserves the original escaping Error identity. All containment, symlink, source-drift, zero-network/upload/dispatch and no-retry assertions were retained.

## Independent parent execution

Parent independently executed **all 17 gates** from the package manifest root on the exact clean accepted head. All exited 0; source/head/index were checked before and after. Measured elapsed time: **280.34 seconds**. Logs and runner are retained locally under ignored `archive/codecks-structured-domains-parent-final/`; `head.txt`, `results.tsv`, individual logs and clean/index snapshots bind this execution. These are new parent executions, not reclassification of prior worker logs.

- Standard gates: typecheck, complete unit chain, actual Pi card-get/search host, lifecycle smoke, dry pack, manifest validation and isolated packed-consumer smoke.
- Additional gates: batch output and actual-host suites; done-observation seam; cards read/write/bulk; entities; conversations; reports; actual Pi structured-domain host.
- Focused results: batch 18; cards 9 read/35 write/11 bulk; entities 35; conversations 17 (including frozen legacy comparisons); reports 502 assertions. Named node:test summaries report no failures/cancellations/skips. Unit chain reaches final package validation.
- Actual pilot/search host: 21 scripted turns/42 local model calls/27 fake fetches. Batch: 10 scenarios/20 local calls/7 fake fetches. New domains: 26 turns/52 local calls/41 fake fetches. All report zero real transports. Lifecycle smoke covers seven settled turns plus startup/new/fork.
- Consumers include direct, codemode, non-codemode nested execution, SDK final events and JSON-event conversion; native semantic errors versus rejection, post-send uncertainty/no replay, bulk fingerprint/artifact readback and transcript boundaries are exercised.
- Parent reviewed dry-pack's **104 intentional public files**. Required operation/schema/runtime/reference assets are included; tests, private handoffs, scratch scripts and runtime state are excluded. Packed standalone consumers and inert external-helper/built-in1Password fixtures pass. Disposable local packed-consumer setup is not a global/workspace dependency update.

Package remains **0.14.2**, package-local Pi validation **0.99.2**, Node **24.13.0**. No dependency/lockfile change accompanied the domain integration.

## One independent source reviewer

The single fresh reviewer inspected the full integrated candidate and found one concrete P1: report observations copied unqueried `customLabel` instead of queried `run.name`. Parent confirmed and approved only that correction. Atomic commit `6e3cb84` maps own observed `name` to public `customLabel` without renderer fallback/coercion; focused fixtures now use real query fields and genuinely exercise absent/null/empty/nonempty rows in both report variants and both formats, retaining one-request/legacy/totals/completeness checks.

The same reviewer completed the targeted fix/blast-radius recheck with **OK, no findings** (run `57cdabec-d902-4fa3-a6b9-06d50d1d92fa`). Review evidence is source-only, not independent compiler/test execution. Parent's separate 17-gate execution supplies the final runtime/build/package evidence.

## Preserved failures and recovery

Original failed records remain failed: interrupted foundation runner/NUL-corrupted child status; cards' 7,200,000 ms deadline; rejected retained-lane key; missing reviewer `structured_output`; same-workflow resumed output-path collision. Windows scratch-path/encoding issues, truncated empty-test invocation and stale interface/assertion failures remain failed/invalid evidence, never credited as passing. Partial source/patches/logs were retained; official same-role native resumes or explicitly labeled same-role recovery were used, with no hidden CLI/foreground/model fallback or installs. All domain commits and historical worktrees/branches remain preserved.

## Limits and next decision

No live Codecks/real credential-provider, paid-provider, Safety Rails or JSON CLI/RPC **wire** evidence is claimed. SDK JSON-event conversion is not wire execution. Source completeness remains explicitly sampled/bounded/unverified where appropriate; acknowledgments are not invented readback. No post-hook enforcement or absolute secret-absence guarantee is claimed. The existing dev-transitive advisory remains outside scope.

Safety Rails, native discovery, SDK/auth/query migration and sibling-package expansions remain separately planned/unimplemented by this task. Any feature-to-main merge, push, release/publication, version bump or installed-consumer update needs separate user authorization.
