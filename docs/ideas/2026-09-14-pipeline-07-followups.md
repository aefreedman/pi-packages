---
title: "Pipeline 0.7 follow-up ideas"
status: deferred
packages:
  - pi-unity
tags:
  - unity
  - pipeline
  - diagnostics
---
# Pipeline 0.7 follow-up ideas

Deferred from the current reliability delivery. The approved immediate work is explicit `compilationFailed` handling for recompilation and a short 0.7 compatibility note. These ideas are not release requirements or authorization to change Unity projects.

Source: [official Pipeline 0.7 changelog](https://docs.unity3d.com/Packages/com.unity.pipeline@0.7/changelog/CHANGELOG.html), version `0.7.0-exp.1`. Verify exact advertised schemas and implementation before adding tools.

## Session-aware console diagnostics

Consider a bounded console inspection workflow using `console` and `console_status`. Preserve the capture `session` with its cursor and pass `since_session` when continuing. Treat `reset` and `dropped` as incomplete history, not an empty successful read. Use `counts` and `groundTruth` (including compilationFailed, compiling, sample age and seeding) to explain disagreement between the captured buffer and Editor state.

Preserve `logType` and `seeded`: backfilled entries were observed at read time, not necessarily generated then. Empty output is not proof of a clean compile or absence of errors. Avoid collecting unnecessary raw logs or leaking project data.

Validation should cover Editor restart/domain reload, invalid session cursors, dropped records, seeded old compile errors and contradictory buffer/native state. `get_console_logs` was removed upstream; use `console`, with no automatic replay after uncertain execution.

## Server-side condition waiting

Evaluate the new `wait` command for bounded state checks that currently need repeated client queries. Establish synchronous versus background-job contracts, condition schema, timeout, polling, cancellation and job identity before exposing it. Distinguish condition-not-met from transport failure and uncertain effects.

Do not silently replace existing recompile/test flows or add detached execution as a fallback. Require explicit capabilities and preserve exact-project identity. Cover immediate satisfaction, timeout, reload/lost-job identity and cancellation semantics in tests.

## Dynamic command discovery compatibility

Pipeline 0.7 allows runtime command registration/unregistration, including instance-bound handlers. Registrations can change with domain reload and Play Mode transitions. Continue refreshing advertised capabilities immediately before dispatch; never equate a cached command name with permanent availability or a verified signature.

If extending discovery, test command disappearance, signature changes, ambiguous descriptors and re-registration across lifecycle transitions. Keep display normalization separate from authoritative descriptor validation. This is a future compatibility test opportunity, not a reason to add a new registration tool now.

## Other upstream changes to revisit only with matching scope

Player automation may need Android descriptor discovery under `Application.persistentDataPath`. Projects using code reload attributes may need assembly references migrated to `Unity.Pipeline.Attributes`. These are not changes to the current Editor-focused tool delivery; inspect actual consumers before adding support or migration guidance.
