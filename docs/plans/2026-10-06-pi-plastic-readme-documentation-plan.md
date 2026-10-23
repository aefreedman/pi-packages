---
title: Pi Plastic README and public documentation readability pass
status: complete
tags: [pi-plastic, documentation, readability, packaging]
---
# README and public documentation pass

User requested splitting the oversized README into real documentation with a substantive readability/formatting pass for agents and humans. Owned package `pi-plastic`, baseline main 6a569be, local task branch `docs/readme-navigation`. Parent is sole writer; no review delegation, push, release, version bump or dependency change authorized by this task.

## Scope

- Replace the 81 KB README with a concise purpose/install/start/navigation/safety landing page.
- Ship intentionally public, date-prefixed topic docs under child `docs/`; use canonical `docs/README.md` as a task/tool index.
- Separate getting-started workflow, current consumer contract, tool-family specifics, development evidence and integration behavior. Preserve protocol limits and uncertainty semantics without repetitive giant paragraphs or historical schema-count milestones.
- Correct stale claims about generic adapters, API fields and Pi validation baseline against current source. Do not change runtime APIs or safety/default policies.
- Link the existing skill into package-local documentation progressively, not load the whole manual by default. Keep workflow guidance in skill references rather than duplicate it across docs.
- Add docs to the package files allowlist and deterministic documentation/navigation tests. No internal coordination notes, machine paths or private source captures in packed docs.

## Acceptance

Root README stays a short landing page (target under 8 KB). Every registered core tool plus loader has an index route. Local Markdown links and anchors resolve; shipped docs never require an unpacked local file. Structural tests catch stale generic-adapter/schema-count and development-version claims. New docs use date prefixes, one H1, navigational links and short topic-focused sections. Review pack entries/content for public safety.

Run focused documentation/link/schema/registration/render tests, typecheck/full suite, eval dry-run and pack dry-run from package root. Compare runtime source/index/extensions and lockfile to baseline: documentation-only except test/manifest wiring. Live CM and provider-backed behavioral tests are intentionally unnecessary for no runtime-behavior change. Keep before/after size and section coverage evidence; report scope and limitations rather than claim a browser/accessibility or agent-behavior eval.

## Completed delivery and evidence

- README reduced from 81,447 to 5,063 UTF-8 bytes (93.8% smaller). Eleven focused public topic guides plus canonical docs index; all 35 original level-two topics mapped below. Historical rollout/count/version claims were corrected rather than copied as current facts.
- Task index, exact 27-core-plus-loader lookup, section anchors, cross-topic links and progressive same-package skill routing. Tables/short paragraphs separate call intent, controls, observations, failures, bounds and validation limits; actual API/default/safety behavior unchanged.
- Added docs publishing allowlist plus repository-only documentation tests wired into npm test and test:docs. Current package version 0.7.6 and SDK/TUI 1.0.2 dependencies unchanged.
- Full npm test and separate typecheck passed. Final packed-doc check passed: 12 manual/index pages, 28 tool routes, 145 local links/anchors/packed targets, 36 example call name/parameter checks. Markdown table widths/H1/date prefixes/page bounds/baseline wording checked. Eval dry-run validated 9 cases × 3 conditions without paid/live provider trials.
- Pack dry-run 159 entries: all 12 docs included; no tests/evals/private plans/settings included. New consumer content scan found no tested credential/machine-coordinate/private-fixture patterns. Runtime src/extensions/index.ts and package-lock.json compare identical to baseline; whitespace check passed.
- Private logs/pack manifest remain outside repositories. First doc check caught a test regex excluding the loader's underscore; corrected to include the actual public name. No runtime defect or live mutation was involved.
- Live CM/provider/doc-reading behavioral/accessibility/browser validation intentionally not performed for this documentation-only task. Existing workflow semantics/restrictions retained, including CP-profile limits, message admission, uncertain review updates, format grammar and no implicit retry/rollback. Local child-package commit `22c5581` on `docs/readme-navigation`; child worktree clean after commit. Workspace plan remains separate. No main integration, release/version/publication/push.

## Original section coverage

| Original README section | Current location |
|---|---|
| Tool presentation | Integrations: tool displays |
| Structured `plastic_status` output | Status |
| Shelveset and code-review deletion | Shelvesets and reviews: object deletion |
| Branch deletion (`plastic_branchDelete`) | Workspace operations: branchDelete |
| Typed shelveset and code-review writes | Shelvesets and reviews |
| Typed review patch (`plastic_patch`) | Diffs and patches: patch generation/publication |
| Typed closeout (`plastic_mergeToBranch`) | Merging: mergeToBranch |
| Structured branch-read output | Discovery: currentBranch/branchExists |
| Structured branch-list output | Discovery: branchList |
| Workspace-list structured output | Discovery: workspaceList |
| Shelveset-list structured output | Discovery: shelvesetList |
| Code-review-find structured output | Discovery: codeReviewFind |
| Consolidated diff structured output | Diffs and patches: diff modes/loaded bases/bounds |
| Workspace-free server merge receipts | Merging: mergeBranches |
| Plastic branch footer status | Integrations: Plastic branch footer |
| File-discovery filter | Integrations: file-discovery filter |
| Mutation execution | Safety and receipts: authorization/preflight/failure |
| Switch-branch receipts | Workspace operations: switchBranch |
| Workspace merge/finalization receipts | Merging: merge/finalizeMerge |
| Delete/change conflict removal receipts | Workspace operations: resolveDeleteChangeConflict |
| Undo command receipts | Workspace operations: undo |
| Add command receipts | Workspace operations: add |
| Update command receipts | Workspace operations: update |
| Checkin and branch-create receipts | Workspace operations: checkin/branchCreate |
| Tools | Docs index and tools/loading |
| Dynamic tool loading | Tools and loading |
| Safety behavior | README essentials and safety/receipts |
| Patch generation examples | Diffs and patches |
| Included skill | README and progressive skill/doc routing |
| Install | Setup |
| Requirements | README summary and setup |
| Testing | Development |
| Constrained sampling compatibility | Development: constrained sampling |
| Implementation notes | Development: source map/API |
| License | README |
