# Artifact Search Learnings

This note captures practical lessons from developing and testing `cg_search_artifacts` against representative real-project docs/todos.

## Core Principle

Markdown remains the source of truth. The generated index should accelerate discovery and ranking, not replace reading source `.md` files.

The best workflow is hybrid:

1. Use indexed structured search to find likely plans, todos, and solution docs.
2. Use broad indexed recall when exploring gotchas.
3. Use raw `rg` for exact source-text verification.
4. Read final markdown files directly before citing or planning from them.

## What the Index Is Best At

The index is useful for:

- structured filters: scope, todo status/priority, solution problem type, tags, severity
- high-signal metadata searches over title/tags/frontmatter/path
- grouping results by artifact kind
- quickly repeating similar searches in the same Pi session
- suggesting raw `rg` verification commands
- finding direct related artifacts when docs contain explicit `docs/...md` or `todos/...md` links

## What Raw `rg` Is Best At

Raw markdown search remains better for:

- full body-text recall
- exact API names, code symbols, asset names, scene names, and error strings
- validating whether an indexed candidate really contains the evidence needed
- catching important body-only mentions that should perhaps be promoted into tags/frontmatter later

## Index Size and RAM

Indexing full markdown bodies was not worth it by default.

Observed in a representative project:

- Full body + normalized body index: about 20 MB on disk.
- Metadata/headings/search text + 1,200-character body previews: about 7.3 MB on disk.

JSON uses more RAM than its file size because parsing creates many strings and objects. Avoiding full body duplication should keep both disk and live memory lower. If detailed body search is needed, use `rg` against the source markdown.

## Latency

Strict freshness scanning is safe but too slow for repeated agent searches because it enumerates and stats every markdown file.

Observed in a representative project after adding the in-memory fast path:

- Rebuild: about 460 ms for 669 files.
- Strict scan search: about 65-70 ms.
- Repeated auto-mode search: about 2 ms.
- Memory mode search: about 2 ms.

Default `auto` mode is the useful balance: it uses dirty tracking plus a TTL fast path, while `strict` remains available when needed.

## Freshness Model

The current freshness model is:

- `auto`: default; use cached index within TTL when no dirty signal and no lock exists.
- `strict`: scan markdown every search.
- `memory`: trust the loaded index when present.

Dirty tracking marks the default project index dirty when Pi writes/edits files under `docs/` or `todos/`, and conservatively marks dirty for suspicious shell commands that may mutate markdown artifacts.

A lock file means another process is actively refreshing or may have crashed while refreshing. It should block the fast path until cleared or judged stale.

## Query Controls That Helped

Useful controls:

- `requiredTerms` for must-have concepts such as a renamed content entity, `objective`, or `ui toolkit`.
- `optionalTerms` for synonyms and related concepts.
- `minTermMatches` to reduce broad `matchMode="any"` noise.
- `searchFields=["title","tags","frontmatter","path"]` for low-noise metadata discovery.
- `groupByKind=true` for mixed plan/solution/todo research.
- `includeRelated=true` when docs have explicit cross-links.

Less useful so far:

- automatic stopword stripping. Project-common words like `runtime`, `validation`, and `layout` can still be meaningful.

## Related Artifacts Need Better Authoring

`includeRelated` only helps when docs contain explicit project-relative links like:

```text
docs/plans/example-plan.md
todos/123-pending-p2-example.md
docs/solutions/ui-bugs/example.md
```

Many existing docs mention related concepts without explicit links, so the related-artifact graph is sparse. `/cg-groom-docs` should improve this over time by adding cross-references during grooming.

## Authoring Lessons

Docs are easier to retrieve when they include:

- descriptive titles containing the core system and problem/decision
- specific tags, not only broad tags like `runtime` or `validation`
- aliases for common spelling variants, e.g. `actiondefinition` and `action-definition`
- exact API names, error text, asset names, and scene names where relevant
- explicit related plan/todo/solution links
- todo filename/frontmatter consistency, especially `status` and `priority`

Use `status: complete` rather than legacy `status: completed` when editing todo files.

## Evaluation Pattern

Use repeatable mock feature searches to evaluate changes:

- compare indexed search vs raw `rg`
- track top 5/top 10 useful results
- track noise counts and missed expected artifacts
- measure rebuild, strict, auto, and memory-mode latency
- measure index size on disk
- verify source markdown still contains the evidence needed

A change is only valuable if it improves discovery/ranking/latency without making source markdown less human-readable.
