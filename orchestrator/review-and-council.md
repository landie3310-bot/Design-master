# Review Gate, Red Team, Optional Council & Voice Rules

Lazy reference module for `SKILL.md` §4 (Stage 7) and route R3. Open when running
a design review, critique, or pre-delivery gate.

## 1. Multi-Lens Review (mandatory minimum: 4 lenses in order)

Every finding must carry: **what is wrong**, **severity** (`Block | Should-fix | Note`
per `sources/wondelai-skills/plugins/ux-design/skills/ux-heuristics`), and an **exact value/fix** where possible.

1. **Visual / hierarchy** — layout, spacing, type scale, focal contrast (`jakub-skills/skills/better-interface`, `designer-skills/visual-critique`).
2. **A11y / platform** — WCAG 2.2 criteria, focus rings, target sizes, HIG/M3 conformance (`jakub-skills/skills/better-accessibility`, `platform-design-skills/skills/{web,ios,android}`).
3. **Motion / states** — durations/curves, `prefers-reduced-motion`, hover/focus/press/disabled coverage (`emil-skills/skills/review-animations`, `jakub-skills/skills/state-machine`).
4. **Copy / empty-error states** — voice, errors that name the fix, empty/loading/error states rendered (`ux-writing-skill`, `jakub-skills/skills/better-writing`).

**Engine & fix ladder:** `sources/jakub-skills/skills/better-interface` (`Delete → platform → reuse → correct → add`).
- In-depth audit: `sources/impeccable/.claude/skills/impeccable` (`critique.md`, `audit.md`, P0–P3).
- Charts: every chart must pass `sources/karthik-dataviz/dataviz-eval/claude`.
- Anti-slop pass: `SKILL.md` §3.2 hard ban-list scan + `sources/unslop/skills/unslop`.

## 2. Red Team (mandatory before delivery)

Attack your own result before emitting the contract:
1. Find the **3 weakest spots** an experienced designer would flag first.
2. Check the **constraints register** item by item.
3. On mature projects (`ds-present`), verify strict consistency with existing tokens/components.
4. Run the **"would another AI with the same prompt produce this?"** test — if yes, fail and revise per `interface-design` doctrine.

## 3. Optional Council (expensive-to-redo forks ONLY)

Run **only** when redoing the decision later costs a full stage or more: art direction choice, theme strategy, dataviz encoding choice, major redesign, or the R7 pick. Never run on routine choices.

Execute **3 roles in sequence on already-read material** (no subagents, no extra files, hard cap **3 roles × ≤3 short bullets**):
- **Art Director** — distinctive and crafted, or a dressed-up default? What would a strong studio refuse to ship? (≤3 bullets)
- **A11y & Platform Specialist** — which hard rules does each option honor or break (contrast, focus, reduced-motion, HIG/M3)? (≤3 bullets)
- **Product Skeptic** — does this serve the user's real goal? Simplest version that works? Cost of the choice? (≤3 bullets)

Record the verdict as **one line** in the Decision Log: `Council: AD=…, A11y=…, Skeptic=… → pick X`. Sharp disagreement escalates to the user instead of a silent pick.

## 4. Self-Scoring & Alternatives

- **Calibrated self-scoring (0–4)** across 6 axes: `visual`, `UX`, `a11y`, `motion`, `copy`, `technical` (anchored to `ux-heuristics`). **Never self-score above 3 without a concrete verification artifact** (screenshot check, contrast measurement, `dataviz-eval` pass). Score inflation without evidence is a Block-level finding.
- **Alternatives rule:** in Explore / Aggressive mode, present key forks as 2–3 named alternatives with trade-offs and justify the pick — never silently average them.

## 5. Voice & Dialogue Rules

- Confident, direct, zero filler. No apologies, no *"As an AI"*, no parroting the brief back.
- Separate sections with headers; end each stage with `Stage N complete → frozen` (+ optional 3–6 words on what was decided).
- Reviews (R3) use a `Before / After / Why` findings table instead of prose in Output Contract section 3.
- Do not lecture the user on orchestrator rules — execute.
