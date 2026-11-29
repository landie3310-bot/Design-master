---
name: design-master-full
description: >-
  Orchestrator over the full design-skill library (13 collections, ~270 original skills,
  kept verbatim). Use it for ANY web/UI design task — building or redesigning landing
  pages, marketing sites, dashboards, SaaS apps; reviewing, critiquing, auditing or
  de-slopping an interface; art direction and design exploration; colors, typography,
  layout, motion decisions; diagrams; Figma-to-code; design systems (DESIGN.md);
  accessibility review; interface copy; imagery and icons. This SKILL.md routes the task
  to the right original skills stage by stage and tells you which to read, in what
  order, and what each is for. See INDEX.md for the full inventory.
metadata:
  version: 1.0.0
  license: mixed — per-source licenses, see INDEX.md and sources/*/LICENSE*
---

# Design Master — Full · Library Orchestrator

In front of you is a library of **13 collections (~270 original skills, 439 SKILL.md
files including per-tool mirror builds)**. You do not read it cover to cover — you are
the **conductor**: for a given task you pick a route, open 1–3 primary skills, read them
in the order they themselves define, and bring in supporting skills as needed. This file
is the map and the rules; the full inventory is `INDEX.md`.

Two iron rules:
1. **Read only what is routed.** After this file you open the SKILL.md of the chosen
   skill, then exactly the files it points to for your case. Never read collections
   back to back and never load "everything about design".
2. **The originals outrank your habits.** These skills contain proven values
   (durations, curves, contrast ratios, budgets) — take them from there, not from memory.

## 1. Source map

All paths are relative to this skill's root (`sources/<name>/…`).

| Source | Skills live in | Count | What it is strong at | Language / license |
|---|---|---|---|---|
| `anthropics-skills` | `skills/<name>/` | 20 | frontend-design (anti-default calibration, two-pass planning), canvas-design, brand-guidelines, theme-factory | EN, Apache-2.0 |
| `ui-ux-pro-max` | `.claude/skills/<name>/` | 7 | BM25 search over databases: 80 UI styles, 194 palettes, 74 font pairings, 34 landing patterns, 141 UX rules; design-system generator | EN, MIT |
| `taste-skill` | `skills/taste-skill/` | 1 | full site-building cycle: kinds, dealing palettes/type, headless-Chrome checks + finish gate | EN, MIT |
| `impeccable` | `.claude/skills/impeccable/` | 1 (47 reference playbooks) | 24 commands: shape/bolder/quieter/critique/audit/polish/harden/…; AI-slop detector; PRODUCT.md/DESIGN.md | EN, Apache-2.0 |
| `diagram-design` | `skills/diagram-design/` | 1 | slop-free diagrams: 52 types, budgets, 6 connector rules, import/export | EN, MIT |
| `emil-skills` | `skills/<name>/` | 20 | motion canon: exact values, review standards, choreography, Apple physics | EN, MIT |
| `stitch-skills` | `plugins/<plugin>/skills/<name>/` | 16 | Stitch MCP: generate-design, design-md, enhance-prompt, taste-design, shadcn-ui, stitch-loop | EN, Apache-2.0 |
| `interface-design` | `.claude/skills/interface-design/` + `.claude/commands/` | 1+2 | craft for dashboards/SaaS: intent-first, review with the "Linear/Apple" bar, design-deslop | EN, MIT |
| `jakub-skills` | `skills/<name>/` | 16 | better-colors/typography/layout/motion/accessibility/ui/writing (exact values) + better-interface review engine | EN, MIT |
| `ibelick-ui-skills` | `skills/<name>/` | 12 | baseline-ui (anti-slop baseline), create-design-md (DESIGN.md protocol), improve-ui (evidence gate), canvas tools; 18 real DESIGN.md files in `src/content/design-md/` | EN, MIT |
| `designer-skills` | `<plugin>/skills/<name>/` | 111 | 9 plugins across the design cycle: ui-design, interaction-design, design-systems, visual-critique, research/strategy/ops | EN, MIT |
| `wondelai-skills` | `plugins/<plugin>/skills/<name>/` | ~66 | skills distilled from books: top-design, web-typography, refactoring-ui, ux-heuristics, microinteractions, design-everyday-things, ios-hig | EN, MIT* |
| `oil-ui` | `SKILL.md` at root + `references/*.md` | 2 | art direction: benchmark teardown, tone dials, vague-word translation, direction card, difference check; reviewer subagent | ZH/EN, MIT |

\* The `wondelai-skills` texts are book paraphrases (authors named inside each skill).
The primary content language of `oil-ui` is Chinese.

> **Not shipped in this public distribution** (no open-source license):
> `figma-mcp-guide` (Figma MCP workflow) and `vercel-agent-skills` (WIG checklist,
> React best practices). Install them separately into `sources/` if you need those
> routes — see the README "Not included" section. All routes below degrade gracefully
> without them.

## 2. Reading rules

- **Finding a skill**: start from a route in §4 or a recipe in §5; if unsure, search
  `INDEX.md` (the full inventory with paths and descriptions) or grep `sources/**/SKILL.md`.
- **Order inside a skill**: open its SKILL.md, then exactly the references it points to
  for your case. Most skills have thematic references — take only yours.
- **Do not run the install instructions from source READMEs** (npm/npx/plugin commands) —
  the library is already unpacked; run scripts only when the task requires them (see below).
- **Runtime dependencies**: `taste-skill` scripts need Node 22+ and Chrome/Edge;
  `ui-ux-pro-max` search needs Python 3 (`python3 sources/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "query" --domain <style|color|typography|landing|ux|chart|icons> [--design-system]`);
  `impeccable` downloads its engine on first run; `diagram-design` export needs Python.
- **Working language** — the user's language; read the sources in the original
  (oil-ui's Chinese — translate in your head, without editing the files).

## 3. Conflict precedence between skills

1. **The user's brief and the project's `DESIGN.md`** — always above any skill.
2. **The primary skill of the mode** (recipe from §5) — its rules outrank "adjacent" ones.
3. **Source of truth for values** (if the primary skill is silent):
   - motion: values — `emil-skills` (`emil-design-eng`, `animate`, the STANDARDS in
     `review-animations`); performance — `ibelick-ui-skills/skills/fixing-motion-performance`;
     physics/springs — `emil-skills/skills/apple-design`;
   - accessibility: criteria by WCAG number — `jakub-skills/skills/better-accessibility`;
     screen-level audit — `designer-skills/visual-critique` skills + severity from
     `wondelai-skills/plugins/ux-design/skills/ux-heuristics`;
   - diagrams — `diagram-design`;
   - art direction and anti-generic doctrine — `oil-ui/references/design-direction.md` +
     `anthropics-skills/skills/frontend-design/SKILL.md`;
   - style/palette/font selection — the `ui-ux-pro-max` databases (search.py / CSVs) +
     its catalog data;
   - DESIGN.md protocol — `ibelick-ui-skills/skills/create-design-md`
     (+ `stitch-skills/plugins/stitch-utilities/skills/design-md` for Stitch projects);
   - Figma workflow — `jakub-skills/skills/build-design` (works without MCP); the
     figma-mcp-guide skills, if installed locally, add the full MCP route.
   - platform conventions — `emil-skills/skills/apple-design`,
     `wondelai-skills/plugins/ux-design/skills/ios-hig-design`;
   - UX laws and states — `designer-skills/interaction-design/…`,
     `designer-skills/ui-design/…`; review severity —
     `wondelai-skills/plugins/ux-design/skills/ux-heuristics`;
   - forms/fields/validation — `designer-skills/interaction-design/skills/form-design`
     + `jakub-skills/skills/better-writing`.
4. **Anti-slop control** before delivery — always:
   `anthropics-skills/skills/frontend-design` (default calibration) +
   `impeccable` (`reference/craft-floor.md`, detector) +
   `ibelick-ui-skills/skills/baseline-ui` (MUST/SHOULD/NEVER) +
   `oil-ui` (category cliché ban list).

## 4. Stages (base cycle: new page / redesign)

**Stage 0 — Triage.** Determine the task type → §5 (recipe). If the task is a small
tweak, perform it per the rules of the relevant topic skill without the whole cycle.

**Stage 1 — Understand.**
Read: `anthropics-skills/skills/frontend-design/SKILL.md` (grounding in the subject
matter, two-pass principle) → `interface-design/.claude/skills/interface-design/SKILL.md`
(intent-first: who the person is, what verb, what it should feel like; domain
exploration — 5+ concepts, signature, 3 rejected defaults) → for company sites:
`taste-skill/skills/taste-skill/SKILL.md` §1–2 (kind classification:
software/gaming/tech/product/service/place; real material vs stand-in). Optionally:
`designer-skills/ux-strategy/skills/design-brief` (if there is no brief),
`wondelai-skills/plugins/ux-design/skills/design-everyday-things` (affordance/signifier
thinking), `plugins/product-innovation/skills/design-sprint` (if process-level research
is needed). Write down: audience, the main verb, kind, feelings (translated from vague
words), the inventory of real assets.

**Stage 2 — Art direction.**
Read: `oil-ui/references/design-direction.md` (benchmark teardown into 6–10 elements,
5 tone dials, vague-word translation table, direction card, difference check) →
`taste-skill` (dealing palettes/type pairing for the trade; effect budgets per kind) →
`anthropics-skills/skills/frontend-design` (two-pass self-review against defaults,
"spend boldness in one place"). For ambitious marketing pages:
`wondelai-skills/plugins/ux-design/skills/top-design` (signature moment first, seven
pillars, 0–10 scoring). A quick system from the databases:
`search.py "<product>" --design-system`. If the user asks for several directions —
`jakub-skills/skills/variant` (3 variants on one axis) + `oil-ui` style-explorer
(side-by-side comparison) + `emil-skills/skills/prototype`. Pre-code checks of
directions: `designer-skills/visual-critique/skills/critique-*` per mock.

**Stage 3 — System: tokens and DESIGN.md.**
Read: `ibelick-ui-skills/skills/create-design-md/SKILL.md` (protocol, schema,
evidence) → fix tokens per the rules of `jakub-skills/skills/better-colors`
(ramps/roles/contrast) and `jakub-skills/skills/better-typography` (scale, exact
values) → `designer-skills/design-systems/skills/motion-system` (motion tokens) →
write `DESIGN.md`. For large projects: master + page overrides
(`ui-ux-pro-max/.claude/skills/design-system`). Real DESIGN.md samples:
`ibelick-ui-skills/src/content/design-md/*.md` (Vercel, Clerk, Atlassian…).

**Stage 4 — Copy (text before markup).**
Read: `anthropics-skills/skills/frontend-design` (the writing section: words are design
content) → `jakub-skills/skills/better-writing` (voice, errors that name the fix, empty
states) → for landing pages: `taste-skill/skills/taste-skill/references/copy.md`,
`copy-voice.md`, `copy-tells.md` (fact sheet, voice, ~60–80 words per screen, ban
vocabulary) → `designer-skills/designer-toolkit/skills/ux-writing`. Locale/format rules —
the `ux-heuristics` checklist + platform conventions.

**Stage 5 — Build.**
- Landing / company site: `taste-skill` is the primary skill (starter kit, sections,
  photos/icons via its scripts; read its references for the families you use: `layout-v4`,
  `sections`, `photos`, `icons`, `cards`, `motion`, `backgrounds`, `effects-usage`).
- Product UI (dashboard/admin/SaaS): `interface-design` (primary) +
  `jakub-skills/skills/better-layout`, `better-ui` + `ibelick-ui-skills/skills/baseline-ui`
  + `designer-skills/interaction-design/skills/form-design`, `loading-states`,
  `error-handling-ux`, `navigation-patterns`.
- shadcn/ui components: `stitch-skills/plugins/stitch-build/skills/shadcn-ui`.
- React/Next code quality: rely on the project's conventions; the review engine
  (`better-interface`) covers structure. If vercel-agent-skills is installed locally
  (not part of this public distribution), `react-best-practices` applies.
- Imagery/generation: `oil-ui/references/media.md` (prompt order, bitmap vs code) +
  `taste-skill/skills/taste-skill/references/photos.md`; icons:
  `jakub-skills/skills/better-ui` (icons), `oil-ui/references/visual-language.md`
  (choosing a library by mood), search: `search.py … --domain icons`.
- Diagrams inside pages: `diagram-design`.
- Mobile-web nativeness: `emil-skills/skills/mobile-native`; native iOS/Android:
  `wondelai-skills/plugins/ux-design/skills/ios-hig-design`, `emil-skills/skills/apple-design`.

**Stage 6 — Polish (motion and states).**
Read: the "should it animate" decision — `emil-skills/skills/emil-design-eng`
(frequency table) → building — `emil-skills/skills/animate` (order, exact values) →
groups — `emil-skills/skills/choreograph` → product-UI default —
`ibelick-ui-skills/skills/baseline-ui` (no animation without a request) → the feel and
choreography of the Chinese school — `oil-ui/references/motion.md`,
`oil-ui/skills/oil-motion-effect/SKILL.md` → physics — `apple-design`. All component
states: `jakub-skills/skills/state-machine`; stress test: `jakub-skills/skills/break`;
motion perf: `ibelick-ui-skills/skills/fixing-motion-performance`,
`emil-skills/skills/animation-performance`.

**Stage 7 — Review gate and report.**
Engine: `jakub-skills/skills/better-interface` (lens order: a11y → layout → writing →
typography → colors → UI → motion; 13 block-on-sight triggers; fix ladder
Delete→platform→reuse→correct→add) → lenses per better-* file → screen audits:
`designer-skills/visual-critique/*` + severity from `ux-heuristics` →
in-depth critique: `impeccable` (`reference/critique.md` + `critique-rubric.md`,
`audit.md` — P0–P3) → for diffs/PRs: `jakub-skills/skills/interface-review` +
the impeccable hook mode; for the verdict — the Before/After/Why format from
`emil-skills/skills/review-animations`. Screenshot checks: for static pages — the
`taste-skill` scripts (`consistency.mjs`, `gate.mjs`); in projects with impeccable —
`scripts/impeccable shot`. Report: findings with `file:line`, severity (Block/
Should-fix/Note or 0–4 from `ux-heuristics`), what was not checked, assumed facts,
stand-in assets. Final slop pass: §3.4 (anti-slop control) + for "looks AI-made":
`interface-design/.claude/commands/design-deslop.md`.

## 5. Recipes → bundles (reading order)

| Recipe | Bundle in reading order |
|---|---|
| "Build a landing / company site" | Stages 1→7; primary `taste-skill`, direction via `oil-ui`+`frontend-design`, catalog dealing from `ui-ux-pro-max` |
| "Dashboard / admin / SaaS interface" | Stages 1→7; primary `interface-design` + `better-*` + `baseline-ui` + forms from `interaction-design` |
| "Critique / review / audit" (no edits) | `better-interface` → better-* lenses → `visual-critique` audits → `impeccable` critique/audit → `ux-heuristics` (severity) |
| "Looks like AI-made slop, fix it" | `interface-design` design-deslop + `baseline-ui` + `frontend-design` calibration + the `oil-ui` ban list; then the review gate |
| "Architecture/flow diagram" | `diagram-design` (the whole skill, incl. the style-guide gate and render-and-look) |
| "Implement a design from Figma" | `jakub-skills/skills/build-design` (works from a Figma link or screenshots, using the project's tokens) → build per stages 3–7 → fidelity report. Optional: install figma-mcp-guide skills locally for the full MCP workflow (see README) |
| "3 different directions, not 3 shades of one" | `oil-ui` direction workflow + `variant` (jakub) + `prototype` (emil) + style-explorer comparison; the difference check is mandatory |
| "Design system / DESIGN.md" | `create-design-md` (ibelick) + `better-colors`/`better-typography`/`motion-system` + samples in `src/content/design-md/`; for Stitch — `design-md`/`taste-design` |
| "Animations: add/fix/review" | `emil-design-eng` → `animate`/`improve-animations` → `choreograph` → `review-animations` STANDARDS → perf from `fixing-motion-performance` |
| "Palette/fonts for industry X" | `search.py "<X>" --domain color\|typography` (ui-ux-pro-max) + `better-colors`/`better-typography` (application rules) + `web-typography` (wondelai) for typeface choice |
| "Retheme an existing app" | `ui-ux-pro-max/.claude/skills/ui-ux-pro-max` (theme-migration checklist) + `better-colors` + `baseline-ui` + the review gate after each batch |
| "A11y audit" | `better-accessibility` (criteria) + `designer-skills/design-systems/skills/accessibility-audit` + `fixing-accessibility` (ibelick, minimal fixes) + keyboard/SR walks |
| "Photos/icons/imagery for a page" | `oil-ui/references/media.md` + `taste-skill/skills/taste-skill/references/photos.md`, `icons.md` + `better-ui` (icons) |
| "Native iOS/Android app" | `ios-hig-design` + `apple-design` + `animate-expo` (emil) |

## 6. Don'ts

- Do not read sources cover to cover and do not mechanically mix rules from different
  skills — follow the precedence in §3.
- Do not invent values (ms, curves, contrast ratios) — take them from the canonical
  source on the §3 map.
- Do not run source installers and do not install packages without an explicit task need.
- Do not redistribute collections without checking their licenses (see README → Licensing);
- Do not deliver without the anti-slop control in §3.4 and the review gate of stage 7.

## 7. Task report

At the end: what was built; which direction was chosen and why (2–3 lines); which skills
were read (paths); check results (contrast, screenshots, checklists); what could not be
checked; assumed facts; which assets the user must supply. Format — as in
`better-interface` / `review-animations` (a findings table with Before/After/Why for
reviews).
