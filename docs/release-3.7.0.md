# Design Master 3.7.0

- Strict screenshot review reconstructs RGB and RGBA pixels and flags the same frame used for multiple states, even after re-encoding. It also checks PNG chunk integrity, dimensions and scanlines.
- `node scripts/brief-eval.mjs verify a.json b.json` verifies local trace files, SHA-256, routes, model IDs and per-turn usage totals. Independent model results are still pending. The tests use fixtures.
- New route checks catch ambiguous shared cues, invalid companions and missing bilingual examples.
- Reviewed 14 upstream differences and advanced two pins without changing any routed instruction files. Twelve updates remain deferred. [Source report](https://github.com/landie3310-bot/Design-master/blob/v3.7.0/docs/sources-3.7.md).

Download Lite below for planning and reference reading. Use the full source archive for bundled media. Extract a fresh copy, run `node scripts/dm.mjs doctor` and refresh any generated skill entry.

[Русское руководство](https://github.com/landie3310-bot/Design-master/blob/v3.7.0/README.ru.md) · [English guide](https://github.com/landie3310-bot/Design-master/blob/v3.7.0/README.md)
