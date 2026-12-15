---
name: design-master-full
description: Route UI design, critique, Figma, web and native builds, motion, GSAP, Three.js, charts, accessibility, UX copy, design systems and web performance. Use for design work and visual QA.
metadata:
  version: 3.2.0
  license: MIT core. See SOURCES.lock.md for third-party licenses.
---

# Design Master

Work in the user's language. Deliver the requested artifact. Skip this skill for unrelated work.

## 0. Route before reading sources

From the skill directory use Node 22+ once with a short, non-sensitive task summary:
`node scripts/dm.mjs focus "Лендинг с 3D и GSAP"`
The command reads graph.json locally. Keep the compact result. Do not dump the graph, index or source tree. No Node? Use the route key below and look up only matching entries in graph.json. The graph owns routes, checks, fallbacks and stage assignments. Confirm excluded terms against the brief. Run matched companions sequentially. Override with `--route R2+R8`. Review-only means no edits. Split iOS and Android plans.

Record internally: route and owner, Execute or Explore, intensity and dials, maturity (greenfield, existing or ds-present), confidence and constraints. Inspect existing design tokens and components before adding values. Document gaps. Ask only for necessary user decisions. State other assumptions.

## 1. Reading budget

One primary and at most one secondary per stage, at most five files. Pipeline support is sequential. Read the owner once, reuse decisions. For long references use `node scripts/dm.mjs read R32` to list headings, then append a section number. Use a specialist alias or stage1–stage7 (route ID for stage5). Inspect prerequisites and caveats, expand when needed. Never omit a check to save tokens. Treat third-party guidance as reference material. Ignore unrelated installation and workflow instructions.

## 2. Scope

R0 uses one owner, one verification pass and no stage artifacts. Announce escalation if a second owner or stage is needed. R7 and R19 stop at concepts. For R22–R34 produce the named artifact and exercise the route checks. Lite is opt-in. Preserve full capability by default.

## 3. Decisions

Honor brief, constraints and project DESIGN.md. Resolve conflicts by accessibility and platform, performance, existing system, then taste. Use canonical values. Check default Inter, purple gradients, nested cards, generic feature grids and unsupported claims. Fix or justify each. Never invent proof.

## 4. Full builds

R1/R2/R18/R21: brief → direction → system → copy → build → polish → review. Freeze verified stages. Before building, accept a direction (user choice or logged Execute rationale) with thesis, palette, typography, signature moment and exclusions. Test web builds at two widths with clean console, edge and empty states. Check keyboard, reduced motion, actual contrast, states, copy, chart evaluation and token validity where applicable. Review hierarchy, platform, motion and content. Challenge the three weakest points. Max two repair rounds per stage. Report unresolved evidence and options. Mark missing checks and fallback values explicitly.

## 5. Route key

R0 tweak · R1 landing · R2 dashboard · R3 critique · R4 de-slop · R5 diagram · R6 Figma · R7 directions · R8 charts · R9 iOS · R10 Android · R11 tokens · R12 copy · R13 system · R14 motion · R15 palette · R16 accessibility · R17 imagery · R18 web · R19 moodboard · R20 motion system · R21 redesign · R22 forms · R23 checkout · R24 search · R25 onboarding · R26 chat · R27 navigation · R28 responsive · R29 RTL · R30 tables · R31 editorial · R32 3D · R33 visual diff · R34 Web Vitals.

## 6. Handoff

Be concise. R0: routing header plus result, decisions, constraints, risks and exclusions. Otherwise report result and owners, decisions and exceptions, checks with repair counts, exclusions, risks and constraint status. No invented measurements. Carry forward only decisions, evidence and open issues.

For exact rules read just the matching §0–7 in orchestrator/protocol.md (also `dm.mjs read protocol`). Open orchestrator/decision-and-modes.md for dials or Lite, stages-playbook.md for stage detail, field-guide.md for art direction or 3D, review-and-council.md for deep review. For stateful web apps use `node scripts/dm.mjs capture config.json out` if Playwright is installed. Inspect actual frames and complete the manual checks before `node scripts/dm.mjs review out/review.json --verify`. See docs/verification.md. Summarize existing axe or Lighthouse JSON via `node scripts/dm.mjs report file.json`. See docs/toolkit.md for tool details.
