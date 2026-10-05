---
title: "Consumers of Pi structured tool output"
status: research
tags:
  - structured-content
  - pi-sdk
---
# Consumers of Pi structured tool output

## Conclusion

Structured tool responses are not codemode-only. They provide a public data contract for nested tools, extension handlers, SDK event listeners, and JSON/RPC event clients. Codemode is the most immediately useful consumer because it automatically turns the response into a JavaScript value and derives output types from the tool schema.

The model-facing result remains `content`. Adding `structuredContent` does not automatically send the DTO to the model, improve ordinary textual answers, or change tool exposure/authorization.

## Checked baseline and evidence limits

Inspected the installed Pi **0.99.2** documentation, unbundled implementation, and bundled agent-core implementation. This is documentation/source evidence, not a fresh runtime, wire-protocol, or provider-backed test. Confirm latest stable Pi and exercise the relevant consumer paths during implementation. Paths below use `PI/` for the installed coding-agent root, not a machine-specific path.

## Consumer matrix

| Consumer | Access path | Benefit and limitation |
|---|---|---|
| Codemode scripts | `tools.<name>(args)` resolves the DTO when the tool declares `outputSchema` and returns `structuredContent` | Filtering, aggregation, joins, and reusable references without parsing prose. Structured failures may resolve too; inspect `ok`. Without structured data, success falls back to text and errors reject. |
| Another extension tool | `await ctx.executeTool(name, args)` returns `AgentToolCallOutcome`; inspect `outcome.result.structuredContent` and `outcome.isError` | Alternative orchestration tools can consume the same public DTO without codemode. Tool validation, permission hooks, and result hooks still apply. The nested execution API returns tool failures as error outcomes rather than rejecting for ordinary tool failure. |
| Extension handlers | `tool_result` receives `structuredContent`; `tool_execution_end` receives the final result | Integration, observation, and deliberate transformation can use stable fields instead of private `details`. `tool_result` is a composition stage, not the final immutable receipt. Foreign content-only replacements can drop the DTO. |
| In-process SDK host | Subscribe to `tool_execution_end`; read `event.result.structuredContent` plus `event.isError` | Dashboards, reports, automation, and contract tests can consume data without codemode. Subscribe before prompting; nested calls include parent IDs. Do not confuse event results with persisted messages. |
| JSON-mode client | Read `tool_execution_end.result.structuredContent` from JSONL | One-shot automation can capture structured results and distinguish native errors. It must follow event framing and correlate calls, not assume the final assistant text is the DTO. |
| RPC client / IDE | The same `tool_execution_end` event through RPC subscriptions | Long-lived clients can display typed records and feed authorized workflows. This is event access, not a newly added arbitrary tool-execution RPC endpoint. |
| Ordinary model invocation | The model receives `content` and native error signaling | DTO availability has no automatic model-context benefit. Keep compact meaningful text. A script can deliberately print selected DTO fields for the model, subject to bounds and privacy. |
| Session history / resume | Ordinary tool-result messages store `content`, `details`, usage, and `isError` in this baseline | `structuredContent` is **not copied into the ordinary persisted tool-result message**. Do not promise retrieval from `session.messages`, RPC `get_messages`, `message_end`, or session JSONL solely because the producer returned it. |

## Selective context projection

Keeping full execution DTOs outside ordinary persisted messages is an intended benefit, not a persistence deficiency. A script can query bounded data, filter/join/summarize it, and deliberately emit only the items useful to the model. That emitted projection becomes context; the full intermediate data need not. Direct calls still provide their compact model-facing `content`.

For example, a Plastic script can inspect status records and print only conflicts; an artifact script can select failing tests; a discovery script can emit only candidate paths while checking partial-read diagnostics internally. Omissions and uncertainty that affect the selected answer must still be disclosed.

## Persistence and rendering boundaries

In the checked agent-core implementation, `tool_execution_end` contains the full finalized execution result, while `createToolResultMessage` explicitly selects transcript fields and omits `structuredContent`. Nested calls also do not create separate transcript messages: their parent retains bounded execution metadata, not full child results.

If a future consumer needs durable DTOs, define a separately authorized, bounded persistence design with privacy, schema versioning, retention, and run identity. Do not duplicate all structured responses into `details` or custom entries merely to work around the current boundary. Existing `details` may still serve renderers and state reconstruction, but they are not automatically the public DTO contract.

JSON/RPC serialize execution events, so a client can deliberately retain its own receipts. That external retention is not Pi session replay and needs its own privacy policy.

## Validation implications for the plans

Every pilot should prove at least:

1. Direct tool execution reaches the final event with its bounded DTO and native error flag.
2. Codemode receives the DTO independently of presentation format and handles structured semantic errors versus native rejection correctly.
3. A non-codemode nested consumer obtains the same final DTO through `ctx.executeTool`, including permission-blocked and aborted/error outcomes.
4. SDK event consumption and the JSON event conversion/serialization retain `structuredContent`, false/zero/null values, and error flags. If RPC support is claimed, verify its actual event path too; source tracing alone is not runtime proof.
5. Ordinary model-facing text and renderer behavior remain usable without codemode.
6. Transcript tests document the current omission of `structuredContent`; no unsupported persistence guarantee or indiscriminate duplication is introduced.
7. Optional transformer tests distinguish producer validation from post-hook effects. An output schema is not a host-enforced security policy.

Tests can use deterministic local providers, synthetic tools, and fixture transports. No paid provider, live SCM mutation, Unity process lifecycle operation, tracker write, or credential disclosure is needed.

## Source references

- `PI/docs/extensions.md`, Tools and Tool exposure: public structured output, nested calls, hooks, and alternative orchestrators.
- `PI/docs/sdk.md`, Subscribing to events: SDK subscriptions and authoritative message boundaries.
- `PI/docs/json.md`, Tool execution events: execution result event shape.
- `PI/docs/rpc.md` and `cli-integration.md`: shared JSON/RPC events versus final print-mode text.
- `PI/docs/message-types.md` and `session-format.md`: transcript values and persistence.
- `PI/dist/extensions/codemode/execute.js`, `toScriptValue`: structured value selection occurs before error-text rejection.
- `PI/dist/core/extensions/types.d.ts`, `ExtensionToolContext`, `ToolResultEventBase`, and `ToolResultEventResult`: nested outcomes and structured hook fields.
- `PI/dist/core/agent-session.js`, `_afterToolCall`, `_executeNestedToolCall`, and `_handleAgentEvent`: hook composition and event delivery/persistence boundary.
- `PI/node_modules/@earendil-works/pi-agent-core/dist/agent-loop.js`, `emitToolExecutionEnd` and `createToolResultMessage`: full execution result versus selected transcript fields.
- `PI/dist/modes/json-event.js`, `toJsonEvent`: only `message_update` is transformed; other events pass through.
- `PI/dist/modes/rpc/rpc-mode.js`, session subscription: forwards `toJsonEvent(event)` to serialized output.
