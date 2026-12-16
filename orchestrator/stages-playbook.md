# Stages Playbook & Don'ts

Lazy reference module for `SKILL.md` §4. Open the relevant stage section only
when executing a full-cycle route (R1, R2, R18, R21). Respect Iron Rule 8:
**1 primary owner + at most 1 secondary per stage** (≤2 concurrent skills, ≤5 files).

## Stage 1 — Understand (`brief-card`)
- **Owner:** `sources/anthropics-skills/skills/frontend-design/SKILL.md` (grounding, two-pass principle).
- **Secondary (pick ≤1):**
  - Product/SaaS: `sources/interface-design/.claude/skills/interface-design/SKILL.md` (intent-first).
  - Company site: `sources/taste-skill/skills/taste-skill/SKILL.md` (§1–2 kinds).
  - Missing brief / IA: `sources/juliano-designer-skills/design-brief` or `grill-me` or `information-architecture`.
  - Classic UX grounding: `sources/wondelai-skills/plugins/ux-design/skills/design-everyday-things`.
- **Output:** `brief-card` (audience, main verb, kind, feelings, asset inventory).

## Stage 2 — Art Direction (`direction-card`)
- **Owner:** `sources/oil-ui/references/design-direction.md` (benchmark teardown, tone dials, direction card).
- **Secondary (pick ≤1):**
  - Palette/type deal & effect budgets: `sources/taste-skill/skills/taste-skill/SKILL.md`.
  - Anti-default calibration: `sources/anthropics-skills/skills/frontend-design/SKILL.md`.
  - Ambitious marketing: `sources/wondelai-skills/plugins/ux-design/skills/top-design`.
  - Concept depth: `sources/world-class-web-design-os/.codex/skills/art-direction` or `sources/juliano-designer-skills/frontend-design`.
  - Multiple directions (Explore / R7): `sources/jakub-skills/skills/variant`.
- **Optional lookup:** `search.py "<product>" --design-system`.
- **Mandatory `direction-card` fields:** `visual thesis` · `palette deal` · `type deal` · `1 signature moment` · `ban-list items`. In Explore mode, produce 2–3 genuinely distinct directions (not shades of one).

## Stage 3 — System: Tokens & `DESIGN.md`
- **Owner:** `sources/ibelick-ui-skills/skills/create-design-md/SKILL.md` (protocol & schema; samples in `sources/ibelick-ui-skills/src/content/design-md/`).
- **Secondary (pick ≤1 per sub-need):**
  - Color/type ramps: `sources/jakub-skills/skills/better-colors` or `better-typography`.
  - Token architecture/scales: `sources/design-system-skills/skills/tokens/design-tokens-structure` (or `motion-scale`, `patterns/dark-mode`).
  - DTCG format/validation: `sources/design-tokens-skill/SKILL.md`.
  - Identity-first alternative: `sources/claude-skill-design-md/SKILL.md`.
- **Mature projects (`ds-present`):** read and extend the existing system; new values only with a proven gap.

## Stage 4 — Content Design (`copy-sheet`)
- **Owner:** `sources/ux-writing-skill/SKILL.md` (voice, buttons, errors, empty states, onboarding).
- **Secondary (pick ≤1):**
  - Actionable errors: `sources/jakub-skills/skills/better-writing`.
  - Landing copy: `sources/taste-skill/skills/taste-skill` copy references (`copy.md`, `copy-voice.md`, `copy-tells.md`).
- **Mandatory sub-step:** wire empty, error, and loading states before markup.

## Stage 5 — Build (`build`)
- **Prerequisite:** accepted `direction-card` on R1 / R2 / R7 / R18 / R19 / R21.
- **Owner:** route owner from `graph.json → routes`.
  - R1 Landing: `sources/taste-skill/skills/taste-skill`.
  - R2 Product UI: `sources/interface-design/.claude/skills/interface-design` (secondary: `sources/dashboard-design-skill/skills/dashboard-design`, or `jakub-skills/skills/{better-layout,better-ui}`, `ibelick-ui-skills/skills/baseline-ui`, `designer-skills/interaction-design`).
  - Charts inside UI: invoke **R8** sequentially for each chart.
  - shadcn/ui: `sources/stitch-skills/plugins/stitch-build/skills/shadcn-ui`.
  - Diagrams inside pages: `sources/diagram-design/skills/diagram-design`.
  - Mobile-web feel: `sources/emil-skills/skills/mobile-native`.
- **Gate:** browser verification (≥2 viewports, clean console, edge + empty states rendered) or explicit `assumed: no browser verification`.

## Stage 6 — Polish (`motion-pass`)

When motion is excluded, use `static-state-pass` instead. Read the state-machine owner from graph.json. Verify focus, pressed, disabled, busy and error states without transitions. Check reduced motion and skip the animation work below.

- **Owner:** `sources/emil-skills/skills/emil-design-eng/SKILL.md` ("should it animate" + exact values).
- **Secondary (pick ≤1):**
  - Implementation: `sources/emil-skills/skills/animate` or `choreograph`.
  - State machines / stress test: `sources/jakub-skills/skills/state-machine` or `break`.
  - Performance: `sources/ibelick-ui-skills/skills/fixing-motion-performance`.
  - Lottie / emotional choreography: `sources/motion-design-skill/skills/motion-design`.
  - Cookbook / anti-checklist: `sources/design-motion-principles/skills/design-motion-principles`.
  - Feel / Apple physics: `sources/oil-ui/references/motion.md` or `sources/emil-skills/skills/apple-design`.

## Stage 7 — Review Gate (`review-report`)
See `orchestrator/review-and-council.md`.

---

## Don'ts

- Do not read sources cover to cover; do not mechanically mix schools — follow `SKILL.md` §3.
- Do not invent canonical values (ms, curves, contrast ratios, chart encodings).
- Do not mix platform packs (Material on iOS / HIG on Android); do not average styles into beige mush.
- Do not fight generic AI aesthetics with extra decoration — follow anti-default calibration and `unslop`.
- Do not expand scope silently or re-open frozen decisions without cause.
- Do not run upstream source installers or install packages without an explicit task need.
- Do not redistribute collections without preserving upstream licenses (`unslop` is CC-BY-4.0 — keep attribution).
- Do not deliver without the ban-list scan (`SKILL.md` §3.2), Stage 7 review gate, and Output Contract (`SKILL.md` §6).
