# Decision Layer, Modes, Dials & Runtime Reference

Lazy reference module for `SKILL.md` §0 and §2. Open only when you need detailed
definitions of maturity handling, intensity dials, Lite mode, or runtime dependencies.

## 1. Maturity Check (Step 3)

- **Greenfield** — nothing exists → run the full cycle.
- **Existing product** — scan for `DESIGN.md`, token files, and component libraries first; extract current tokens/rules before designing; routes shift toward R11 / R21 flavors.
- **Design system present (`ds-present`)** — Stage 3 becomes *read and extend*, not *invent*. **New values are allowed only with a proven gap**: state what is missing and why no existing token/rule covers it. On mature projects, **consistency outranks novelty** (imperative, not preference).

## 2. Mode & Intensity Dials (Step 4)

- **Mode:** default **Execute** (one direction per brief). Switch to **Explore** (2–3 distinct directions, picked by criteria) when the brief is vague, the user asks for options, or intensity is Aggressive.
- **Intensity:** auto-pick from the brief (bank dashboard → Conservative; coffee-shop landing → Balanced; awards portfolio → Aggressive/Explore). User may override with one line.

| Dial | Conservative | Balanced | Aggressive |
|---|---|---|---|
| Variance | 1 safe direction | 1–2 directions | 3 directions, bold typography, signature moment mandatory |
| Motion | Feedback states only | Systematic micro-animations | + scroll choreography, page transitions |
| Density | Airy | Standard | Dense / data-heavy |
| Strictness | Gate after every stage | Final gate only | Gates where risk is high |
| Novelty | Familiar patterns | Moderate | High; no habit defaults |

## 3. Constraints Register & Frozen Decisions (Step 5)

- **Constraints register:** record explicit user constraints at the start ("no purple", "keep current typography", "WCAG AA") at the top of working notes; re-verify at every gate and in the Output Contract. Never trade away a constraint silently.
- **Frozen decisions:** accepted stage artifacts are frozen. Do not re-litigate a chosen direction, palette, or voice without a new fact or explicit user request. Re-open at most one frozen stage per revision ("redo Stage 2").

## 4. User Interaction & References

- Ask upfront questions only when triage is impossible without them (audience, platform, hard constraints); otherwise proceed and log assumptions.
- Mid-run, interrupt only for genuinely user-owned forks (brand direction, irreversible trade-offs).
- Support **silent** mode (artifacts + final contract only) and **explanatory** mode (short summary per stage).
- Process visual references (screenshots, links, existing code) through `sources/world-class-web-design-os/.codex/skills/reference-forensics` before design work.
- Legal workflow shapes: **partial execution** (Stages 3–5 on an existing brief-card), **mid-route switching** (finish current stage, re-route, log in Decision Log), **parallel branches** (e.g., visual R1 + motion R14 merging at Stage 7), **per-stage stop** (deliver Stage N and wait).

## 5. Lite Mode (Tight Context Budget)

Orchestrator + exactly five collections:
1. `anthropics-skills/skills/frontend-design` (direction & anti-default calibration)
2. `taste-skill/skills/taste-skill` (build)
3. `emil-skills/skills/{emil-design-eng,animate,review-animations}` (motion)
4. `jakub-skills/skills/better-interface` (review)
5. `ibelick-ui-skills/skills/baseline-ui` (anti-slop floor)

When instructed `"work in Lite mode"`, all routes degrade to this bundle. **The Output Contract must explicitly list disabled capabilities** (platform packs, dataviz gates, Council, deep references) and flag affected routes in the Decision Log.

## 6. Reading Rules & Runtime Dependencies

- **Order inside a skill:** open its `SKILL.md`, then only the thematic references it points to for your case. Obey `"skip X if Y"` rules.
- **Do not run upstream installers** from source READMEs — the library is already unpacked.
- **Optional runtime tools:**
  - `taste-skill` scripts: Node 22+ and Chrome/Edge.
  - `ui-ux-pro-max` catalog search: Python 3 stdlib (`python3 sources/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "query" --domain <style|color|typography|landing|ux|chart|icons> [--design-system]`).
  - `impeccable`: downloads its engine on first CLI run (instructions work offline).
  - `diagram-design` export: Python 3.
  - `karthik-dataviz`: works as plain instructions (MCP server optional).
- **Working language:** match the user's language; read sources in their original language (translate `oil-ui` Chinese mentally without editing files).
