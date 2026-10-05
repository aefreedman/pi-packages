---
title: "Update pi-codecks credentials and authentication"
status: "complete"
packages:
  - "pi-codecks"
tags:
  - "authentication"
---
# Update pi-codecks credentials and authentication

## Completion status

The authentication implementation plan is complete on `feature/api-token-auth`: `b820a6d` implements the credential migration and `08a3b45` commits shared Org actor workflows, named-user hand add/remove, creation rules, and real Pi-host lifecycle smoke coverage. The package working tree is clean. Full credential-free tests, typecheck, package validation, tarball smoke, and controlled Test-deck live checks passed; the subsequent real-host smoke passed with zero network calls.

Retained boundaries: configured account remains required; ORG has no own hand/bookmarks; ORG creation's ambiguous `putOnHand` flag remains guarded, with explicit existing-card hand tools available instead. Assigned deckless creation has offline rather than live coverage. Persisted-session resume and in-flight profile snapshots have unit coverage but not real-host smoke coverage. Hand ordering cannot be atomic against concurrent remote edits. Token permission/project/expiry administration was not audited. These are documented limits, not claims of complete API or all-account coverage.

Branch integration, push and release/publication have not been performed. The companion SDK/API improvements plan remains separate and unfinished. The checkpoints below are historical evidence; their earlier pending-work statements are superseded by this completion status.

## Implementation checkpoint

The auth migration was committed on `pi-codecks` branch `feature/api-token-auth` as `b820a6d`; subsequent shared-actor follow-up changes were later committed as `08a3b45`. No push, release, or version bump. Delegated workers and the independent reviewer used `openai-codex/gpt-6-sol`. Workflow `39ffccf8-c9b7-4257-b226-42e806eccf80` and its corrective follow-ups are complete.

Full credential-free tests and typecheck passed after the final corrections. Package manifest, installed-tarball smoke, pack dry-run, and tool-loading eval dry-run passed during integration before the final focused fixes. The independent review's cross-account velocity-cache blocker was fixed with account/base/profile checks and regression coverage. Parent inspection's documented error-envelope and normalized account-identity mismatches were also fixed and tested. At that checkpoint, registered Pi lifecycle behavior had mocked integration coverage only; a later isolated real Pi-host lifecycle smoke is recorded below.

After shell/Pi restart, both configured profile references were available. Sequential live checks through the edited checkout authenticated ORG and PERSONAL, resolved the same unique `Test` deck under both, and resolved PERSONAL user identity. The focused live validation passed ORG create/content update/Done with readback and PERSONAL create/comment/Done with readback. PERSONAL attachment signing, upload, and registration returned success; independent attachment relation readback was not performed. Both uniquely named fixture cards remain in `Test` marked Done, not deleted or archived. No credentials or reference values were printed. Temporary local validation script and attachment source were removed.

Remaining live work: ORG has no own personal desk/hand/bookmarks; named-human hand reads are implemented with explicit verified `userId` but have only credential-free synthetic query coverage. `putOnHand` write target semantics remain unverified; no named human target was approved for live manipulation. Assigned deckless and decked unassigned create are allowed by the stated invariant, with offline payload tests; unassigned plus deckless is rejected. No live deckless mutation was attempted. Existing deck/milestone/run updates have no ORG kind prohibition; producer permission remains enforced by Codecks. The original Test-only `$6u5` omitted-`userId` comment attempt remains inconclusive and was never replayed. On a distinct verified Test fixture `$6u6`, a fresh omitted-`userId` request returned HTTP 400 and an exact read showed no Comment; that fixture was read back Done. After bounded diagnostic improvements, a new marker on `$6u6` returned HTTP 400 with the safe reason `body must have property 'userId'` and zero marker matches. Read-only queries identified the ORG authenticated principal as `kind=api_token`, `isIntegration=true`, matching the ORG-created card's creator and differing from its human assignee. One corrected request with a new marker and that exact principal as `userId` succeeded; exact readback showed one Comment whose author name matched the card creator name. The temporary test-only allowance was removed. A subsequent fresh Test fixture `$6u7` verified ORG attachment signing, upload and registration with independent `card.attachments` relation readback, plus Review, reply, author-owned entry edit, close/reopen and Blocker via unique content/state readbacks. The old `$6u5` fixture was read-only reconciled (no current Comment threads) and marked Done with exact readback, without replaying its uncertain old write. The later open Blocker on `$6u7` was closed in one exact-Test operation with thread-state readback; a subsequent exact card read showed status `not_started`, so the fixture was marked Done once and exact readback confirmed Done. Shared ORG tools use the verified API-token principal for actor fields; direct model-facing actor dispatch, personal desk/bookmarks and ORG putOnHand guards remain. Token permissions/project scope/expiry have not been audited beyond demonstrated access. Do not claim complete organization-write coverage.

**Finishing checkpoint (September 28, 2026):** `b820a6d` was the user-approved auth migration commit; shared actor and finishing corrections remain unstaged. On exact Test fixture `$6u7`, the open ORG-owned Blocker was closed once with state readback. Review/Blocker actions had changed the card's status to `not_started`, so the now-closed fixture was updated once to Done with exact deck/card/status readback. No old `$6u5` comment replay or new non-Test write occurred. ORG single/bulk create and bulk assignee removal now enforce the user's invariant (unassigned and deckless disallowed); offline cases cover decked unassigned, assigned deckless, PERSONAL default self-assignee and clearAssignee on an already deckless card. ORG named-human hand reads require an explicit verified human `userId`, while own hand/bookmarks remain unavailable; ORG `putOnHand` stays guarded because its boolean does not establish the human target. No named human hand was live-tested without separate target confirmation. Existing deck/milestone/run producer-like tools remain ORG-enabled subject to backend permission; no producerId or new action was invented. Local mocked registered Pi lifecycle coverage remains; the SDK offers an in-memory session manager, but a true `agent_settled` host event still needs a model turn, so no unguided real-host test or user-session mutation was attempted.

Temporary limitations: account/subdomain configuration remains required; organization-token personal desk/bookmarks and implicit own-hand operations fail closed; ORG create requires a deck or an explicit assignee and rejects both absent; observation cache reuse requires full refresh because effective visibility changes cannot be established. A target-specific `putOnHand` wire contract and separately approved human target are needed before any further live hand write. In a subsequent explicitly authorized bounded investigation, ORG account roles identified exactly one active human Aaron, and an exact Test-deck fixture was created assigned to Aaron with `putOnHand:false`. A source-informed one-card `handQueue/addCardsToOwner` write with explicit Aaron userId, accountId and sessionId received a definite HTTP 400 without a safe field-level diagnostic. Exact Aaron queue readback confirmed zero fixture matches and all five pre-existing entries in the same order. The unique fixture was marked Done with exact readback; no hand removal was necessary or attempted. Source-only `handQueue/removeCards` remains unverified. No public hand-write path was retained. At that checkpoint the next step required narrowly redacted web-app Network **action URL and JSON body** for both adding and removing one card on Aaron's hand (no headers, cookies, tokens, HAR or unrelated entries); no prior write was retried. The user supplied those exact target-bearing schemas in a subsequent checkpoint. A new distinct uniquely marked Test fixture assigned to Aaron was appended only after two fresh complete active queue reads verified five sorted unique entries and no drift. One `handQueue/setCardOrders` dispatch used the complete current ordered list plus the one fixture ID as final entry and only that ID as `draggedCardIds`, with `userId` selecting Aaron (not ORG actor). Exact queue readback showed six entries, fixture last and all five original IDs in the same order. One `handQueue/removeCards` dispatch carried only the fixture card ID and Aaron userId; readback restored five original entries in their original order, with no fixture. One Done update for the same Test fixture was confirmed by exact card/deck/status readback and the final hand read still matched baseline. No captured IDs/session/orders were reused; no personal token, deletion, archive, or non-Test write. `card_add_to_hand` and `card_remove_from_hand` are focused, dynamically discoverable tools for existing cards; ORG requires a verified human target, PERSONAL defaults to self but may target a human subject to backend rights. Full-order truncation, ambiguity, and drift fail closed, and direct raw hand dispatch is guarded. The Codecks server offers no atomic hand-order compare-and-swap in this observed contract, so a concurrent edit after pre-dispatch recheck remains a residual risk. `cards/create.putOnHand` ORG semantics remain separately guarded. SDK/API improvement work remains separate.

**Isolated real Pi-host checkpoint (September 28, 2026):** `npm run test:pi-host-smoke` passed using the installed Pi SDK's real `AgentSessionRuntime`, an in-memory session manager and settings manager, a temporary agent directory, the edited checkout `index.ts` extension loaded by Pi, and a deterministic registered local model provider returning valid assistant/tool-call streams. Seven actual prompt turns executed `codecks_profile_select` through Pi and yielded seven real `agent_settled` events; `session_start` reasons were `startup`, `new`, and `fork`. Task-scoped PERSONAL reverted to ORG after settle; session-scoped PERSONAL persisted across turns; new and in-memory fork reset to ORG. The test injected synthetic profile configuration without resolving any Codecks credential and asserted zero network fetches, no extension errors, no user-session changes, and no Codecks query/write. `switchSession()`/resume on persisted files and in-flight Codecks request snapshots remain untested by this smoke; the existing mocked harness covers additional callback-specific assertions. No SDK dependency/version change, commit, push or release.

## Goal and boundary

Support Codecks organization and personal API tokens through the existing environment, external-helper, and built-in 1Password providers. Preserve explicit mutation intent, bounded requests, credential isolation, and accurate partial results.

This plan owns credential resolution, HTTP authentication, principal identity, permission errors, actor behavior, and token-visible data provenance. The companion [SDK/API improvements plan](2026-09-28-pi-codecks-sdk-api-improvements-plan.md) owns query validation, filtering, aggregates, and SDK evaluation. Authentication migration does not depend on SDK adoption. Retain existing rate-limit unit handling and retry policy in both plans.

Prepared September 28, 2026 against pi-codecks commit `1c1291b`. No credentials were retrieved, live account requests made, or tracker mutations performed during research. The user already has organization and personal tokens in 1Password accessible through a service account. Their permissions, projects, expiry dates, and secret references remain unverified. This document authorizes no implementation, live writes, release, or version bump by itself.

## Sources and upstream contract

- [Codecks API manual](https://manual.codecks.io/api/), labeled September 2026 beta.
- [Official SDK README](https://github.com/codecks-io/fetch/blob/main/README.md).

Organization tokens (`cdxat_`) and personal tokens (`cdxut_`) use the Authorization header with the Bearer scheme. Each belongs to one organization. `X-Account` is optional; a mismatch produces HTTP 400 `token_account_mismatch`. Organization tokens have selected permissions and project visibility. Personal tokens act within their owner's current membership and role. Prefixes identify token kind, not granted scopes.

The SDK README states that legacy `X-Auth-Token` stops working on **December 31, 2026**. That deadline comes from the SDK README, not the reviewed manual.

Personal data and user-centric operations need a personal identity. API authentication can fail with `invalid_token`, `token_expired`, `not_a_member`, or `user_api_tokens_disabled`. Forbidden fields produce HTTP 403 `missing_scope`; they are not silently omitted.

## Current implementation gaps

Source anchors are approximate and will move during implementation.

| Area | Evidence | Required change |
| --- | --- | --- |
| HTTP authentication | `src/codecks-core.ts:2439` and `:3552` send legacy headers, including upload signing. | Centralize new authentication headers across query, dispatch, identity checks, and signing. |
| Account configuration | `getBaseConfig` around `:480` requires a subdomain; URL builders around `:2280` depend on it. | Separate account identity, URL subdomain, and optional account assertion. |
| 1Password profiles | `src/codecks-onepassword.ts` resolves one global reference; profiles affect cache identity but not reference selection. | Support explicit profile-specific references. |
| Human identity | `fetchLoggedInUser` around `:3869` is used by creation, bulk normalization, conversations, attachments, and personal workflows. | Separate authenticated principal from optional human user. |
| Bulk defaults | Normalization around `:7994` defaults assignment to the logged-in user and includes that actor in payloads. | Define organization-token assignment and authorship without inventing a user. |
| Live checks | Identity validation around `:3846` requires `loggedInUser`. | Authenticate both token kinds through account identity. |
| Errors | `requestJson` around `:3497` flattens most non-429 errors into strings. | Preserve sanitized status, API code, path, and required scope through a shared error contract. |

These are source observations, not confirmed live failures for every affected operation.

## Recommended design

### Profiles and credentials

Use the organization profile by default. When the user asks the agent to use their personal token, the agent must be able to select the personal profile through a model-facing tool without requiring a slash command, terminal change, or user-managed environment update. Organization tokens may write when permitted; they are not inherently read-only. Never switch profiles or providers automatically after a failure.

Expose a narrowly scoped profile-selection tool accepting only configured profile names (ORG or PERSONAL), never credentials, secret references, or environment edits. The agent selects PERSONAL when requested by the user and can select ORG to return to the default. For a request scoped to one task, restore the prior selection when that task ends; retain personal selection for the session only when the user requests that scope. Include the selection capability in dynamic tool discovery and describe its user-intent requirement. Selection does not authorize tracker writes.

Store active selection in session-local state, initialized to ORG, rather than mutating process.env. Environment variables configure both credential sources; CODECKS_PROFILE is only an optional startup override. Define and test reset/resume/fork behavior so a new session defaults to ORG and session restoration cannot import another session's selection. Resolve one credential and principal context per operation and retain it through reads, previews, and writes; a switch affects only subsequently started operations. Prevent cross-profile identity/entity cache reuse and application of previews prepared under another principal or organization. Diagnostics may identify token kind but must not expose tokens, private reference values, or private cache digests.

Extend the existing 1Password provider rather than replace it. Proposed configuration: `CODECKS_PROFILE_<KEY>_ONEPASSWORD_REFERENCE` takes precedence over `PI_CODECKS_ONEPASSWORD_REFERENCE`. Retain the global setting for single-profile setups. An explicitly invalid profile reference fails rather than falling back. Store actual references and service-account credentials only in trusted local launcher configuration, outside tracked files and model-facing arguments.

Privately infer kind from the documented token prefixes after resolution. Unknown formats receive an unsupported-token migration error. Recommend removing legacy transport from the migrated path rather than adding dual-header or automatic fallback behavior; document this intentional configuration change.

### Account identity and visibility

Use a minimal `_root.account` query for authentication. Retain a configured subdomain as an optional `X-Account` assertion to catch wrong-organization secrets. Make subdomain configuration optional only after URL builders, helper metadata, caches, and report organization keys support token-derived identity. The published schema documents `account.subdomain`; confirm its live accessibility before depending on it.

A complete scan is complete within token-visible projects, not necessarily the whole organization. Carry that qualification through search, previews, velocity observations, and reports. Do not merge differing visibility snapshots into apparently exhaustive caches or interpret invisible cards as deleted/zero delivery. Choose a cache identity or invalidation strategy that accounts for changed project permissions even when the token itself is unchanged; if effective scope cannot be established, report that limitation instead of claiming coverage.

### Personal and organization writes

Classify all `fetchLoggedInUser` call sites. Personal inbox, hand, bookmarks, and `putOnHand` must report a personal-token requirement for organization credentials before dispatch. Account-level writes must not require a human identity unnecessarily.

Verify actor requirements for create, comments/reviews/blockers/replies, attachments, and thread lifecycle. The manual's create example omits `userId`; remove injected actor fields only where the action contract is established. Never use an assignee as a substitute authenticated author.

Preserve valid personal assignment defaults. For organization bulk create, require explicit assignment or explicitly supported unassigned behavior rather than guessing a user. Reflect authorship and assignment in previews. Verify deckless/private-card behavior before enabling it for organization tokens. Bind preview fingerprints to non-secret principal/account context as well as payloads.

## Implementation sequence

1. **Inventory identity and permission dependencies.** Enumerate credential entry points, HTTP sinks, user-dependent tools, and actor payloads. Record known minimum scopes; leave undocumented action requirements unknown. Check that optional enrichment does not unnecessarily demand admin scopes. Broad schema/query optimization belongs to the companion plan.
2. **Migrate credential resolution and headers.** Add profile references, agent-accessible session profile selection, and operation principal context. Preserve private reuse keys, helper deadlines, cancellation, generation-specific 401 eviction, and no provider fallback. Cover `/s3/sign`; never forward Codecks credentials to signed storage destinations. Audit redaction for new token formats and Authorization headers across errors, CLI output, and artifacts.
3. **Implement account and actor behavior.** Replace universal logged-in-user authentication, add personal-only guards, adapt verified organization writes/defaults, and isolate previews/caches by identity and visibility. Preserve or explicitly version the external-helper protocol if optional account metadata requires a shape change.
4. **Establish the shared error contract.** Preserve bounded sanitized HTTP status, API code, path, and required scope. Map authentication, account mismatch, and permission failures separately from helper failures. The companion plan extends this contract for query errors. Never retry with a different credential or interpret 403 as expiry/absence.
5. **Validate and document.** Update README, SECURITY, helper protocol as needed, testing guidance, profile skill reference, inbox guidance, and `Unreleased` changelog. Audit integration/eval launchers for legacy headers, identity assumptions, and leakage. Keep current transport and rate-limit semantics.

Run focused credential, transport, identity, bulk-preview, and redaction tests, then package tests and typecheck from the pi-codecks manifest root. Run package manifest and tarball checks for changed public assets. Keep Pi validation pins aligned with latest stable at implementation time. Do not broaden testing after checks pass without a specific unresolved concern.

## Live validation and rollout

Identify both secret references and non-secret permission/project/expiry descriptions through trusted local configuration; no token values are needed in chat. With live-read authorization, resolve each profile through 1Password and perform sequential minimal account identity and narrow fixture-card/deck reads. Query personal identity only for the personal profile. Stop on credential failure; do not trigger rate limits deliberately.

The user has designated the `Test` deck for live tests, including the planned mutation validation. Resolve that deck unambiguously within the selected token's visible projects before testing, and keep fixture card writes within it. Verify representative create/update/thread/attachment flows and inspect authorship. Review existing integration scripts before running them because some configuration enables mutation coverage. Revocation and service-account changes require separate user intent.

**Sanitized implementation checkpoint (September 28, 2026):** Both profiles authenticated through the edited built-in provider and independently resolved the same exact Test deck. One controlled fixture per profile demonstrated ORG create/update/Done and PERSONAL create/comment/attachment/Done; both were read back Done in Test. Creator IDs were observed but ORG display-name attribution was not independently established, and attachment presence lacked an independent file-relation readback. A separately approved **single ORG comment contract probe** used another uniquely named Test fixture and one `resolvables/create` request with `sessionId`, `cardId`, `context: "comment"`, and `content`, omitting `userId`. It returned generic `api_error`; the harness recorded no HTTP status, so certainty remains unresolved. One exact-card read confirmed the fixture is in Test and still open; one read-only resolvable reconciliation found no matching marker, which is not proof of definite rejection. No retry, alternate credential, guard bypass retained in shipped source, or cleanup write was performed; the fixture awaits user inspection with its identifier kept only in local recovery evidence. ORG thread/attachment/review/blocker guards remain temporary verification boundaries, **not** claims that Codecks prohibits organization-token writes. A further actor probe requires separate approval and must first address safe HTTP-status evidence and fixture reconciliation. No account/deck IDs, references, credentials, or private result payloads are recorded here.

## Acceptance criteria

- Both token kinds work through 1Password and use the new Authorization scheme on every Codecks HTTP path; no legacy headers or credentials reach storage upload hosts.
- New sessions default to ORG. An agent can select PERSONAL on explicit user request and return to ORG without manual launcher changes or slash commands. A failed operation never triggers automatic profile escalation.
- Selection is session-local; in-flight operations retain their starting profile. Tests cover task-scoped restoration, explicit session-scoped selection, reset/resume/fork behavior, and dynamic discovery of the selection tool.
- Profiles cannot cross-use credentials, identity caches, or previews. Rotation and configuration changes preserve existing reuse/cancellation guarantees.
- Organization authentication works without human identity; personal-only tools fail clearly before dispatch.
- Supported organization writes have verified actor semantics and deterministic assignment. Unsupported cases stop before mutation.
- Authentication, account mismatch, and permission errors remain structured and sanitized; HTTP 403 is not expiry or empty data.
- Visibility-limited results disclose coverage, and observation caches cannot silently mix incompatible coverage.
- Credential-free tests cover token kinds and all provider boundaries with synthetic redaction fixtures. Existing rate-limit and mutation-retry tests pass without changing units.
- Authorized read-only checks confirm both profiles. Write support remains explicitly unverified until approved mutation checks pass.

## Inputs needed for rollout

- Profile behavior is decided: ORG by default, with agent-controlled PERSONAL selection when requested by the user.
- Identify trusted local references, token permissions, project coverage, and expiry.
- Fixture deck is confirmed: `Test`. Resolve its exact identity and verify access under both profiles before live tests. This designation does not authorize mutations outside that deck or token/service-account administration.

Use one implementation owner for shared core changes. Land the shared principal/error contract before integrating companion-plan changes to those same functions.
