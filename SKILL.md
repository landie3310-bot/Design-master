---
name: design-master-full
description: >-
  Orchestrator over the full design-skill library (30 collections, ~345 original skills,
  kept verbatim). Use it for ANY web/UI design task — building or redesigning landing
  pages, marketing sites, dashboards, SaaS apps; reviewing, critiquing, auditing or
  de-slopping an interface; art direction and design exploration; colors, typography,
  layout, motion and Lottie decisions; charts, data visualization and dashboard layout;
  design tokens, multi-theme and dark mode; native iOS / Android / Material 3 work;
  diagrams; Figma-to-code; design systems (DESIGN.md); accessibility review; interface
  copy and UX writing; imagery and icons. This SKILL.md routes the task to the right
  original skills stage by stage and tells you which to read, in what order, and what
  each is for. See INDEX.md for the full inventory and SOURCES.lock.md for pinned
  upstream versions.
metadata:
  version: 2.0.0
  license: mixed — per-source licenses, see SOURCES.lock.md and sources/*/LICENSE*
---

# Design Master — Full · Library Orchestrator

In front of you is a library of **30 collections (~345 original skills, 548 SKILL.md
files including per-tool mirror builds)**. You do not read it cover to cover — you are
the **conductor**: for a given task you pick a route, open 1–3 primary skills, read them
in the order they themselves define, and bring in supporting skills as needed. This file
is the map and the rules; the full inventory is `INDEX.md`, pinned versions are in
`SOURCES.lock.md`.

## 0. MUST FOLLOW

1. **Read only what is routed.** After this file open the SKILL.md of the chosen skill,
   then exactly the files it points to for your case. Never read collections back to
   back and never load "everything about design".
2. **Values come from the canonical sources on the §3 map** (durations, curves, contrast
   ratios, budgets, WCAG numbers) — never from memory or habit.
3. **The user's brief and the project's `DESIGN.md` outrank every skill.**
4. **No delivery without the anti-slop control (§3.4) and the Stage 7 review gate** —
   except when a stop condition in §0.1 says the task is narrower.
5. **Match the platform pack to the platform** — never apply Material rules to iOS or
   HIG rules to Android (see §3.3).

## 0.1 Stop conditions — check before starting the full cycle

| Situation | What to run (skip everything else) |
|---|---|
| Small tweak — one component, one value, one rule | The single relevant topic skill (`better-*`, `form-design`, `state-machine`…), no stages, no cycle |
| Review / critique only, no edits | Stage 7 immediately: `better-interface` → lenses → audits → verdict |
| Motion only — add/fix/review animation | Stage 6 + recipe "Animations" (§5) |
| Charts / data-viz only | Recipe "Data Viz" (§5) |
| Copy / microcopy only | Recipe "Content Design" (§5) |
| Tokens / theme / dark mode only | Recipe "Design Tokens / Multi-theme" (§5) |
| Tight context budget | Lite mode (§0.2) |

## 0.2 Lite mode (context budget is tight)

Run the orchestrator with exactly five collections and nothing else:

`anthropics-skills/skills/frontend-design` + `taste-skill` + `emil-skills`
(`emil-design-eng`, `animate`, `review-animations`) + `jakub-skills/skills/better-interface`
+ `ibelick-ui-skills/skills/baseline-ui`.

Direction via `frontend-design`, build discipline via `taste-skill`, motion values via
`emil-skills`, review via `better-interface`, slop floor via `baseline-ui` +
`frontend-design` calibration. All routes in §5 degrade to this bundle when told
"work in Lite mode"; say so in the task report.

## 1. Source map

All paths are relative to this skill's root (`sources/<name>/…`).

### Core (v1)

| Source | Skills live in | Count | What it is strong at | License |
|---|---|---|---|---|
| `anthropics-skills` | `skills/<name>/` | 20 | frontend-design (anti-default calibration, two-pass planning), canvas-design, brand-guidelines, theme-factory | Apache-2.0 |
| `ui-ux-pro-max` | `.claude/skills/<name>/` | 7 | BM25 search: 80 UI styles, 194 palettes, 74 font pairings, 34 landing patterns, 141 UX rules; design-system generator | MIT |
| `taste-skill` | `skills/taste-skill/` | 1 | full site-building cycle: kinds, dealing palettes/type, headless-Chrome checks + finish gate | MIT |
| `impeccable` | `.claude/skills/impeccable/` | 1 (47 playbooks) | 24 commands (shape/critique/audit/polish…); AI-slop detector; PRODUCT.md/DESIGN.md | Apache-2.0 |
| `diagram-design` | `skills/diagram-design/` | 1 | slop-free diagrams: 52 types, budgets, 6 connector rules, import/export | MIT |
| `emil-skills` | `skills/<name>/` | 20 | motion canon: exact values, review standards, choreography, Apple physics | MIT |
| `stitch-skills` | `plugins/<plugin>/skills/<name>/` | 16 | Stitch MCP: generate-design, design-md, enhance-prompt, taste-design, shadcn-ui | Apache-2.0 |
| `interface-design` | `.claude/skills/interface-design/` + `.claude/commands/` | 1+2 | craft for dashboards/SaaS: intent-first, review bar, design-deslop | MIT |
| `jakub-skills` | `skills/<name>/` | 16 | better-colors/typography/layout/motion/accessibility/ui/writing + better-interface review engine | MIT |
| `ibelick-ui-skills` | `skills/<name>/` | 12 | baseline-ui (anti-slop baseline), create-design-md (DESIGN.md protocol), improve-ui | MIT |
| `designer-skills` | `<plugin>/skills/<name>/` | 111 | 9 plugins across the design cycle: ui-design, interaction-design, design-systems, visual-critique | MIT |
| `wondelai-skills` | `plugins/<plugin>/skills/<name>/` | ~66 | skills distilled from books: top-design, web-typography, refactoring-ui, ux-heuristics, ios-hig | MIT* |
| `oil-ui` | `SKILL.md` at root + `references/*.md` | 2 | art direction: benchmark teardown, tone dials, direction card; motion feel (ZH/EN) | MIT |

### Additions (v2)

| Source | Skills live in | Count | What it is strong at | License |
|---|---|---|---|---|
| `motion-design-skill` | `skills/motion-design/` | 1 | Lottie/official: timing, easing, choreography, Disney principles, emotional motion | MIT |
| `design-motion-principles` | `skills/design-motion-principles/` | 1 | motion cookbook + anti-checklist, two modes (build / review) | MIT |
| `unslop` | `skills/unslop/` | 1 | vibecoded → designed: direction from the product, spacing/color/icon/copy fixes; before/after refs | CC-BY-4.0 |
| `dashboard-design-skill` | `skills/dashboard-design/` | 1 | honest dashboard UI: KPI tiles, charts, date pickers, ranked lists, web + SwiftUI | MIT |
| `dataviz-design-skill` | `skills/dataviz-design/` | 1 | chart selection + review checklists for charts/graphs/plots | MIT |
| `data-visualization-skill` | `skill/` | 1 | Bertin's encoding grammar + Tufte's integrity, density, craft | MIT |
| `karthik-dataviz` | `<skill>/claude/` (+`codex/` mirrors) | 17×2 | dataviz pipeline: selector, color, annotations, precision, critique, eval, fix, orchestrator | MIT |
| `design-tokens-skill` | `SKILL.md` at root | 1 | DTCG tokens: format, validation, transforms, tooling | MIT |
| `claude-skill-design-md` | `SKILL.md` at root | 1 | brand identity → DESIGN.md + design-showcase.html | Apache-2.0 |
| `design-system-skills` | `skills/<area>/<name>/` | 29 | token scales (OKLCH color, spacing, type, motion, z-index…), dark-mode, frameworks, figma/style-dictionary | MIT |
| `global-design-skill` | `skills/global-design/` | 1 | design OS: blueprints, tokens, validators, patterns, industries | MIT† |
| `hig-agent-skills` | `SKILL.md` at root | 1 | Apple HIG reference pack for agents (authoritative component specs) | MIT |
| `platform-design-skills` | `skills/<platform>/` | 8 | 300+ rules: iOS, iPadOS, macOS, watchOS, tvOS, visionOS, Android (M3), Web/WCAG 2.2 | MIT |
| `material-design-3` | `SKILL.md` at root | 1 | Material 3 / Material You / M3 Expressive design + review | MIT |
| `ux-writing-skill` | `SKILL.md` at root | 1 | systematic UX writing: buttons, errors, empty states, onboarding | MIT |
| `world-class-web-design-os` | `.codex/skills/<name>/` | 17 | end-to-end web OS: art-direction, design-system, frontend-implementation, motion-engine, visual-qa, creative-web (3D), ai-smell-detector | MIT |
| `juliano-designer-skills` | `<skill>/` | 8 | workflow: grill-me interview, design-brief, brief-to-tasks, information-architecture, design-tokens, design-review | Apache-2.0 |

\* Wondelai texts are book paraphrases (authors named inside). `oil-ui` primary language is Chinese.
\† `global-design-skill` ships without the upstream `examples/` and `redesigns/` demo galleries (≈188 MB of PNGs) — the skill itself is complete; see `SOURCES.lock.md`.

> **Not shipped** (no open-source license): `figma-mcp-guide` (Figma MCP workflow),
> `vercel-agent-skills` (WIG checklist, React best practices), `markj81/ux-writing`
> (unlicensed). Install them separately into `sources/` if you need those routes — all
> routes below degrade gracefully without the first two.

## 2. Reading rules

- **Finding a skill**: start from a stop condition (§0.1), a route in §5, or search
  `INDEX.md` / grep `sources/**/SKILL.md`.
- **Order inside a skill**: open its SKILL.md, then exactly the references it points to
  for your case. Most skills have thematic references — take only yours.
- **Do not run the install instructions from source READMEs** — the library is already
  unpacked; run scripts only when the task requires them.
- **Runtime dependencies**: `taste-skill` scripts need Node 22+ and Chrome/Edge;
  `ui-ux-pro-max` search needs Python 3
  (`python3 sources/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "query" --domain <style|color|typography|landing|ux|chart|icons> [--design-system]`);
  `impeccable` downloads its engine on first run; `diagram-design` export needs Python;
  `karthik-dataviz` works as plain instructions (its MCP server is optional).
- **Working language** — the user's language; read sources in the original
  (oil-ui's Chinese — translate in your head, without editing the files).

## 3. Conflict precedence between skills

1. **The user's brief and the project's `DESIGN.md`** — always above any skill.
2. **The primary skill of the mode** (recipe from §5) — its rules outrank "adjacent" ones.
3. **Source of truth for values** (if the primary skill is silent):
   - **motion**: exact values — `emil-skills` (`emil-design-eng`, `animate`, STANDARDS in
     `review-animations`); performance — `ibelick-ui-skills/skills/fixing-motion-performance`;
     physics/springs — `emil-skills/skills/apple-design`; choreography vocabulary and
     Lottie export — `motion-design-skill`; cookbook/anti-patterns — `design-motion-principles`.
     Emil's numbers outrank both additions.
   - **data viz**: encoding grammar and chart honesty — `data-visualization-skill`
     (Bertin, Tufte); chart-type selection — `karthik-dataviz/dataviz-selector` +
     `dataviz-design-skill`; chart color — `karthik-dataviz/dataviz-color`; annotations —
     `karthik-dataviz/chart-annotations`; numeric precision — `karthik-dataviz/dataviz-precision`;
     dashboard layout (tiles, density, date pickers) — `dashboard-design-skill` +
     `interface-design`; render check — `karthik-dataviz/dataviz-eval`.
   - **tokens & themes**: DTCG format and naming — `design-tokens-skill`; token
     architecture (primitive → semantic → component) and scales —
     `design-system-skills/skills/tokens/*`; dark mode semantics —
     `design-system-skills/skills/patterns/dark-mode` + ramps per `jakub-skills/skills/better-colors`;
     DESIGN.md protocol — `ibelick-ui-skills/skills/create-design-md` (identity-first
     alternative: `claude-skill-design-md`); token pipeline to platforms —
     `design-system-skills/skills/tools/style-dictionary`; Figma sync —
     `design-system-skills/skills/tools/figma`.
   - **platform conventions**: iOS — `platform-design-skills/skills/ios` + `hig-agent-skills`
     (deep reference) + `emil-skills/skills/apple-design` (physics); iPadOS/macOS/watchOS/
     tvOS/visionOS — `platform-design-skills/skills/<platform>`; **Android —
     `platform-design-skills/skills/android` + `material-design-3` (never HIG)**;
     web platform + WCAG 2.2 rules — `platform-design-skills/skills/web`.
   - **accessibility**: criteria by WCAG number — `jakub-skills/skills/better-accessibility`;
     ARIA/focus patterns — `design-system-skills/skills/accessibility/*`; screen-level
     audit — `designer-skills/visual-critique` + severity from
     `wondelai-skills/plugins/ux-design/skills/ux-heuristics`.
   - **art direction & anti-generic doctrine** — `oil-ui/references/design-direction.md` +
     `anthropics-skills/skills/frontend-design/SKILL.md`; concept routes and visual
     point of view — `world-class-web-design-os/.codex/skills/art-direction`;
     aesthetic philosophies — `juliano-designer-skills/frontend-design`.
   - **style/palette/font selection** — the `ui-ux-pro-max` databases (search.py/CSVs);
     typeface choice — `wondelai-skills/plugins/ux-design/skills/web-typography`.
   - **DESIGN.md protocol** — `ibelick-ui-skills/skills/create-design-md`
     (+ `stitch-skills/plugins/stitch-utilities/skills/design-md` for Stitch projects).
   - **Figma workflow** — `jakub-skills/skills/build-design` (works without MCP); token
     sync — `design-system-skills/skills/tools/figma`; the figma-mcp-guide skills, if
     installed locally, add the full MCP route.
   - **content design / UX writing**: microcopy system (buttons, errors, empty states,
     onboarding) — `ux-writing-skill`; voice and error mechanics —
     `jakub-skills/skills/better-writing`; landing copy — `taste-skill` copy references;
     UX laws and states — `designer-skills/interaction-design/…`; review severity —
     `ux-heuristics`; brief and interview — `juliano-designer-skills/design-brief` +
     `grill-me`.
   - **forms/fields/validation** — `designer-skills/interaction-design/skills/form-design`
     + `jakub-skills/skills/better-writing`.
   - **UX laws and states** — `designer-skills/interaction-design/…`,
     `designer-skills/ui-design/…`.
4. **Anti-slop control** before delivery — always:
   `anthropics-skills/skills/frontend-design` (default calibration) +
   `impeccable` (`reference/craft-floor.md`, detector) +
   `ibelick-ui-skills/skills/baseline-ui` (MUST/SHOULD/NEVER) +
   `oil-ui` (category cliché ban list). If the interface already looks AI-made:
   `unslop` + `interface-design` design-deslop + `world-class-web-design-os/.codex/skills/ai-smell-detector`
   as the audit pass.

## 4. Stages (base cycle: new page / redesign)

**Stage 0 — Triage.** Check stop conditions (§0.1). Full cycle only for a new page or a
redesign; otherwise take the narrow route.

**Stage 1 — Understand.**
Read: `anthropics-skills/skills/frontend-design/SKILL.md` (grounding, two-pass
principle) → `interface-design/.claude/skills/interface-design/SKILL.md` (intent-first)
→ for company sites: `taste-skill/skills/taste-skill/SKILL.md` §1–2 (kinds). Optionally:
`juliano-designer-skills/design-brief` + `grill-me` (no brief → interview),
`juliano-designer-skills/information-architecture` (structure before visuals),
`wondelai-skills/plugins/ux-design/skills/design-everyday-things`. Output: audience,
main verb, kind, feelings, asset inventory.

**Stage 2 — Art direction.**
Read: `oil-ui/references/design-direction.md` (teardown, tone dials, direction card) →
`taste-skill` (palette/type deal, effect budgets) →
`anthropics-skills/skills/frontend-design` (two-pass self-review). For ambitious
marketing pages: `wondelai-skills/plugins/ux-design/skills/top-design`. Optional depth:
`world-class-web-design-os/.codex/skills/art-direction` (concept routes, composition),
`juliano-designer-skills/frontend-design` (named aesthetic philosophies). Quick system
from the databases: `search.py "<product>" --design-system`. Several directions —
`jakub-skills/skills/variant` + `oil-ui` style-explorer. Pre-code checks:
`designer-skills/visual-critique/skills/critique-*` per mock.

**Stage 3 — System: tokens and DESIGN.md.**
Read: `ibelick-ui-skills/skills/create-design-md/SKILL.md` (protocol, schema) → tokens
per `jakub-skills/skills/better-colors` + `better-typography` → architecture and scales
per `design-system-skills/skills/tokens/design-tokens-structure` (+ the scales you use);
DTCG file format per `design-tokens-skill`; motion tokens —
`design-system-skills/skills/tokens/motion-scale` +
`designer-skills/design-systems/skills/motion-system`; light/dark semantics —
`design-system-skills/skills/patterns/dark-mode`. Identity-first alternative:
`claude-skill-design-md`. Write `DESIGN.md` (samples:
`ibelick-ui-skills/src/content/design-md/*.md`).

**Stage 4 — Content design (text before markup).**
Read: `ux-writing-skill/SKILL.md` (primary: voice, buttons, errors, empty states,
onboarding patterns) → `jakub-skills/skills/better-writing` (error messages that name
the fix) → for landing pages: `taste-skill` copy references (`copy.md`, `copy-voice.md`,
`copy-tells.md`). Empty/error/loading states are a mandatory sub-step — wire copy from
this stage into the states built in Stage 5, not placeholder lorem.

**Stage 5 — Build.**
- Landing / company site: `taste-skill` is primary (starter kit, sections, photos/icons
  via its scripts; read only the references for the families you use).
- Product UI (dashboard/admin/SaaS): `interface-design` (primary) +
  `dashboard-design-skill` (KPI tiles, charts placement, density, date pickers) +
  `jakub-skills/skills/better-layout`, `better-ui` + `ibelick-ui-skills/skills/baseline-ui`
  + `designer-skills/interaction-design` (`form-design`, `loading-states`,
  `error-handling-ux`, `navigation-patterns`).
- Charts inside product UI: Data Viz route (§5) for every chart.
- shadcn/ui components: `stitch-skills/plugins/stitch-build/skills/shadcn-ui`; component
  implementation patterns — `design-system-skills/skills/patterns/*`, framework
  specifics — `design-system-skills/skills/frameworks/<stack>`.
- Native iOS: `platform-design-skills/skills/ios` (primary rules) — see §5 "Native iOS".
- Native Android: `platform-design-skills/skills/android` + `material-design-3` — see §5.
- Imagery/generation: `oil-ui/references/media.md` +
  `taste-skill` photos references; icons: `jakub-skills/skills/better-ui`,
  `oil-ui/references/visual-language.md`, `search.py … --domain icons`.
- Diagrams inside pages: `diagram-design`.
- Mobile-web nativeness: `emil-skills/skills/mobile-native`.

**Stage 6 — Polish (motion and states).**
Read: "should it animate" — `emil-skills/skills/emil-design-eng` (frequency table) →
building — `emil-skills/skills/animate` (exact values) → groups —
`emil-skills/skills/choreograph` → product-UI default — `baseline-ui` (no animation
without a request) → choreography vocabulary — `motion-design-skill`; per-interaction
cookbook and anti-patterns — `design-motion-principles`; feel and physics —
`oil-ui/references/motion.md`, `emil-skills/skills/apple-design`. States:
`jakub-skills/skills/state-machine`; stress test: `jakub-skills/skills/break`;
performance: `ibelick-ui-skills/skills/fixing-motion-performance`,
`emil-skills/skills/animation-performance`.

**Stage 7 — Review gate and report.**
Engine: `jakub-skills/skills/better-interface` (lens order: a11y → layout → writing →
typography → colors → UI → motion; fix ladder Delete→platform→reuse→correct→add) →
screen audits: `designer-skills/visual-critique/*` + severity from `ux-heuristics` →
in-depth: `impeccable` (`critique.md`, `audit.md` — P0–P3) → charts: every chart passes
`karthik-dataviz/dataviz-eval` → slop pass: §3.4 + `unslop` +
`world-class-web-design-os/.codex/skills/ai-smell-detector` (optional audit). Screenshot
checks: `taste-skill` scripts (`consistency.mjs`, `gate.mjs`); visual QA —
`world-class-web-design-os/.codex/skills/visual-qa`. Report: findings with `file:line`,
severity, what was not checked, assumed facts. Verdict format:
`emil-skills/skills/review-animations` (Before/After/Why).

## 5. Recipes → bundles (reading order)

Full cycle = Stages 1→7. "+" marks supporting skills opened per their own references.

| # | Recipe | Bundle in reading order |
|---|---|---|
| R1 | Landing / company site | Full cycle; primary `taste-skill`; direction `oil-ui`+`frontend-design`; copy per Stage 4; catalog deal from `ui-ux-pro-max` |
| R2 | Dashboard / admin / SaaS interface | Full cycle; primary `interface-design` + `dashboard-design-skill`; every chart via R8; forms/states from `interaction-design` |
| R3 | Critique / review / audit (no edits) | `better-interface` → better-* lenses → `visual-critique` → `impeccable` audit → severity `ux-heuristics`; deep pass: `impeccable critique-rubric` |
| R4 | "Looks AI-made" — de-slop | `unslop` + `interface-design` design-deslop + `baseline-ui` + `frontend-design` calibration + `oil-ui` ban list; audit `ai-smell-detector`; then R3 gate |
| R5 | Architecture / flow diagram | `diagram-design` whole skill (budgets, connector rules, render-and-look) |
| R6 | **Figma → code** | `jakub-skills/skills/build-design` (primary; works from link/screenshots without MCP) → token sync `design-system-skills/skills/tools/figma` → build per Stages 3–7 → fidelity report. If MCP unavailable: re-create tokens by eye from screenshots, log every guessed value as `assumed:` in the report |
| R7 | 3 directions, not 3 shades of one | `oil-ui` direction workflow + `variant` (jakub) + `prototype` (emil) + style-explorer; difference check mandatory |
| R8 | **Data Viz / dashboard charts** | `data-visualization-skill/skill/SKILL.md` (encoding grammar) → `karthik-dataviz/dataviz-selector` (chart type) → `dataviz-design-skill` (checklists) → `karthik-dataviz/dataviz-color` → `chart-annotations` + `dataviz-precision` → layout per `dashboard-design-skill`; gate: `dataviz-eval`; deep analysis: `dataviz-orchestrator` |
| R9 | **Native iOS** | `platform-design-skills/skills/ios` (rules) + `hig-agent-skills` (deep reference for the components you touch) + `emil-skills/skills/apple-design` (physics) + `wondelai-skills/plugins/ux-design/skills/ios-hig-design`; motion per Stage 6; SwiftUI dashboard widgets — `dashboard-design-skill` |
| R10 | **Native Android** | `platform-design-skills/skills/android` + `material-design-3` (primary; never HIG) + `jakub-skills/skills/better-layout`; motion tokens per `design-system-skills/skills/tokens/motion-scale` |
| R11 | **Design Tokens / multi-theme / dark mode** | `design-tokens-skill` (DTCG format) + `design-system-skills/skills/tokens/design-tokens-structure` + the needed scales (color/spacing/type/motion/shadow/radius/z-index) + `patterns/dark-mode`; ramps per `better-colors`; pipeline `tools/style-dictionary`; DESIGN.md per `create-design-md`; retheme checklist — `ui-ux-pro-max/.claude/skills/ui-ux-pro-max`; per-batch R3 gate |
| R12 | **Content Design** | `ux-writing-skill` (primary) + `better-writing` (voice, errors) + `taste-skill` copy references for landing voice; empty/error/loading states wired from Stage 4; severity on text findings per `ux-heuristics` |
| R13 | Design system / DESIGN.md | `create-design-md` (ibelick) + `design-system-skills` tokens + `better-colors`/`better-typography`/`motion-system`; samples in `src/content/design-md/`; identity-first alt: `claude-skill-design-md`; Stitch — `design-md`/`taste-design` |
| R14 | Animations: add / fix / review | `emil-design-eng` → `animate`/`improve-animations` → `choreograph` → `review-animations` STANDARDS → perf `fixing-motion-performance`; Lottie export — `motion-design-skill`; per-interaction cookbook — `design-motion-principles` |
| R15 | Palette / fonts for industry X | `search.py "<X>" --domain color\|typography` + `better-colors`/`better-typography` + `web-typography` |
| R16 | A11y audit | `better-accessibility` (criteria) + `design-system-skills/skills/accessibility/*` + `designer-skills/design-systems/skills/accessibility-audit` + `fixing-accessibility` (ibelick); web rules `platform-design-skills/skills/web`; release-level pass `a11y-performance` (world-class) |
| R17 | Photos / icons / imagery | `oil-ui/references/media.md` + `taste-skill` photos/icons references + `better-ui` (icons) |
| R18 | Web project, end-to-end OS-style | `world-class-web-design-os/.codex/skills/web-design-orchestrator` (its own pipeline) + this SKILL.md as the value-map; discovery — `design-discovery`; creative/3D — `creative-web` |

## 6. Don'ts

- Do not read sources cover to cover; do not mechanically mix schools — precedence is §3.
- Do not invent values (ms, curves, contrast ratios, chart encodings) — take them from
  the §3 canonical source.
- Do not mix platform packs: no Material values in iOS work, no HIG values in Android work.
- Do not run source installers; do not install packages without an explicit task need.
- Do not redistribute collections without checking their licenses (`SOURCES.lock.md`);
  `unslop` is CC-BY-4.0 — keep the attribution when reusing.
- Do not deliver without §3.4 anti-slop control and the Stage 7 gate (unless §0.1 applies).

## 7. Task report

At the end state: what was built; direction chosen and why (2–3 lines); skills read
(paths); check results (contrast, screenshots, `dataviz-eval` per chart, token
validation, checklists); what could not be checked; assumed facts (every guessed token
or platform value); which assets the user must supply. Format — as in
`better-interface` / `review-animations` (findings table with Before/After/Why for
reviews). If Lite mode was used — say so explicitly.
