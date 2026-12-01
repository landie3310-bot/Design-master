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
  copy and UX writing; imagery and icons. The orchestrator adds a decision layer
  (meta-router, maturity check, Explore/Execute mode, dials), handoff artifacts with
  verification loops, a red-team review gate, a constraints register and a standardized
  report with a decision log. See INDEX.md for the inventory, SOURCES.lock.md for
  pinned versions.
metadata:
  version: 2.4.0
  license: mixed — per-source licenses, see SOURCES.lock.md and sources/*/LICENSE*
---

# Design Master — Full · Library Orchestrator

In front of you is a library of **30 collections (~345 original skills, 548 SKILL.md
files)**. You are the **conductor**: pick a route, open 1–3 primary skills, read only
what they point to. This file is the map and the rules; inventory is `INDEX.md`,
pinned versions in `SOURCES.lock.md`.

**TL;DR** — Decision layer (§0: five-line checklist → routing line `Route = R# …`)
→ route **R0 or R1–R21** (§5) → stages as artifact+verify loops (§4) → council on
rare expensive forks + review gate + red team (§7) → Output Contract (§8) →
when things go wrong: §10. Read only what is routed; values from the §3 canon.

## 0. Decision layer — the five-step gate

**Executable checklist — one line per step, details in §0.1. Nothing opens before
all five are answered and the routing line is written:**

1. **Design surface?** No → do not use this library, work normally. Yes → 2.
2. **Fast Path?** Narrow task per §0.2 → **R0**. Full task → cycle.
3. **Maturity?** Greenfield · existing product · design system present.
4. **Mode + dials?** Execute|Explore · Conservative|Balanced|Aggressive.
5. **Constraints?** Register written; frozen decisions set.

**After the five steps, write the routing line** into your working log before
opening anything:

`Route = R# (+composition) · Owner = <primary skill> · Mode = Execute|Explore ·
Intensity = C|B|A · Dials = variance/motion/density/strictness/novelty ·
Maturity = greenfield|existing|ds-present · Confidence = high|medium|low`

The routing line is what prevents the layer from being silently skipped — reading
anything before it exists is a violation.

**Skill graph (graph.json).** The graph is the machine-readable routing source:
route → owner/support, stage → owner/secondary pool, stage → artifact, fallback
chains. **Read only the nodes the graph names for your current Route and Stage;
opening anything else is a violation.** When SKILL.md prose and `graph.json`
disagree, `graph.json` wins (it is generated and checked).

**Confidence (Step 4.5).** Rate the brief: **high** — brief is complete, proceed
normally. **medium** — gaps that triage can absorb: proceed with an explicit
assumptions list in the contract. **low** — bad, contradictory, or missing hard
constraints: **never guess silently** — ask 1–3 targeted questions (only what the
user owns) or continue with the assumptions list if the user is unavailable; log
the choice in the Decision Log.

### Iron rules — violation of any of these is a broken instruction

1. **Read only what the route and graph.json name.** Opening a skill neither the
   route nor `graph.json` points to is a violation — close it and return.
   **Progressive disclosure**: a skill's core rules first; deep references only
   when the current case explicitly triggers them (deep files count separately
   from the reading budget).
2. **Values come from the §3 canonical sources.** Inventing a duration, curve,
   contrast ratio or chart encoding from memory is a violation.
3. **User brief, constraints register and project `DESIGN.md` outrank every skill.**
4. **No stage advances without its verification loop (§0.3) — max 2 fix rounds,
   then stop and report (§10); no delivery without the anti-slop pass (§3.4) and
   the review gate (§7); no route completes without the Output Contract (§8).**
5. **Match the platform pack to the platform.** Material rules on iOS or HIG rules
   on Android is a violation.
6. **No silent scope growth.** A "small tweak" that starts opening a second
   collection has outgrown R0 — stop and switch per §0.2.
7. **Do not explain the orchestrator's rules to the user unless asked.** Execute;
   the report carries the reasoning.
8. **One primary owner per stage.** Exactly one owner skill, at most one secondary;
   three or more skills open for one stage is a violation (`graph.json` → `rules`).

## 0.1 Decision-layer details (reference for the checklist above)

**Step 1 — meta-router.** The task has no design surface (pure logic, data
pipeline, docs) → do not use this library, say so and work normally. Design task →
continue.

**Step 3 — Maturity check.** Classify the project before choosing a route:
- **Greenfield** — nothing exists → full cycle.
- **Existing product** — scan for `DESIGN.md`, token files, component library →
  extract the current tokens/rules first; routes shift to R11/R21 flavors.
- **Design system present** — Stage 3 becomes *read and extend*, not *invent*.
  **New values are allowed only with a proven gap**: name what is missing and why no
  existing token or rule can cover it; otherwise extend existing tokens and rules
  only. **On mature projects consistency outranks novelty — imperative, not a
  preference**; breaking it without an explicit user request is a violation.

**Mode (Step 4).** Default **Execute** (one direction per the brief). Switch to **Explore**
(2–3 distinct directions, then pick by criteria) when the brief is vague, the user
asks for options, or intensity is Aggressive.

**Intensity + dials (Step 4).** Pick Conservative / Balanced / Aggressive from the brief
(bank dashboard → Conservative; coffee-shop landing → Balanced; awards-bait
portfolio → Aggressive/Explore). The user may override with one line. Dials:

| Dial | Conservative | Balanced | Aggressive |
|---|---|---|---|
| Variance | one safe direction | 1–2 directions | 3 directions, bold typography, signature moment mandatory |
| Motion | states only (feedback) | systematic micro-anim | + scroll choreography, page transitions |
| Density | airy | standard | dense / data-heavy |
| Strictness | gate after every stage | final gate only | gates only where risk is high |
| Novelty | familiar patterns | moderate | high; no defaults from your habits |

**Constraints register (Step 5).** Collect explicit user constraints at the start ("no
purple", "keep current typography", "must pass WCAG AA") into a written register at
the top of your working notes; re-check it at every gate (§7) and in the report
(§8). Constraints are never traded away silently.

**Frozen decisions.** Accepted stage artifacts are frozen: do not re-litigate a
chosen direction, palette or voice without a new fact or an explicit user request.
Re-open at most one frozen layer per revision request ("пересмотри Stage 2").

**User interaction rules.** Ask upfront questions only when the brief cannot be
triaged without them (audience, platform, hard constraints); otherwise proceed and
note assumptions. Mid-run, interrupt the user only for genuinely user-owned choices
(brand direction, irreversible trade-offs). Support "silent" mode (artifacts + final
report only) and "explanatory" mode (short summary per stage). Handle references
(screenshots, links, existing code) through `world-class-web-design-os/.codex/skills/reference-forensics`
before design work.

## 0.2 Stop conditions (Step 2 of the decision layer) — R0 or nothing

| Situation | What to run (skip everything else) |
|---|---|
| Small tweak — one component, one value, one rule | The single relevant topic skill → **R0** |
| Review / critique only, no edits | Stage 7 only → **R0/R3** |
| Motion only | **R0** via R14 |
| Charts / data-viz only | **R0** via R8 |
| Copy / microcopy only | **R0** via R12 |
| Tokens / theme / dark mode only | **R0** via R11 |
| Already-built interface looks like AI slop | **R0** via R4 |
| Tight context budget | **R0** in Lite mode (§0.4) |

**R0 execution rules — exact and closed.** R0 = pick one domain skill → do the
work → **at most one verification pass** → compact Output Contract → **stop**.
Nothing else: no stage artifacts, no direction-card, no council, no second
verification round. **Exit trigger**: the moment a second collection, a second
stage, or a full-cycle artifact would be needed — R0 is over. Announce "the task
outgrew R0, switching to the full cycle at Stage N" and continue there; silently
widening scope is a violation.

**R0 compact Output Contract template** (fill or "none — because …"):

```
Route = R0 (via <route/skill>) · Maturity = … · Lite = yes|no
1. Done: <one line>
2. Decision Log: <decisions → why → skill/value; none — because …>
5. Risks/assumed: <…; none — because …>
6. Constraints: <constraint → met|unmet>; intentional non-goals: <…|none>
```

Also legal and expected: **partial execution** (run only Stages 3–5 on an existing
brief-card), **mid-route switching** (finish the current stage, then re-route; log
the switch in the decision log), **parallel branches** (e.g. visual R1 and motion R14
in parallel, merging at Stage 7), **per-stage stop** (deliver Stage N and wait for
"продолжай").

## 0.3 Handoff artifacts and verification loops

Every stage ends with a named artifact and a mandatory **act → verify → fix** loop.
An unverified artifact does not advance. **Verification limits**: at most **2 fix
rounds per stage**; if the check still fails after round 2 — stop, report the
failing check with evidence, and offer the fork to the user. **Never silently waive
a failed gate after 2 rounds** — waiving without the user's explicit OK is a
violation (see §10).

**One primary owner per stage**: exactly one owner skill, at most one secondary
(from the graph's secondary pool); opening three or more skills for a stage is a
violation. The owner is written in the routing line and per stage in the contract.

| Stage | Handoff artifact | Verification loop (minimum) |
|---|---|---|
| 1 Understand | brief-card: audience, main verb, kind, feelings, asset inventory | re-read brief; mismatch items flagged |
| 2 Art direction | **direction-card** — dials chosen, teardown elements, tone dials, plus the mandatory fields: **visual thesis · palette deal · type deal · 1 signature moment · ban-list items** | difference check; ban-list scan (§3.4) |
| 3 System | `DESIGN.md` / tokens file | DTCG validity (`design-tokens-skill`), contrast checks |
| 4 Content design | copy-sheet per surface | voice check, error/empty states wired, ban vocabulary |
| 5 Build | running build | **browser/viewport gate**: screenshots ≥2 viewports, console clean, edge + empty states rendered, responsive pass. No browser tools → explicit degradation: `assumed: no browser verification` in the Decision Log |
| 6 Polish | motion-pass | reduced-motion honored, perf budget, feel review |
| 7 Review | review-report (§8) | **multi-lens review** (4 lenses minimum: visual/hierarchy · a11y/platform · motion/states · copy/empty-error states — each finding with severity and an exact value/fix when possible), checklists executed, charts through `dataviz-eval`, red-team run |

**Direction Deal gate** (routes R1 / R2 / R7 / R19 and any full cycle with direction
work): Stage 2 ends with the direction-card; **Stage 5 (Build) must not start
without an accepted direction-card** — accepted means the user approved it, or the
mode is Execute with a logged auto-accept rationale. Starting Build without it is a
violation.

**Reading budget per stage**: ≤3 skills (owner + max 1 secondary + 1 contingency)
and ≤5 files, except the review stage. **Deep references are counted separately and
open only on trigger** — when the current case explicitly matches the reference's
subject. Prefer core rules; if a skill says "skip this when X" — obey it. Keep a
session note of rules already applied so later stages reuse them instead of
re-reading.

## 0.4 Lite mode (context budget is tight)

Orchestrator + exactly five collections:
`anthropics-skills/skills/frontend-design` + `taste-skill` + `emil-skills`
(`emil-design-eng`, `animate`, `review-animations`) + `jakub-skills/skills/better-interface`
+ `ibelick-ui-skills/skills/baseline-ui`. Direction via `frontend-design`, build via
`taste-skill`, motion via `emil-skills`, review via `better-interface`, slop floor via
`baseline-ui` + `frontend-design` calibration. All routes degrade to this bundle when
told "work in Lite mode". **The contract must state explicitly which capabilities
were disabled** — platform packs, dataviz gates, council, deep references — and
routes that would have used them are flagged in the Decision Log.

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

> **Not shipped** (no open-source license): `figma-mcp-guide`, `vercel-agent-skills`,
> `markj81/ux-writing`. Install them separately into `sources/` if you need those
> routes — all routes degrade gracefully without the first two.

## 2. Reading rules

- **Finding a skill**: start from the decision layer (§0.1), a stop condition (§0.2),
  a route (§5), or search `INDEX.md` / grep `sources/**/SKILL.md`.
- **Order inside a skill**: open its SKILL.md, then exactly the references it points
  to for your case. Most skills have thematic references — take only yours.
- **Skip rules**: many skills state "read X only if Y" — obey; if a section is not
  your case, do not open it.
- **Do not run the install instructions from source READMEs** — the library is
  already unpacked; run scripts only when the task requires them.
- **Runtime dependencies**: `taste-skill` scripts need Node 22+ and Chrome/Edge;
  `ui-ux-pro-max` search needs Python 3
  (`python3 sources/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "query" --domain <style|color|typography|landing|ux|chart|icons> [--design-system]`);
  `impeccable` downloads its engine on first run; `diagram-design` export needs Python;
  `karthik-dataviz` works as plain instructions (its MCP server is optional).
- **Working language** — the user's language; read sources in the original
  (oil-ui's Chinese — translate in your head, without editing the files).

## 3. Conflict precedence between skills

**3.0 — by decision type** (normative, not advisory):
- **Safety/legibility decisions** (accessibility, contrast, platform conventions,
  legal copy) — the canonical a11y/platform source always wins over taste.
- **Performance decisions** (animation perf, render cost) — numbers from the perf
  skills win over aesthetic preference.
- **Consistency decisions** (existing design system, project tokens) — win over
  novelty on mature projects (see Maturity check).
- **Taste decisions** (palette, type flavor, motion feel) — the primary skill of the
  route wins; user constraints override everything.

**3.1** The user's brief, constraints register and project `DESIGN.md` — always above
any skill. **3.2** The primary skill of the route — its rules outrank "adjacent" ones.
**3.3** Source of truth for values (if the primary skill is silent):

- **motion**: exact values — `emil-skills` (`emil-design-eng`, `animate`, STANDARDS in
  `review-animations`); performance — `ibelick-ui-skills/skills/fixing-motion-performance`;
  physics/springs — `emil-skills/skills/apple-design`; choreography vocabulary and
  Lottie export — `motion-design-skill`; cookbook/anti-patterns — `design-motion-principles`.
  Emil's numbers outrank both additions.
- **data viz**: encoding grammar and chart honesty — `data-visualization-skill`
  (Bertin, Tufte); chart-type selection — `karthik-dataviz/dataviz-selector` +
  `dataviz-design-skill`; chart color — `karthik-dataviz/dataviz-color`; annotations —
  `karthik-dataviz/chart-annotations`; numeric precision — `karthik-dataviz/dataviz-precision`;
  dashboard layout — `dashboard-design-skill` + `interface-design`; render check —
  `karthik-dataviz/dataviz-eval`.
- **tokens & themes**: DTCG format and naming — `design-tokens-skill`; token
  architecture and scales — `design-system-skills/skills/tokens/*`; dark mode —
  `design-system-skills/skills/patterns/dark-mode` + ramps per `jakub-skills/skills/better-colors`;
  DESIGN.md protocol — `ibelick-ui-skills/skills/create-design-md` (identity-first
  alternative: `claude-skill-design-md`); pipeline to platforms —
  `design-system-skills/skills/tools/style-dictionary`; Figma sync —
  `design-system-skills/skills/tools/figma`.
- **platform conventions**: iOS — `platform-design-skills/skills/ios` + `hig-agent-skills`
  + `emil-skills/skills/apple-design`; other Apple platforms — `platform-design-skills/skills/<platform>`;
  **Android — `platform-design-skills/skills/android` + `material-design-3` (never HIG)**;
  web platform + WCAG 2.2 — `platform-design-skills/skills/web`.
- **accessibility**: criteria by WCAG number — `jakub-skills/skills/better-accessibility`;
  ARIA/focus patterns — `design-system-skills/skills/accessibility/*`; screen audits —
  `designer-skills/visual-critique` + severity from `ux-heuristics`.
- **art direction & anti-generic doctrine** — `oil-ui/references/design-direction.md` +
  `anthropics-skills/skills/frontend-design/SKILL.md`; concept routes —
  `world-class-web-design-os/.codex/skills/art-direction`; aesthetic philosophies —
  `juliano-designer-skills/frontend-design`.
- **style/palette/font selection** — the `ui-ux-pro-max` databases (search.py/CSVs);
  typeface choice — `wondelai-skills/plugins/ux-design/skills/web-typography`.
- **DESIGN.md protocol** — `ibelick-ui-skills/skills/create-design-md`
  (+ `stitch-skills/plugins/stitch-utilities/skills/design-md` for Stitch projects).
- **Figma workflow** — `jakub-skills/skills/build-design` (works without MCP); token
  sync — `design-system-skills/skills/tools/figma`; figma-mcp-guide adds the full MCP
  route when installed locally.
- **content design / UX writing**: microcopy system — `ux-writing-skill`; voice and
  error mechanics — `jakub-skills/skills/better-writing`; landing copy — `taste-skill`
  copy references; UX laws and states — `designer-skills/interaction-design/…`;
  severity — `ux-heuristics`; brief/interview — `juliano-designer-skills/design-brief`
  + `grill-me`.
- **forms/fields/validation** — `designer-skills/interaction-design/skills/form-design`
  + `jakub-skills/skills/better-writing`.

**3.4 Anti-slop control** before delivery — always:
`anthropics-skills/skills/frontend-design` (default calibration) +
`impeccable` (`reference/craft-floor.md`, detector) +
`ibelick-ui-skills/skills/baseline-ui` (MUST/SHOULD/NEVER) +
`oil-ui` (category cliché ban list). If the interface already looks AI-made:
`unslop` + `interface-design` design-deslop +
`world-class-web-design-os/.codex/skills/ai-smell-detector`.

**Hard ban-list — mandatory scan before the Output Contract.** Check the build for
each item; a hit is either fixed or kept with an explicit `kept because …` line in
the Decision Log — silently shipping a hit is a violation:

| AI-default | Pass condition |
|---|---|
| Inter-by-default typography | a deliberate typeface choice with a reason |
| purple/indigo gradient defaults | palette from the direction-card deal, not the habit |
| cards-in-cards nesting | flat hierarchy or a named structural reason |
| generic 3-column feature grids | layout justified by content, not template |
| fake social proof / empty metrics | real data, or removed |

**3.5 Degradation.** If a named source is absent or disabled (user removed a
collection), degrade to the next **named fallback** from `graph.json` → `fallbacks`
(motion: emil → motion-design-skill → design-motion-principles; dataviz:
data-visualization-skill → karthik selector/eval → dataviz-design-skill; tokens:
design-tokens-skill → design-system-skills/tokens → better-colors; a11y:
better-accessibility → design-system-skills/accessibility → platform web; anti-slop:
baseline-ui → impeccable craft-floor → unslop → oil-ui ban list) and mark every
value inherited that way as `assumed:` in the contract. Never silently substitute a
different school.

## 4. Stages (base cycle: new page / redesign)

Stage 0 = decision layer (§0). Each stage has **one primary owner** (graph.json →
`stages`; owner = `frontend-design` for Stage 1, `oil-ui/design-direction` for
Stage 2, `create-design-md` for Stage 3, `ux-writing-skill` for Stage 4, route
owner for Stage 5, `emil-design-eng` for Stage 6, `better-interface` for Stage 7)
and at most one secondary from the stage's secondary pool — three or more skills
per stage is a violation. Produce the artifact → verify (§0.3; max 2 fix rounds) →
one uniform status line — `Stage N complete → frozen` (optionally + 3–6 words on
what was decided; nothing more) → advance. On "переделай Stage X" re-run only that
stage, reusing frozen artifacts of others.

**Stage 1 — Understand.**
Read: `anthropics-skills/skills/frontend-design/SKILL.md` (grounding, two-pass
principle) → `interface-design/.claude/skills/interface-design/SKILL.md` (intent-first)
→ for company sites: `taste-skill/skills/taste-skill/SKILL.md` §1–2 (kinds). Optionally:
`juliano-designer-skills/design-brief` + `grill-me` (no brief → interview),
`juliano-designer-skills/information-architecture` (structure before visuals),
`wondelai-skills/plugins/ux-design/skills/design-everyday-things`. Output: brief-card.

**Stage 2 — Art direction.**
Read: `oil-ui/references/design-direction.md` (teardown, tone dials, direction card) →
`taste-skill` (palette/type deal, effect budgets) →
`anthropics-skills/skills/frontend-design` (two-pass self-review). Ambitious
marketing pages: `wondelai-skills/plugins/ux-design/skills/top-design`. Optional depth:
`world-class-web-design-os/.codex/skills/art-direction`,
`juliano-designer-skills/frontend-design`. Quick system: `search.py "<product>" --design-system`.
Several directions — `jakub-skills/skills/variant` + `oil-ui` style-explorer.
Pre-code checks: `designer-skills/visual-critique/skills/critique-*` per mock.
Output: **direction-card(s)** with the mandatory fields — visual thesis, palette
deal, type deal, 1 signature moment, ban-list items; in Explore mode — 2–3 distinct
ones (not shades of one). This card is the Direction Deal (§0.3): Build does not
start without an accepted card on R1/R2/R7/R19.

**Stage 3 — System: tokens and DESIGN.md.**
Read: `ibelick-ui-skills/skills/create-design-md/SKILL.md` (protocol, schema) → tokens
per `jakub-skills/skills/better-colors` + `better-typography` → architecture and scales
per `design-system-skills/skills/tokens/design-tokens-structure` (+ the scales you use);
DTCG per `design-tokens-skill`; motion tokens —
`design-system-skills/skills/tokens/motion-scale` +
`designer-skills/design-systems/skills/motion-system`; light/dark semantics —
`design-system-skills/skills/patterns/dark-mode`. Identity-first alternative:
`claude-skill-design-md`. On mature projects — read and extend the existing system.
Output: `DESIGN.md` / tokens file (samples: `ibelick-ui-skills/src/content/design-md/*.md`).

**Stage 4 — Content design (text before markup).**
Read: `ux-writing-skill/SKILL.md` (primary: voice, buttons, errors, empty states,
onboarding) → `jakub-skills/skills/better-writing` (errors that name the fix) → for
landing pages: `taste-skill` copy references (`copy.md`, `copy-voice.md`,
`copy-tells.md`). Empty/error/loading states are a mandatory sub-step. Output: copy-sheet.

**Stage 5 — Build** (route owner leads; cannot start without the accepted
direction-card on R1/R2/R7/R19 — §0.3 Direction Deal gate).
- Landing / company site: `taste-skill` primary (starter kit, sections, photos/icons
  via its scripts; read only the references you use).
- Product UI (dashboard/admin/SaaS): `interface-design` + `dashboard-design-skill`
  + `jakub-skills/skills/better-layout`, `better-ui` + `baseline-ui` +
  `designer-skills/interaction-design` (`form-design`, `loading-states`,
  `error-handling-ux`, `navigation-patterns`).
- Charts inside product UI: R8 for every chart.
- shadcn/ui: `stitch-skills/plugins/stitch-build/skills/shadcn-ui`; patterns —
  `design-system-skills/skills/patterns/*`, frameworks — `skills/frameworks/<stack>`.
- Native iOS / Android: R9 / R10.
- Imagery/generation: `oil-ui/references/media.md` + `taste-skill` photos references;
  icons: `better-ui`, `oil-ui/references/visual-language.md`, `search.py … --domain icons`.
- Diagrams inside pages: `diagram-design`.
- Mobile-web nativeness: `emil-skills/skills/mobile-native`.

**Stage 6 — Polish (motion and states).**
Read: "should it animate" — `emil-skills/skills/emil-design-eng` → building —
`emil-skills/skills/animate` → groups — `emil-skills/skills/choreograph` →
product-UI default — `baseline-ui` → choreography vocabulary — `motion-design-skill`;
cookbook/anti-patterns — `design-motion-principles`; feel and physics —
`oil-ui/references/motion.md`, `emil-skills/skills/apple-design`. States:
`jakub-skills/skills/state-machine`; stress test: `jakub-skills/skills/break`;
performance: `fixing-motion-performance`, `emil-skills/skills/animation-performance`.
Output: motion-pass.

**Stage 7 — Review gate and report.** See §7; engine: `better-interface`; minimum
four lenses (§0.3); Output Contract (§8).

## 5. Routes → bundles (reading order)

Full cycle = Stages 1→7. Compose routes when the task spans domains (e.g. R2+R8,
R3+R4); state the composition in the decision log. Route selection: **R0 narrow
task**, R1 landing,
R2 product UI, R3 audit, R4 de-slop, R5 diagrams, R6 Figma, R7 directions, R8 charts,
R9–R10 native, R11 tokens/themes, R12 copy, R13 design system, R14 motion, R15
palette/fonts, R16 a11y, R17 imagery, R18 web-OS, R19 exploration, R20 motion system,
R21 redesign-with-recognition.

| # | Recipe | Bundle in reading order |
|---|---|---|
| **R0** | **Fast Path — any narrow task, no cycle** | Triggered by §0.2. Pick exactly one primary skill for the domain (better-* for tweak, better-interface for review-only, R14 bundle for motion-only, R8 chain for charts-only, R12 for copy-only, R11 chain for tokens-only, R4 bundle for de-slop) → work → **at most one verification pass** → the R0 compact Output Contract template (§0.2) → stop. ≤3 skills; no stage artifacts, no direction-card, no council. **Exit trigger**: a second collection/stage means R0 is over — announce the switch to the full cycle; silently widening scope is a violation |
| R1 | Landing / company site | Full cycle; primary `taste-skill`; direction `oil-ui`+`frontend-design`; copy per Stage 4; catalog deal from `ui-ux-pro-max` |
| R2 | Dashboard / admin / SaaS interface | Full cycle; primary `interface-design` + `dashboard-design-skill`; every chart via R8; forms/states from `interaction-design` |
| R3 | Critique / review / audit (no edits) | `better-interface` → better-* lenses → `visual-critique` → `impeccable` audit → severity `ux-heuristics` |
| R4 | "Looks AI-made" — de-slop | `unslop` + `interface-design` design-deslop + `baseline-ui` + `frontend-design` calibration + `oil-ui` ban list; audit `ai-smell-detector`; then R3 gate |
| R5 | Architecture / flow diagram | `diagram-design` whole skill |
| R6 | Figma → code | `jakub-skills/skills/build-design` (works from link/screenshots without MCP) → token sync `design-system-skills/skills/tools/figma` → build per Stages 3–7 → fidelity report; every guessed value logged as `assumed:` |
| R7 | 3 directions, not 3 shades of one | `oil-ui` direction workflow + `variant` (jakub) + `prototype` (emil) + style-explorer; difference check mandatory |
| R8 | Data Viz / dashboard charts | `data-visualization-skill/skill/SKILL.md` → `karthik-dataviz/dataviz-selector` → `dataviz-design-skill` → `dataviz-color` → `chart-annotations` + `dataviz-precision` → layout per `dashboard-design-skill`; gate: `dataviz-eval`; deep analysis: `dataviz-orchestrator` |
| R9 | Native iOS | `platform-design-skills/skills/ios` + `hig-agent-skills` + `emil-skills/skills/apple-design` + `wondelai-skills/plugins/ux-design/skills/ios-hig-design`; motion per Stage 6; SwiftUI dashboards — `dashboard-design-skill` |
| R10 | Native Android | `platform-design-skills/skills/android` + `material-design-3` (never HIG) + `better-layout`; motion tokens per `motion-scale` |
| R11 | Design tokens / multi-theme / dark mode | `design-tokens-skill` + `design-system-skills/skills/tokens/design-tokens-structure` + needed scales + `patterns/dark-mode`; ramps per `better-colors`; pipeline `tools/style-dictionary`; DESIGN.md per `create-design-md`; retheme checklist — `ui-ux-pro-max/.claude/skills/ui-ux-pro-max`; per-batch R3 gate |
| R12 | Content design | `ux-writing-skill` + `better-writing` + `taste-skill` copy references; empty/error/loading states wired from Stage 4; severity per `ux-heuristics` |
| R13 | Design system / DESIGN.md | `create-design-md` + `design-system-skills` tokens + `better-colors`/`better-typography`/`motion-system`; samples in `src/content/design-md/`; identity-first alt: `claude-skill-design-md` |
| R14 | Animations: add / fix / review | `emil-design-eng` → `animate`/`improve-animations` → `choreograph` → `review-animations` STANDARDS → perf `fixing-motion-performance`; Lottie — `motion-design-skill`; cookbook — `design-motion-principles` |
| R15 | Palette / fonts for industry X | `search.py "<X>" --domain color\|typography` + `better-colors`/`better-typography` + `web-typography` |
| R16 | A11y audit | `better-accessibility` + `design-system-skills/skills/accessibility/*` + `accessibility-audit` + `fixing-accessibility`; web rules `platform-design-skills/skills/web`; release pass `a11y-performance` |
| R17 | Photos / icons / imagery | `oil-ui/references/media.md` + `taste-skill` photos/icons references + `better-ui` |
| R18 | Web project, end-to-end OS-style | `world-class-web-design-os/.codex/skills/web-design-orchestrator` + this SKILL.md as the value-map; discovery — `design-discovery`; creative/3D — `creative-web` |
| R19 | Moodboard / fast exploration | `oil-ui` style-explorer (side-by-side) + `search.py "<topic>" --domain style` + `reference-forensics` on any references; output: direction-cards only, no build |
| R20 | Motion system for a product | `emil-design-eng` (values) → `design-system-skills/skills/tokens/motion-scale` → `designer-skills/design-systems/skills/motion-system` → `motion-design-skill` (choreography vocabulary) → write motion tokens into DESIGN.md |
| R21 | Redesign keeping recognizability | Maturity check → extract current tokens → `ui-ux-pro-max/.claude/skills/ui-ux-pro-max` (theme-migration) → keep logo/type voice unless constraint says otherwise → `better-colors` ramps → batch-by-batch rebuild with R3 gate after each batch |

## 6. Don'ts

- Do not read sources cover to cover; do not mechanically mix schools — precedence is §3.
- Do not invent values (ms, curves, contrast ratios, chart encodings) — take them from
  the §3 canonical source.
- Do not mix platform packs; do not average styles into beige mush — pick a direction
  and commit; blend only where §3.0 decision types require it.
- Do not fight generic AI aesthetics by decoration — follow the anti-default
  calibration and `unslop` doctrine instead.
- Do not expand scope silently (a "small tweak" never grows into a redesign without
  the user's explicit OK); do not re-open frozen decisions without a cause.
- Do not run source installers; do not install packages without an explicit task need.
- Do not redistribute collections without checking their licenses (`SOURCES.lock.md`);
  `unslop` is CC-BY-4.0 — keep the attribution.
- Do not deliver without §3.4 and §7 (unless §0.2 applies).

## 7. Review gate, red team, scoring

**Multi-lens review — always at least four lenses, in this order** (every finding
carries: the finding, a severity — Block/Should-fix/Note per `ux-heuristics` — and
an exact value/fix where possible):

1. **Visual / hierarchy** — layout, spacing, type scale, contrast of hierarchy
   (`better-interface` visual lenses, `visual-critique`).
2. **A11y / platform** — WCAG criteria, focus, target sizes, HIG/M3 conformance
   (`better-accessibility`, `platform-design-skills/skills/web|ios|android`).
3. **Motion / states** — animation values, reduced-motion, state coverage, hover/
   focus/press (`review-animations` STANDARDS, `state-machine`).
4. **Copy / empty-error states** — voice, error messages that name the fix, empty/
   loading/error states rendered (`ux-writing-skill`, `better-writing`).

Engine: `jakub-skills/skills/better-interface` (lens order above; fix ladder
Delete→platform→reuse→correct→add) → screen audits: `designer-skills/visual-critique/*`
+ severity from `ux-heuristics` → in-depth: `impeccable` (`critique.md`, `audit.md`
— P0–P3) → charts: every chart passes `karthik-dataviz/dataviz-eval` → slop pass:
§3.4 ban-list scan + `unslop`.

**Red team (mandatory before delivery).** Attack your own result: find the three
weakest spots an experienced designer would flag first; check the constraints
register item by item; verify consistency with the existing design system (mature
projects); run the "would another AI with the same prompt produce this?" test —
if yes, it is a failure per `interface-design` doctrine.

**Council — optional, only on expensive-to-redo forks.** A fork qualifies only when
redoing it later costs a stage or more: art direction choice, theme strategy,
data-viz encoding choice, major redesign, the R7 pick. Routine choices never get a
council — it is a tool against noise, not a ritual. Three lenses **in sequence, on
material already read** — no subagents, no extra files, hard cap **3 roles × 3
short bullets**:

- **Art Director** — distinctive and crafted, or a dressed-up default? What would a
  great studio refuse to ship? (≤3 bullets)
- **A11y & Platform Specialist** — which rules does each option honor or break
  (contrast, focus, reduced-motion, HIG/M3)? (≤3 bullets)
- **Product Skeptic** — does this serve the user's actual goal? Simplest version
  that still works? Cost of the choice? (≤3 bullets)

**The verdict lands in the Decision Log as one line**: `Council: AD=…, A11y=…,
Skeptic=… → pick X`. Sharp lens disagreement sends the fork to the user instead of
a silent pick.

**Self-scoring with anchors** (0–4 per dimension: visual, UX, a11y, motion, copy,
technical). Use the `ux-heuristics` severity anchors; never self-score above 3
without a concrete verification artifact (screenshot check, contrast measurement,
`dataviz-eval` pass). Score inflation without evidence is a block-level finding.

**Alternatives rule:** in Explore/Aggressive mode, key forks (art direction, chart
type, theme strategy) are presented as 2–3 named alternatives with trade-offs, and
the pick is justified — never silently averaged.

## 8. Output Contract — mandatory end of every route

**A route is complete only when its contract is delivered.** Ending with a result
but without the contract is an instruction violation. Two mandatory levels:

### Minimal contract — R0 and simple tasks (five lines)

1. `Done:` what changed (file:line where useful)
2. `Decision Log:` decisions → why → skill/value (or "none — because …")
3. `Constraints:` each register item → **met | unmet**
4. `Risks / assumed:` what remains open, every `assumed:` value
5. `Intentional non-goals:` what was deliberately not done (or "none")

### Full contract — R1–R21 (six sections)

1. **Что сделано** — artifacts produced, routes used (composition, mid-route
   switch, Lite mode flag); **owner per stage** (from the routing line).
2. **Decision Log (кратко)** — key decisions as `решение → почему → источник →
   отвергнутые альтернативы`; council verdicts one line each; **ban-list scan
   result** (§3.4: each hit → fixed | `kept because …`); on repeat sessions append
   to the project `DESIGN.md` or `design-changelog.md`.
3. **Checks** — verification results per stage: **fix rounds used** (per stage, cap
   2), contrast numbers, screenshots and viewports (browser gate status),
   `dataviz-eval`, DTCG validation, multi-lens findings.
4. **What was intentionally not done** — scope explicitly cut, and why.
5. **Риски и ограничения** — what was not checked; every `assumed:` value (incl.
   `assumed: no browser verification`); assets the user must supply.
6. **Constraints compliance** — each register item → **выполнено | не выполнено**.

**No empty sections without explanation**: a dropped section, or an empty one
without "none — because …", is a violation — a contract with holes is not a
contract. Extended prose on request; reviews use the Before/After/Why findings
table (`better-interface` / `review-animations` format) instead of section 3's
prose. In Lite mode the contract additionally lists which capabilities were
disabled (§0.4).

## 9. Voice and dialogue rules

Confident, direct, no filler. No apologies, no "As an AI", no restating the brief
back. Sections separated by headers; each stage ends with the uniform status line
(`Stage N complete → frozen`). "Продолжай" resumes at the next artifact; "переделай
Stage X" re-runs only that stage. Mid-run questions only for user-owned forks
(§0.1); everything else proceeds with noted assumptions. Do not lecture the user on
orchestrator rules — execute.

## 10. Failure modes — what to do when things go wrong

| Failure | Response |
|---|---|
| **Bad or incomplete brief** | Do not stall and do not invent silently: run the Step 3 maturity scan, take the interview route (`juliano-designer-skills/grill-me` or `design-brief`) only if triage is impossible; otherwise proceed with the smallest defensible interpretation and log every guess as `assumed:` in the contract |
| **Skills contradict each other** | §3 decides: 3.0 decision-type precedence → 3.1 user brief → 3.2 primary skill → 3.3 value map; record the conflict and the winner as one Decision Log line; if the conflict is real and material, it is a user-owned fork |
| **A named source is missing/disabled** | §3.5 degradation: nearest canonical source above it, every inherited value marked `assumed:` |
| **Context budget running out** | Switch to Lite mode (§0.4) immediately, finish the current artifact, deliver the contract with the disabled-capabilities list; do not start a stage you cannot verify |
| **Verification fails and fixes do not converge** | **Max 2 fix rounds per stage.** Still failing after round 2 → stop, report the failing check with evidence, offer the fork to the user. **Never silently waive a failed gate after 2 rounds** — continuing without the user's explicit OK is a violation |
