# Design Master 3.9.0

## Follow the whole interaction

Run up to 12 keyboard and pointer steps on the same page. Check focus, visibility, dismissal and text updates. Save a frame after each action and stop the failing sequence before later actions can obscure the failure. Single-action configurations remain supported.

[Download the browser demo](https://github.com/landie3310-bot/Design-master/releases/download/v3.9.0/design-master-demo-3.9.0.zip) with 16 PNGs across two widths, the capture manifest and a compact summary. It uses a local lamp picker with four page states and four actions. The manual review fields are deliberately pending.

```sh
node examples/flow-demo.mjs lamp-demo
node scripts/dm.mjs summary lamp-demo/captures/review.json
```

Playwright and Chromium are required to regenerate the demo. The summary itself works offline with Node 22+. It groups recurring findings without copying console logs into the session. Strict review still checks the original files. Directory diffs match steps before comparing pixels. Paired benchmarks can use the same flow for both variants.

These are controlled browser checks. No independent model ranking or full-project token savings are claimed.

[Русское руководство](https://github.com/landie3310-bot/Design-master/blob/v3.9.0/README.ru.md) · [English guide](https://github.com/landie3310-bot/Design-master/blob/v3.9.0/README.md)

Download Lite or the full source archive, extract into a fresh directory, run `node scripts/dm.mjs doctor` and refresh any generated skill entry.
