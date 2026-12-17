# Design Master 4.0.0-alpha.1 · Studio

This preview adds a local design workflow. Stable 3.9 remains available. Use a fresh checkout with Node 22+. Run all examples from the library directory. Replace example paths with your own trusted project paths. Generated evidence can contain page text and images. Keep private captures local.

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

## Preview limits

There is no automatic project rewrite, remote model invocation, full-task token claim or independent visual score. The preview keeps the existing 35 route owners. Remaining work includes independent evaluation, broader language support, profile installers, motion examples, external MCP integrations and validated visual repair.
