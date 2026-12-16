# SOURCES.lock.md — pinned upstream versions

This file pins every collection in `sources/` to an exact upstream commit. **Update the library only through the procedure at the bottom of this file** — blind refreshes break the orchestrator's conflict map (SKILL.md §3) and its routes (§5).

## Snapshot verification

On 2026-12-17 the Anthropic and Designer Skills pins advanced after checking every retained blob. See [the comparison report](docs/sources-3.7.md).

All 33 pins use full commit IDs. During the 3.2 update, we compared all 4,643 retained blobs with upstream by path and Git object ID. For ui-ux-pro-max, stitch-skills and ibelick-ui-skills we selected earlier revisions matching the bundled files. These are reproducible content matches. The exact original download date is unknown.

One file has a legacy filename in the archive. In ui-ux-pro-max the bundled `docs/ф¬Йф¬к data-scripts-templates чЪДхМ¦хИл.md` matches upstream `docs/三个 data-scripts-templates 的区别.md` (blob `3cb36df13314174a164e1e8febe0588d04d20ac9`). Preserve the mapping when reproducing this version.

Run `node scripts/check-sources.mjs` in a Git checkout to compare the committed collection trees against [the manifest](sources.lock.json). The check is offline. For updates, compare the proposed files with upstream, stage the reviewed collection and lock table, then run `node scripts/check-sources.mjs --record-index` and review the manifest diff before committing it.

## v1 collections (bundled since v1.0.0)

| # | Source (`sources/…`) | Upstream | Branch | Commit | License | Notes |
|---|---|---|---|---|---|---|
| 1 | `anthropics-skills` | [anthropics/skills](https://github.com/anthropics/skills) | `main` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | fonts in `canvas-design` — OFL |
| 2 | `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `main` | `968fb3156775cd86f2b2be8652fa25971b9ecacd` | MIT | |
| 3 | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `main` | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` | MIT | |
| 4 | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `main` | `89dd7ea1627fa5a68fc528212293fa9e46ee8972` | Apache-2.0 | bundled copy still includes site/tests |
| 5 | `diagram-design` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | `main` | `795eec47fd376e5dda0b9e056a49520060cd2f13` | MIT | icons: Tabler (MIT), Simple Icons (CC0) |
| 6 | `emil-skills` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | `main` | `cdc447ac47ade70daa931b5134a56f9ba0b26e95` | MIT | motion canon |
| 7 | `stitch-skills` | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | `main` | `38ab6f9f2f0c46714256a1001a130765eb7ef3da` | Apache-2.0 | |
| 8 | `interface-design` | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | `main` | `2f9be3206855bcb2d1d0af262c8bae25cba6658d` | MIT | |
| 9 | `jakub-skills` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | `main` | `672ae44ace6aaed65b86cbb1e2fd6fbea0e79578` | MIT | |
| 10 | `ibelick-ui-skills` | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | `main` | `8185e64690b8f5e4e7a18df600ea2e67cf3a7128` | MIT | |
| 11 | `designer-skills` | [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills) | `main` | `42241ae6e1f74a536a731923b4ea3ec24a3a6a43` | MIT | |
| 12 | `wondelai-skills` | [wondelai/skills](https://github.com/wondelai/skills) | `main` | `c37678106e63ef1c5472d848fb3d8b8c5b33fafe` | MIT | book paraphrases; `.claude/…` mirrors are unexpanded symlinks |
| 13 | `oil-ui` | [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) | `main` | `f0febcebb4cefc11069c53bc895c11cb75960f5d` | MIT | primary content Chinese |

## v2 collections (integrated in v2.0.0)

| # | Source (`sources/…`) | Upstream | Branch | Commit | License | Notes |
|---|---|---|---|---|---|---|
| 14 | `motion-design-skill` | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | `main` | `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb` | MIT | motion: timing, easing, choreography, Disney principles |
| 15 | `design-motion-principles` | [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | `main` | `4a9ca879f24a361f4dca4174fe2da0f67b5ddee3` | MIT | motion cookbook + anti-checklist, two build modes |
| 16 | `unslop` | [heydamir/unslop](https://github.com/heydamir/unslop) | `main` | `620163eedb3529d9cd23a3994ed8d287d06f760d` | **CC-BY-4.0** | attribution required: © heydamir, CC BY 4.0; bundled before/after refs |
| 17 | `dashboard-design-skill` | [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) | `main` | `57f96688862668b482f647fa1e370efb5d3ddd31` | MIT | KPI tiles, charts, date pickers, web + SwiftUI |
| 18 | `dataviz-design-skill` | [Dheemant19/dataviz-design-skill](https://github.com/Dheemant19/dataviz-design-skill) | `main` | `696fa4b16f96534183dd2124ab8431b210347d3b` | MIT | chart selection + review checklists |
| 19 | `data-visualization-skill` | [vikast908/data-visualization-skill](https://github.com/vikast908/data-visualization-skill) | `main` | `d7a14e7cf10d796896b095f44c18b9d8b488c017` | MIT | Bertin *Semiology of Graphics* + Tufte integrity/density |
| 20 | `karthik-dataviz` | [skthewimp/karthik-data-visualization-skill](https://github.com/skthewimp/karthik-data-visualization-skill) | `main` | `71ebbba1b7b1b4e4ab56540c2b8ac483b802d7df` | MIT | 17 skills, mirrored per tool (`claude/` + `codex/`) |
| 21 | `design-tokens-skill` | [ilikescience/design-tokens-skill](https://github.com/ilikescience/design-tokens-skill) | `main` | `787f9724ecc171715d132cdde2215a7ab88d8b0d` | MIT | DTCG format: validation, transforms, tooling |
| 22 | `claude-skill-design-md` | [moesuito/claude-skill-design-md](https://github.com/moesuito/claude-skill-design-md) | `main` | `aeddb0d588f8ded1cc4d431c3532dbb76cb12678` | Apache-2.0 | brand identity → DESIGN.md + showcase |
| 23 | `design-system-skills` | [dylantarre/design-system-skills](https://github.com/dylantarre/design-system-skills) | `main` | `45bddad0fb1e3a0c3a05781324621d78bdacd3bc` | MIT | 29 skills: token scales, dark-mode, frameworks, tools |
| 24 | `global-design-skill` | [staurus86/global-design-skill](https://github.com/staurus86/global-design-skill) | `master` | `a7b4fd26e8a70ab786b125664227c473caa194b5` | MIT | **pruned**: upstream `examples/` (167 MB) and `redesigns/` (21 MB) demo galleries not shipped; skill content is complete and self-contained |
| 25 | `hig-agent-skills` | [justinwetch/HIGAgentSkills](https://github.com/justinwetch/HIGAgentSkills) | `main` | `2206ff935b4affa9ad249a5399a3e8e29f5f6edd` | MIT | Apple HIG reference pack for agents |
| 26 | `platform-design-skills` | [ehmo/platform-design-skills](https://github.com/ehmo/platform-design-skills) | `main` | `38dad6e1e3c7f0c430a87903b3237f52922e0f4c` | MIT | iOS/iPadOS/macOS/watchOS/tvOS/visionOS/Android/Web, 300+ rules |
| 27 | `material-design-3` | [skydashnet/material-design-3-ui-skill](https://github.com/skydashnet/material-design-3-ui-skill) | `main` | `82783f76de4a5b08a60421cae935cf8de7ca1ee8` | MIT | Material 3 / Material You / M3 Expressive |
| 28 | `ux-writing-skill` | [content-designer/ux-writing-skill](https://github.com/content-designer/ux-writing-skill) | `main` | `98cacde4ba2dd10ed28df43a8d53eef1e321c539` | MIT | systematic UX microcopy |
| 29 | `world-class-web-design-os` | [Lrinvl1203/world-class-web-design-os](https://github.com/Lrinvl1203/world-class-web-design-os) | `main` | `4c5f30c5c3989a34fea17f5a54fb2c29f1583b44` | MIT | 17 skills, full pipeline incl. creative-web and visual-qa |
| 30 | `juliano-designer-skills` | [julianoczkowski/designer-skills](https://github.com/julianoczkowski/designer-skills) | `main` | `c259656c76d9758d7ead46b0d2f125cbe84f8665` | Apache-2.0 | brief → tasks → build → review workflow pack |

Full 40-char SHAs are recorded in the release notes of this repository and reproducible from the atom feeds (`https://github.com/<owner>/<repo>/commits/<branch>.atom`).

## v3.1 collections (2026-12-15)

Markdown and licenses only. Web Quality includes the performance and Core Web Vitals subsets. See `graph.json` specialists for triggers.

| # | Source | Upstream | Branch | Commit | License | Notes |
|---|---|---|---|---|---|---|
| 31 | `gsap-skills` | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | `main` | `aed9cfd3277740755f6bfc1155c7aa645403b760` | MIT | GSAP core, scroll, timelines, frameworks and performance |
| 32 | `web-quality-skills` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | `main` | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT | Core Web Vitals and performance with measurement references |
| 33 | `threejs-skills` | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | `main` | `0e181866f095b5f06d005133876e926515390d95` | MIT | Three.js, React Three Fiber, shaders and asset delivery |

## Not included

| Upstream | Reason |
|---|---|
| [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide) | no open-source license (Figma Developer Terms) — since v1 |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | no open-source license on the bundle (WIG rules live in MIT upstream) — since v1 |
| [markj81/ux-writing](https://github.com/markj81/ux-writing) | **no license file** — cannot be redistributed; use directly from upstream (since v2.0) |

## How to update a collection without breaking the conflict map

1. **Read `SKILL.md` §3 first.** The conflict map names exact paths (`sources/<name>/<path>`). Any update that renames or moves a referenced path silently degrades routes.
2. Download the new tarball (`https://github.com/<owner>/<repo>/archive/<full-commit-id>.tar.gz`), extract **over** `sources/<name>/` (delete the old folder first so removed files don't linger), then run `node scripts/prune-sources.mjs` to strip non-skill bloat and duplicate agent mirrors reproducibly.
3. **Re-pin:** update the commit SHA, branch and date for that source in the table above. Do not leave a stale SHA.
4. **Rebuild index & verify references:** run `node scripts/build-index.mjs` and `node scripts/validate.mjs` (or `./scripts/verify-references.ps1` / `./scripts/verify-references.sh`). The validator parses `graph.json`, verifies every `owner_source + owner`, `secondary_pool`, `support`, `domain_skills`, fallback, doc link, image, and license file.
5. **Diff the conflict map:** if the update touches a skill that SKILL.md §3 names as a source of truth (motion — `emil-skills`; WCAG — `better-accessibility`; data viz — `data-visualization-skill` / `karthik-dataviz`; tokens — `design-tokens-skill` / `design-system-skills`; platforms — `platform-design-skills` / `material-design-3` / `hig-agent-skills`; writing — `ux-writing-skill`), read the upstream diff for those files specifically and re-check the claims in §3 before pushing.
6. **Add, never re-point:** to replace a weak source with a stronger one, add the new source under a new slug and update the route in SKILL.md §5 in the same commit. Never overwrite an existing slug with different content — routes and INDEX entries point at slugs.
7. Update the totals line (collections / SKILL.md count / size) in `README.md` and the header of `INDEX.md`, then bump `metadata.version` in `SKILL.md`.
