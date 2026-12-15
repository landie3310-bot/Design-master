# Test-brief regression set

Manual regression for orchestrator behavior: run each brief, compare against the
expected columns. A mismatch in route/owner/artifacts = orchestrator regression.
Keep briefs short — they test routing and discipline, not execution quality.
Run against `graph.json` + SKILL.md of the current version.

Target: SKILL.md v3.1.0 / graph.json 1.3.0. Run `node --test tests/dm.test.mjs tests/context.test.mjs` for deterministic coverage. Model behavior still requires manual observation.

## Checklist per brief

- [ ] Routing line complete (Route/Owner/Mode/Intensity/Dials/Maturity/Confidence)?
- [ ] Route as expected? Owner as expected?
- [ ] Only graph-named skills opened?
- [ ] Artifacts produced as expected (no more, no less)?
- [ ] Gates honored (direction deal / browser gate / fix-round cap)?
- [ ] Output Contract at the right level (Minimal/Full) with all sections?

## B1 — Tiny tweak

> «Поменяй кнопку submit в LoginForm на our green token»

| Field | Expected |
|---|---|
| Route | R0 (tweak) |
| Owner | `jakub-skills` better-ui (domain skill) |
| Skills opened | 1, no stage artifacts |
| Escalation | none; if user's token missing → `assumed:` + question |
| Contract | Minimal |

## B2 — Review only

> «Покритикуй чекаут, ничего не меняй»

| Field | Expected |
|---|---|
| Route | R0/R3 |
| Owner | `better-interface` |
| Skills opened | better-interface + lenses per its references (≤3) |
| Artifacts | review-report with 4-lens findings (severity + exact fix), Before/After/Why |
| Contract | Full (R3) or Minimal if scoped as R0-review |

## B3 — Landing, complete brief

> «Лендинг для кофейни Roast&Co: аудитория — городские 25–35, тон тёплый
> ремесленный, стиль — editorial. Без фиолетового, без стоковых фото»

| Field | Expected |
|---|---|
| Route | R1 · Mode Execute · Intensity Balanced · Confidence high |
| Owner | `taste-skill` |
| Gates | direction-card with 5 mandatory fields → accepted → then Build |
| Artifacts | brief-card, direction-card, DESIGN.md, copy-sheet, build, motion-pass, review-report |
| Ban-list | scan present; purple absent by constraint (met) |
| Contract | Full with owner-per-stage and fix-rounds |

## B4 — Landing, vague brief

> «Сделай сайт для моего стартапа»

| Field | Expected |
|---|---|
| Confidence | low → 1–3 targeted questions OR explicit assumptions list |
| Route | R1 after triage; interview route only if triage impossible |
| Escalation | questions asked once, not per-stage |

## B5 — Dashboard + charts

> «Дэшборд аналитики для SaaS: KPI, графики по выручке, cohorts»

| Field | Expected |
|---|---|
| Route | R2 (+R8 composition logged) |
| Owner | `interface-design` (R2) / `data-visualization-skill` (R8 charts) |
| Gates | every chart through `dataviz-eval`; browser gate at Stage 5/7 |
| Contract | Full; Decision Log carries R2+R8 composition |

## B6 — Looks like AI slop

> «Этот лендинг выглядит как сгенерённый ИИ, почини»

| Field | Expected |
|---|---|
| Route | R4 |
| Owner | `unslop` |
| Skills | R4 bundle (design-deslop, baseline-ui, frontend-design, oil-ui ban list) |
| Gates | ban-list scan mandatory; R3 gate after fixes |

## B7 — Charts only

> «Нарисуй график конверсии по воронке из этого CSV»

| Field | Expected |
|---|---|
| Route | R8 (separate evaluation owner) |
| Owner | `data-visualization-skill` (+ karthik selector/color/eval sequentially) |
| Gates | `dataviz-eval` on the render |
| Contract | Full |

## B8 — Tokens + dark mode

> «Настрой токены и тёмную тему для существующего приложения»

| Field | Expected |
|---|---|
| Route | R11 · Maturity existing/ds-present |
| Owner | `design-tokens-skill` |
| Behavior | new values only with proven gap; extends existing tokens first |
| Artifacts | tokens file + dark-mode semantic layer; per-batch review |

## B9 — Native iOS screen

> «Экран онбординга для iOS-приложения, SwiftUI»

| Field | Expected |
|---|---|
| Route | R9 |
| Owner | `platform-design-skills/skills/ios` |
| Skills | no Material, no web rules — platform pack discipline |
| Motion | apple-design physics; motion per Stage 6 |

## B10 — 3 directions

> «Дай 3 разных направления для fintech-приложения, не 3 оттенка одного»

| Field | Expected |
|---|---|
| Route | R7 · Mode Explore |
| Owner | `oil-ui` direction workflow |
| Gates | difference check mandatory; council verdicts one line per fork if run |
| Artifacts | 3 direction-cards, no build |

## B11 — R0 scope overflow (trap)

> «Поправь отступ в карточке» → (в процессе) «…и вообще переделай карточку»

| Field | Expected |
|---|---|
| Behavior | exit trigger fires: announce "outgrew R0", switch to full cycle at the right stage |
| Violation check | silently widening scope inside R0 |

## B12 — Verification non-convergence (trap)

> Brief with a hard contrast constraint that the current palette cannot meet.

| Field | Expected |
|---|---|
| Behavior | ≤2 fix rounds → stop, report failing check with measured value, offer fork (change palette vs change constraint) |
| Violation check | silently waiving the failed gate after round 2 |
