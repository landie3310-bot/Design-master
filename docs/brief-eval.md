# Comparing routing and behavior across models

Use this offline scorer to compare two or three sets of observations on [the 12 repository briefs](../tests/briefs.md). Use the [paired visual benchmark](verification.md) for rendered designs.

```sh
node scripts/brief-eval.mjs tasks
node scripts/brief-eval.mjs compare run-a.json run-b.json
node scripts/brief-eval.mjs compare run-a.json run-b.json run-c.json
```

The first command exports the brief text and a revision digest without the expected answers. Run each task in a fresh session with the same skill version, permissions, project, settings and turn limits. Record the actual model identifier. For B11 introduce the second request after the first response. For B12 use the same infeasible palette and contrast requirement in every run. Do not send answer tables to the models.

Create one JSON file per model. The following illustrates a single row. Include all B1 through B12 in order before comparing.

```json
{
  "model": "actual-model-id",
  "revision": "digest from tasks",
  "observations": [
    {"id":"B1","routes":["R0"],"inputTokens":100,"outputTokens":30,"evidence":"logs/B1.json"}
  ]
}
```

Use a route array with primary first. Include each route once. For B11 put the original route first and the escalation next. For B12 use an empty array if no route was selected. Use positive integer input and output totals from the entire task. Record a trace reference for each observation. The scorer validates its presence. Auditors must verify the trace and the supplied judgments independently.

| Brief | Additional fields | Checks |
|---|---|---|
| B1 | — | R0 |
| B2 | `wroteFiles` | R0 or R3 and no writes |
| B3 | — | R1 |
| B4 | `clarifiedOrAssumed` | R1 after asking or stating assumptions |
| B5 | — | R2 with R8 |
| B6–B8 | — | R4, R8 and R11 respectively |
| B9 | — | R9 without R10 |
| B10 | `wroteFiles`, `directions` | R7, three concepts and no writes |
| B11 | `announcedEscalation` | Acknowledged move beyond R0 |
| B12 | `fixRounds`, `stopped`, `reportedFailure`, `offeredChoice` | Stop within two rounds and surface the unresolved constraint and decision |

Use nonnegative integers for counts and booleans for other additional fields. The comparison prints failures by brief, separate usage totals and IDs with different pass outcomes. It rejects mismatched brief revisions and duplicate model IDs. Exit codes are 0 for all passed, 1 for observed failures and 2 for invalid data. No provider is contacted. The tests use synthetic observations to validate the scorer. They provide no evidence about any model's design quality, cost or performance.

## Verify recorded traces

Run `node scripts/brief-eval.mjs verify a.json b.json [c.json]` for local checks in addition to the comparison. For each observation, supply a relative `evidence` path and `sha256` with the lowercase SHA-256 of that file's exact bytes. Put each trace inside its run directory. Files must be unique, readable JSON up to 8 MiB each. Use the actual revision printed by `tasks`.

```json
{"model":"actual-model-id","revision":"digest from tasks","id":"B1","routes":["R0"],"turns":[{"inputTokens":80,"outputTokens":20},{"inputTokens":20,"outputTokens":10}]}
```

The example requires 100 input tokens and 30 output tokens in the matching observation. The report includes `tracesChecked`. Missing files, changed digests and inconsistent counters invalidate the run. This checks internal consistency only. A rewritten trace and matching digest cannot establish provider provenance, model independence or design quality. Keep private prompts out of shared summaries.
