# SOURCES.lock.md — pinned upstream versions

This file pins every collection in `sources/` to an exact upstream commit. **Update the library only through the procedure at the bottom of this file** — blind refreshes break the orchestrator's conflict map (SKILL.md §3) and its routes (§5).

Pinned: **2026-11-30** (v2.0.0 release of this repository).
Baseline: the 13 v1 collections were snapshotted from `main` tarballs on 2026-11-30 when this repo was assembled (v1.0.0, commit `1ddd2f3`); the SHA below was re-observed on 2026-11-30 and may be equal to or newer than the bundled snapshot — re-pin on the next refresh of that source.
The 17 v2 collections were integrated on 2026-11-30 from the exact commits below.

## v1 collections (bundled since v1.0.0)

| # | Source (`sources/…`) | Upstream | Branch | Commit | License | Notes |
|---|---|---|---|---|---|---|
| 1 | `anthropics-skills` | [anthropics/skills](https://github.com/anthropics/skills) | `main` | `e4bb5d960d87…` | Apache-2.0 | fonts in `canvas-design` — OFL |
| 2 | `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `main` | `8dcc92c1970f…` | MIT | |
| 3 | `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `main` | `952435f63ace…` | MIT | |
| 4 | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `main` | `89dd7ea1627f…` | Apache-2.0 | bundled copy still includes site/tests |
| 5 | `diagram-design` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | `main` | `795eec47fd37…` | MIT | icons: Tabler (MIT), Simple Icons (CC0) |
| 6 | `emil-skills` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | `main` | `cdc447ac47ad…` | MIT | motion canon |
| 7 | `stitch-skills` | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | `main` | `39e9ba2941c6…` | Apache-2.0 | |
| 8 | `interface-design` | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | `main` | `2f9be3206855…` | MIT | |
| 9 | `jakub-skills` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | `main` | `672ae44ace6a…` | MIT | |
| 10 | `ibelick-ui-skills` | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | `main` | `98bccf5a3274…` | MIT | |
| 11 | `designer-skills` | [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills) | `main` | `9a6930cf84a8…` | MIT | |
| 12 | `wondelai-skills` | [wondelai/skills](https://github.com/wondelai/skills) | `main` | `c37678106e63…` | MIT | book paraphrases; `.claude/…` mirrors are unexpanded symlinks |
| 13 | `oil-ui` | [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) | `main` | `f0febcebb4ce…` | MIT | primary content Chinese |

## v2 collections (integrated in v2.0.0)

| # | Source (`sources/…`) | Upstream | Branch | Commit | License | Notes |
|---|---|---|---|---|---|---|
| 14 | `motion-design-skill` | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill) | `main` | `d77a9fc8cb37…` | MIT | motion: timing, easing, choreography, Disney principles |
| 15 | `design-motion-principles` | [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | `main` | `4a9ca879f24a…` | MIT | motion cookbook + anti-checklist, two build modes |
| 16 | `unslop` | [heydamir/unslop](https://github.com/heydamir/unslop) | `main` | `620163eedb35…` | **CC-BY-4.0** | attribution required: © heydamir, CC BY 4.0; bundled before/after refs |
| 17 | `dashboard-design-skill` | [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) | `main` | `57f966888626…` | MIT | KPI tiles, charts, date pickers, web + SwiftUI |
| 18 | `dataviz-design-skill` | [Dheemant19/dataviz-design-skill](https://github.com/Dheemant19/dataviz-design-skill) | `main` | `696fa4b16f96…` | MIT | chart selection + review checklists |
| 19 | `data-visualization-skill` | [vikast908/data-visualization-skill](https://github.com/vikast908/data-visualization-skill) | `main` | `d7a14e7cf10d…` | MIT | Bertin *Semiology of Graphics* + Tufte integrity/density |
| 20 | `karthik-dataviz` | [skthewimp/karthik-data-visualization-skill](https://github.com/skthewimp/karthik-data-visualization-skill) | `main` | `71ebbba1b7b1…` | MIT | 17 skills, mirrored per tool (`claude/` + `codex/`) |
| 21 | `design-tokens-skill` | [ilikescience/design-tokens-skill](https://github.com/ilikescience/design-tokens-skill) | `main` | `787f9724ecc1…` | MIT | DTCG format: validation, transforms, tooling |
| 22 | `claude-skill-design-md` | [moesuito/claude-skill-design-md](https://github.com/moesuito/claude-skill-design-md) | `main` | `aeddb0d588f8…` | Apache-2.0 | brand identity → DESIGN.md + showcase |
| 23 | `design-system-skills` | [dylantarre/design-system-skills](https://github.com/dylantarre/design-system-skills) | `main` | `45bddad0fb1e…` | MIT | 29 skills: token scales, dark-mode, frameworks, tools |
| 24 | `global-design-skill` | [staurus86/global-design-skill](https://github.com/staurus86/global-design-skill) | `master` | `a7b4fd26e8a7…` | MIT | **pruned**: upstream `examples/` (167 MB) and `redesigns/` (21 MB) demo galleries not shipped; skill content is complete and self-contained |
| 25 | `hig-agent-skills` | [justinwetch/HIGAgentSkills](https://github.com/justinwetch/HIGAgentSkills) | `main` | `2206ff935b4a…` | MIT | Apple HIG reference pack for agents |
| 26 | `platform-design-skills` | [ehmo/platform-design-skills](https://github.com/ehmo/platform-design-skills) | `main` | `38dad6e1e3c7…` | MIT | iOS/iPadOS/macOS/watchOS/tvOS/visionOS/Android/Web, 300+ rules |
| 27 | `material-design-3` | [skydashnet/material-design-3-ui-skill](https://github.com/skydashnet/material-design-3-ui-skill) | `main` | `82783f76de4a…` | MIT | Material 3 / Material You / M3 Expressive |
| 28 | `ux-writing-skill` | [content-designer/ux-writing-skill](https://github.com/content-designer/ux-writing-skill) | `main` | `98cacde4ba2d…` | MIT | systematic UX microcopy |
| 29 | `world-class-web-design-os` | [Lrinvl1203/world-class-web-design-os](https://github.com/Lrinvl1203/world-class-web-design-os) | `main` | `4c5f30c5c398…` | MIT | 17 skills, full pipeline incl. creative-web and visual-qa |
| 30 | `juliano-designer-skills` | [julianoczkowski/designer-skills](https://github.com/julianoczkowski/designer-skills) | `main` | `c259656c76d9…` | Apache-2.0 | brief → tasks → build → review workflow pack |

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
2. Download the new tarball (`https://github.com/<owner>/<repo>/archive/refs/heads/<branch>.tar.gz`), extract **over** `sources/<name>/` (delete the old folder first so removed files don't linger), then run `node scripts/prune-sources.mjs` to strip non-skill bloat and duplicate agent mirrors reproducibly.
3. **Re-pin:** update the commit SHA, branch and date for that source in the table above. Do not leave a stale SHA.
4. **Rebuild index & verify references:** run `node scripts/build-index.mjs` and `node scripts/validate.mjs` (or `./scripts/verify-references.ps1` / `./scripts/verify-references.sh`). The validator parses `graph.json`, verifies every `owner_source + owner`, `secondary_pool`, `support`, `domain_skills`, fallback, doc link, image, and license file.
5. **Diff the conflict map:** if the update touches a skill that SKILL.md §3 names as a source of truth (motion — `emil-skills`; WCAG — `better-accessibility`; data viz — `data-visualization-skill` / `karthik-dataviz`; tokens — `design-tokens-skill` / `design-system-skills`; platforms — `platform-design-skills` / `material-design-3` / `hig-agent-skills`; writing — `ux-writing-skill`), read the upstream diff for those files specifically and re-check the claims in §3 before pushing.
6. **Add, never re-point:** to replace a weak source with a stronger one, add the new source under a new slug and update the route in SKILL.md §5 in the same commit. Never overwrite an existing slug with different content — routes and INDEX entries point at slugs.
7. Update the totals line (collections / SKILL.md count / size) in `README.md` and the header of `INDEX.md`, then bump `metadata.version` in `SKILL.md`.
