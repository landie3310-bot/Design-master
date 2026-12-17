# Design Master toolkit

Run in the repository root with Node 22 or newer. Core commands run offline. The optional [capture and benchmark commands](verification.md) have separate requirements. Agents without Node can use [the graph](../graph.json) and [the field guide](../orchestrator/field-guide.md) directly.

## Start with a compact plan

Use `node scripts/dm.mjs focus "Лендинг с 3D и GSAP"` for normal work. Read the [context guide](context.md) for section selection, single-entry setup, benchmarks and axe/Lighthouse JSON. Keep the commands below for structured output and maintenance.

## MCP and live checks

Use [local MCP setup](mcp.md) for `mcp-config`, `probe mcp`, `probe browser`, `probe playwright-mcp` and `probe chrome-devtools`. The core server exposes three read-only tools. Suggestions from `tools` may include applicable probe names. Run probes explicitly when authorized. For repeated instructions use `page KEY [index|SECTION] [PAGE] [--known HASH]` with a retained page. Leave out the hash to restore the text.

[Compare two or three observed model runs](brief-eval.md) using `node scripts/brief-eval.mjs tasks` and `node scripts/brief-eval.mjs compare a.json b.json`. The comparison imports local JSON and makes no provider calls.

## Installation and project diagnostics

```sh
node scripts/dm.mjs doctor
node scripts/dm.mjs inspect ../my-app
node scripts/dm.mjs why "3D landing without 3D on mobile"
node scripts/dm.mjs tools "Dashboard with charts" --project ../my-app
```

- Run `doctor` from the checkout after upgrading. Check the runtime, entry version, route priorities, scripts and owner references. Restore missing files from the same release. Optional Playwright and browser findings do not fail a core install.
- Point `inspect` at a project directory. It reports selected dependency ranges, known lockfiles and component markers without running package scripts. Private or custom dependency specifications appear as `custom`.
- Use `why` when the selected route is surprising. Check matched cues, exclusions, protected paths and local restrictions. A conflict returns `triage` even with a forced route. Exit code 1 indicates a failed check or need for clarification. Invalid input exits with 2.
- Request `tools` only when needed. It returns candidates for execution, each with a fallback. With no project argument it checks the working directory. `checkout` and `project only` refer to Node module resolution. `not resolved` means neither probe found the package. Check client access separately, including for Blender. No process starts and no client settings change. An explicit “without MCP” filters MCP package suggestions.

## Route a task

```sh
node scripts/dm.mjs routes
node scripts/dm.mjs find "motion"
node scripts/dm.mjs show R32
node scripts/dm.mjs plan "Дашборд с графиками" --maturity ds-present
node scripts/dm.mjs plan "Product landing with 3D and GSAP"
node scripts/dm.mjs plan "Change one button" --route R0 --domain tweak
node scripts/dm.mjs plan "Screens from design team" --route R6+R28
```

The first example brief selects R2 + R8. Open the dashboard owner during the build, then evaluate the chart separately. The second selects R1 + R32 + R14. Plan the poster before animating. Results include owner entry points, section hints, checks, stage artifacts, gate names, limits and unused matches. The JSON is advisory. A route match cannot infer your assets, intent or ability to edit files.

The planner normalizes case, punctuation, Russian ё and inflection stems marked with a trailing asterisk. It filters common English and Russian exclusions, distinguishes build and optimization requests, and keeps compatible companions in sequence. Check ambiguous clauses and specialist jargon. Check the original constraints. Override the route explicitly, especially for a tiny change on a large surface. R0 uses one of `tweak`, `review_only`, `motion_only`, `charts_only`, `copy_only`, `tokens_only`, `deslop_only`. A second owner means leaving R0. Other maturity options are `unknown`, `greenfield` and `existing`.

## Measure values

```sh
node scripts/dm.mjs contrast "#777" "#fff"
node scripts/dm.mjs scale 16 32 400 1200
node scripts/dm.mjs tokens examples/themes.json
node scripts/dm.mjs review examples/review.json
```

- **contrast** reports the raw opaque sRGB contrast ratio and individual threshold flags. #777 on white fails normal AA. Determine large text eligibility and any non-text exceptions separately. Flatten alpha and sample the actual background for imagery or gradients.
- **scale** interpolates min and max CSS pixel sizes across two viewport widths. Optional fifth argument sets the assumed root size in pixels (default 16). This example yields `clamp(1rem, 0.5rem + 2vw, 2rem)`. Test intermediate widths and browser text zoom.
- **tokens** reads a [compact fixture](../examples/themes.json). Each pair contains foreground path, background path and optional minimum ratio (default 4.5). Groups inherit $type, leaves carry $value, references are whole strings like `{light.text}`. Use opaque hex strings. Composite tokens, extended color spaces and full DTCG conformance require a separate validator. All aliases are checked even outside the listed pairs.
- **review** checks [a supplied evidence record](../examples/review.json) for a stateful web screen. The example is synthetic. Replace every observation. Use paths to actual captures, measured console counts and overflow flags, state observations, a fix count and the results of keyboard, reduced motion, primary action, visual and copy checks. Each listed constraint needs a verdict and evidence. The checker verifies structure and reported outcomes. It cannot verify capture contents or run the application. For static pages or native apps, report the applicable checks directly.

For review and tokens use `-` to read JSON on stdin. Exit codes are 0 for successful execution, 1 for a reported validation failure or unresolved plan, and 2 for invalid usage or malformed input. Contrast is a measurement command. Inspect its flags.

## Inspect the real screen

1. Load a known fixture. Run [probe.js](../scripts/probe.js) in the page console at each width. It reads the current document and returns observations without changing the page. Inspect every warning, including small targets with sufficient spacing. The heuristics do not traverse shadow roots or frames and cannot compute every accessible name.
2. Open [compare.html](../tools/compare.html) from a local checkout, keeping pixel-diff.js next to it. Choose PNG, JPEG or WebP captures. The viewer highlights pixels where any RGBA channel differs by more than tolerance (0–255). Bounds are inclusive, from the top left. Use lossless images for exact diffs. The limit is 12 megapixels per capture and 16384 pixels per side.
3. Record observations independently. Follow [revision rules](../orchestrator/field-guide.md#revision-and-evidence-log). Re-run tests for every affected state.

## Maintain the graph

Add cues in both languages and actionable checks to a route. Include it once in the priority order, add companions only for intended combinations, update the core route table and add a pair of briefs to [routes.json](../tests/routes.json). Run:

```sh
node scripts/build-index.mjs
node scripts/build-index.mjs --check
node scripts/validate.mjs
```

For fast checks run `node --test tests/*.test.mjs`. These regression cases exercise a deterministic planner and tools. Use [the manual briefs](../tests/briefs.md) for model behavior and design judgments.

## Lite archive and source maintenance

From a clean full Git checkout, run `python3 scripts/build-lite.py` with Python 3.9+ and Node 22+. It packages tracked files, excluding selected binary media in collections, then checks the extracted archive before writing the ZIP and checksum. It refuses to overwrite an existing output. Verify the download with `sha256sum -c design-master-lite-3.6.0.zip.sha256`. Use a full checkout for tree verification and maintenance. Lite distribution is independent of task depth and never relaxes quality gates.

Run `node scripts/source-report.mjs` for a read-only network comparison. It queries GitHub only for pinned repositories and branches. An optional DM_SOURCE_TOKEN authenticates those GitHub requests. A result of `same` means the branch tip equals the pin. A `review` result includes a comparison link and may indicate divergence in either direction. A result of `unknown` indicates an unavailable head and returns status 1. No lockfile changes occur. In Actions, run Validate Design Master manually and download the source-report artifact. Preserve the review procedure in [the source lock](../SOURCES.lock.md).

## Visual regression and run reports

Use [diff](verification.md#screenshot-diffs) for before and after PNGs or paired capture directories. Use [collect and report](brief-eval.md#collect-and-report) for reviewed logs. The standard planner only adds the diff command when R33 is selected.

## Interaction checks

Run `node examples/flow-demo.mjs NEW_DIRECTORY` for an offline browser fixture. Inspect `node scripts/dm.mjs summary NEW_DIRECTORY/captures/review.json` before requesting individual screenshots. See [flow configuration](verification.md#multi-step-flows) for keyboard controls, pointer steps, expected transitions and paired benchmarks.
