# 1. Record architecture decisions

- Status: Proposed
- Date: 2026-12-25

## Context

The project was last touched in 2021 and is being brought up to date. Several choices made during that update (formats, runtime, API contract) are not obvious from the code alone.

## Decision

Keep lightweight Architecture Decision Records in `docs/adr/`, one Markdown file per decision, numbered sequentially, each with *Context*, *Decision* and *Consequences*. A superseded record is not deleted; its status points to the record that replaces it.

## Consequences

- Reasons for choices survive alongside the code.
- New significant decisions need a short ADR in the same change.
