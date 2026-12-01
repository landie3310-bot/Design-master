# ROADMAP — living priority document

This file is the working backlog, not an archive: **it is re-prioritized at every
release**, and each released item is moved into its area table with the version that
shipped it. Statuses:
✅ shipped earlier · 🆕 shipped in v2.1/v2.2 · 🔜 backlog · 🧪 experiment · ❌ deliberate no.

## How this file is used

1. Before each release: pick the next 3–5 items from the priority table below,
   implement, move their rows to the area tables with the version tag.
2. New ideas land in the priority table first (P0/P1/P2), never directly in an area.
3. Nothing leaves the file silently: rejected items stay with ❌ and a reason.

## Live priority backlog for v2.3 (short list; everything else waits below)

| P | Item | Area | Why |
|---|---|---|---|
| P0 | CI: run `verify-references` on every push | 10 | catches route rot early; tiny workflow |
| P0 | ORCHESTRATOR-CHANGELOG.md — behavior diffs per version | 9 | users upgrade mid-session |
| P1 | Machine-readable skill graph (`graph.json`) | 1 | enables lite builds + profiles |
| P1 | Test-brief regression set (10 briefs + expected routes/artifacts) | 10 | guards behavior changes |
| P1 | Auto-detect user-installed skills, prefer over bundled | 7 | high practical value |
| P2 | Profile install scripts | 10 | automates documented profiles |

Parking lot (not scheduled): design-master-lite repo (needs the graph), CONTRIBUTING.md, SOURCES.lock auto-refresh, full subagent Design Council, community routes, freshness ratings, local usage counters.

## v2.3.0 (this release)

- **Decision Layer compressed to an executable five-line checklist** + mandatory
  routing line (`Route = R# · Mode · Dials · Maturity`) written before any read;
  details demoted to reference (§0.1).
- **R0 hardened**: exact closed rules (max one verification pass + compact contract,
  nothing else), explicit exit trigger with an announcement duty, and a dedicated
  five-line compact contract template (§0.2).
- **Output Contract split into Minimal (R0) and Full (R1–R21)** with new mandatory
  sections: Decision Log (brief), Constraints compliance (met/unmet), "What was
  intentionally not done"; empty sections without "none — because …" are a violation.
- **Council made optional and noise-proof**: strict trigger list (art direction,
  theme strategy, dataviz encoding, major redesign, R7 pick), cap 3×3, verdict is
  one Decision Log line, routine forks never get it.
- **Mature projects made imperative**: DS present → new values only with a proven
  gap; consistency outranks novelty as a rule, breaking it without an explicit user
  request is a violation.
- **Iron rule 7**: do not explain orchestrator rules unless asked; uniform status
  `Stage N complete → frozen`; Lite mode must list disabled capabilities; new §10
  Failure modes (bad brief / contradicting skills / missing source / context out /
  non-converging verification).

## v2.2.0

- **R0 Fast Path is first-class** (§0.2 Step 2 + §5 table): execution rules,
  scope-signal backpressure, compact Output Contract mandatory.
- **Decision Layer restructured** into five numbered steps at the very top, with an
  explicit "nothing opens until Step 5" gate.
- **Iron rules** replace MUST FOLLOW with violation framing («открыл не тот скил —
  нарушил инструкцию»).
- **Output Contract** (§8) — mandatory end of every route; compact form for R0;
  empty sections must be explicit.
- **Lightweight Council** for expensive-to-redo forks (§7): Art Director / A11y &
  Platform Specialist / Product Skeptic, ≤9 bullets, on already-read material,
  verdicts recorded in the Decision Log.
- ROADMAP converted into a living priority document (this section).

## v2.1.0
The orchestrator stays compact by design: this file is the memory of everything else.

## 1. Orchestrator architecture

| Item | Status |
|---|---|
| Hard decision layer at the start | 🆕 v2.3 — executable five-line checklist + mandatory routing line before any read; details as reference |
| Maturity check (greenfield / existing product / design system present) | 🆕 §0.1 |
| Mandatory verification loops (act → verify → fix) per stage | 🆕 §0.3 table |
| R0 Fast Path | 🆕 v2.3 — hardened: closed rules, explicit exit trigger with announcement, dedicated compact contract template |
| Mid-route switching | 🆕 §0.2 + logged in Decision Log |
| Parallel branches (visual + motion) | 🆕 §0.2, merge at Stage 7 |
| Explicit handoff artifacts | 🆕 §0.3 (brief-card → direction-card → DESIGN.md → copy-sheet → build → motion-pass → review-report) |
| Stop conditions on every stage | 🆕 per-stage stop + "переделай Stage X" |
| Conservative / Balanced / Aggressive | 🆕 §0.1 intensity |
| Explore vs Execute | 🆕 §0.1 mode |
| Partial execution (only Stage 3–5) | 🆕 §0.2 |
| Freeze accepted decisions | 🆕 §0.1 frozen decisions |
| Normative (not advisory) conflict priorities | 🆕 §3.0 by decision type |
| Conflict resolution per decision type (taste / a11y / performance / consistency) | 🆕 §3.0 |
| Dials (Variance, Motion, Density, Strictness, Novelty) | 🆕 §0.1 table |
| Auto-pick of dials from the brief + manual override | 🆕 §0.1 |
| Meta-router "is the orchestrator needed at all" | 🆕 §0.1 |
| Skill graph instead of a flat list | ◐ partially — route→primary map in INDEX.md; 🔜 machine-readable graph file |
| Temporarily disabling whole collections | 🆕 §3.5 degradation rules |

## 2. Quality and result control

| Item | Status |
|---|---|
| Anti-slop pass at the end of every route | ✅ v2.0 §3.4 |
| Multi-dimensional scoring (visual/UX/a11y/motion/copy/technical) | 🆕 §7 (0–4 anchors) |
| Calibrated self-assessment (no score inflation) | 🆕 §7 (evidence rule: >3 requires an artifact) |
| Pre-delivery checklist | 🆕 §0.3 verification table + §8 checks |
| Red-team mode | 🆕 §7 |
| Before/After in the report | ✅ v2.0 (review format) + 🆕 §8 checks |
| 2–3 alternatives at key forks | 🆕 §7 alternatives rule (Explore/Aggressive) |
| Ban on averaging styles | 🆕 §6 |
| Hard rules against generic AI aesthetics | ✅ v2.0 (§3.4 + unslop + ai-smell-detector) |
| Consistency check against an existing design system | 🆕 §0.1 maturity + §7 red team |
| Real accessibility checks (not just mentioning) | 🆕 §0.3 gates (contrast, focus, reduced-motion) + R16 |
| Responsive behavior checks | 🆕 §0.3 Stage 5 (≥2 viewports) |
| Edge cases and empty states | ✅ v2.0 Stage 4/5 + interaction-design pack |
| Explain key design decisions | 🆕 §8 Decision Log |

## 3. Context and efficiency

| Item | Status |
|---|---|
| Aggressive selective reading | ✅ v1/v2.0 §0–2 |
| Lazy loading | ✅ v2.0 |
| Limits on files/skills per stage | 🆕 §0.3 reading budget |
| Prefer short core rules over deep references | 🆕 §0.3 + §2 skip rules |
| Lite mode inside the full orchestrator | ✅ v2.0 §0.4 |
| Caching of applied rules within a session | 🆕 §0.3 session note |
| Explicit "skip this if…" guidance | 🆕 §2 |
| Core rules vs deep reference split | ◐ per-skill structure (sources differ); 🆕 routing rule |

## 4. Routes and coverage

| Item | Status |
|---|---|
| Dashboard route | ✅ R2 |
| Marketing landing route | ✅ R1 |
| Design system route | ✅ R13 |
| Data-viz-heavy route | ✅ R8 |
| Native iOS / Android with HIG/Material priority | ✅ R9/R10 |
| "Fix AI-slop" route | ✅ R4 |
| DESIGN.md / tokens from scratch | ✅ R11/R13 |
| A11y audit route | ✅ R16 |
| UX-writing / microcopy route | ✅ R12 |
| Motion system route | 🆕 R20 |
| Redesign keeping recognizability | 🆕 R21 |
| Fast moodboard / exploration route | 🆕 R19 |
| Route composition (R2+R8, R3+R4…) | 🆕 §5 preamble |

## 5. User interaction

| Item | Status |
|---|---|
| Ask preferences up front (only when needed) | 🆕 §0.1 user interaction rules |
| Constraints from the user ("no purple", "keep typography") | 🆕 §0.1 constraints register |
| Intermediate questions only when genuinely needed | 🆕 §0.1 + §9 |
| Silent vs explanatory mode | 🆕 §0.1 + §9 |
| "Redo Stage X" at any moment | 🆕 §4 + §9 |
| References (screenshots, links, existing code) | 🆕 §0.1 via `reference-forensics` |
| A place where accepted decisions live | 🆕 §8 Decision Log / DESIGN.md |

## 6. Output and reporting

| Item | Status |
|---|---|
| Standardized final report → **Output Contract** | 🆕 v2.3 — two mandatory levels: Minimal (R0, five lines) and Full (R1–R21) with Decision Log / Constraints compliance / "intentionally not done"; empty sections only with "none — because …" |
| Sections: done / key decisions / improvements / risks | 🆕 §8 |
| Visual hierarchy of the answer | 🆕 §8 + §9 |
| Short report + extended on request | 🆕 §8 |
| Design decision log | 🆕 §8 (§2) |
| Design CHANGELOG across sessions | ◐ decision-log append (§8); 🔜 dedicated format |

## 7. Integration with external skills and tools

| Item | Status |
|---|---|
| Smarter use of skills the user already has installed | 🔜 (auto-detect `.claude/skills`, `.agents/skills` and prefer them) |
| Attaching external collections without breaking the orchestrator | ◐ manual via SOURCES.lock.md; 🔜 auto-refresh suggestion |
| Figma / screenshots / browser tools when available | 🆕 routed (visual-qa, webapp-testing, taste-skill gates) |
| Stack hooks (shadcn, Tailwind, SwiftUI) | ◐ partial (stitch shadcn, dashboard SwiftUI, frameworks pack); 🔜 explicit hook table |
| Narrow specialist skills as sub-processes | 🔜 (agents can delegate; document patterns) |

## 8. Reliability

| Item | Status |
|---|---|
| Protect constraints from being forgotten | 🆕 register re-checked at every gate |
| Scope-creep protection | 🆕 §6 |
| Bad/incomplete brief handling | 🆕 §0.1 (interview route: grill-me/design-brief) + assumptions logged |
| Strongly contradicting skills | 🆕 §3.0 decision-type precedence + §3.5 degradation |
| Fallback when a skill is missing | 🆕 §3.5 (`assumed:` marking) |
| Orchestrator behavior versioning | ✅ `metadata.version` + release notes; 🔜 ORCHESTRATOR-CHANGELOG.md (P0 in the priority table) |

## 9. Documentation and DX

| Item | Status |
|---|---|
| Short TL;DR at the top of SKILL.md | 🆕 |
| Good/bad prompt examples | 🆕 README.md |
| "Which route when" table | ✅ v2.0 README |
| Pipeline diagram | ✅ v2.0 README |
| Common agent mistakes and how to avoid them | 🆕 §6 Don'ts + §7 red team |
| Orchestrator changelog | 🔜 (release notes serve for now) |
| Install recommendations (full / lite / profiles) | 🆕 README "Profiles" |

## 10. Ecosystem

| Item | Status |
|---|---|
| Real design-master-lite repository | 🔜 (for now: Lite mode + spot install) |
| Profile builds (web / product / motion / dataviz / native) | 🔜 (spot install from INDEX covers the need; scripts later) |
| Rating/freshness system for incoming collections | 🔜 |
| Automated broken-link and staleness check | ◐ scripts/verify-references (manual); 🔜 CI on push |
| CONTRIBUTING.md with hard quality criteria | 🔜 |
| Test briefs + expected results (regression set) | 🔜 |
| Community routes | 🔜 |
| Usage metrics badges | ❌ no telemetry by design (privacy); local counters possible later |

## 11. Advanced / experimental

| Item | Status |
|---|---|
| Design Council (Art Director / A11y / Product / Skeptic) | ◐ v2.3 — optional, strict trigger list (expensive forks only), cap 3×3, one-line verdict in Decision Log; 🧪 full subagent council stays in the parking lot |
| Generate several variants + pick by criteria | ✅ Explore mode + R7 |
| In-session learning (remember user's good decisions) | 🧪 via Decision Log + DESIGN.md carry-over |
| Strict Brand vs Exploratory | 🆕 dials (Strictness × Variance) |
| Design tokens as first-class citizens at every stage | 🆕 Stage 3 mandatory output + R11/R20 |
| Auto-propose SOURCES.lock refresh on newer upstreams | 🔜 |
| Heuristic quality metrics on output | 🧪 self-scoring with anchors (§7) is the first step |

## 12. Small things with big perceived quality

| Item | Status |
|---|---|
| Unified confident voice, no filler | 🆕 §9 |
| Ban on parasite phrases and apologies | 🆕 §9 |
| Explicit stage statuses | 🆕 §4 + §9 |
| Visual separation of stages | 🆕 §8 + §9 |
| Short summaries after major stages | 🆕 §4 |
| "Continue" / "redo this stage" without repeating context | 🆕 §4 + §9 |
