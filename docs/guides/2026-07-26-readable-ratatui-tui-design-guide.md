---
title: Readable Ratatui TUI Design Guide
type: guide
date: 2026-07-26
status: ready
updated: 2026-07-26
related_plan: docs/plans/2026-07-26-feature-rust-pi-configurator-plan.md
---
# Readable Ratatui TUI Design Guide

## Purpose

Use this guide when designing or reviewing a Ratatui interface that presents configuration, diagnostics, approval, or recovery state. The lessons come from the `pi-configurator` TUI readability redesign, but they apply to other terminal applications.

A useful TUI should let a person answer these questions quickly:

1. Where am I?
2. What is selected or active?
3. What will change?
4. What needs my attention?
5. What action is available now?
6. Is the action safe?

If the user must decode implementation terminology or read several dense paragraphs to answer those questions, the interface is not finished.

## Start With Information Hierarchy

Do not begin by coloring an existing wall of text. First divide the information by purpose:

- **summary:** current profile, source mode, readiness, blocker count;
- **collection:** profiles, packages, settings changes, transactions;
- **focused detail:** explanation of the currently focused row;
- **diagnostics:** conditions requiring attention;
- **actions:** shortcuts valid in the current view;
- **status:** the result of the most recent operation.

Give each purpose a stable region. A common layout is a navigation header, bounded content panes, and a two-line contextual footer. Do not mix navigation instructions into the data being inspected.

## Choose the Right Visual Structure

### Use tables for comparable records

Use a table when rows share the same fields, such as packages, profiles, settings changes, or recovery transactions. Define explicit column constraints rather than assembling rows with spaces and separators.

Good columns are short and directly comparable:

```text
Focus  State     Package                     Source  Consent
Here   On        @scope/package-a            Local   Ready
       Optional  @scope/package-b            Git     Needed
```

Keep labels human-readable. Convert internal enum names such as `RecoveryRequired` into text such as `Needs recovery`.

### Use trees for hierarchy and composition

Use tree diagrams for nested or grouped information:

```text
Toolkit Core
├─ Required packages
│  ├─ @scope/package-a
│  └─ @scope/package-b
├─ Dependencies
│  └─ @scope/package-c
└─ Optional
   └─ @scope/package-d
```

On short terminals, replace an overflowing tree with an honest compact summary:

```text
├─ Required packages   8 items
├─ Dependencies        1 item
├─ Optional            1 item
└─ Excluded            1 item
```

Point the user to the view where individual entries can be inspected. Do not silently clip a long tree and imply it is complete.

### Use a fixed detail pane for explanations

Do not insert extra detail lines beneath the selected row. Doing so moves every later row whenever selection changes. Keep rows fixed and show the selected record's description, reason, source check, or recovery action in a separate pane.

Put the most important detail first. In a package pane, selection state and source validation should appear before a long description so they remain visible at smaller supported heights.

## Make Selection Stable

Selection should change emphasis, not geometry.

- Reserve fixed columns for textual focus and active state, such as `Here` and `Active`.
- Apply a background highlight to the focused row.
- Do not prepend a marker only to the selected row unless every row reserves the same marker width.
- Do not change labels from short to long variants when selected.
- Keep the viewport stable while moving within a page; change pages only when the focus crosses a page boundary.
- Keep selected-row details outside the table.

Test row positions before and after moving focus. Package names and transaction IDs should remain at the same coordinates.

## Use Color Semantically

Use a small, consistent palette:

- **green:** ready, valid, successful;
- **yellow:** acknowledgement or attention required;
- **red:** blocked, unsafe, or invalid;
- **cyan:** focus, active navigation, or emphasized metadata;
- **terminal-default foreground:** unavailable, secondary, structural, or read-only information;
- **distinct source colors:** useful when comparing Git and Local sources.

Do not hard-code `DarkGray` for secondary text. ANSI dark gray can have inadequate contrast on dark palettes such as Solarized Dark, while a pale fixed gray can fail on light themes. Use `Color::Reset` or the inherited terminal foreground for neutral text and create hierarchy through labels, spacing, borders, and bold emphasis rather than forced low contrast. Avoid `DIM` for information the user must be able to read.

Color must reinforce meaning rather than carry it alone. Pair it with text such as `Ready`, `Blocked`, `Needed`, `Active`, or `Here`. This supports monochrome terminals, color-vision differences, logs, screenshots, and tests that inspect text only.

Avoid using many unrelated colors. A user should learn the palette once and apply it everywhere. Because terminal applications generally cannot reliably infer the active background palette, prefer theme-adaptive defaults over assumptions about dark or light backgrounds.

## Remove Repetition and Distraction

Repeated instructions compete with the content. Put common navigation and view-specific actions in one contextual footer:

```text
/status from the last operation/
Space optional • m Git/Local • s/x override    │    Tab views • ? help • q quit
```

The content pane should not repeat these shortcuts. The Help dialog should group commands by task rather than reproduce an unstructured command paragraph.

Remove implementation commentary from the interface. Users generally do not need to see phrases such as “validated registry,” “exact-byte model,” or raw enum names while browsing. Show the user-facing outcome and keep deeper policy in documentation or focused safety details.

Avoid reassuring filler such as “no package-specific conflict.” If nothing needs attention, show one concise positive summary instead of repeating an absence message for every item.

## Design Safety-Critical Views for Scanning

Review and recovery views should separate evidence from action.

A review view should show:

- readiness and stopped-process acknowledgement;
- a final package/source table;
- diagnostics grouped by severity;
- a short plan identifier;
- the apply shortcut only in the footer;
- a separate final confirmation prompt.

A recovery view should show:

- whether the stopped-process acknowledgement is present;
- a stable transaction table;
- whether rollback is available;
- readable transaction state and current-settings classification;
- the selected transaction's action and backup status in a fixed detail pane.

Do not allow narrow layouts to truncate safety-critical columns. Switch from side-by-side to stacked panes when width is insufficient. If not all rows fit, display an explicit `… N more` row or provide scrolling; never silently omit records.

## Treat Responsive Layout as a Product Requirement

Choose a minimum size for the detailed interface based on actual content, not the smallest rectangle Ratatui can technically render. Below that size, use a narrow fallback that shows only:

- current view;
- overall readiness;
- active profile;
- resize guidance;
- essential navigation;
- any active mutation confirmation.

Within the detailed layout:

- hide low-priority columns before allowing important columns to become unreadable;
- shorten category labels deliberately instead of letting them truncate mid-word;
- stack wide review panes when horizontal space is insufficient;
- use compact profile counts at short heights;
- preserve critical package state before descriptions;
- show overflow explicitly.

Validate at the declared minimum size and at one or more common larger sizes. A layout tested only at a large development terminal is not responsive.

## Write for Humans, Not Contracts

Translate domain state into direct language:

| Internal concept | Human-facing text |
| --- | --- |
| `CurrentPreimage` | Before apply |
| `CurrentPostimage` | Applied bytes |
| `Foreign` | Changed elsewhere |
| `RollbackIntent` | Rolling back |
| `RecoveryRequired` | Needs recovery |
| unsatisfied consent token | Needed |

Prefer short nouns and verbs. Explain consequences rather than implementation mechanisms. Keep identifiers and hashes short in the TUI while retaining full values in machine-readable output.

Diagnostics should expose a concise code plus a plain-language message. Group blockers before warnings. If there are none, show one green `No blockers or warnings` line.

## Ratatui Implementation Practices

- Use `Table`, `Row`, and `Cell` for aligned records instead of formatted pseudo-tables.
- Use explicit `Constraint` values and account for borders and inter-column spacing.
- Use `TableState` for focused rows, but do not rely on a highlight symbol that changes cell positions.
- Use owned strings in rendered rows when values are derived or shortened.
- Centralize semantic styles, including one theme-adaptive neutral style, plus labels, panel blocks, headers, hash formatting, and tree-line construction.
- Keep mutation logic outside rendering. The TUI should call the same planning and transaction services as headless commands.
- Preserve a terminal restoration guard across normal exit and panic unwinding.
- Keep narrow mutation confirmation visible before all nonessential content.

## Validation Checklist

### Content

- [ ] Each view has one clear purpose.
- [ ] Lists, tables, and trees replace dense prose where appropriate.
- [ ] Internal enums and policy terms are translated into user-facing language.
- [ ] Repeated shortcuts appear only in the contextual footer or Help.
- [ ] Empty states are concise and constructive.

### Layout

- [ ] Table columns align for selected and unselected rows.
- [ ] Moving focus does not change row or column coordinates.
- [ ] Selected details appear in a fixed pane.
- [ ] Wide panes stack before critical columns truncate.
- [ ] Overflow is visible through scrolling, counts, or an explicit remainder row.
- [ ] The declared minimum detailed size is covered by tests.
- [ ] A narrow fallback preserves active confirmation prompts.

### Color and accessibility

- [ ] Success, warning, blocker, and focus states use a consistent palette.
- [ ] Neutral and secondary text uses the terminal's configured foreground rather than a hard-coded dark gray.
- [ ] Every meaningful state also has a textual label.
- [ ] The interface remains understandable from plain rendered text.
- [ ] Color does not replace confirmation or safety wording.

### Automated evidence

- [ ] Render every view with `TestBackend` at the minimum and common sizes.
- [ ] Assert required section titles remain visible.
- [ ] Assert package and transaction coordinates remain unchanged as focus moves.
- [ ] Assert selected rows receive highlight styling.
- [ ] Assert semantic colors appear for representative states.
- [ ] Verify neutral text uses `Color::Reset` or inherited foreground and remains readable on representative dark and light terminal themes.
- [ ] Exercise long descriptions, diagnostics, and overflow behavior.
- [ ] Run formatting, strict linting, and the complete test suite.

## Common Failure Patterns

Avoid these patterns:

- one `Vec<Line>` containing summary, rows, diagnostics, help, and actions;
- comma-separated package lists that hide composition;
- manually aligned strings with variable-length status prefixes;
- a selected-row marker that shifts cell content;
- selected details inserted into the row list;
- color-only active or focus state;
- hard-coded dark-gray secondary text that disappears on dark terminal themes;
- raw debug formatting for enums;
- identical shortcut text repeated in every pane;
- safety-critical tables squeezed into undersized side-by-side layouts;
- clipping without an overflow indicator;
- claiming responsive behavior based only on a large render test.

The central lesson is that terminal interfaces need the same information architecture discipline as graphical interfaces. Borders and color can improve a clear hierarchy, but they cannot rescue an undifferentiated block of text.
