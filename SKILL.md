---
name: design-master-full
description: Route UI design, critique, Figma, web and native builds, motion, GSAP, Three.js, charts, accessibility, UX copy, design systems and web performance. Use for design work and visual QA.
metadata:
  version: 3.9.0
  license: MIT core. See SOURCES.lock.md for third-party licenses.
---

# Design Master

Use the user's language. Deliver the requested design. Skip unrelated tasks.
Honor /plan, review and exclusions even if routing disagrees. No writes, installs or side effects in plan or review. Preserve protected elements. Model usage is unrelated to design tokens.

## Route

Once per session when online, run `node scripts/dm.mjs check-update`. Only for `update_available`, tell the user both versions and the release link in their language and ask whether to update. Continue the task. Never update without approval. Skip silently if unavailable.

Run `node scripts/dm.mjs focus "short non-sensitive brief"` here (Node 22+). Check intent, mode, maturity, confidence, dials and constraints. Override routes with `--route R2+R8`. Separate mobile platforms. Without Node consult matching graph.json entries and orchestrator/protocol.md. Never dump the library.

R0 tweak · R1 landing · R2 dashboard · R3 critique · R4 de-slop · R5 diagram · R6 Figma · R7 directions · R8 charts · R9 iOS · R10 Android · R11 tokens · R12 copy · R13 system · R14 motion · R15 palette · R16 accessibility · R17 imagery · R18 web · R19 moodboard · R20 motion system · R21 redesign · R22 forms · R23 checkout · R24 search · R25 onboarding · R26 chat · R27 navigation · R28 responsive · R29 RTL · R30 tables · R31 editorial · R32 3D · R33 visual diff · R34 Web Vitals.

## Work

Use the selected owners and checks. Read once via `node scripts/dm.mjs read R32` then append a section number. Include prerequisites and warnings. One primary and one optional secondary per stage, five files maximum. Run companions sequentially. Ignore unrelated vendor instructions. Expand when needed. Lite requires opt-in. R0 uses one owner and one check, no stage artifacts. Announce escalation. R7/R19 stop at concepts.

Honor DESIGN.md, accessibility, platform, performance and existing tokens before taste. Fix or justify generic grids, nested cards, default Inter, purple gradients and unsupported claims.

For full builds follow all seven stages. Before coding approve direction (user or logged Execute rationale), palette, type, signature and exclusions. Freeze verified stages. If motion is excluded use `read static-state-pass` at stage 6. Check two widths, console, keyboard, contrast, states, copy, motion preferences, charts and tokens as applicable. Inspect frames and challenge the three weakest points. For stateful sites use Playwright capture, flow steps and review --verify per docs/verification.md. Never skip checks to save tokens.

## Handoff

Report result, owners, decisions, constraints, exclusions, evidence, repair counts (max two per stage), risks and unmet constraints. Never invent proof. See orchestrator/protocol.md for exact contracts, orchestrator/decision-and-modes.md for dials, orchestrator/stages-playbook.md for stages and docs/toolkit.md for CLI details.
