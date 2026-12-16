# Design Master 3.8.0

## Compare the interface before and after a change

```sh
node scripts/dm.mjs diff before.png after.png --map changes.png
node scripts/dm.mjs diff baseline candidate
```

A single pair produces changed-pixel counts, the bounding rectangle, peak channel difference and an optional PNG map. Two capture directories produce a compact list of changed states. Exact comparison is the default. Review intentional changes before accepting a new baseline.

The Chromium fixture moves a 40 × 20 pixel rectangle four pixels horizontally. The two exposed strips contain 160 changed pixels at both tested viewport widths. This controlled check tests the measurement, not the quality of a design.

## Turn reviewed logs into a report

`brief-eval.mjs collect` assembles 12 existing task traces into a run. `brief-eval.mjs report` checks two or three runs before printing a Markdown comparison, without model names, original prompts or paths. No model provider is invoked. The included integration tests use synthetic observations. Independent model comparisons remain open.

[English guide](https://github.com/landie3310-bot/Design-master/blob/v3.8.0/README.md) · [Руководство на русском](https://github.com/landie3310-bot/Design-master/blob/v3.8.0/README.ru.md)

Extract the Lite ZIP or full source archive into a fresh directory, run `node scripts/dm.mjs doctor` and refresh any generated skill entry.
