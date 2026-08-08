---
title: Making CLI Tests Independent of User Configuration
status: validated
created: 2026-07-27
---

# Making CLI Tests Independent of User Configuration

## Symptom

A CLI or integration test passes on one developer machine and fails on another, or unexpectedly reads a real user profile, configuration file, credential, cache, or project setting.

## Root cause

The spawned process inherits ambient environment and platform profile locations. Setting only one conventional variable, such as `HOME`, may not isolate platform-native configuration resolution.

## Resolution pattern

1. Create a temporary fixture root for each spawned test.
2. Set every relevant platform-specific profile/config variable for the child process.
   - Windows commonly requires `USERPROFILE`, `APPDATA`, and `LOCALAPPDATA`.
   - Unix-like environments commonly require `HOME`, `XDG_CONFIG_HOME`, and `XDG_DATA_HOME` when supported.
3. Populate only the settings that the test intends to exercise.
4. Assert that output, diagnostics, and generated plans omit real-user paths and fixture secrets.
5. Keep separate, explicitly controlled tests for supported user-configuration migration or discovery behavior.

## Verification

- Run the focused spawned-process test with a deliberately distinctive fixture value.
- Run the full suite in an environment containing real configuration to prove the fixture still wins.
- Confirm the test does not create or mutate the operator's actual profile location.

## When to apply

Use this for CLIs, desktop tools, configuration planners, credential-aware services, and integration tests that spawn a process or call platform-directory APIs.

## Limits and tradeoffs

Hermetic tests should not hide real configuration support. They isolate unrelated operator state; tests of supported discovery, migration, and precedence still need representative controlled inputs.

## Anti-patterns

- Assuming `HOME` controls profile lookup on every platform.
- Deleting or modifying a real profile to make a test pass.
- Relying on developer-machine credentials or settings as fixtures.

## Evidence

Validated during July 2026 package coordination after a Windows CLI test inherited the operator profile until all applicable profile variables were isolated.
