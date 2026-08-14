---
title: pi-codecks native Codecks search
date: 2026-08-11
type: idea
tags:
  - pi-codecks
  - search
---

# pi-codecks native Codecks search

## Idea

Investigate whether `codecks_card_search` can use the same unified search capability as the Codecks web application instead of recreating search behavior with client-side scans and package-specific filters.

The web search supports content and title queries plus filters for Deck, milestone, owner, tags, workflow state, effort, priority, Run, Hero/sub-card state, locking, negation, and direct card navigation. A thin wrapper over this existing capability could provide broader and simpler search behavior while letting Codecks own its search semantics.

## Proposed approach

1. Observe the authenticated network request made by representative web searches such as `t:<title>`, Deck plus milestone, owner plus state, and negated filters.
2. Determine whether it uses a stable Codecks API surface suitable for package clients rather than a private UI-only implementation detail.
3. Verify pagination, visibility, archived/deleted behavior, filter composition, and returned card identity.
4. If suitable, expose a bounded search-expression input through `codecks_card_search` and return structured card summaries.
5. If unsuitable, keep the current reliable search subset rather than rebuilding the complete web grammar or simulating it with broad account scans.

## Boundary

This is a follow-up feature. It is not required for simplifying bulk card creation. Bulk create should perform no implicit duplicate search; callers may use the existing search tool separately when likely-match review matters.
