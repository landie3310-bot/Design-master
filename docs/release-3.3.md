# Design Master 3.3.0

**375 fewer tokens per start** on 70 bilingual briefs. The compact plans were unchanged across this baseline. [Measurement method](https://github.com/landie3310-bot/Design-master/blob/v3.3.0/docs/context.md#measured-startup-cost)

- Respect `/plan`, review-only requests and protected elements. Handle GSOP, exclusions in English and Russian, model token budgets and product pages.
- Preserve the seven-stage build for static sites. Replace motion work with a check of visible interface states.
- Add 40 constraint cases and a route check before benchmark generation. Test Enter at two widths and save paired before/after frames. Agent adapters can report per-turn usage.
- Refresh the [English](https://github.com/landie3310-bot/Design-master/blob/v3.3.0/README.md) and [Russian](https://github.com/landie3310-bot/Design-master/blob/v3.3.0/README.ru.md) guides with a new cover, gallery and startup charts.

The startup comparison excludes full project usage. Browser tests use fixtures. There are no human-rated model results in this release.

If you installed a single generated entry, refresh it with `node scripts/entry.mjs /path/to/skills/design-master-full --refresh`.
