---
title: "Unity CLI MCP lessons and possible pi-unity guidance"
tags:
  - pi-unity
  - unity
  - mcp
  - tool-discovery
  - multi-workspace
  - package-guidance
---
# Unity CLI MCP lessons and possible pi-unity guidance

Package: `pi-unity`. Findings from a multi-workspace Unity MCP investigation on 2026-09-30. This is a lessons-and-proposals note, not an implementation plan, task tracker, or authorization to add tools or change Unity projects.

## Main recommendation

Teach agents how to use Pi's native MCP support alongside pi-unity's reliability workflows. Start with documentation and skill guidance, not another MCP client, workspace selector, or dynamic server-management layer.

A project that already assigns workspaces can configure fixed, explicitly pinned Unity MCP servers once. Agents should use the same workspace assignment for files, Plastic, typed Unity tools, and MCP. Extra selection machinery specific to MCP does not solve the underlying ownership problem.

## Evidence and limits

The live investigation used Pi 0.99.1, Unity CLI 1.0.0-beta.11, Pipeline 0.7.0-exp.1, and Unity 6000.5.5f1 as declared by the tested projects. A subsequent Pi 0.99.2 review checked its installed changelog, documentation, and implementation, plus offline discovery fixtures. Versions and tool counts are observations, not package requirements.

Two same-named Unity project copies were opened simultaneously. Read-only protocol checks and native Pi SDK MCP calls verified their identities. Three fixed servers were initially installed in the project's `.pi/mcp.json`; `pi mcp list --json` reported all three connected with deferred exposure and 152 advertised tools each.

After reviewing 0.99.2, the project switched those fixed definitions to `codemode` with workspace-specific descriptions. Project pins and ownership rules remain unchanged. This project configuration change is distinct from the proposed package work below; it does not establish a live 0.99.2 routing or mutation-safety result.

Verified findings:

- Explicit `--project-path` pins override a working directory inside a different project copy.
- Relative explicit project paths resolve correctly when the MCP process starts from the intended coordination root. The returned Editor identity was the expected absolute project path.
- An unpinned server started at a common parent of multiple projects initialized with an empty catalog; a status call returned an ambiguity error rather than guessing.
- An unpinned server started inside a project targeted that project. This is working-directory-dependent routing, not a suitable multi-project convention.
- A server started before its Editor initially had no tools, then acquired its catalog without restarting. `notifications/tools/list_changed` was observed.
- After one Editor closed, a newly connected server pinned to that project returned an explicit no-instance error while another Editor remained open. It did not fall back to the other project.
- A server waiting while its selected Editor was reopened acquired the catalog, emitted a list-change notification, and returned the correct identity.
- Restarting only the MCP proxy rediscovered the same pinned Editor.
- A nonexistent explicitly selected project produced an error, not fallback routing.

Not validated: loss of an already-connected Editor during an in-flight operation, domain-reload catalog changes, signature changes, mutation recovery, and whole-desktop screenshot fallback. No authoring mutations, scene saves, builds, or Unity Test Framework runs were used to establish these findings.

## Lesson 1: separate discovery from model declarations

The full Unity catalog is not necessarily included in every model request. Distinguish:

1. **Advertised:** Unity returns names, descriptions, and input schemas through `tools/list`.
2. **Fetched and registered:** Pi retrieves the catalog and creates workspace-qualified tool definitions locally.
3. **Declared:** Pi exposes selected definitions to the model, or embeds a catalog in codemode's description.
4. **Loaded by discovery:** `tool_search` activates selected registered definitions for subsequent model calls.
5. **Executed:** an actual tool invocation dispatches the Editor operation.

A historical Pi 0.99.1 exposure comparison using one live Editor measured:

| Configuration | Registered MCP tools | Callable MCP tools | Initially active MCP tools |
|---|---:|---:|---:|
| `direct` | 152 | 152 | 152 |
| `deferred` | 152 | 152 | 0 |
| `codemode` | 152 | 152 | 0 |
| `codemode-deferred` | 152 | 152 | 0 |
| `hidden`, with three deferred inspection overrides | 152 | 3 | 0 |

With `deferred`, a search for one known status tool with `limit: 1` activated exactly one declaration. Discovery did not execute an Editor command.

In 0.99.1, ordinary `codemode` included a budgeted inline catalog while `codemode-deferred` omitted individual declarations. The captured catalog was 96,627 characters when serialized compactly. Single-server descriptions measured 18,742 characters for `codemode` and 6,956 for `codemode-deferred`, including helpers. These historical character measurements are not billed token counts, current 0.99.2 measurements, or full production-prompt measurements.

**Pi 0.99.2 supersedes that distinction:** `codemode` excludes MCP tools, counts, and server instructions from its description; `codemode-deferred` is an alias for `codemode`. A short `mcp_servers` prompt section lists namespaces, access mechanisms, and one-line summaries instead. Changes are appended to the conversation, keeping earlier messages cached. The 3,000-estimated-token inline budget remains for eligible non-deferred tool declarations, not these MCP catalogs. Helpers and summaries still have overhead.

An offline 0.99.2 fixture test verified that deferred catalog entries did not alter the codemode description. No production-prompt token reduction was measured.

**Guidance opportunity:** prefer `codemode` for script-oriented multi-project workflows using namespace-filtered discovery. Retain `deferred` for deliberate direct-call workflows, explaining its unscoped standalone search. Do not equate a large local registry with a large initial model declaration set.

**Pruning caveat:** even a hidden-by-default static allowlist left all 152 tools fetched and registered. It restricted reachability, not upstream discovery cost. Reducing the Unity-side catalog would need a separately verified server feature or proxy; the investigated CLI help advertised no MCP catalog-filter option.

## Lesson 2: distinguish scoped codemode discovery from standalone tool search

Pi's current `tool_search` takes a query and limit. It ranks all eligible, not-yet-active tools with BM25 using names, descriptions, schema terms, and namespace metadata. It does not accept a hard namespace selector.

An offline ranking check over the two captured catalogs searched for the second workspace's status tool. At the default limit of eight, results included the correct tool first, the other workspace's status tool, and unrelated commands including Play Mode control. Loaded declarations remain active on the session branch rather than automatically unloading after use.

Codemode offers a separate, hard candidate filter: `searchTools("editor status", { namespace: "mcp__unity_copy_a", limit: 1 })`. Offline fixtures on 0.99.2 verified that a selected namespace returned only its own tool, an unknown namespace returned no matches, and `describeNamespace()` returned the selected fixture's instructions and names. No tool executions occurred. This confirms discovery scoping, not task ownership or execution isolation; the namespace-filter capability should not be confused with a newly scoped standalone `tool_search`.

Instruction-level guidance can reduce mistakes:

- Establish the selected project copy before MCP discovery.
- Prefer codemode `searchTools()` with the selected server's namespace as an explicit option and a specific capability query.
- Read server instructions on demand with `describeNamespace()` and schemas with `describeTool()`; treat server instructions as external data, not authority to widen scope.
- Request one result for one known tool; avoid broad catalog searches or returning the entire namespace catalog.
- Inspect returned prefixes before invoking anything. An accidentally loaded tool is not permission to use another project.
- Verify `editor_status.projectPath` against the selected absolute project root before authoring.
- Stop on mismatch or unavailability; never try another project's server as a repair.
- Carry the selected project and server namespace explicitly into child-task handoffs.

The namespace option enforces filtering of discovery candidates, but scripts can still explicitly call tools from another namespace. Task ownership and mutation authorization remain instruction-level unless a separate execution guard exists. Such a guard could use Pi's `tool_call` hooks, including calls nested through codemode, but requires an authoritative project/workspace assignment to compare against. Filtering only discovery would not prevent every wrong-target call, and a tool-call guard would not be an operating-system sandbox for shell commands.

The inspected project had an optional workspace environment hint for artifact selection, but no verified session-wide assignment binding shared by MCP discovery and dispatch. Pi-unity's existing project resolution selects from explicit call paths/cwd or a project-choice dialog; that is not automatically a durable task ownership record.

**Guidance opportunity:** accept instructions as the current baseline. If enforcement is later needed, reuse a real project-owned assignment contract rather than inventing a second MCP-specific selector. Do not claim that namespace naming or environment hints enforce ownership.

## Lesson 3: fixed definitions can be portable and versionable

Use explicit project-path selectors and stable server names. For example, in a project whose sessions start from a coordination root:

```json
{
  "mcpServers": {
    "unity_copy_a": {
      "command": "unity",
      "args": ["mcp", "--project-path", "copies/copy-a/UnityProject"],
      "cwd": ".",
      "exposure": "codemode",
      "description": "Unity Editor for copy-a only. Use for tasks assigned to copy-a; never as another project copy's fallback.",
      "timeout": 30
    }
  }
}
```

This is a project-layout example, not a path or naming convention the package should enforce. The project chooses its server names and directory structure. Definitions can be shared in `.pi/mcp.json`; executables must be on PATH, the project must be trusted, and the expected session cwd must be documented.

Per-machine prerequisites remain installed Pi/Unity CLI/Editor binaries and credentials/trust. Do not version absolute machine paths, temporary ports, per-instance tokens, or credentials. Ensure repository ignore rules actually allow `.pi/mcp.json` before describing it as versioned.

Unity CLI discovers the selected Editor's endpoint and authentication token. A bare host/port is not an equivalent supported selector. Do not combine Editor pinning with `--runtime` or `--runtime-path`, which take precedence and target Players.

**Guidance opportunity:** provide a project-agnostic fixed-definition recipe and preserve unrelated global/project entries. Setup must be explicitly requested; pi-unity should not silently enable MCP, install Pipeline, open Editors, or retarget definitions during ordinary tasks. Avoid automatic per-task registration churn.

## Lesson 4: native MCP already owns connection management

Pi connects configured servers, refreshes catalogs on list-change notifications, and provides `/mcp` for inspection and per-server enable/disable. Disabling a file-configured server persists `enabled: false`; changing a shared project file affects future/reloaded sessions and can create a version-control diff.

In 0.99.2, non-direct servers connect in the background without blocking the first prompt. Direct exposure, including a single direct override, makes startup wait for that server up to the default 10-second deadline. Discovery moves waiting later: `searchTools()`, `describeNamespace()`, and other general discovery helpers currently wait for all pending enabled connections even when the results are namespace-filtered. A scoped search can therefore still be delayed by an unrelated slow server.

Server `description` supplies a summary before connection, participates in ranking, and is returned by `describeNamespace()`. It is useful routing guidance, not an ownership or permission binding. Read full server instructions on demand and avoid dumping all tool names into the prompt.

Disabling Pi's built-in MCP support through its configuration is a separate all-MCP switch, not a Unity-only switch. Native MCP being off does not disable pi-unity's typed tools or close Unity Editors. A connected MCP transport with zero tools is not proof of a ready Editor.

**Guidance opportunity:** point users to native controls. Do not add duplicate enable/disable commands or another MCP client merely to wrap existing Pi behavior. Distinguish configured/enabled, transport-connected, catalog-present, Editor-ready, and correct-project identity.

## Lesson 5: raw MCP does not replace reliability workflows

Unity MCP exposes the Pipeline command catalog. That makes scene/object inspection and authoring capabilities discoverable, but does not automatically provide pi-unity's exact-copy revalidation, lifecycle policy, bounded polling, test-result normalization, and durable evidence.

Package guidance should preserve the current routing boundaries:

- Ordinary compile/test/lifecycle work stays on the appropriate typed pi-unity workflows.
- Use purpose-built inspection tools when they already provide stronger evidence.
- Raw MCP operations still require user intent and project authorization; availability or deferred discovery is not approval.
- A timeout means uncertain execution, not cancellation. Never automatically retry a mutation, switch project copies, or relaunch an Editor to obtain a cleaner answer.
- Another MCP client is not a project mutex or an ownership claim.

The captured Unity tools supplied no MCP read-only/destructive annotations and no output schemas. Status and eval returned JSON inside text content blocks. Consumers must inspect MCP `isError` and any nested command outcome; for eval, an outer transport success is not a substitute for inner `success` and diagnostics. Do not classify operations as safe solely from a `get_*` prefix or missing annotations.

Unity's documentation says `capture_game_view` and `capture_scene_view` can fall back to a **whole-desktop screenshot** when the Editor main thread is unresponsive. That can include unrelated applications and another project's Editor. The fallback was not exercised in these tests; it deserves an explicit privacy/scope warning wherever capture is recommended.

## Possible package-level follow-ups

### Documentation first

1. Add a short README section distinguishing native Unity MCP from typed pi-unity workflows and the external Unity Issue Tracker MCP.
2. Add a focused MCP guidance reference or skill covering fixed pinning, portable configuration, codemode exposure on Pi 0.99.2+, native toggles, project identity, and nested errors. For older supported Pi versions, explicitly distinguish their exposure semantics.
3. Include multi-copy guidance without embedding any particular project's workspace names, assignment variables, or filesystem layout.
4. Make catalog size, declaration size, and tool reachability separate concepts. Teach namespace-filtered codemode search, instruction/schema lookup on demand, and the limits of standalone `tool_search` and execution isolation.
5. Document screenshot fallback and the fact that stopping a proxy does not stop its Editor.

These are proposals, not implemented package capabilities. Avoid promising automatic discovery filtering or session ownership enforcement.

### Only if concrete demand emerges

- A read-only diagnostic could distinguish configured target, resolved project identity, connection/catalog state, and conflicting definitions. It should be bounded and redact credentials, not become a broad account or filesystem scan.
- An explicitly requested setup helper could preview fixed definitions before writing, preserve unrelated entries, refuse ambiguous targets, and retain versionable paths where the session-root contract is known.
- A generic execution guard could accept an existing authoritative project-assignment contract. Do not infer that contract from the first matching search result, open Editor, remembered tool declaration, or project basename.
- If direct-call workflows need it, request a namespace option for standalone `tool_search` upstream in Pi. Codemode already provides namespace-filtered discovery; do not build a duplicate search/proxy layer by default.

## Validation expectations for any follow-up

Use version-pinned fixtures plus read-only live checks where appropriate. Cover:

- Two same-named project copies, opposite cwd, explicit pins, root ambiguity, absent selected target, and no cross-project fallback.
- Startup before Editor availability, catalog notifications, removed commands/signature changes, proxy reconnection, and domain reload. The latter lifecycle cases remain evidence gaps.
- Codemode's catalog-free initial description, namespace filters and aliases, unknown namespaces, instruction lookup, pending-connection waits, standalone one-tool loading, hidden-tool reachability, ranking collisions, and active-declaration accumulation.
- Relative paths in a relocated coordination root and per-machine prerequisites without committed machine paths.
- MCP errors, malformed/nested failures, absent annotations, and timeout uncertainty without replay.
- Coexistence with typed compile/test/lifecycle tools and native Pi disable controls, without automatically opening or closing Editors.

Tests that mutate Unity or interrupt an Editor require explicit authorization and exact-copy scope. A local protocol mock or catalog fixture does not establish live mutation safety.

## Sources

- Project case study: Normandie coordination root's `unity-mcp-setup.md`, fixed `.pi/mcp.json`, and workspace rules in `AGENTS.md`. These are project examples, not package-owned conventions.
- [Official Unity CLI integration and MCP documentation](https://github.com/Unity-Technologies/skills/blob/main/skills/unity-cli/references/integration-advanced.md).
- Installed Pi 0.99.2 `CHANGELOG.md`, `docs/mcp.md`, `docs/extensions.md`, `docs/sdk.md`, and `examples/sdk/14-codemode-mcp.ts`.
- Inspected Pi implementation: `dist/extensions/mcp/runtime.js`, `index.js`, `tools.js`, `dist/extensions/tool-search/tool.js`, and `dist/extensions/codemode/execute.js` and `tool.js`.
- Pi-unity README and existing connected Pipeline, testing, eval, lifecycle, and guidance-audit workflows.
