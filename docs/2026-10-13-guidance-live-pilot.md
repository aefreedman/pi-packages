# Guidance live pilot — 2026-10-13

## Result

All six authorized requests completed through `openai-codex` with HTTP 200 and matching requested/provider-reported IDs. GPT-6.1 Sol, GPT-6.0 Astra, and GPT-6.0 Luna each passed the same small supplied-code case with guidance both off and on. Every answer was byte-identical:

```javascript
function retryCount(config) {
  // Zero disables retries.
  return config.retries ?? 3;
}
```

The answer fixes the zero-retry bug while retaining the null/undefined default and other numeric values, preserves the name/parameter/comment, and returns the implementation without fences or explanation. No generated code was executed. All answers satisfy the narrow deterministic recognizer and 50-word limit. No tools were active or called.

**No incremental quality benefit was demonstrated on this case.** Guidance added prompt tokens for the same answer. This is a successful routing/isolation smoke comparison, not a reason by itself to remove guidance or claim it improves difficult tasks.

## Observations

| Requested and reported model | Guidance | Input tokens | Output tokens | Duration | Catalog cost (USD) |
|---|---|---:|---:|---:|---:|
| `gpt-6.1-sol` | on | 3,033 | 26 | 2.516 s | 0.0063260 |
| `gpt-6.1-sol` | off | 170 | 26 | 2.586 s | 0.0006000 |
| `gpt-6-astra` | off | 172 | 26 | 3.274 s | 0.0030200 |
| `gpt-6-astra` | on | 3,172 | 26 | 2.966 s | 0.0330200 |
| `gpt-6-luna` | off | 171 | 26 | 2.140 s | 0.0000301 |
| `gpt-6-luna` | on | 3,034 | 26 | 1.638 s | 0.0003164 |

Total catalog-priced usage: **$0.0433125**. Guidance-on totals $0.0396624; guidance-off totals $0.0036501. Reported cache reads and reasoning tokens were zero on all six responses. Guidance adds 2,863 input tokens for Sol/Luna and 3,000 for Astra. Catalog prices are SDK estimates, **not account billing receipts**. Single-trial latency differences are not evidence of a speed improvement.

## Method and provenance

- Actual manifest-selected package-local Pi 1.2.0 loader, extension runner, and SDK sessions; no production runtime/schema changes.
- Normal authorized Codex authentication; credential values were not printed, copied, or sent as prompt content.
- Fresh synthetic workspace/home and in-memory session per trial; no discovered project context, skills, other extensions, production tools, compaction, or cache warming.
- Production guidance hook applies only in the on condition, with a synthetic empty opt-out config. The real home is restored before normal authentication. No real guidance settings are changed.
- Exact selected guidance is checked in the normalized provider-bound transcript before dispatch. Source and system-prompt hashes are retained in the ignored receipt.
- Same supplied-code prompt and nominal low thinking in every trial. Sol runs on/off; Astra and Luna run off/on. Synthetic cwd metadata differs across fresh sessions.
- Six requests total, one per session, serial, no retries or fallbacks; two-minute deadlines and bounded output. The operator approved $3 as a soft stopping threshold after the Codex output-cap limitation was disclosed. No limits were reached.
- Initial harness-only smoke defects were corrected offline before the sole live run: the installed TypeScript 7 package lacks the old JavaScript parser API, empty synthetic auth failed SDK preflight, and the post-run prompt getter resets to the base prompt. The final harness uses text-only recognition, explicit mock auth only in smoke, and validates provider-bound prompt composition before any live request.
- Live receipt: ignored package-local `pi-openai-guidance/evals/guidance-pilot/results/live-2026-10-13T16-32-11-546Z.json`. It retains bounded synthetic answers, source hashes, usage, status, identities, and durations, not raw provider/auth diagnostics.
- `npm run check` passed all 18 deterministic tests after the run. Preview and the six-session fake-stream smoke also passed; those smoke responses are not counted as live inference.

## Limits and next checkpoint

Only one easy, self-contained case was compared, with one trial per condition/model and no positive tool-use test. It does not establish filesystem follow-through, broad scope control, statistical reliability, trigger selectivity, or response-quality improvements on realistic tasks. No legacy-model matrix, provider substitution, live judge, package release, or settings installation was performed.

A useful next stage would compare a few harder synthetic tool-enabled tasks with explicit no-mutation scope and real fixture-completion checks. Define a new request/time/cost budget and obtain approval before expanding beyond this completed pilot.
