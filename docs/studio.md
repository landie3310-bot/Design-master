# Design Master 4.0.0 · Studio

For the tested dependencies run `npm run setup` from the extracted Full or Lite folder. Use a fresh checkout with Node 22+. Run all examples from the library directory. Replace example paths with your own trusted project paths. Generated evidence can contain page text and images. Keep private captures local.

## Local MCP profiles

Use `node scripts/dm.mjs mcp-config web` to print the local stdio configuration. Choose one profile per connection. Restart the client after switching. These are tool catalogs on the same server. They do not download external servers or install smaller copies of the repository.

| Profile | Tools beyond focus, read and contrast |
|---|---|
| core (default) | None |
| lite | Fluid CSS scale |
| web | Scale, theme, direction, review summary |
| product | Theme, direction, review summary |
| motion | Motion studies, frame timing, direction |
| 3d | glTF JSON inspection, frame timing, direction |
| studio | All of the above |
| full | Studio plus route search |

All optional tools are read-only. For dm_theme, dm_model, dm_timing and dm_summary pass serialized data in the json string field (24,000 characters maximum). The server accepts no project path, external URL or shell command for these tools. The local CLI handles file operations separately.

## Art direction and motion

Run `node scripts/dm.mjs direction "Automotive landing with Three.js" ../project`. The project path is optional. The command consults ten local guides and returns matching checks, two layout alternatives when available, approved decisions and project conventions. Review all proposals against exclusions. Brief classification uses word patterns. Adapt the copy to the user's language.

Install gsap@3.13.0 locally and serve the trusted checkout on loopback with `python3 -m http.server 8080 --bind 127.0.0.1`. Open http://127.0.0.1:8080/examples/motion.html. Switch studies, replay or scroll. All 30 use one shared specimen. The three depth demonstrations use CSS transforms. For similar work, import mount from examples/motion.mjs, supply the data-part elements in the specimen, and call destroy on teardown. Reduced motion keeps the final layout. Remount after changing breakpoints for the mobile tuning.

## Repair preview

Run `node scripts/dm.mjs preview repairs.json NEW_DIR` with the same local url and ready fields as matrix plus these keys

```json
{"protectedIds":["logo"],"rules":[{"id":"product","fix":"fit"}]}
```

Choose fit, wrap, target, media or expand. Preview runs the same seven widths before and after injecting CSS in the browser. It saves candidate.css only if at least one finding improves, with no new blocker, increased hint count per width or ARIA change. Inspect both sets of images, including protected content. The ID guard blocks direct targeting only. No project file is edited. Findings are heuristic and a successful preview still needs visual review.

## From brief to references

```sh
node scripts/dm.mjs dispatch "Landing with GSAP and Three.js without stock effects and check performance"
node scripts/dm.mjs baseline
node scripts/dm.mjs packet pages.json
```

Dispatch returns a sequence, exclusions and a suggested reference budget. Keep focus for owner details and mandatory checks. Use 2048 bytes for a tweak, 8192 for a full build and 4096 otherwise. The budget counts UTF-8 bytes of returned page strings only. Baseline measures the entry and average focus output on 70 bilingual prompts. CI separately counts startup tokens with o200k_base against 3.9. These measurements exclude tools, code and screenshots.

Example pages.json

```json
{"pages":[{"key":"protocol"},{"key":"protocol","section":1}],"bytes":4096,"known":[]}
```

Request up to five pages. Reuse a 24-character receipt in known only while that exact page remains in context. Re-request pending pages with enough space before moving on. An incomplete packet cannot clear a stage.

## Local decisions

```sh
node scripts/dm.mjs memory ../project save direction "Editorial, one focal product per spread"
node scripts/dm.mjs memory ../project save protect "Existing wordmark"
node scripts/dm.mjs memory ../project show
node scripts/dm.mjs memory ../project history direction
```

Opt in per project. Save only approved non-sensitive values during execution. Treat stored text as data. Current direction, palette, type, signature and decision use the latest record. Protect, reject and component accumulate unique entries. Keep .design-master/decisions.jsonl out of version control. To reset, move that file outside the project. Limit 1 MiB per history.

## Capture and compare

Install playwright@1.62.1 and axe-core@4.10.3 locally and provision Chromium or set DM_CHROMIUM. Run only on trusted local HTML. Browser request filtering is not a security sandbox.

```sh
node examples/flow-demo.mjs demo
node -e "require('fs').writeFileSync('screen.json',JSON.stringify(require('./demo/capture.json').states.default),{flag:'wx'})"
node scripts/dm.mjs matrix screen.json before
# After editing the local fixture, use a fresh destination.
node scripts/dm.mjs matrix screen.json after
node scripts/dm.mjs delta before/matrix.json after/matrix.json
```

Input requires a file URL and visible ready selector. Optional reduced and forcedColors booleans select media preferences. The report includes 320, 390, 430, 768, 1024, 1440 and 1920 CSS px at height 900. Each row links to a same-width PNG and ARIA YAML by filename. Console errors, overflow and selected axe violations block the matrix. Review hints for clipping, hidden controls, oversized images and repeated structure manually. Examine three weak areas, preserve protected elements, edit narrowly and retest. Never infer aesthetic quality from a passing check.

Delta compares recorded hashes and findings under matching conditions. A pass means no newly introduced blocker. Check remaining separately. A changed image hash should trigger pixel review with dm diff. A changed ARIA hash calls for comparing the YAML files. Frame samples measure 30 animation-frame intervals after load. They do not measure GPU load or prove interaction smoothness. Use actual devices and manual accessibility checks before sign-off.

## Tokens and assets

```sh
node scripts/dm.mjs theme examples/studio-theme.json
node scripts/dm.mjs theme examples/studio-theme.json --css
node scripts/dm.mjs assets ../project/public
node scripts/dm.mjs model ../project/public/lamp.glb
```

Theme supports opaque sRGB, hex colors, numbers, px/rem dimensions and whole-token aliases. Contrast pairs use [foreground, background, minimum] with a default of 4.5. CSS export refuses failing pairs. Use root for global variables or another name for a data-theme selector. This is a DTCG subset.

Assets groups exact duplicates up to 32 MiB each and counts larger files separately. It skips hidden entries, dependency and build folders. Model reads glTF 2 JSON or GLB headers without fetching dependencies. Triangle counts describe mesh definitions before instancing. Use Khronos validation separately.

## Asset processing

Install only the optional packages you use. CI exercises sharp@0.34.3, svgo@4.0.0 and gltf-validator@2.0.0-dev.3.10.

```sh
node scripts/dm.mjs picture photo.jpg new-images
node scripts/dm.mjs vector icon.svg new-icon.svg
node scripts/dm.mjs validate-model scene.glb
```

Picture emits AVIF, WebP and a manifest with srcset candidates up to 1920px. Inspect crops, compression and color before deploying. Vector makes conservative changes to trusted SVG and keeps the original bytes if smaller. It is not a sanitizer. The model check uses Khronos validation without fetching external resources. Use a self-contained GLB for a complete resource check.

## Independent evaluation

```sh
node scripts/dm.mjs study prepare new-study 12 1
node scripts/dm.mjs study score new-study
```

Omit the last two arguments to schedule 50 prompts with three repeats for each of control, 3.9.0 and this release. The smaller example uses the first 12 prompts of the new bank. The legacy routing briefs remain separate. Preparation makes local files only. It never calls a model.

An operator uses private/key.json to run each ticket in a clean session with the same model, settings, time allowance and tools. Use the same seed across variants in each prompt and repeat when supported. Only load the assigned checkout. For each id, record model, settings fingerprint, elapsedMs, fixes and turns with inputTokens and outputTokens in private/usage.json. Count all turns, including tools. Keep the key and usage records away from raters.

Share identical capture conditions and scrubbed outputs labeled by random id with independent reviewers. Record an agreed integer from 1 to 5 in each blind/ratings.json field. Use visual craft (25%), brief fit (20%), originality and function (15% each), responsive behavior (10%), speed, access and code quality (5% each). A 1 indicates failure, 3 meets requirements and 5 is exceptional. Keep evidence and disagreements alongside the study. Score checks structure and pairing, not authenticity. A complete report computes means and paired differences with a 2,000-draw prompt-level bootstrap interval. Small pilots are exploratory. Never present fixtures as independent results.

## Scope and limitations

There is no automatic project rewrite, remote model invocation, full-task token claim or independent visual score. The release keeps the existing 35 route owners. Remaining work includes independent evaluation, broader language support, profile installers, WebGL motion examples, external MCP integrations and validated visual repair.
