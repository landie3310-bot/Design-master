<div align="center">

# Design Master

**Route a design brief, build the interface and check the result. 35 workflows over 320 curated skills for Claude Code, Cursor, Codex, Windsurf, Gemini CLI and Copilot.**

**English** · [Русский](README.ru.md)

[![Version](https://img.shields.io/badge/version-v3.2.0-8A2BE2)](SKILL.md)
[![GitHub Stars](https://img.shields.io/github/stars/landie3310-bot/Design-master?style=social)](https://github.com/landie3310-bot/Design-master/stargazers)
[![Skills](https://img.shields.io/badge/skills-320%20curated-8A2BE2)](INDEX.md)
[![Collections](https://img.shields.io/badge/collections-33-blue)](SOURCES.lock.md)
[![Size](https://img.shields.io/badge/size-~84%20MB-lightgrey)](SOURCES.lock.md)
[![License](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0%20%2F%20CC--BY--4.0-yellow)](LICENSE)

```bash
npx skills add landie3310-bot/Design-master
```

</div>

---

## Design Master 3.2

The planner handles common Russian and English exclusions and keeps the primary build ahead of supporting performance checks. “Лендинг без 3D и анимаций” selects R1. “Landing with GSAP, Three.js and Lighthouse” selects R1 + R32 + R14 + R34. Specialists run sequentially.

Use [browser verification and blind comparisons](docs/verification.md) for Playwright captures, file checks and matched A/B trials. [Source provenance](SOURCES.lock.md) now includes full upstream commits and a lock for every bundled collection tree.

## Compact reading in 3.1

Start with `focus`. It loads the graph locally and returns only the plan, route checks and selected references. In the 3.1 measurement across the 68 original briefs, startup text averaged **1,072 tokens** with the compact plan, down from 4,623 using the old root and JSON plan. This measures routing only. [Method, limitations and single-entry installation](docs/context.md).

```sh
node scripts/dm.mjs focus "Landing page with GSAP and Three.js"
node scripts/dm.mjs read gsap-scrolltrigger
node scripts/dm.mjs read gsap-scrolltrigger 14
node scripts/dm.mjs focus "Improve Core Web Vitals"
```

New references include [GreenSock's GSAP skills](https://github.com/greensock/gsap-skills), [Three.js skills](https://github.com/CloudAI-X/threejs-skills) and [Web Quality Skills](https://github.com/addyosmani/web-quality-skills). Use `report` to summarize existing axe and Lighthouse results. [Full instructions](docs/context.md#read-existing-audit-artifacts).

## Planning and verification

A brief like “Product landing with 3D and GSAP” selects landing, 3D and motion specialists. The local planner returns the files to read, artifacts to produce and checks for the result. No package install is required for these commands in a checkout with Node 22+.

```sh
node scripts/dm.mjs focus "Product landing with 3D and GSAP"
node scripts/dm.mjs focus "Дашборд с графиками"
node scripts/dm.mjs tokens examples/themes.json
node scripts/dm.mjs review examples/review.json
```

Open [the comparison viewer](tools/compare.html) locally to compare captures side by side or highlight changed pixels. The toolkit also includes a [browser probe](scripts/probe.js), contrast calculator and fluid type scale. The example review uses synthetic observations. Collect your own evidence before delivery.

[100 changes](docs/changes-v3.md) · [CLI and examples](docs/toolkit.md) · [Art direction and 3D guide](orchestrator/field-guide.md) · [Regression tests](tests/dm.test.mjs)

## Built with Design Master

Real interactive web experiences, 3D product films, and motion-art scenes generated end-to-end by AI coding agents guided by `SKILL.md` + `graph.json`:

| Apple Keynote 3D Product Film (`R14 + R18`) | Wood-Fired Pizzeria 3D Hero (`R1 + R14`) | Sun & City Gouache Motion Art (`R14`) |
| :---: | :---: | :---: |
| ![Apple Keynote 3D Film](assets/showcase/apple-keynote-3d.png) | ![Forno Pizzeria 3D Landing](assets/showcase/forno-pizza-3d.png) | ![Sun City Motion Art](assets/showcase/sun-city-motion.png) |
| Three `.glb` iPhones, custom softbox HDRI, hinge unfolding & optical Apple typography | Sculpted 8-slice PBR 3D pepperoni pizza on scroll, horizontal menu & interactive builder | 60fps Disney-physics bouncing sun, dynamic facade lighting, god-rays & wavy canal reflections |

---

## Why Design Master?

Left on their own, AI coding agents repeat the same **AI-slop defaults**: Inter everywhere, purple/indigo gradients, cards nested inside cards, generic 3-column feature grids, and rainbow charts.

Great design skills already exist across open-source repos — **Anthropic**, **Emil Kowalski**, **Jakub Krehel**, **ibelick**, **LottieFiles**, **Paul Bakaus (`impeccable`)**, **Apple HIG / Material 3**, **Bertin/Tufte dataviz**, **DTCG tokens** — but dumping 33 repos into an agent causes context bloat and contradicting rules.

**Design Master solves this with three layers:**
1. **Lean Orchestrator Core ([`SKILL.md`](SKILL.md))** — 5-step Decision Layer, maturity check (*greenfield vs existing design system*), R0 Fast Path for small tweaks, canonical conflict-resolution hierarchy (`a11y/platform > performance > DS consistency > taste`), hard anti-slop ban-list scan, and bounded 2-round verification loops.
2. **Machine-Readable Skill Graph ([`graph.json`](graph.json))** — maps **35 routes (`R0–R34`)** and **7 stages** to exact primary owners, support chains, and named fallbacks. Agents open only 1–2 skills at a time instead of burning context.
3. **33 Curated Collections (`sources/`, pruned to ~84 MB)** — stripped of upstream test suites, Rust crates, demo videos, and duplicate agent mirrors via reproducible [`scripts/prune-sources.mjs`](scripts/prune-sources.mjs), with every commit pinned in [`SOURCES.lock.md`](SOURCES.lock.md).

---

## Quick Start

If your client indexes every nested skill, use the [single-entry setup](docs/context.md#one-visible-skill) with an external checkout.

### 1. Install (one command)
```bash
npx skills add landie3310-bot/Design-master
```

Or copy the repo into your agent's skills directory:

| Agent | Project path | Global path |
|---|---|---|
| **Claude Code** | `.claude/skills/design-master-full/` | `~/.claude/skills/design-master-full/` |
| **Codex / Antigravity / Universal** | `.agents/skills/design-master-full/` | `~/.agents/skills/design-master-full/` |
| **Cursor** | `.cursor/skills/design-master-full/` | — |
| **Windsurf** | `.windsurf/skills/design-master-full/` | — |
| **GitHub Copilot** | `.github/skills/design-master-full/` | `~/.copilot/skills/design-master-full/` |
| **Gemini CLI** | `.gemini/skills/design-master-full/` | `~/.gemini/config/skills/…` |

### 2. Prompt your agent
```text
Read SKILL.md.
Task: build a landing page for [product]. Audience: [who].
Brief: [2–4 lines]. Constraints: [e.g., no purple, dark editorial, WCAG AA].
Follow the routed stages and run the anti-slop ban-list scan + review gate before finishing.
```

> **Tight context window?** Add `"work in Lite mode"` — the orchestrator degrades cleanly to 5 core collections (`frontend-design`, `taste-skill`, `emil-skills`, `better-interface`, `baseline-ui`).

### Good vs. Bad Prompts

| ❌ Weak | ✅ Strong |
|---|---|
| "Make it pretty" | "Build a landing page for [product], audience [X]. Route R1, Balanced. Constraint: no purple, no stock photos." |
| "Improve the UI" | "This dashboard looks like AI slop. Route R4 (unslop + design-deslop), then R3 review gate. Keep business logic intact." |
| "Add some animations" | "Motion pass via R14 on Balanced dials: feedback states only, no scroll choreography. Verify against `review-animations`." |
| "Give me design ideas" | "Give me 3 genuinely distinct directions for [product] — R7 + Explore mode, side-by-side comparison." |

---

## Routes (`R0–R34`)

The orchestrator picks the right route automatically via [`graph.json`](graph.json) (and composes routes like `R2 + R8` for dashboards with charts):

| Route | Use case | Primary owner |
|---|---|---|
| **R0** | Narrow tweak / single-domain fast path | Single domain skill (no full cycle) |
| **R1** | Landing page / marketing site | `taste-skill` + `oil-ui` + `frontend-design` |
| **R2** | SaaS / dashboard / admin UI | `interface-design` + `dashboard-design-skill` |
| **R3** | Design critique / audit (no edits) | `better-interface` + `visual-critique` + `impeccable` |
| **R4** | De-slop ("looks AI-generated") | `unslop` + `design-deslop` + `baseline-ui` + `ai-smell-detector` |
| **R5** | Architecture / flow diagrams | `diagram-design` (52 types, 6 connector rules) |
| **R6** | Figma → production code | `build-design` + `design-system-skills/tools/figma` |
| **R7** | 3 distinct art directions (Explore) | `oil-ui` + `variant` + `prototype` |
| **R8** | Data visualization / charts | `data-visualization-skill` (Bertin/Tufte) + `karthik-dataviz` |
| **R9** | Native iOS (Apple HIG) | `platform-design-skills/ios` + `hig-agent-skills` + `apple-design` |
| **R10** | Native Android (Material 3) | `platform-design-skills/android` + `material-design-3` |
| **R11** | Design tokens (DTCG) / dark mode | `design-tokens-skill` + `design-system-skills` + `style-dictionary` |
| **R12** | UX writing / microcopy / states | `ux-writing-skill` + `better-writing` |
| **R13** | Design system / `DESIGN.md` | `create-design-md` + `claude-skill-design-md` |
| **R14** | Animations / motion polish / Lottie | `emil-skills` + `motion-design-skill` + `fixing-motion-performance` |
| **R15** | Industry palettes & font pairings | `ui-ux-pro-max` BM25 search (`search.py`) + `web-typography` |
| **R16** | Accessibility (WCAG 2.2) audit | `better-accessibility` + `design-system-skills/accessibility` |
| **R17** | Imagery, photography & icons | `oil-ui/references/media.md` + `better-ui` |
| **R18** | End-to-end Web OS & creative 3D | `world-class-web-design-os` (`creative-web`, `visual-qa`) |
| **R19–R21** | Moodboard · Motion system · Brand-safe redesign | `oil-ui` · `emil-skills` + `motion-scale` · `ui-ux-pro-max` |
| **R22–R24** | Forms · checkout · search | `form-design` · `feedback-patterns` · `search-ux` |
| **R25–R27** | Onboarding · chat · navigation | `onboarding-design` · `conversational-ux` · `navigation-patterns` |
| **R28–R30** | Responsive layout · RTL · tables | `responsive-recomposition` · `localization-design` · `karthik-table-style` |
| **R31–R33** | Editorial · interactive 3D · visual regression | `readable-measure` · `creative-web` · `visual-qa` |
| **R34** | Web performance and Core Web Vitals | `core-web-vitals` · `performance` |

Full inventory of all 33 collections and 320 skills: **[`INDEX.md`](INDEX.md)**.

---

## Repository Structure

```text
Design-master/
├── SKILL.md                 ← Lean orchestrator core v3.2
├── orchestrator/            ← Lazy reference modules (decision/modes, stages, review/council)
├── graph.json               ← Machine-readable skill graph (35 routes, 7 stages, fallbacks)
├── INDEX.md                 ← Auto-generated inventory of all 33 collections & 320 skills
├── SOURCES.lock.md          ← Pinned upstream commits & safe update procedure
├── ORCHESTRATOR-CHANGELOG.md← Behavior diffs across orchestrator versions
├── ROADMAP.md               ← Living priority backlog & Definition of Done
├── scripts/
│   ├── validate.mjs         ← Strict JSON + filesystem + license validator
│   ├── prune-sources.mjs    ← Reproducible debloat script (286 MB → 83 MB)
│   └── build-index.mjs      ← Regenerates INDEX.md from graph.json + sources/
├── tools/compare.html       ← Offline screenshot comparison
├── scripts/dm.mjs           ← Bilingual planner and quality tools
├── tests/dm.test.mjs        ← Automated tool and routing checks
├── tests/briefs.md          ← 12-brief routing & gate regression set
├── assets/showcase/         ← Real projects built with Design Master
└── sources/                 ← 33 curated open-source skill collections
```

Validate everything locally with one command:
```bash
node scripts/validate.mjs
```

---

## Licenses & Credits

- The **Design Master** orchestrator (`SKILL.md`, `orchestrator/`, `graph.json`, `scripts/`, `tools/`, tests, examples, docs) is licensed under the **[MIT License](LICENSE)**.
- Every collection in `sources/` belongs to its original author(s) under its respective open-source license (**MIT**, **Apache-2.0**, or **CC-BY-4.0** for `unslop` — attribution preserved). See [`SOURCES.lock.md`](SOURCES.lock.md) for the complete attribution table and upstream links.
- Collections without an open-source license (`figma/mcp-server-guide`, `vercel-labs/agent-skills`, `markj81/ux-writing`) are intentionally excluded.

Contributions are welcome — see **[`CONTRIBUTING.md`](CONTRIBUTING.md)**. If this library improves your agent's UI output, consider starring this repo and the upstream authors in [`SOURCES.lock.md`](SOURCES.lock.md).
