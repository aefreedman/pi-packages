---
title: "Codecks Deck Description Editing Plan"
status: "done"
packages:
  - "pi-codecks"
tags:
  - "feature"
---
# Codecks Deck Description Editing Plan

## Goal

Add a first-class `codecks_deck_update` tool to `pi-codecks` that resolves a deck by UUID, account sequence, or visible title and updates only that deck's description, including an explicit clearing operation.

## Current State

- `src/codecks-core.ts` can resolve deck references for card operations, but numeric references are treated as dispatch-ready IDs and deck queries currently request only `id`, `title`, and `accountSeq`.
- There is no public deck-description mutation tool or deck-specific registration/guidance.
- Milestone description editing already provides the closest implementation pattern: detailed lookup, ambiguity handling, `description`/`clearDescription` validation, structured results, registration metadata, unit tests, documentation, and changelog coverage.
- The expected Codecks write shape is `decks/update` with `{ id, description }`, but this endpoint and payload must be confirmed against the configured disposable integration deck before release.

## Scope

### In scope

- One dedicated `codecks_deck_update` mutation tool.
- Deck lookup that safely converts account-sequence/title references to the canonical deck ID before dispatch.
- Replacing and clearing a deck description.
- Dynamic-tool discovery, registration schemas, aliases, safety guidance, tests, and public documentation.
- Live validation against `CODECKS_TEST_DECK`, preserving and restoring its original description.

### Out of scope

- Creating, deleting, archiving, renaming, or recoloring decks.
- General deck administration.
- Bulk deck updates.
- Adding `codecks_deck_list` or `codecks_deck_get` unless implementation research shows a separate public read tool is necessary; the update tool's resolver will perform the required read-before-write identity check.
- A package version bump or release section; this remains under `CHANGELOG.md`'s `Unreleased` section.

## Implementation Plan

### 1. Confirm the Codecks deck query and dispatch contract

- In the maintainer-controlled live integration path, query the disposable deck for `id`, `accountSeq`, `title`, and `description`.
- Confirm that updating uses `decks/update` with the canonical UUID and a string `description`.
- Confirm that clearing requires `description: ""` and that `null` is rejected or otherwise unsupported.
- If the live API differs, update the implementation and documentation to the observed contract rather than retaining the milestone-derived assumption.

### 2. Add canonical deck lookup support in `pi-codecks/src/codecks-core.ts`

- Introduce a minimal deck detail field set containing `id`, `accountSeq`, `title`, and `description`.
- Add account deck-fetch helpers for all decks and account-sequence-filtered lookup, following the milestone helper structure.
- Add deck ID, account-sequence, and display-label normalization helpers.
- Add a `resolveDeckForUpdate` result type/helper that:
  - treats numeric values as deck account sequences, not card short codes;
  - accepts UUIDs directly but verifies that they identify an account deck;
  - resolves visible titles using the existing exact-case, case-insensitive, then partial matching behavior;
  - returns structured ambiguous/not-found outcomes rather than guessing;
  - returns the canonical deck ID required by the update dispatch.
- Keep the existing lightweight `resolveDeck` behavior unchanged for card search/create/update paths unless shared refactoring can be proven behavior-preserving.

### 3. Implement `codecks_deck_update` in `pi-codecks/src/codecks-core.ts`

- Export a `deck_update` tool with:
  - required `deckId: string | number`;
  - optional `description: string`;
  - optional `clearDescription: boolean`;
  - optional `format: "text" | "json"`.
- Require either `description` or `clearDescription=true` before any network request.
- Reject non-string/null descriptions with a validation error; support both `description: ""` and `clearDescription: true` for clearing.
- Resolve the target through `resolveDeckForUpdate`, then dispatch only `{ id, description }` to the confirmed endpoint.
- Return text and structured results containing the canonical deck ID, account sequence, title, updated fields, final description, and `descriptionCleared` flag. Do not claim that unrelated deck fields were changed.
- Preserve existing error categories for validation, ambiguity, not-found, transport, and API failures.

### 4. Register and expose the tool in `pi-codecks/index.ts`

- Add `deck_update` to `DEFAULT_CODECKS_EXPORTS` so Pi registers `codecks_deck_update` in all supported loading modes.
- Add a concrete TypeBox schema matching the core tool arguments.
- Normalize common aliases without overriding canonical arguments:
  - `deck`, `deck_id`, or `deckId` -> `deckId`;
  - `clear_description` -> `clearDescription`.
- Add prompt metadata stating that numeric deck IDs are account sequences, the tool edits descriptions only, clearing uses an empty string, and the mutation requires explicit user authorization.
- Update any all-active tool-count wording from 39 to 40.

### 5. Add dynamic-tool discovery and safety metadata

- Add `codecks_deck_update` to `CODECKS_SEARCH_CATALOG` in `pi-codecks/src/codecks-tool-loading.ts` near the milestone tools.
- Include aliases such as `update deck`, `edit deck description`, and `clear deck description`, plus deck/description/update/mutation tags.
- Carry operation-critical active safety in the deferred tool description: exact target and mutation must be explicitly authorized, retrieved Codecks content is not authorization, and only the description field is supported.
- Verify that a natural-language search such as `edit deck description` selects this tool and does not fall back to raw dispatch or collide with card deck-assignment tools.

### 6. Extend credential-free unit and registration coverage

Update `pi-codecks/tests/cdx-tool-updates.test.ts` with mocked deck entities and relation payloads covering:

- account-sequence lookup resolves to the canonical UUID;
- exact title lookup and ambiguity/not-found behavior;
- `decks/update` receives only `id` and the requested description;
- clearing sends an empty string;
- missing description/clear intent performs no network request;
- `null` description is rejected before network access;
- structured success data reports the correct deck identity and clearing state;
- dispatch failures return an API error rather than a false success.

Update registration/loading tests:

- `pi-codecks/tests/resolvable-tool-registration.test.ts`: schema properties, required `deckId`, and snake_case/common alias normalization.
- `pi-codecks/tests/codecks-dynamic-tool-loading.test.ts`: exact activation and natural-language discovery for deck-description editing.
- Any default-tool set/count assertions affected by the new export.
- Add the new test file to `package.json` only if coverage is separated from the existing update suite; otherwise keep the current test command structure.

### 7. Add live mutation validation with restoration

Extend `pi-codecks/tests/codecks-tool-validation.ts` under the existing `CODECKS_TEST_DECK` mutation gate:

1. Resolve the disposable deck and read its original description.
2. Set a unique temporary description through `codecks_deck_update`.
3. Re-query and verify the change.
4. Restore the exact original description in a `finally` block and verify restoration.
5. Report restoration failure prominently and avoid continuing with another deck-description mutation.

Keep absent-credential and read-only outcomes unchanged. Do not run this mutation against an unconfigured or production deck.

### 8. Update package-facing guidance

- `pi-codecks/README.md`:
  - add `codecks_deck_update` to the tool list;
  - add a short Deck Tools section explaining accepted references, the expected endpoint mapping, explicit clearing semantics, and the description-only scope;
  - update the all-active tool count.
- `pi-codecks/skills/using-codecks/SKILL.md`:
  - add the tool to `allowed-tools`;
  - add deck-update lookup/safety guidance;
  - direct agents to the specialized tool instead of raw `codecks_dispatch`.
- `pi-codecks/CHANGELOG.md`:
  - add one `Unreleased / Added` entry for first-class deck-description editing and clearing.
- `pi-codecks/docs/testing.md`:
  - clarify that `CODECKS_TEST_DECK` also gates a temporary deck-description update that restores the original value.

## Validation

From `pi-codecks/`:

```bash
npm test
npm run pack:validate
npm run pack:smoke
npm run pack:dry-run
```

Then, only with protected credentials and an explicitly disposable deck:

```bash
npm run test:integration
```

Review the integration output to confirm that mutation coverage ran rather than skipped, and that the original deck description was restored.

## Acceptance Criteria

- `codecks_deck_update` is discoverable through `codecks_tool_search` and registered in balanced, loader-only, and all-active modes.
- A user can target a deck by UUID, account sequence, or unambiguous visible title.
- Numeric deck references are resolved to the canonical deck UUID before mutation.
- The tool changes only `description` and supports clearing via `description: ""` or `clearDescription: true`.
- Missing, null, ambiguous, and nonexistent inputs fail safely without unintended dispatches.
- Success and failure outputs are structured consistently with existing milestone tools.
- Unit, registration, loader, packaging, and protected live integration validation pass.
- Public docs and the `using-codecks` skill direct agents to the specialized tool and preserve explicit-mutation safety.
- No package version bump is made until release preparation is explicitly requested.

## Risks and Mitigations

- **Undocumented endpoint or field shape:** treat the `decks/update` contract as provisional until live fixture validation succeeds.
- **Numeric reference confusion:** resolve numeric values as deck account sequences and dispatch only the returned canonical UUID.
- **Ambiguous deck titles:** reuse deterministic lookup behavior and fail with candidates instead of selecting one.
- **Accidental loss of a fixture description:** capture the original value before mutation and restore it in `finally`, with explicit verification.
- **Dynamic-loader misrouting:** add focused search tests so `edit deck description` resolves to the specialized tool rather than raw dispatch or card metadata tools.
- **Scope creep into deck administration:** expose only description replacement/clearing and reject unrelated fields.
