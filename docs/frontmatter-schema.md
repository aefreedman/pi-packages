---
title: "Workspace Documentation Frontmatter Schema"
tags:
  - "documentation"
  - "schema"
---
# Workspace Documentation Frontmatter Schema

This workspace has two frontmatter schemas under `docs/`.

## Plans (`docs/plans/`)

Every Markdown file in `docs/plans/` uses exactly these top-level YAML frontmatter fields:

```yaml
title: "Human-readable plan title"
status: "pending"
packages:
  - "pi-example"
tags:
  - "feature"
  - "relevant-topic"
```

- `title` — Human-readable document title.
- `status` — Current plan state. Valid values are `pending`, `in_progress`, and `done`.
- `packages` — YAML list of affected package names. Use `[]` when the plan is not associated with a package.
- `tags` — YAML list of classification labels, including the former plan type (for example, `feature`, `fix`, `refactor`, `review`, or `standard`).

## Other documentation (`docs/` outside `docs/plans/`)

Every other Markdown file under `docs/` uses exactly these top-level YAML frontmatter fields:

```yaml
title: "Human-readable document title"
tags:
  - "relevant-topic"
```

- `title` — Human-readable document title.
- `tags` — YAML list of classification labels. Use `[]` when no tags apply.

Do not add other frontmatter fields. Put dates, related-document links, implementation details, and other context in the Markdown body.
