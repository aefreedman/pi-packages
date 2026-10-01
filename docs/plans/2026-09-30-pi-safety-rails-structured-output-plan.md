---
title: "Safety Rails structured-output redaction follow-up"
status: draft
tags:
  - safety-rails
  - structured-content
  - redaction
packages:
  - pi-safety-rails
---
# Safety Rails structured-output redaction follow-up

## Goal and ownership

Define how the optional Safety Rails security extension handles structured tool output when redaction changes a value's meaning or makes it invalid under the producer's schema or bounds.

Safety Rails is independent of Codecks and other domain packages. Producers validate their own data; they must not require this extension, prescribe its load order, or repair its transformations. Pi owns result-hook composition and delivery. This plan does not add a Codecks dependency, a domain-specific output guard, or an upstream Pi implementation requirement.

This follow-up arose during the [structured domain-tool pilot](2026-09-29-pi-0.99-followup-plan.md). The initial Codecks post-hook guard and load-order requirement were removed. Safety Rails itself was not changed. This is a separate planning document, not authorization for implementation, releases, or external operations.

## Verified observations

Research and deterministic tests used Pi 0.99.1 and Node 24.13.0 on 2026-09-30.

- `pi-safety-rails/extensions/tool-output-redactor.ts` redacts content, details, and structured data. When only text changes, it explicitly retains clean structured data because Pi otherwise drops it. Details-only changes also preserve structured data.
- `pi-safety-rails/extensions/shared/redaction.ts` recursively replaces matching strings but is schema-unaware. It preserves numeric/boolean/null values; that does not establish preservation of string constraints or identifier meaning.
- A schema-valid synthetic card title containing 250 short GitHub-style tokens plus spaces was 1,500 characters before redaction and 2,750 afterward. The replacement exceeded the producer's 2,048-character bound. This occurred in both extension orders, not because of ordering.
- A redacted identifier may remain schema-valid while becoming unusable as a reference. Modified literal/enumeration values need not become schema-valid after redaction. These are separate from preservation of the object's shape.
- Pi result hooks compose in extension order. A content-only replacement drops structured data. Codemode returns present structured data before checking native error status and without output-schema validation; absent structured data with no native error falls back to text. Safety Rails cannot assume Pi validates the transformed result.

Pattern-based redaction and schema conformance are not universal guarantees that all secrets are absent. Do not restore original values to satisfy a schema.

## Existing evidence

The Codecks pilot's optional integration fixtures provide evidence, not ownership of Safety Rails policy:

- Codecks branch `feat/structured-card-get-pilot`, final evidence commit `1c433c614213df66678f2df23be3649c49f2a903`.
- `pi-codecks/tests/pi-host-card-get-output.ts`, opt-in `npm run test:pi-host-card-get:safety-rails`: actual Safety Rails before and after Codecks, 16 scripted turns, 32 local provider calls, 12 fake Codecks fetches, zero real transports. Parent independently reran this passing test.
- Fixtures cover structured-only, text-only with clean structured data, and details-only redaction; falsy/null retention; native status and receipts; identifier/literal constraints; and string expansion. Synthetic secret and runtime audit values are checked on disk rather than inferred from potentially masked displayed output.
- `pi-safety-rails/tests/tool-output-redactor.test.ts` exercises actual Pi result-hook composition with a stubbed handler registry. Its existing coverage includes clean typed retention, absent structured data, nonmutation, and error/usage preservation.

No live Codecks operations, paid provider trials, or Safety Rails implementation changes were made for this research.

## Decisions required before implementation

1. **Invalid transformed output:** agree what Safety Rails should return when redaction violates a schema or size bound. Decide explicitly between a safe native failure and another supported representation; do not silently return the original data or present invalid output as validated success.
2. **Schema access and validation:** verify a supported public Pi API for retrieving the called tool's output schema, including nested calls. Do not import private host internals or require domain-specific validators. Schema access alone does not solve meaning changes in identifiers or schemas with unbounded strings.
3. **String/byte growth:** decide whether replacements should be bounded, whether transformed output needs its own budget, and how any truncation or failure is reported. Clipping must not invent valid-looking identifiers or erase required security signals.
4. **Reference semantics:** decide how callers learn that a reference was redacted and must not be reused. A schema-valid placeholder is not necessarily a usable identifier.
5. **Hook limits:** state guarantees for Safety Rails' own transformation separately from what another extension may do afterward. Do not claim global final-checkpoint enforcement or prescribe a Codecks load order.

No particular solution to these decisions is approved by this plan.

## Bounded implementation sequence

1. Inspect the latest stable Pi public contracts for schema access, tool-result replacement, native errors, and nested execution. Reproduce the observations in package-owned Safety Rails fixtures with inert data.
2. Agree the transformed-output and failure policy above before editing production behavior.
3. Implement only the accepted policy in `pi-safety-rails`, on its own feature branch with atomic commits. Preserve clean structured data, native error/usage evidence, and unrelated hooks. Keep Codecks optional and unchanged.
4. Add deterministic unit and actual-host tests using synthetic producer schemas; existing Codecks fixtures can remain optional cross-package regression evidence, not a required package dependency.
5. Update Safety Rails public documentation and `CHANGELOG.md` under `Unreleased`. No version bump, push, merge, publication, or installed-package change without separate authorization.

## Validation criteria

- Structured-only, text-only, details-only, clean, and absent-structured cases preserve the agreed contract without exposing or resurrecting matched secret values.
- False, zero, null, missing values, arrays, native status, and usage retain their intended distinctions.
- Literal/enumeration constraints, bounded identifiers, string expansion, Unicode and UTF-8 byte budgets have explicit observed outcomes. Tests distinguish schema validity from reference usability.
- Invalid post-redaction data follows the agreed safe failure/reporting policy and does not silently switch a promised data result to successful text.
- Direct and nested callers receive consistent evidence; a successful wrapper is not treated as proof of child success.
- Actual-host fixtures exercise both load orders and clearly distinguish Safety Rails behavior from arbitrary foreign-hook changes.
- Generated secrets are asserted absent from persisted test output; reports contain no real credentials or private transport payloads.
- Run validation from the Safety Rails manifest root. No live tracker operations or paid provider trials are needed.

## References

- `pi-safety-rails/extensions/tool-output-redactor.ts`
- `pi-safety-rails/extensions/shared/redaction.ts`
- `pi-safety-rails/tests/tool-output-redactor.test.ts`
- `pi-codecks/tests/pi-host-card-get-output.ts` (optional compatibility evidence)
- Installed Pi `docs/extensions.md`, `dist/core/extensions/runner.js`, and `dist/extensions/codemode/execute.js`; references are the 0.99.1 research baseline, not a permanent runtime pin.
