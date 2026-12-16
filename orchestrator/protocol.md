# Reference protocol · Design Master 3.5

Read one numbered section as needed. Paths are relative to the repository root. Start in `SKILL.md`. Budgeted reading is independent of Lite mode.

## 0. Decision Layer — Five-Step Gate

Respect `/plan` and review-only boundaries before any execution step. Keep named protected objects unchanged during builds. When motion is excluded, substitute the static stage 6 owner and `static-state-pass` from the graph. Still verify state visibility and reduced motion.

Keep the original brief available. Apply each scope to its named section or device, and verify both affected and unaffected states. For a migration, remove the old dependency only where requested. If the result is `triage`, resolve the conflict or missing intent before starting work. Use `why` for ambiguous choices and `tools --project` with the brief for optional suggestions. Confirm actual tool access in the client. Use an explicit probe only when needed during authorized execution. Discovery alone cannot verify a project. With MCP, use dm_focus and dm_read. Send a known digest only for a page you still have.

**Answer all five lines and emit the routing line BEFORE opening any file in `sources/`:**

1. **Design surface?** No → do not use this library; work normally. Yes → 2.
2. **Fast Path?** Narrow single-domain task (§2) → **R0**. Multi-stage task → full cycle.
3. **Maturity?** `greenfield` · `existing` · `ds-present` (on `ds-present`, consistency outranks novelty; new values require a proven gap).
4. **Mode + Intensity + Confidence?** `Execute|Explore` · `Conservative|Balanced|Aggressive` · `high|medium|low`.
5. **Constraints?** Write explicit user constraints into a register; re-check at every gate and in the contract.

**Mandatory routing line (write to working log before reading any source):**
```text
Route = R# (+composition) · Owner = <primary skill> · Mode = Execute|Explore · Intensity = C|B|A · Dials = variance/motion/density/strictness/novelty · Maturity = greenfield|existing|ds-present · Confidence = high|medium|low
```

- **Confidence rule:** `high` → proceed. `medium` → proceed with explicit `assumed:` list. `low` → **never guess silently**; ask 1–3 targeted questions (only user-owned choices) or log explicit assumptions if user is unavailable.
- **`graph.json` authority:** `graph.json` is the single machine-readable source for `route → owner/support`, `stage → owner/secondary_pool/artifact`, rules, and fallback chains. If prose and `graph.json` disagree, **`graph.json` wins**.

---

## 1. Iron Rules (violation = broken instruction)

1. **Read only what `graph.json` names for your Route and Stage.** Progressive disclosure: core rules first; deep references only on explicit trigger.
2. **Never invent canonical values** (durations, curves, contrast ratios, chart encodings) — read them from §3.
3. **User brief, constraints register, and project `DESIGN.md` outrank every skill.**
4. **Bounded verification:** every stage runs `act → verify → fix` with **max 2 fix rounds**. Still failing after round 2 → stop, report evidence, offer the fork. **Never silently waive a failed gate.**
5. **Platform isolation:** never mix Material rules on iOS or Apple HIG on Android.
6. **No silent scope growth:** if an R0 task needs a second collection or full-cycle stage, stop and announce the switch.
7. **Execute, don't lecture:** never explain orchestrator rules to the user unless asked; work in the user's language.
8. **Strict skill concurrency:** on multi-stage routes (R1/R2/R18/R21), open **1 primary owner + at most 1 secondary per stage** (≤2 concurrent skills, ≤5 files). On single-domain pipeline routes (R3/R4/R8/R11/R14/R16), open support skills **sequentially, one per micro-step**.

---

## 2. R0 Fast Path (narrow tasks — closed rules)

Use R0 only if one owner can complete and verify the whole task. Candidates include single-component/value tweak (`better-*`), review-only (`R3`), motion-only (`R14`), charts-only (`R8`), copy-only (`R12`), tokens-only (`R11`), de-slop-only (`R4`), or another narrow fix. Lite reduces the reading budget independently of route. If a chart needs a separate evaluator, use R8.

**Closed execution:** pick 1 domain owner (`graph.json → routes.R0.domain_skills`) → execute → **at most 1 verification pass** → emit the 5-line Minimal Contract (§6) → **stop**. No stage artifacts, no direction-card, no Council.

**Exit trigger:** the moment a second collection, a second stage, or a full-cycle artifact is needed, announce *"Task outgrew R0 — switching to full cycle at Stage N"* and continue there.

---

## 3. Conflict Precedence, Canonical Sources & Anti-Slop

**3.0 Precedence by decision type (normative):**
`Safety / a11y / platform` > `Performance numbers` > `Existing DS consistency` > `Taste (route owner)` — and **user brief + constraints + project `DESIGN.md` outrank all**.

**3.1 Canonical sources of truth** (when the route owner is silent):

| Domain | Canonical source (`sources/…`) |
|---|---|
| Motion values / physics / perf | `emil-skills/skills/emil-design-eng`, `animate`, `review-animations`, `apple-design`; perf: `ibelick-ui-skills/skills/fixing-motion-performance`; Lottie: `motion-design-skill` |
| Data visualization | Grammar: `data-visualization-skill/skill/SKILL.md` (Bertin/Tufte); pipeline: `karthik-dataviz/{dataviz-selector,dataviz-color,chart-annotations,dataviz-precision,dataviz-eval}/claude`; layout: `dashboard-design-skill` |
| Tokens & themes | DTCG: `design-tokens-skill/SKILL.md`; scales/dark-mode: `design-system-skills/skills/{tokens,patterns/dark-mode}`; `DESIGN.md`: `ibelick-ui-skills/skills/create-design-md` |
| Platforms | iOS: `platform-design-skills/skills/ios` + `hig-agent-skills`; Android: `platform-design-skills/skills/android` + `material-design-3`; Web/WCAG: `platform-design-skills/skills/web` |
| Accessibility | `jakub-skills/skills/better-accessibility` + `design-system-skills/skills/accessibility/*` |
| Art direction | `oil-ui/references/design-direction.md` + `anthropics-skills/skills/frontend-design/SKILL.md` |
| Palettes / fonts catalog | `ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py` + `jakub-skills/skills/{better-colors,better-typography}` |
| Content / UX writing | `ux-writing-skill/SKILL.md` + `jakub-skills/skills/better-writing` |

**3.2 Hard Ban-List Scan (mandatory before Output Contract):**
Every hit must be fixed or logged as `kept because …` in the Decision Log — never shipped silently:
- **Inter-by-default typography** → deliberate typeface with rationale.
- **Purple/indigo gradient defaults** → palette from direction-card deal.
- **Cards-in-cards nesting** → flat hierarchy or named structural reason.
- **Generic 3-column feature grids** → layout justified by content.
- **Fake social proof / empty metrics** → real data or removed.

Anti-slop pass: `ibelick-ui-skills/skills/baseline-ui` + `impeccable/.claude/skills/impeccable/reference/craft-floor.md` + `anthropics-skills/skills/frontend-design`. For already-built AI slop: `unslop/skills/unslop` + `interface-design/.claude/commands/design-deslop.md` + `world-class-web-design-os/.codex/skills/ai-smell-detector`.

**3.3 Specificity test:** before building, tie the main composition to one real product fact and test the longest real copy at phone width. Use the field guide for alternate compositions, 3D shot lists and motion interruptions. A brand-specified font or color is a valid logged exception.

**3.4 Degradation:** if a source is missing/disabled, follow `graph.json → fallbacks` and tag every inherited value as `assumed:` in the contract.

---

## 4. Stages (Full Cycle 1 → 7)

Each stage has **one primary owner** (`graph.json → stages`). Produce artifact → verify (max 2 fix rounds) → emit `Stage N complete → frozen` → advance. Detailed reading lists live in `orchestrator/stages-playbook.md`.

| Stage | Owner (`graph.json`) | Handoff artifact | Verification gate (minimum) |
|---|---|---|---|
| 1 Understand | `anthropics-skills/skills/frontend-design` | `brief-card` | Re-read brief; flag mismatches |
| 2 Art direction | `oil-ui/references/design-direction` | `direction-card` (**visual thesis, palette deal, type deal, 1 signature moment, ban-list items**) | Difference check; ban-list scan |
| 3 System | `ibelick-ui-skills/skills/create-design-md` | `DESIGN.md` / tokens | DTCG validity; contrast checks |
| 4 Content | `ux-writing-skill/SKILL.md` | `copy-sheet` | Voice check; empty/error/loading states wired |
| 5 Build | Route owner (`graph.json → routes`) | Running build | **Browser gate:** ≥2 viewports, clean console, edge+empty rendered (no browser → `assumed: no browser verification`) |
| 6 Polish | `emil-skills/skills/emil-design-eng` | `motion-pass` | `prefers-reduced-motion`, perf budget, state coverage |
| 7 Review | `jakub-skills/skills/better-interface` | `review-report` (§6) | **4-lens review** (visual · a11y/platform · motion/states · copy/empty-error) + red-team + `dataviz-eval` |

- **Direction Deal Gate:** on R1 / R2 / R7 / R18 / R19 / R21, **Stage 5 (Build) must not start without an accepted `direction-card`** (user-approved, or Execute mode with logged auto-accept rationale).
- **Partial / iterative control:** `"continue"` resumes next stage; `"redo Stage X"` re-runs only Stage X reusing frozen artifacts.

---

## 5. Routes Index (canonical definitions in `graph.json`)

Compose routes when a task spans domains (e.g., `R2+R8`, `R3+R4`) and log the composition.

| Route | Task | Primary owner (`sources/…`) | Cycle |
|---|---|---|---|
| **R0** | Narrow tweak / single-domain fast path | Per `graph.json → routes.R0.domain_skills` | Fast path |
| **R1** | Landing / company site | `taste-skill/skills/taste-skill` | Full 1–7 |
| **R2** | Dashboard / admin / SaaS UI | `interface-design/.claude/skills/interface-design` | Full 1–7 |
| **R3** | Critique / review / audit (no edits) | `jakub-skills/skills/better-interface` | Pipeline |
| **R4** | De-slop ("looks AI-made") | `unslop/skills/unslop` | Pipeline |
| **R5** | Architecture / flow diagram | `diagram-design/skills/diagram-design` | Single |
| **R6** | Figma → code | `jakub-skills/skills/build-design` | Pipeline |
| **R7** | 3 distinct directions (Explore) | `oil-ui/references/design-direction.md` | Direction |
| **R8** | Data viz / dashboard charts | `data-visualization-skill/skill/SKILL.md` | Pipeline |
| **R9** | Native iOS | `platform-design-skills/skills/ios` | Platform |
| **R10** | Native Android (Material 3) | `platform-design-skills/skills/android` | Platform |
| **R11** | Design tokens / multi-theme / dark mode | `design-tokens-skill/SKILL.md` | Pipeline |
| **R12** | Content design / UX writing | `ux-writing-skill/SKILL.md` | Pipeline |
| **R13** | Design system / `DESIGN.md` | `ibelick-ui-skills/skills/create-design-md` | Pipeline |
| **R14** | Animations: add / fix / review | `emil-skills/skills/emil-design-eng` | Pipeline |
| **R15** | Palette / fonts for industry X | `ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py` | Pipeline |
| **R16** | Accessibility (WCAG 2.2) audit | `jakub-skills/skills/better-accessibility` | Pipeline |
| **R17** | Photos / icons / imagery | `oil-ui/references/media.md` | Pipeline |
| **R18** | Web project end-to-end (OS-style) | `world-class-web-design-os/.codex/skills/web-design-orchestrator` | Full 1–7 |
| **R19** | Moodboard / fast exploration | `oil-ui/references/design-direction.md` | Direction |
| **R20** | Motion system for a product | `emil-skills/skills/emil-design-eng` | Pipeline |
| **R21** | Redesign keeping recognizability | `ui-ux-pro-max/.claude/skills/ui-ux-pro-max` | Full 1–7 |
| **R22** | Forms and validation | `designer-skills/interaction-design/skills/form-design` | Pipeline |
| **R23** | Checkout and cart | `designer-skills/interaction-design/skills/feedback-patterns` | Pipeline |
| **R24** | Search and filters | `designer-skills/interaction-design/skills/search-ux` | Pipeline |
| **R25** | First-run onboarding | `designer-skills/interaction-design/skills/onboarding-design` | Pipeline |
| **R26** | Conversational UI | `designer-skills/interaction-design/skills/conversational-ux` | Pipeline |
| **R27** | Navigation and wayfinding | `designer-skills/interaction-design/skills/navigation-patterns` | Pipeline |
| **R28** | Responsive recomposition | `world-class-web-design-os/.codex/skills/responsive-recomposition` | Pipeline |
| **R29** | Localization and RTL | `designer-skills/design-systems/skills/localization-design` | Pipeline |
| **R30** | Data tables and bulk actions | `karthik-dataviz/karthik-table-style/claude` | Pipeline |
| **R31** | Editorial typography | `designer-skills/ui-design/skills/readable-measure` | Pipeline |
| **R32** | Interactive 3D product scenes | `world-class-web-design-os/.codex/skills/creative-web` | Pipeline |
| **R33** | Visual regression | `world-class-web-design-os/.codex/skills/visual-qa` | Pipeline |
| **R34** | Web performance and Core Web Vitals | `web-quality-skills/skills/core-web-vitals` | Pipeline |

For R22–R34 deliver the graph artifact and exercise the three checks. For a composition, work through specialists sequentially within the stage budget. Report untested behavior explicitly. Use `tools/compare.html` for matched captures on R33.

---

## 6. Output Contract (mandatory end of every route)

Every route ends with its contract. Dropped sections or unexplained blanks are violations (write `none — because …` when empty). Translate section labels to the user's language if needed, keeping the exact structure.

### Minimal Contract (R0 — routing header + 5 lines)
```text
Route = R0 (via <route/skill>) · Owner = <skill> · Maturity = <…> · Lite = yes|no
1. Done: <what changed, file:line where useful>
2. Decision Log: <decision → why → skill/value | none — because …>
3. Constraints: <each constraint → met | unmet | none — because …>
4. Risks / assumed: <open risks, every assumed: value | none — because …>
5. Intentional non-goals: <scope deliberately skipped | none>
```

### Full Contract (R1–R34 — 6 sections)
1. **Done** — artifacts produced, route/composition, Lite flag, **owner per stage**.
2. **Decision Log (brief)** — `decision → why → source → rejected alternatives`; Council one-liners; **ban-list scan result** (§3.2: fixed or `kept because …`).
3. **Checks** — **fix rounds used per stage** (cap 2), applicable contrast numbers, browser gate status (≥2 viewports for web builds), chart evaluation for charts, token validation for tokens, 4-lens review findings (or Before/After/Why table for R3).
4. **Intentional non-goals** — scope explicitly cut and why.
5. **Risks & assumptions** — unchecked areas, every `assumed:` value (incl. `assumed: no browser verification`), user-supplied assets needed.
6. **Constraints compliance** — every constraints-register item → **met | unmet**.

---

## 7. Failure Modes

| Failure | Required response |
|---|---|
| **Incomplete/vague brief** | Run Step 3 maturity scan; use `juliano-designer-skills/grill-me` or `design-brief` only if triage is impossible; else proceed with smallest defensible scope and log `assumed:`. |
| **Contradicting skills** | Apply §3.0 precedence; log conflict + winner in Decision Log; escalate to user only if material and user-owned. |
| **Missing/disabled source** | Follow `graph.json → fallbacks`; mark every inherited value `assumed:`. |
| **Context running low** | Use section reads and summarize frozen decisions. Switch to Lite only on request and disclose disabled capabilities. |
| **Verification fails after 2 fix rounds** | **Stop.** Report failing check with measured evidence and offer the fork to the user. Never silently waive. |
