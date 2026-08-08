---
title: "Refactor WezTerm Tools to Structured Layout Inputs"
status: "pending"
packages:
  - "- pi-wezterm-tools"
tags:
  - "refactor"
---
# Refactor WezTerm Tools to Structured Layout Inputs

## Overview

Refactor `pi-wezterm-tools` so model-authored WezTerm layouts and template variables use explicit structured tool arguments instead of JSON, file paths, and variable assignments overloaded into strings.

This plan follows the Pi 0.82 constrained-sampling investigation. `wezterm_launch` initially appeared to be a grammar-sampling candidate because it accepts a JSON layout as a string. Further review showed that grammar sampling would primarily compensate for a stringly typed tool boundary. The preferred design is to expose the layout as a TypeBox object, preserve runtime validation, and keep file-based loading as a separate operation.

Do not add grammar constrained sampling as part of this refactor. Do not enable strict JSON-schema sampling until the resulting schemas are independently compatible with the available provider path and Pi can preserve optional-field ergonomics.

## Investigation Conclusion

### What grammar sampling is good for

Grammar sampling is useful when a tool's ideal domain input is inherently textual, such as a patch, query language, selector language, or purpose-built DSL. It constrains generation syntax but does not provide authorization, semantic validation, or command safety.

### Why the current WezTerm API looked suitable

The current launch tool declares:

```ts
config: Type.String({ description: "JSON configuration string or path to a .json file." })
```

This combines two distinct input modes:

1. A model-authored JSON layout document.
2. A filesystem path to an existing JSON file.

Inline layouts are therefore JSON encoded inside the outer JSON tool call. Pi cannot expose or validate the nested tabs, panes, split directions, indexes, or percentages. Runtime behavior guesses whether the string is a path through `looksLikePath()`.

A grammar could guarantee that the inner string is syntactically valid, but it would duplicate the layout contract already implemented by the launch script and would leave the path/document overload unresolved.

### Preferred conclusion

The tool should be structured first. A well-designed model-facing API should pass a typed layout object to the extension, and the extension should serialize it only at the script boundary. Existing JSON files remain valid storage and interchange formats.

After this refactor, grammar sampling is unlikely to add enough value to justify a second layout grammar. Strict JSON-schema sampling may become relevant later, but it is a separate compatibility decision.

## Optional Dynamic Tool Loading Improvement

`pi-wezterm-tools` currently exposes eight tools, so package-local dynamic loading may reduce initial tool metadata after this refactor stabilizes the public schemas. The completed Plastic pilot already validated the architecture; WezTerm does not need another generic pilot. If measurements justify the change, apply `docs/dynamic-tool-loading-design.md` in a separate follow-up: keep common health/list operations immediately available, defer lower-frequency mutation/template capabilities behind a package-owned loader, and preserve project-template and command-variable safety guidance. Dynamic loading is not part of this refactor's acceptance criteria.

## Current State

`pi-wezterm-tools` currently registers eight tools in `index.ts`:

- `wezterm_launch`
- `wezterm_attach`
- `wezterm_health`
- `wezterm_kill`
- `wezterm_list`
- `wezterm_load_template`
- `wezterm_template`
- `wezterm_workspace`

Relevant current behavior:

- `wezterm_launch.config` accepts either inline JSON or a `.json` path.
- `looksLikePath()` determines which interpretation to use.
- Inline JSON is forwarded to `launch-wezterm.sh` through stdin.
- File configuration is forwarded through `--config-file`.
- The shell script checks JSON syntax, requires a `tabs` member, validates working directories, and applies defaults.
- `wezterm_load_template.variables` accepts either comma-separated `KEY=value` assignments or a JSON object encoded as a string.
- Project-local templates require `allowProjectTemplate=true`.
- Variables interpolated into command fields require `allowCommandVariables=true`.
- Tests already cover template trust, command-variable opt-in, argument boundaries, portable shell behavior, rendering, and package contents.

## Goals

- Make model-authored layouts discoverable and directly validated by the tool schema.
- Separate inline layout data from configuration-file paths.
- Remove path/document guessing from the preferred model-facing workflow.
- Preserve existing script-backed execution and operating-system portability.
- Preserve project-template and command-variable trust boundaries.
- Keep a backward-compatible path for existing `wezterm_launch({ config: ... })` callers during migration.
- Represent template variable values without requiring the model to author a second mini-format.
- Add pure TypeScript normalization and validation that can be tested without opening WezTerm.
- Keep JSON files as the on-disk template format.
- Make future constrained-sampling evaluation possible without prematurely enabling it.

## Non-Goals

- Do not create a Lark or regex grammar for layout JSON.
- Do not treat TypeBox or constrained sampling as a command-execution security boundary.
- Do not remove shell-side validation or `jq` checks in the first refactor.
- Do not remove the legacy launch contract in the same release that introduces replacements.
- Do not weaken `allowProjectTemplate` or `allowCommandVariables` requirements.
- Do not silently execute project-local configuration.
- Do not redesign WezTerm's CLI or replace the packaged shell scripts.
- Do not add a package version bump until release preparation is explicitly requested.

## Proposed Public Tool Design

### 1. Add `wezterm_launch_layout`

Use this tool for an inline model-authored layout.

Conceptual parameters:

```ts
Type.Object({
  layout: WezTermLayoutSchema,
  useMux: Type.Optional(Type.Boolean({ default: false })),
  startDaemon: Type.Optional(Type.Boolean({ default: true })),
  workspace: Type.Optional(Type.String()),
  domainName: Type.Optional(Type.String()),
  checkExisting: Type.Optional(Type.Boolean({ default: true })),
  onExisting: Type.Optional(OnExistingSchema),
  cwd: Type.Optional(Type.String()),
}, { additionalProperties: false })
```

Execution:

1. Resolve `cwd` through the existing path normalization.
2. Validate and normalize the layout in TypeScript.
3. Serialize the normalized object exactly once with `JSON.stringify()`.
4. Invoke `launch-wezterm.sh --config-stdin` with the existing option flags.
5. Preserve the current abort signal and result rendering behavior.

### 2. Add `wezterm_launch_config_file`

Use this tool for a reviewed layout file already on disk.

Conceptual parameters:

```ts
Type.Object({
  path: Type.String({ minLength: 1 }),
  useMux: Type.Optional(Type.Boolean({ default: false })),
  startDaemon: Type.Optional(Type.Boolean({ default: true })),
  workspace: Type.Optional(Type.String()),
  domainName: Type.Optional(Type.String()),
  checkExisting: Type.Optional(Type.Boolean({ default: true })),
  onExisting: Type.Optional(OnExistingSchema),
  cwd: Type.Optional(Type.String()),
}, { additionalProperties: false })
```

Execution should preserve the existing `--config-file` route and path normalization. The tool description must identify the file as executable configuration and tell the agent to use it only when the user selected or approved that file.

### 3. Retain `wezterm_launch` temporarily

Keep the current tool as a compatibility adapter during migration:

- Preserve both inline JSON string and path behavior.
- Mark its description and prompt guidance as legacy.
- Direct new model calls to `wezterm_launch_layout` or `wezterm_launch_config_file`.
- Route all three tools through shared TypeScript helpers so behavior does not diverge.
- Emit no noisy deprecation warning in successful tool results unless there is evidence that it helps migration.
- Consider removal only in a future explicitly approved breaking release.

Do not change the legacy schema in a way that invalidates resumed sessions or saved prompts.

### 4. Structure template variable values

The current `variables` string accepts both `KEY=value` and JSON. Add a preferred structured field while preserving the legacy field.

Use a closed list rather than a dynamic-key JSON object so the schema remains inspectable and future strict-schema work is not blocked by arbitrary object properties:

```ts
const VariableValueSchema = Type.Object({
  name: Type.String({ minLength: 1 }),
  value: Type.String(),
}, { additionalProperties: false });

variableValues: Type.Optional(Type.Array(VariableValueSchema))
```

Rules:

- Reject duplicate variable names.
- Reject names that the template loader cannot safely substitute.
- Serialize the list to the existing JSON variable input at the shell boundary.
- Reject calls that provide both `variables` and `variableValues`.
- Preserve `allowCommandVariables`; structured values do not make command interpolation safe.
- Keep `variables` for compatibility until a future breaking release.

## Layout Schema

Define schemas once in `index.ts` or a dedicated module such as `src/layout-schema.ts`. Prefer a dedicated module if validation/normalization is shared by registration and tests.

### Pane

Suggested fields:

- `command?: string`
- `cwd?: string`
- `split?: "horizontal" | "right" | "left" | "vertical" | "bottom" | "top"`
- `splitFrom?: integer >= 0`
- `percent?: integer from 1 through 99`

Use `{ additionalProperties: false }`.

### Tab

Suggested fields:

- `title?: string`
- `cwd?: string`
- `panes?: Pane[]`

Use `{ additionalProperties: false }`.

Decide explicitly whether an omitted or empty `panes` array means one default shell pane. Preserve current runtime behavior if it is intentional and document it.

### Layout

Suggested launch fields:

- `workspace?: string`
- `tabs: Tab[]` with `minItems: 1`
- `activateTab?: integer >= 0`

Template metadata may also need to be accepted when the same object is used for stored templates:

- `name?: string`
- `description?: string`
- `version?: string`
- `variables?: object` only at the persisted-template boundary

Prefer separate `LaunchLayout` and `StoredTemplate` types if template-only metadata or variable declarations make one schema ambiguous. Do not weaken the launch schema merely to make every historical template field fit.

### Semantic validation

TypeBox validates shape but cannot express every relationship. Add semantic checks for:

- `activateTab` within the tabs array.
- Each `splitFrom` referring only to an earlier pane in the same tab.
- Nonempty or otherwise valid workspace/title values where required.
- Duplicate variable names.
- Unsupported template fields.
- Working-directory existence only at execution time, preserving current shell behavior and platform expansion.

Error messages should identify the precise field path, for example `layout.tabs[1].panes[2].splitFrom`.

## Internal Refactor

Create shared helpers instead of duplicating launch argument construction:

- `buildLaunchArguments(options, inputMode)`
- `normalizeLaunchLayout(layout)`
- `validateLaunchLayout(layout)` or a combined result-returning helper
- `serializeVariableValues(values)`
- `resolveLaunchInput(...)` for the legacy adapter only

Keep `executeWeztermScript()` as the process boundary. The structured layout tool should pass serialized JSON as stdin; the file tool should pass a normalized path argument.

The legacy `looksLikePath()` heuristic should remain isolated to `wezterm_launch`. New tools must not use it.

## Safety Requirements

A layout can contain pane commands, so it remains executable input.

- Grammar sampling, JSON Schema, and TypeBox validation do not make commands safe.
- Tool descriptions must state that pane commands execute in WezTerm.
- Preserve exact argument boundaries when passing scripts and values.
- Never interpolate layout values into a shell command string in TypeScript.
- Continue passing layout JSON through stdin.
- Continue requiring explicit trust for project-local templates.
- Continue requiring `allowCommandVariables=true` when variables reach command fields.
- Structured `variableValues` must follow the same command-context detection as legacy values.
- Keep executable and environment overrides such as `PI_WEZTERM_EXECUTABLE` and `PI_WEZTERM_PANE_SHELL` unchanged.

## Constrained-Sampling Policy

### Grammar sampling

Do not enable it for the refactored layout tools. The layout's ideal API is a structured object, not a textual DSL.

### Strict JSON-schema sampling

Do not enable `constrainedSampling` during this refactor.

Use closed objects now because they improve ordinary validation and make schema intent explicit. However, the proposed launch tools still contain optional properties. OpenAI strict function schemas generally require every declared property to be required, using nullable values to represent omission. Pi 0.82 does not currently provide a separate strict-provider schema or normalize the ordinary tool contract for this package.

Revisit strict sampling only if:

- The locally available provider/model advertises strict JSON-schema support.
- The same public schema remains ergonomic for ordinary and fallback tool calls.
- Provider payload tests prove the exact serialized schema is accepted.
- No compatibility break is required for existing callers.

## Implementation Phases

### Phase 1: Characterize existing behavior

1. Add registration tests that snapshot the current tool names and legacy launch schema.
2. Add fixtures for every field consumed by `launch-wezterm.sh`.
3. Document current defaults for workspace, tab title/cwd, pane command/cwd, split, percent, splitFrom, and activateTab.
4. Confirm behavior for empty panes and empty tabs before selecting stricter semantics.
5. Add tests for `looksLikePath()` so legacy behavior is frozen during migration.

### Phase 2: Extract structured layout model

1. Add TypeBox pane, tab, launch-layout, and optional stored-template schemas.
2. Add corresponding TypeScript static types.
3. Implement pure semantic validation and normalization.
4. Add path-specific errors and boundary tests.
5. Keep this phase process-free and independently testable.

### Phase 3: Add the preferred launch tools

1. Extract shared option-to-argument construction.
2. Register `wezterm_launch_layout`.
3. Register `wezterm_launch_config_file`.
4. Route inline layout objects through JSON stdin.
5. Route file paths through `--config-file`.
6. Update renderers so calls summarize workspace, tab count, pane count, and file path without dumping commands unnecessarily.
7. Preserve cancellation and result details.

### Phase 4: Convert the legacy launch tool into an adapter

1. Keep the current name and schema.
2. Parse inline legacy JSON into the new layout model.
3. Validate it with the same helpers.
4. Forward paths through the file helper.
5. Prefer new tools in prompt guidance and README examples.
6. Add compatibility tests for saved legacy arguments.

### Phase 5: Structure template variable input

1. Add `variableValues` to `wezterm_load_template`.
2. Keep `variables` as the legacy alternative.
3. Reject simultaneous use.
4. Serialize structured values to the current loader input.
5. Preserve all command-variable and project-template trust tests.
6. Add tests for spaces, punctuation, duplicates, empty values, command contexts, and attempted injection.

### Phase 6: Documentation and release readiness

1. Document new and legacy tool usage.
2. Update template documentation with structured tool-call examples while keeping file-format examples as JSON.
3. Add final behavior to `CHANGELOG.md` under `## Unreleased`.
4. Run the complete test suite on supported platforms.
5. Run a public-source secret and machine-path scan.
6. Run and inspect `npm pack --dry-run`.
7. Do not bump `package.json` until release preparation is explicitly requested.

## Testing Strategy

### Registration and schema tests

- New tools are registered with the intended names.
- All nested layout objects set `additionalProperties: false`.
- `tabs` is required and nonempty.
- Split values and numeric bounds are represented accurately.
- No tool declares `constrainedSampling` during this refactor.
- Legacy `wezterm_launch` remains registered with its existing argument shape.

### Pure unit tests

- Valid layouts normalize deterministically.
- Invalid field paths produce precise errors.
- `activateTab` bounds are enforced.
- `splitFrom` cannot refer forward or outside its tab.
- Percent bounds are enforced.
- Legacy inline JSON converts to the same normalized object.
- Legacy path detection remains unchanged.
- Structured variable names/values serialize without shell interpolation.
- Duplicate variables and dual legacy/structured inputs fail.

### Script-boundary integration tests

Use a stub launch script or executable to capture arguments and stdin without opening WezTerm:

- Structured layout is serialized once and arrives as equivalent JSON.
- File mode passes one exact normalized path.
- Spaces and Unicode survive argument and stdin boundaries.
- Launch flags remain unchanged.
- Abort propagation remains intact.
- No shell command is constructed from layout values.

### Existing safety regressions

Keep and extend coverage for:

- Project-local template trust.
- Project templates shadowing global/package templates.
- Command-variable opt-in.
- Whole-command and partial-command variable contexts.
- Unsafe template names.
- macOS Bash 3.2 compatibility.
- LF shell-script packaging.
- Executable and shell environment overrides.

### Optional manual smoke test

After automated tests pass, manually use a disposable layout to launch:

- One tab with a default shell.
- Multiple tabs.
- Every supported split direction.
- A workspace override.
- A reviewed config file.
- A user-global template with structured values.

Do not use a production workspace or unreviewed project-local commands for smoke testing.

## Compatibility and Migration

### Additive release

The first release should be additive:

- New structured launch tools become preferred.
- Legacy `wezterm_launch` continues to work.
- Legacy `variables` continues to work.
- Prompt guidance stops teaching the overloaded forms.

### Future breaking release

Only after usage evidence and explicit approval:

- Remove or rename legacy `wezterm_launch`.
- Remove string `variables`.
- Reconsider whether old JSON fields need migration tooling.

Do not schedule removal solely because the new API exists.

## Likely Files to Modify

Inside `pi-wezterm-tools`:

- `index.ts` — new tool schemas, registrations, compatibility adapter, and shared execution wiring.
- `src/layout-schema.ts` or equivalent new module — layout types, normalization, and semantic validation if extraction improves clarity.
- `README.md` — preferred structured tools and executable-input guidance.
- `templates/README.md` — structured tool-call examples while preserving JSON file documentation.
- `tests/wezterm-tool-rendering.test.ts` — new call summaries.
- New schema/normalization tests under `tests/`.
- `tests/wezterm-template-loader.integration.test.ts` — structured variable and trust regression coverage.
- `tests/package-validation.test.ts` — package-content checks if new source modules are added.
- `package.json` — test script additions only; no version bump during implementation.
- `CHANGELOG.md` — `## Unreleased` entry.

Avoid modifying shell scripts unless characterization shows the new structured contract needs a runtime correction that cannot safely remain in the TypeScript adapter.

## Risks and Mitigations

### Tool catalog grows and selection becomes less reliable

**Mitigation:** Give the new tools distinct names/descriptions, mark the overloaded tool as legacy in prompt guidance, and consider dynamic loading separately if catalog size becomes a measured problem.

### Structured schema rejects historical but harmless fields

**Mitigation:** Inventory examples and script-consumed fields first. Keep the legacy adapter for historical files and distinguish launch layouts from stored templates.

### Validation drifts from shell behavior

**Mitigation:** Build characterization fixtures from the script, test both boundaries, and retain shell checks initially.

### Model sees command strings as safe because the layout is typed

**Mitigation:** Keep executable-input wording and runtime trust controls. Type safety is not command authorization.

### Variable refactor weakens injection protections

**Mitigation:** Serialize structured values into the existing substitution pipeline and retain command-context detection and explicit opt-in.

### Closed schemas interfere with extensibility

**Mitigation:** Version the layout model deliberately. Add reviewed fields instead of accepting arbitrary properties. Keep legacy file mode for forward compatibility when necessary.

### Existing sessions invoke the old tool

**Mitigation:** Preserve the current tool name and parameters during the additive migration period.

## Acceptance Criteria

- [ ] `wezterm_launch_layout` accepts a typed layout object and sends equivalent JSON through stdin.
- [ ] `wezterm_launch_config_file` accepts a path without path/document heuristics.
- [ ] The legacy `wezterm_launch` contract remains functional.
- [ ] New nested object schemas are closed with `additionalProperties: false`.
- [ ] Layout semantic errors identify precise field paths.
- [ ] Structured template variables are supported without weakening command-variable opt-in.
- [ ] Supplying both legacy and structured variable inputs fails clearly.
- [ ] Existing project-template trust behavior remains unchanged.
- [ ] No new tool enables grammar or strict JSON constrained sampling.
- [ ] Automated tests do not open WezTerm or execute fixture pane commands.
- [ ] Existing tests and new schema/integration tests pass.
- [ ] README and template documentation teach structured tools first.
- [ ] `CHANGELOG.md` records final behavior under `## Unreleased`.
- [ ] Secret/machine-path scan passes.
- [ ] `npm pack --dry-run` contains only intended public files.
- [ ] `package.json` remains at the current version until release preparation is requested.

## Open Questions

1. Should stored templates and inline launch layouts use separate schemas, or can one closed schema accurately represent both?
2. Should an omitted/empty `panes` array intentionally mean one default shell pane?
3. Should inline layout commands require an additional explicit execution confirmation, or is the existing launch-tool intent sufficient?
4. Should `wezterm_launch_config_file` require an explicit trust flag for project-local files, similar to project-local templates?
5. Is `variableValues: Array<{ name, value }>` preferable to a record after considering future strict-schema portability and caller ergonomics?
6. Should the legacy tool remain visible to the model or be available only for saved/manual calls after the new tools prove stable?
7. Are `percent` values 1–99 the correct supported bounds, or does WezTerm accept edge values that existing workflows rely on?
8. Should semantic validation remain duplicated in TypeScript and Bash permanently, or should one become authoritative after migration?

## Recommended Next Action

Implement Phase 1 in a `pi-wezterm-tools` worktree: characterize every layout field and legacy edge case before changing registrations. Resolve the launch-layout versus stored-template schema question from fixtures and script evidence, then implement the pure TypeScript schema/normalization layer before adding new tools.

## References

- `pi-wezterm-tools/index.ts` — current schemas, `looksLikePath()`, registrations, and script adapter.
- `pi-wezterm-tools/scripts/wezterm/launch-wezterm.sh` — accepted layout fields, defaults, validation, and execution.
- `pi-wezterm-tools/scripts/wezterm/wezterm-load-template.sh` — template resolution and variable forwarding.
- `pi-wezterm-tools/scripts/wezterm/wezterm-common.sh` — variable substitution and shared safety helpers.
- `pi-wezterm-tools/templates/README.md` — current persisted template format and trust model.
- `pi-wezterm-tools/templates/examples/*.json` — representative layouts.
- `pi-wezterm-tools/tests/wezterm-template-loader.integration.test.ts` — current trust and command-variable safety regressions.
- `pi-wezterm-tools/tests/package-validation.test.ts` — shell portability and package validation.
- `docs/plans/2026-07-24-feature-constrained-tool-sampling-plastic-sandbox-plan.md` — constrained-sampling investigation outcome.
