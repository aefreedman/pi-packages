---
title: "Council: inherited constraints in the smaller-package plan"
status: recommendation
tags:
  - council
  - structured-output
  - codemode
packages:
  - pi-project-artifacts
  - pi-file-discovery
  - pi-unity-docs
  - pi-package-development
---
# Council: inherited design constraints

## Question and outcome

Check proposed changes to potentially misguided old constraints against current source, while preserving clarity, consistency, Pi architecture and reasonable effort. Scope is narrow plan refinement for the four smaller active packages within the intended six-repository delivery. No implementation or broader limit audit.

**Converged after one independent pass:** two completed advisors agree on classification and consumer-compatibility clarifications, legitimate bounded dynamic metadata, and a search-specific Unity empty-selection correction. No material evidence-resolvable dispute remains; a second pass would not change the recommendation. The cap was two passes.

The approved separate session presentation/native-DTO budgets remain in force. The council itself made no plan changes. The owner subsequently authorized applying these amendments; they are now incorporated into the plan, without implementation authorization.

## Recommendation: small amendments, not new workstreams

### 1. Classify constraints instead of automatically copying them

Suggested paragraph under “Bounds decision before implementation”:

> Classify inherited limits locally as presentation, domain, or resource/safety constraints. Presentation limits do not automatically cap native DTOs; retain domain and resource/safety limits unless concrete evidence justifies an authorized change. A limit may serve more than one purpose: inspect the producer, not just the presentation. This is a focused design check for touched families, not a package-wide limits audit. Preserve deliberate valid interfaces, not malformed-data or unavailable-source success.

Skill review's 50-finding display slice is not a domain maximum (`pi-package-development/src/pi/skill-evals.ts:38–49`). The plan already requires total/returned/omitted findings; no larger numerical ceiling is prescribed by this council. Conversely, discovery's query/root, match, timeout and pending-JSON limits constrain producer work, not just printed context (`pi-file-discovery/src/core/file-discovery.ts:22–24,89–92,131–134`). Codemode does not make those resource limits obsolete.

Qualify common architectural rule 9's instruction to preserve whole-wrapper limits with the explicit approved session-budget exception, so it cannot contradict the package-specific section. No further session-limit retuning is recommended.

### 2. Clarify bounded dynamic metadata and existing details consumers

Closed domain envelopes may contain deliberately typed, bounded maps or entry collections for observed dynamic metadata names. Bound count, key length, value shape and total bytes; retain omission and sample-disclosure gates. This is not permission to emit arbitrary raw frontmatter, private transport state or automatic samples. Hard-coding every legitimate metadata name would conflict with artifact search/describe's intended schema-open domain (`pi-project-artifacts/src/contracts/v1/index.ts:123–126,160–163`).

Generic `details` typing is not a public native DTO contract, but it is also not evidence that the data can be discarded. Current Unity renderers and artifact renderers/service interfaces consume it (`pi-unity-docs/index.ts:77–119,630–634`; `pi-project-artifacts/src/pi/index.ts:222–244`; `src/contracts/v1/index.ts:144–168`). Check actual renderer and exported-service consumers before changing shapes; unknown external consumers remain a compatibility uncertainty. Correct misleading malformed-result behavior without casually breaking valid interfaces.

Much of this is already present in the plan. Consolidate wording rather than creating another compatibility project or broad public-API inventory.

### 3. Refine Unity search outcomes using observed selection reasons

Replace the blanket “no usable selected source is failure” rule with a precise distinction:

> Requested applicable sources that are missing/unreadable or all fail yield failure. For search, if valid corpus routing positively establishes that every resolved source is intentionally excluded, a successful empty observation may report that selection and its exclusions, without claiming searched absence. Completed applicable queries with zero matches are a different successful empty case. Mixed usable coverage remains partial; unknown coverage remains unknown. Preserve selection-resolution errors and explicit missing/disabled-selector diagnostics.

Evidence: `pi-unity-docs/scripts/unity_docs_db.py:1758–1782` has real corpus-exclusion branches, but skips missing databases before those checks and turns SQLite OperationalError into empty rows. An empty array alone therefore cannot establish intentional exclusion or complete absence. Producer observations must distinguish these cases during the same operation.

Do **not** generalize the exception to symbol lookup, unresolved configuration, missing/disabled explicit selections, SQL errors or malformed JSON. `resolve_query_docsets` can fail when no enabled configured selection resolves (`:1653–1723`); `symbol_docsets` has no corpus-exclusion branch (`:1868–1881`). Retain their truthful failure semantics. No extra queries or fallback probes are needed solely to manufacture a receipt.

## Accepted, refined and rejected feedback

Accepted both advisors' narrow amendments. Refined the prior empty-source suggestion to be positively observed and search-specific, not a general exemption for empty results. Accepted the warning that real `details` consumers already exist.

Rejected automatic numerical retuning, presumed absence of external consumers, raw dynamic metadata disclosure, broader optimization/telemetry/eval infrastructure and reopening the approved session-budget decision. Most original suggestions already restated current plan requirements rather than identifying new work.

Retain exact identities, explicit omissions/completeness, privacy/locator gates, mutation confirmation, conservative effects/no replay and producer-versus-hook ownership. These are correctness requirements, not outdated context optimizations.

## Minimal future validation

Use existing local fixtures: more than 50 findings with independent bounds/omission counts; renderer/details compatibility; dynamic metadata with existing disclosure gates; Unity search all-excluded versus all-missing/all-failed/mixed/completed-zero-match; malformed JSON/SQL errors; selection and symbol failures. Retain existing host, privacy and effects gates. No live operation or benchmark is needed.

## Owner decision, confidence and provenance

Owner decision: these narrow plan clarifications were approved and applied after the council. No source or plan edits were performed by advisors during the council. The parent updated only planning documentation; implementation/release authority remains separate.

Confidence is high in the source-backed distinction between presentation and resource limits and the Unity routing correction. No tests or runtime operations were executed; external consumer completeness is unverified. Evidence that a proposed display limit actually controls producer resources, or an identified exported consumer requiring a current shape, would narrow a future change rather than justify an automatic relaxation.

No executable `council-*` profiles were available; prescribed fallback advisors were used:

| Advisor | Context | Run |
|---|---|---|
| `oracle` | Explicit fork, inherited conversation/context-aware | `c9db4507-2199-4099-829f-c1d3fc37b4e4` |
| `reviewer` | Profile/runtime default, not explicitly overridden; context mode not independently asserted | `a0b19202-1e8b-4cf2-b940-92e4b53a60bf` |

Workflow: `1b1edf97-0eae-4dde-be00-9e3aaa1d4863`. One independent structured-report pass, two-pass cap, no cross-examination required. Advisors stayed read-only; retention-managed artifacts support this durable parent synthesis.

Related: [current smaller-package plan](../plans/2026-10-01-pi-structured-output-five-package-plan.md), [investigation](2026-10-09-structured-output-research-report.md), [targeted Codecks/Plastic council](2026-10-09-targeted-updates-council-memo.md).
