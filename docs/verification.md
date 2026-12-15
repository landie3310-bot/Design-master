# Browser verification and paired evaluation

## Routing

Use `node scripts/dm.mjs focus "Лендинг с GSAP, Three.js и Lighthouse"`. The main task stays R1. Run R32, R14 and R34 checks sequentially as needed. A request to optimize an existing site's LCP starts with R34. Common exclusions such as “без 3D и анимаций” or “iOS, not Android” are removed before matching and printed separately. This is a rule-based parser. Confirm double negatives and complex clauses, then use an explicit route if needed. The stage budget still applies.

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

Verification checks file containment, unique paths, PNG signature, header width, end marker, digest and reported outcomes. It cannot authenticate a rewritten manifest, interpret visual quality or establish that a state label is truthful. Inspect the selectors and the actual frames. Keep sensitive test data out of screenshots.

## Blind comparison

The [sample study](../examples/benchmark.json) has three briefs and three repetitions each, i.e. 18 generations. It is an experiment specification. There are no model results bundled. The CI fixture tests the workflow with synthetic data.

For a **single-turn** comparison set DM_CHAT_URL to a compatible chat completions endpoint and DM_CHAT_KEY if required. Set model to the exact returned model ID. Use a server supporting seed, temperature, max_tokens and usage counts. Running collect sends the briefs and the treatment instructions to that server and can incur model charges.

```sh
node scripts/benchmark.mjs collect trial-01 examples/benchmark.json scripts/chat-adapter.mjs
node scripts/benchmark.mjs score trial-01
```

1. Collect uses the same brief, model, settings and seed within each pair. The treatment adds the root instructions and compact plan. The control receives the common HTML requirement. The adapter has no additional tools. This measures the entry prompt and planner only. To evaluate an agent's full workflow, supply a trusted generate function matching [the adapter](../scripts/chat-adapter.mjs) and account for all turns and tool calls in usage. Isolate each session and keep global skills disabled.
2. Run order and A/B assignment are randomized independently. Output pages must be self-contained. Captures block external subresource requests. Compare identical viewports. Keep private/ with the experiment runner. Give the evaluator only blind/ and the task briefs.
3. Before scoring, complete every value in blind/scores.json. Rate task fidelity, hierarchy, visual craft, responsive layout and apparent usability from 1 (broken) to 3 (usable with defects) to 5 (fully meets the brief). Rate both widths together. Screenshots cannot verify interactive behavior. Test interaction separately.
4. Score resolves the hidden key, reports paired wins, ties, losses, ratings, input plus output tokens and clean captures. It rejects missing or unscored pairs. Publish the exact protocol, raw paired differences, model settings and failures. Small samples are exploratory. Do not equate the historical startup benchmark with full-run savings.
