![Design Master — a folded red ribbon on a black studio backdrop](assets/cover.webp)

<p align="center">
  <strong>English</strong> · <a href="README.ru.md">Русский</a>　 /　 <a href="https://github.com/landie3310-bot/Design-master/releases/tag/v3.3.0">v3.3.0</a> · <a href="docs/toolkit.md">CLI guide</a> · <a href="INDEX.md">Skill library</a> · <a href="docs/verification.md">Testing</a>
</p>

# Design Master

Give your coding agent a design brief. Design Master selects the relevant specialists, maps out the work and lists what to check in the browser. One entry point covers **35 workflows, 320 skills and 33 collections**.

> Build a product page for a desk lamp. Don't change the existing logo. Let visitors adjust the brightness with the keyboard. Respect reduced motion.

This brief selects **R1** for the page and **R14** for motion. The agent plans the layout, copy and controls before it touches the animation. The logo stays in place. The final review checks the result at mobile and desktop widths.

## Start in a minute

With Git and Node.js 22+ installed, run the planner from a checkout.

```sh
git clone --depth 1 https://github.com/landie3310-bot/Design-master.git
cd Design-master
node scripts/dm.mjs focus "Product page with GSAP and Three.js"
```

Ask your agent to read [SKILL.md](SKILL.md) and give it the brief. The planner runs locally without an API key. It prints a plan. Your agent implements the design.

<details>
<summary><strong>Install as a single skill</strong> · Codex, Claude Code and other clients</summary>

Keep the checkout outside directories that your agent scans for skills. In the checkout run the command below, replacing the last argument with a new folder under the client's skill directory.

```sh
node scripts/entry.mjs /path/to/skills/design-master-full
```

For example, use `~/.agents/skills/design-master-full` for a compatible client or `~/.claude/skills/design-master-full` for Claude Code. The generated entry points to this checkout. Keep it accessible. Run the same command with `--refresh` after moving or updating it.

If your client cannot access an external checkout, keep the full library in the project and direct it to the root file. [Installation details](docs/context.md#one-visible-skill)

</details>

## Gallery

[![Forno — a wood-fired pizza landing page with a 3D hero](assets/showcase/forno-pizza-3d.png)](assets/showcase/forno-pizza-3d.png)

**Forno** · A 3D pizza hero, scroll interaction and a menu builder. [Explore the art direction guide](orchestrator/field-guide.md)

| Product lighting · 3D | Sun & City · Motion |
|:---:|:---:|
| [![Apple keynote-style product composition](assets/showcase/apple-keynote-3d.png)](assets/showcase/apple-keynote-3d.png) | [![Sun over a painted waterfront](assets/showcase/sun-city-motion.png)](assets/showcase/sun-city-motion.png) |

## What changes with the brief?

| Try this | What the agent gets |
|---|---|
| `/plan a landing with GSAP` | Planning only. No execution stages. |
| `Landing without animation` | A static polish pass for focus, errors and other states. |
| `Build a site, don't change the logo` | A full build with the logo protected. |
| `Landing with GSAP, Three.js and Lighthouse` | Page first, then 3D, motion and performance checks. |
| `Optimize website LCP` | A performance investigation focused on the existing site. |

[Browse all 35 routes](INDEX.md) · [See the 40 constraint cases](tests/constraints.json) · [Read the decision rules](orchestrator/protocol.md)

## A smaller starting context

![Mean startup fell from 1,131 to 756 tokens on 70 English and Russian briefs](assets/startup-en.svg)

The shorter entry saves **375 tokens per start**. All 70 compact planner responses stayed identical to v3.2.0. This measures the root instructions and the first plan only. Code, reference reads, screenshots and subsequent model calls are outside the measurement. [Reproduce the comparison](docs/context.md#measured-startup-cost)

For a long reference, ask for the outline and select just the section you need. Check the prerequisites before using the example.

```sh
node scripts/dm.mjs read gsap-scrolltrigger
node scripts/dm.mjs read gsap-scrolltrigger 14
```

## Verify a design

1. **Check the build.** Adapt [the capture config](examples/capture.json) to your local site. With Playwright installed, run `node scripts/dm.mjs capture examples/capture.json run-01`.
2. **Inspect the evidence.** Review the PNGs and test the controls. Complete the manual checks in `run-01/review.json` and run `node scripts/dm.mjs review run-01/review.json --verify`. Strict review expects four states at two or more widths.
3. **Compare revisions.** Open [the offline viewer](tools/compare.html) locally to highlight pixel differences. Use `node scripts/dm.mjs report audit.json` for existing axe or Lighthouse results.

The [blind benchmark](docs/verification.md#blind-comparison) compares paired outputs. Its sample tasks now test a price change, an empty sales period and a lamp control with Enter. The runner reports visual ratings and interaction outcomes separately. No model win is claimed.

## Project notes

[Release notes](docs/release-3.3.md) · [Changelog](ORCHESTRATOR-CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [CI](https://github.com/landie3310-bot/Design-master/actions/workflows/validate.yml)

The orchestrator uses the [MIT license](LICENSE). Each bundled collection retains its own terms. See [authors, licenses and pinned revisions](SOURCES.lock.md). The gallery uses existing project images. The cover is an AI-generated illustration.
