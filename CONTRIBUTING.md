# Contributing to Design Master

Contributions that improve routing clarity, add high-signal open-source design
skills, or strengthen automated validation are welcome.

## Quality Criteria for New Collections

Before opening a PR that adds a collection under `sources/<slug>/`:

1. **Open-source license required:** MIT, Apache-2.0, BSD, or CC-BY-4.0 (with
   `LICENSE*` preserved inside `sources/<slug>/`). Unlicensed repos cannot be
   redistributed.
2. **Real design signal:** must add concrete rules, values, workflows, or
   checklists not already covered better by an existing canonical source in
   `SKILL.md` §3.
3. **No bloat:** run `node scripts/prune-sources.mjs` (and add a rule there if
   the upstream repo ships tests, demo videos, or duplicate agent mirrors).
4. **Pin the commit:** record the upstream URL, branch, commit SHA, and license
   in `SOURCES.lock.md`.

## Submitting changes

1. Make your changes to `SKILL.md`, `orchestrator/*.md`, `graph.json`, or `sources/`.
2. Regenerate the inventory if `sources/` or `graph.json` changed:
   ```bash
   node scripts/build-index.mjs
   ```
3. Run the strict validator (must pass with 0 errors):
   ```bash
   node scripts/validate.mjs
   ```
4. External contributors should open a pull request describing what changed and why. For owner-directed maintenance, agents follow the [direct commit workflow](AGENTS.md) on `main`.

For route changes follow [the graph checklist](docs/toolkit.md#maintain-the-graph). Add one English and one Russian fixture, verify the owner entry, and test any new composition or precedence rule.

## Route submissions

Include a distinct English and Russian example in tests/routes.json for each route. Avoid normalized cue collisions across routes. Companion IDs must exist and cannot repeat or reference the parent. Run `node scripts/validate.mjs` and include one negative example in a test. Keep changes to graph priority explicit in the review.
