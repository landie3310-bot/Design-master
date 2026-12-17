# Browser verification and paired evaluation

## Routing

Use `node scripts/dm.mjs focus "Лендинг с GSAP, Three.js и Lighthouse"`. The main task stays R1. Run R32, R14 and R34 checks sequentially as needed. The `/plan` prefix prevents execution stages. An explicit ban on editing also removes execution stages. A constraint such as “не меняй логотип” protects that element while allowing work elsewhere. Treat these signals as planning advice. The client must still enforce the original request. A request to optimize an existing site's LCP starts with R34. Common exclusions such as “без 3D и анимаций” or “iOS, not Android” are removed before matching and printed separately. This is a rule-based parser. Confirm double negatives and complex clauses, then use an explicit route if needed. The stage budget still applies.

## Stateful web screens

Install Playwright locally in the checkout for this optional workflow. Use a matching browser or set DM_CHROMIUM to the path of a compatible Chromium executable.

```sh
npm install --no-save --no-package-lock playwright@1.62.1
npx playwright install chromium
node scripts/dm.mjs capture examples/capture.json run-01
node scripts/dm.mjs review run-01/review.json --verify
```

Adapt [the configuration](../examples/capture.json) to a local test fixture. Each state needs a stable URL and a unique visible selector. The command creates a new directory. Each width and state uses a clean page. It waits for the selector and fonts, disables animations for capture, saves a viewport PNG and collects probe warnings, console errors and overflow. Set reducedMotion to true for a separate reduced-motion run. Capture returns 1 for overflow or console errors. The evidence is preserved for diagnosis.

Inspect the images. Exercise the primary action, keyboard, reduced motion and error recovery. Complete the five pending verdicts, repair count and constraints in review.json. Use real observations. The strict check needs four states at each of at least two widths. A default-only run is useful for static pages but cannot pass this stateful check. Legacy review without --verify only checks declarations.

Verification checks file containment, unique paths, file digests, PNG chunk checksums, scanline reconstruction and reported outcomes. Use the capture command's non-interlaced 8-bit RGB or RGBA PNGs up to 4096 pixels per side and 80 MiB per file. The verifier normalizes opaque RGB to RGBA and rejects repeated pixels at the same dimensions across states and interaction frames. A legitimate unchanged state still needs a distinct visible observation to pass this strict gate. Differences in transparent color channels count as pixel differences. It cannot authenticate a rewritten manifest, interpret visual quality or establish that a state label is truthful. Inspect the selectors and the actual frames. Keep sensitive test data out of screenshots.

## Blind comparison

The [sample study](../examples/benchmark.json) has three briefs and three repetitions each, i.e. 18 generations. It is an experiment specification. There are no model results bundled. The CI fixture tests the workflow with synthetic data.

For a **single-turn** comparison set DM_CHAT_URL to a compatible chat completions endpoint and DM_CHAT_KEY if required. Set model to the exact returned model ID. Use a server supporting seed, temperature, max_tokens and usage counts. Running collect sends the briefs and the treatment instructions to that server and can incur model charges.

```sh
node scripts/benchmark.mjs collect trial-01 examples/benchmark.json scripts/chat-adapter.mjs
node scripts/benchmark.mjs score trial-01
```

1. Collect uses the same brief, model, settings and seed within each pair. The treatment adds the root instructions and compact plan. The control receives the common HTML requirement. The adapter has no additional tools. This measures the entry prompt and planner only. To evaluate an agent's full workflow, supply a trusted generate function matching [the adapter](../scripts/chat-adapter.mjs) and account for all turns and tool calls in usage. Isolate each session and keep global skills disabled.
2. Run order and A/B assignment are randomized independently. Output pages must be self-contained. Captures block external subresource requests. Compare identical viewports. Keep private/ with the experiment runner. Give the evaluator only blind/ and the task briefs.
3. Before scoring, complete every value in blind/scores.json. Rate task fidelity, hierarchy, visual craft, responsive layout and apparent usability from 1 (broken) to 3 (usable with defects) to 5 (fully meets the brief). Rate both widths together. Inspect both the baseline and the `-after.png` frames. A successful automated action covers one interaction. Check the rest separately.
4. Score resolves the hidden key, reports paired wins, ties, losses, ratings, input plus output tokens and clean captures. It rejects missing or unscored pairs. Publish the exact protocol, raw paired differences, model settings and failures. Small samples are exploratory. Do not equate the historical startup benchmark with full-run savings.

## Interaction protocol in 3.3

The sample declares expected routes for all briefs. Collection stops before contacting a model if the routes drift. The two arms receive identical selector requirements. At 390 and 1440 px, Playwright checks that the target text is initially absent, presses Enter on the designated control and checks the visible response. The expected changes are £18, the April empty state and 75% brightness. A missing control or a pre-rendered answer fails the interaction. Evidence remains available in the private manifest. The blind folder contains before and after frames.

Visual wins reflect human ratings only. Read `interactionsPassed`, `interactionsTested` and `cleanCaptures` alongside them. If a custom study omits `interactions`, zero interaction tests run. The ordinary strict four-state review remains a separate requirement for stateful products.

For a full workflow use `"mode": "agent"` with a trusted agent adapter. Start each arm in a fresh workspace, enable the skill only in the treatment and return `turns` as an array of inputTokens and outputTokens counts. Include every model call, including tool round trips, with the same accounting convention in both arms. Totals must match the per-turn counts. The runner records only the token counts in usage.json. It cannot verify the adapter's own instrumentation. The supplied chat adapter supports single-turn runs only.

## Screenshot diffs

Run on matching Playwright screenshots. Freeze dynamic content and use identical viewports. The PNG format and size restrictions above apply. A command compares decoded RGBA channels, including invisible color values in transparent pixels. It does not interpret text, layout intent or antialiasing.

```sh
node scripts/dm.mjs diff before.png after.png --map changes.png
node scripts/dm.mjs diff before.png after.png --tolerance 2 --budget 20
node scripts/dm.mjs diff baseline candidate --budget 10
```

- A pixel counts if its maximum absolute channel difference exceeds the integer tolerance (0–255). Budget is the allowed number of changed pixels per frame. Both default to zero. Set tolerances deliberately and report them.
- `peak` includes all pixels, even below tolerance. `percent` is the changed share multiplied by 100. `bounds` uses zero-based coordinates and inclusive dimensions, or null if nothing changed. The bounding box alone cannot establish displacement.
- A map requires a new PNG path and a single pair. Orange marks changes over a dim grayscale version of the candidate. Existing files are never replaced. Maps can contain readable project content.
- Directories require matching review.json frame sets, matching recorded motion preferences and intact hashes. Widths, states and after-interaction frames are matched by identity. Unchanged frames are counted and omitted from the detail list. This comparison does not certify either run. Run strict review separately.
- Exit 0 means every frame fits the budget, 1 means a difference exceeds it and 2 means invalid input. Inspect the affected area and confirm intended changes before replacing a baseline.

## Multi-step flows

The optional top-level `flow` array in a capture configuration runs on the default page after its baseline screenshot at every width. Other states still use clean pages. Keep the existing single `interaction` for one Enter press or use a flow. They cannot be combined. Only test authorized fixtures and safe actions. A click or key press can have real effects on a live page.

```json
{
  "widths": [390, 1440],
  "states": {"default":{"url":"http://127.0.0.1:3000/lamp","ready":"main"}},
  "flow": [
    {"id":"focus","action":"tab","target":"#open","expect":"focused"},
    {"id":"show","action":"enter","target":"#panel","expect":"visible"},
    {"id":"select","action":"click","trigger":"#red","target":"#status","expect":"text","contains":"Ember selected"},
    {"id":"close","action":"escape","target":"#panel","expect":"hidden"}
  ]
}
```

Provide 1–12 steps with unique lowercase IDs starting with a letter, then letters, numbers or hyphens, at most 40 characters. Only click takes a trigger. The keyboard actions tab, back (Shift+Tab), enter, space and escape use the actual focus. Use one target per step. A text assertion requires a visible target with the given case-sensitive substring. A hidden assertion starts with a visible element and accepts removal or hiding. An already satisfied assertion fails before acting. Avoid dynamic text and animations that change independently of the interaction.

A failed action, failed assertion, horizontal overflow or console error stops the sequence for that width. The capture records the failed frame if the page remains available. Review requires all expected steps in order, intact screenshots and the usual four states and manual checks. Set `matchesDefault: true` only for an intentional exact return to the initial frame. Strict review verifies that equality. Other repeated frames still fail. Directory diffs check matching step definitions and order before comparing pixels.

Run `node scripts/dm.mjs summary DIR/review.json` for a compact triage view. It reads recorded fields only. Use `review DIR/review.json --verify` to validate the actual files. Grouped advisories require judgment. A clean summary does not certify accessibility, interaction design or completion of manual review.

For blind paired benchmarks set `flows` to one array per brief, in the same order as the briefs, instead of `interactions`. Each captured step goes into the blind directory under a numeric suffix. A run counts as an interaction success only when all steps passed at every width. The supplied demo is a controlled interface test. It makes no model requests.
