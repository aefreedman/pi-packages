---
title: Review Unity Screenshot Eval Fixture for Current CLI and Pipeline Behavior
status: pending
packages:
  - pi-unity
tags:
  - investigation
---
# Review Unity Screenshot Eval Fixture for Current CLI and Pipeline Behavior

## Context

`pi-unity` no longer ships the `capturing-screenshots-unity` skill. The guidance-audit behavioral eval still contains a screenshot-related fixture rule: screenshot capture requires graphics and must not use `-nographics`.

## Follow-up

Review the screenshot-related eval case and fixture under `pi-unity/evals/auditing-unity-agent-guidance/` against current Unity CLI and `com.unity.pipeline` behavior.

Confirm whether the fixture still exercises the intended audit/migration behavior, including:

- when graphics-enabled execution is required;
- whether the current Unity CLI exposes or changes the relevant launch and test-routing behavior;
- whether a reachable Pipeline Editor changes the correct route for visual or screenshot-oriented work;
- whether the expected checks remain valid after removing the standalone screenshot skill.

Update or remove the fixture, eval expectations, and associated guidance only after the current behavior is characterized with bounded evidence. Preserve the generic safety rule that graphics-required capture must not be validated with `-nographics` unless current Unity behavior demonstrates a supported exception.
