# ROADMAP — living priority document

[200-item implementation tracker (RU)](docs/plan-200.md) · [Studio lab on main](docs/lab.md)

This file is the working backlog, not an archive: **it is re-prioritized at every
release**, and each released item is moved into its area table with the version that
shipped it. Statuses:
✅ shipped earlier · 🆕 shipped in v2.1/v2.2 · 🔜 backlog · 🧪 experiment · ❌ deliberate no.

## How this file is used

1. Before each release: pick the next 3–5 items from the priority table below,
   implement, move their rows to the area tables with the version tag.
2. New ideas land in the priority table first (P0/P1/P2), never directly in an area.
3. Nothing leaves the file silently: rejected items stay with ❌ and a reason.

## Shipped in v3.1

- [Section-based reading, one-entry setup and measurable routing overhead](docs/context.md).
- GSAP, Three.js and Web Quality references, R34, axe and Lighthouse report readers.

## Shipped in v3.0

The [planner and quality toolkit](docs/toolkit.md) add local routing evaluation in two languages, 12 specialist workflows and a visual comparison viewer. Cross-model evaluation remains open. See [100 changes](docs/changes-v3.md).

## Shipped in v3.2

Negation-aware routing, state captures, evidence verification, a paired benchmark harness and full source pins. Independent model runs and human ratings remain outstanding.

## Shipped in v3.3

Plan and review boundaries, static polish, product-page routing, startup measurements and paired interaction checks. Real independent agent runs with human raters remain open.

## Shipped in v3.4

[Scoped briefs and local diagnostics](docs/release-3.4.md) cover protected files, device and section rules, conflict reporting, project inspection and advisory tool selection. CI validates both guides. Live MCP connections remain separate work.

## Shipped in v3.5

[Local MCP, conditional reads and browser checks](docs/mcp.md) are available on demand. The [brief comparison tool](docs/brief-eval.md) scores supplied observations across two or three models. Collecting independent runs and verifying evidence remain open.

## Shipped in v3.6

[Lite and source reporting](docs/toolkit.md#lite-archive-and-source-maintenance) ship from the same commit as Full. The release archive avoids maintaining a second repository. The upstream report offers review links without modifying source pins. Planner tests cover B1–B12. Real model observations are still outstanding.

## Shipped in v3.7

[Pixel verification](docs/verification.md), [trace consistency checks](docs/brief-eval.md), route contribution checks and [upstream review with optional metadata](docs/sources-3.7.md). Independent model evaluations remain open.

## Shipped in v3.8

[Pixel maps and batch comparison](docs/verification.md#screenshot-diffs) support visual regression work. [Collection and reporting](docs/brief-eval.md#collect-and-report) prepare reviewed model observations for publication. Independent runs still require actual model sessions.

## Shipped in v3.9

[Multi-step checks](docs/verification.md#multi-step-flows) now work in browser capture, strict review, visual comparisons and blind paired benchmarks. The offline demo provides reproducible interaction evidence. Independent model evaluations remain open.

## 4.0.0 stable

[Alpha 1](docs/studio.md) covers local reference budgets, decisions, design tokens, asset inspection and browser evidence. The owner's request for a stable distribution moves independent comparisons to post-release evaluation. The release validates installation and deterministic behavior only. Independent runs and reviewed visual outcomes remain P0. Alpha 2 adds art direction, motion studies and CSS previews. Alpha 3 adds a 50-brief study kit and asset processing. Next: collect reviewed observations, add verified optional MCP adapters, real-device measurements and profile installs.

## Live priority backlog after v4.0 (short list; everything else waits below)

| P | Item | Area | Why |
|---|---|---|---|
| P0 | Collect independent model runs for the 12 briefs and publish reviewed outcomes | 10 | measure actual routing, behavior and token use |

Parking lot (not scheduled): full subagent Design Council, local usage counters.

## Definition of Done — v2.5.0 (met)

- [x] `sources/` pruned reproducibly via `scripts/prune-sources.mjs` (286 MB → ~83 MB, 0 Rust files, 297 clean skills)
- [x] `SKILL.md` slimmed to lean core (~185 lines) with lazy `orchestrator/*.md` modules
- [x] Skill-budget contradiction (multi-stage vs pipeline routes) and R0 Minimal Contract mismatch resolved
- [x] Strict JSON + filesystem validator (`scripts/validate.mjs`) + fixed `verify-references.*` + CI workflow
- [x] `INDEX.md` auto-generated via `scripts/build-index.mjs` (clean 1–30 numbering, full R0–R21 route map)
- [x] Root MIT `LICENSE` added and missing upstream `sources/ux-writing-skill/LICENSE` restored

## Definition of Done — v2.4.0 (met)

- [x] graph.json exists and is checked by verify-references
- [x] Routing line contains Owner (+ Confidence)
- [x] No stage goes past 2 failed verification rounds (rule + §10 row)
- [x] Build does not start without an accepted direction-card on R1/R2/R7/R19
- [x] Ban-list scan always precedes the Output Contract (§3.4 table)
- [x] Stage 7 runs the four-lens minimum with severity + exact fix
- [x] Output Contract shows owner per stage, fix rounds, ban-list result, assumptions
- [x] ORCHESTRATOR-CHANGELOG.md and tests/briefs.md shipped

## v2.4.0 (this release)

- **Skill Graph**: `graph.json` v1 — route → owner/support, stage → owner/secondary
  pool/artifact, rules (1 owner, ≤1 secondary, ≤3 skills, ≤5 files, 2 fix rounds),
  named fallback chains; graph outranks SKILL.md prose; verifier now checks it.
- **One owner per stage** + routing line `Owner = <skill>`; three-plus skills per
  stage is a violation.
- **Verification limits**: max 2 fix rounds per stage → early stop with evidence;
  "never silently waive a failed gate after 2 rounds".
- **Direction Deal gate**: R1/R2/R7/R19 cannot reach Build without an accepted
  direction-card carrying visual thesis, palette deal, type deal, 1 signature
  moment, ban-list items.
- **Hard ban-list scan** (§3.4): Inter-by-default, purple/indigo gradient defaults,
  cards-in-cards, generic 3-column feature grids, fake social proof — fix or
  `kept because …` before the contract.
- **Multi-lens review**: Stage 7 four-lens minimum (visual, a11y/platform,
  motion/states, copy/empty-error), each finding with severity and exact fix.
- **Browser/viewport gate**: ≥2 viewports, console clean, edge+empty rendered at
  Stage 5/7; unavailable → `assumed: no browser verification`.
- **Confidence rule**: high/medium/low in the decision layer; low → 1–3 questions or
  an explicit assumptions list, never silent guessing.
- **Output Contract sync**: Full adds owner-per-stage, fix rounds used, ban-list
  scan result; Minimal stays 5 lines.
- **ORCHESTRATOR-CHANGELOG.md** — behavior diffs for mid-session upgraders (2.1→2.4).
- **tests/briefs.md** — 12-brief manual regression set with expected route/owner/
  artifacts/gates.

## v2.3.0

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
| Skill graph instead of a flat list | 🆕 v2.4 — `graph.json` v1 (routes/stages/owners/rules/fallbacks), outranks prose, checked by verifier |
| Temporarily disabling whole collections | 🆕 §3.5 degradation rules; v2.4 adds named fallback chains per domain in graph.json |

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
| Orchestrator changelog | 🆕 v2.4 — ORCHESTRATOR-CHANGELOG.md (routing/violations/contract diffs per version) |
| Install recommendations (full / lite / profiles) | 🆕 README "Profiles" |

## 10. Ecosystem

| Item | Status |
|---|---|
| Real design-master-lite repository | 🔜 (for now: Lite mode + spot install) |
| Profile builds (web / product / motion / dataviz / native) | 🔜 (spot install from INDEX covers the need; scripts later) |
| Rating/freshness system for incoming collections | 🔜 |
| Automated broken-link and staleness check | ✅ scripts/verify-references (manual; v2.4 also checks graph.json and briefs); 🔜 CI on push |
| CONTRIBUTING.md with hard quality criteria | 🔜 |
| Test briefs + expected results (regression set) | 🆕 v2.4 — tests/briefs.md (12 briefs with expected route/owner/artifacts/gates) |
| ORCHESTRATOR-CHANGELOG | 🆕 v2.4 — behavior diffs 2.1→2.4 for mid-session upgraders |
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
