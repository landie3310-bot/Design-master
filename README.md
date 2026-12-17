![Design Master — a folded red ribbon on a black studio backdrop](assets/cover.webp)

<div align="center">

# Design Master

**Design workflows for coding agents · UI/UX · Motion · 3D · Accessibility**

Turn a brief into a build plan, select the right references and test the interface in a browser.

[![v4.0.0](https://img.shields.io/badge/release-v4.0.0-ff502c?style=flat-square&labelColor=212121&color=ff502c)](https://github.com/landie3310-bot/Design-master/releases/tag/v4.0.0)
[![CI](https://img.shields.io/github/actions/workflow/status/landie3310-bot/Design-master/validate.yml?style=flat-square&labelColor=212121&color=ff502c)](https://github.com/landie3310-bot/Design-master/actions/workflows/validate.yml)
[![Stars](https://img.shields.io/github/stars/landie3310-bot/Design-master?style=flat-square&labelColor=212121&color=ff502c)](https://github.com/landie3310-bot/Design-master/stargazers)
[![320 skills](https://img.shields.io/badge/skills-320-ff502c?style=flat-square&labelColor=212121&color=ff502c)](INDEX.md)
[![35 routes](https://img.shields.io/badge/routes-35-ff502c?style=flat-square&labelColor=212121&color=ff502c)](#routes)
[![33 collections](https://img.shields.io/badge/collections-33-ff502c?style=flat-square&labelColor=212121&color=ff502c)](SOURCES.lock.md)
[![MIT core](https://img.shields.io/badge/core-MIT-ff502c?style=flat-square&labelColor=212121&color=ff502c)](LICENSE)

**English** · [Русский](README.ru.md)

<a href="#start">Quick start</a>　·　<a href="#gallery">Gallery</a>　·　<a href="#workflow">Architecture</a>　·　<a href="#routes">Routes</a>　·　<a href="#tools">Tools</a>　·　<a href="#mcp">MCP</a>　·　<a href="#budget">Tokens</a>　·　<a href="#faq">FAQ</a>

</div>

**On main, after v4.0.0** · [Studio lab](docs/lab.md) · [200-item tracker (RU)](docs/plan-200.md) · [Gallery](examples/gallery.html) · [Review desk](examples/lab.html)

Open the HTML files locally. Try switching finishes and date ranges, then load your own Chromium reports in the review desk. Read one of ten art direction guides on demand with `node scripts/dm.mjs read dm-automotive 3`.

## Studio 4.0 · stable release

[**Get v4.0.0**](https://github.com/landie3310-bot/Design-master/releases/tag/v4.0.0) · [Commands and formats](docs/studio.md) · [Example theme](examples/studio-theme.json)

Explore [30 GSAP studies](examples/motion.html), choose from ten art direction guides with `direction "Automotive landing with Three.js"`, or [preview a CSS fix](docs/studio.md#repair-preview) across seven widths. The original HTML stays untouched.

Test local HTML at seven widths, compare accessibility trees and identify regressions. Keep approved design decisions in the project. Request only reference pages missing from the current session.

| Goal | Command after `node scripts/dm.mjs` |
|---|---|
| Separate constraints | `dispatch "Landing with 3D without motion and check performance"` |
| Export CSS | `theme examples/studio-theme.json --css` |
| Locate large and duplicate files | `assets ./public` |
| Count triangles | `model ./public/lamp.glb` |
| Compare runs | `delta before/matrix.json after/matrix.json` |

**8 MCP profiles** · Choose a tool catalog with `node scripts/dm.mjs mcp-config motion`. Core exposes three tools and Full exposes eleven. [Compare profiles](docs/studio.md#local-mcp-profiles)

**Evaluation lab** · [50 tasks](examples/study-50.json) · [Blind study protocol](docs/studio.md#independent-evaluation) · [Image and GLB tools](docs/studio.md#asset-processing)

Startup on 70 bilingual requests averaged **815 → 589 tokens** in [alpha 2 CI](https://github.com/landie3310-bot/Design-master/actions/runs/50010272861) with identical plans. This covers the skill entry and first response only.

**Install for Codex** · Extract [Full ZIP](https://github.com/landie3310-bot/Design-master/releases/download/v4.0.0/design-master-full-4.0.0.zip) to a permanent directory outside skill discovery. Open it in a terminal with Node.js 22+ and npm.

```sh
npm run codex
```

Restart the client. For Claude Code use `npm run claude`. Planning and the built-in MCP server need no package install. Run `npm run setup` online for browser, asset and external MCP tools. Recheck with `npm run check`. [Setup and upgrades](docs/release-4.0.0.md)

## Start with a brief

Imagine a desk lamp product page. On desktop, shoppers can turn the lamp and adjust its brightness. On a phone they get a lightweight image, a color selector and a clear way to buy. The logo and brand colors have already been approved.

That single brief includes layout, materials, animation, small-screen behavior and accessibility. Design Master splits the work across **R1** for the page, **R32** for the scene and **R14** for motion. Each stage has an output and a way to check it.

```text
Build a product page with 3D and GSAP, but without 3D on mobile.
Don't change the file public/logo.svg. Let me choose a color by keyboard.
Check that the price and buy button stay visible on a narrow screen.
```

**Browser workflows** · Test a sequence of actions, retain a screenshot after each step and group repeated warnings. [Release notes](docs/release-4.0.0.md)

<a id="start"></a>

## Quick start

With Git and Node.js 22+ installed, run the planner from a checkout.

```sh
git clone --depth 1 --branch v4.0.0 https://github.com/landie3310-bot/Design-master.git
cd Design-master
node scripts/dm.mjs doctor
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

## Installation and compatibility

**Which download should I use?**

| Edition | Recommended for |
|---|---|
| [Lite ZIP](https://github.com/landie3310-bot/Design-master/releases/download/v4.0.0/design-master-lite-4.0.0.zip) · [SHA-256](https://github.com/landie3310-bot/Design-master/releases/download/v4.0.0/design-master-lite-4.0.0.zip.sha256) | Planning, reference reads, MCP and projects with your own assets |
| [Full archive](https://github.com/landie3310-bot/Design-master/releases/download/v4.0.0/design-master-full-4.0.0.zip) | Projects using the collections' bundled photos, fonts or media examples |

Lite retains all 35 routes, 320 collection SKILL.md files and licenses. Check `LITE.json` for omitted media. Use Full for examples that need those files. Download size and token usage are separate measures.

Extract into a new directory and run `node scripts/dm.mjs doctor` there. Check `distribution` for `lite` or `full`. Register one copy per client.

| Environment | Where to start |
|---|---|
| Codex and clients with Agent Skills support | Use `entry.mjs` to create one entry under the directory your client scans. |
| Claude Code | Run the same command with the path to your Claude Code skills folder. |
| Cursor, Windsurf, Gemini CLI and GitHub Copilot | Reference the root `SKILL.md` from your project instructions. Check that the agent can read the checkout and run Node. |
| Terminal or CI | Run commands from the repository root. Diagnostics and analysis of existing reports work without an agent. |

The planner works in a source archive without Git history. Use a Git checkout for the source tree verification step. A tool recommendation does not establish support in your client.

<a id="gallery"></a>

## Gallery

[![Forno — a wood-fired pizza landing page with a 3D hero](assets/showcase/forno-pizza-3d.png)](assets/showcase/forno-pizza-3d.png)

**Forno** · A 3D pizza hero, scroll interaction and a menu builder. [Explore the art direction guide](orchestrator/field-guide.md)

| Product lighting · 3D | Sun & City · Motion |
|:---:|:---:|
| [![Apple keynote-style product composition](assets/showcase/apple-keynote-3d.png)](assets/showcase/apple-keynote-3d.png) | [![Sun over a painted waterfront](assets/showcase/sun-city-motion.png)](assets/showcase/sun-city-motion.png) |

<a id="workflow"></a>

## Architecture

[SKILL.md](SKILL.md) holds the shared rules. [graph.json](graph.json) defines who owns each task, which workflows can run together and how to check the result. [INDEX.md](INDEX.md) lists the references in all 33 collections. The `focus` command reads the graph locally and returns the selected plan.

![A brief passes through scope checks, routing, implementation and review](assets/workflow-en.svg)

There are several valid stopping points. A `/plan` request ends with a plan. Review ends with findings. A conflict calls for clarification. A full build follows seven stages.

| Stage | What you should have when it ends |
|---|---|
| 01 · Brief | Audience, main action, constraints and acceptance criteria |
| 02 · Direction | Palette, type, composition, one defining visual idea and a reason for the choice |
| 03 · System | Reused or new design tokens, components and states |
| 04 · Copy | Headlines, controls, guidance, error messages and empty states |
| 05 · Build | A working interface with a tested primary action |
| 06 · Polish | Transitions and feedback, or visible state changes without motion for a static brief |
| 07 · Review | Evidence, repairs and outstanding constraints |

A narrow R0 adjustment uses one specialist and one verification pass. Full builds use at most five files per stage, with one primary and one optional supporting specialist at a time. [Stage guide](orchestrator/stages-playbook.md)

<a id="briefs"></a>

## How wording changes the plan

| Try this | What the agent gets |
|---|---|
| `/plan a landing with GSAP` | Planning only. No execution stages. |
| `Landing without animation` | A static polish pass for focus, errors and other states. |
| `Build a site, don't change the logo` | A full build with the logo protected. |
| `Landing with GSAP, Three.js and Lighthouse` | Page first, then 3D, motion and performance checks. |
| `Optimize website LCP` | A performance investigation focused on the existing site. |

[Browse all 35 routes](INDEX.md) · [See the 40 constraint cases](tests/constraints.json) · [Read the decision rules](orchestrator/protocol.md)

### Why did it pick that route?

```sh
node scripts/dm.mjs why "3D landing without 3D on mobile"
node scripts/dm.mjs why "Build a landing, do not edit logo.svg and add GSAP"
node scripts/dm.mjs why "Landing with 3D and without 3D"
```

The first answer puts the mobile restriction in `scopes`. The second preserves the complete filename under `preserve`. The third example intentionally contradicts itself. The planner returns `triage` with exit code 1 and no execution stages. An explicit `--route` is checked against exclusions too.

The planner uses English and Russian rules. Compare the plan with the original wording before acting on it. If two sections have different requirements, describe them in separate sentences.

<a id="routes"></a>

## All 35 routes

Each example is a bilingual regression fixture. Use `node scripts/dm.mjs show R32` to see the owner, checks and compatible routes.

<details>
<summary><strong>Open the route directory and sample prompts</strong></summary>

| ID | Task | Example | Primary collection |
|---|---|---|---|
| **R0** | Fast Path | Adjust padding | By domain |
| **R1** | Landing / company site | Coffee landing page | [taste-skill](sources/taste-skill) |
| **R2** | Dashboard / admin / SaaS | Sales dashboard | [interface-design](sources/interface-design) |
| **R3** | Critique / review / audit | Critique the screen | [jakub-skills](sources/jakub-skills) |
| **R4** | De-slop | Remove AI slop | [unslop](sources/unslop) |
| **R5** | Diagrams | Flowchart for imports | [diagram-design](sources/diagram-design) |
| **R6** | Figma to code | Implement Figma design | [jakub-skills](sources/jakub-skills) |
| **R7** | 3 directions | Three directions | [oil-ui](sources/oil-ui) |
| **R8** | Data viz / dashboard charts | Revenue charts | [data-visualization-skill](sources/data-visualization-skill) |
| **R9** | Native iOS | iOS settings | [platform-design-skills](sources/platform-design-skills) |
| **R10** | Native Android | Android settings | [platform-design-skills](sources/platform-design-skills) |
| **R11** | Design tokens / multi-theme / dark mode | Dark mode | [design-tokens-skill](sources/design-tokens-skill) |
| **R12** | Content design | Improve microcopy | [ux-writing-skill](sources/ux-writing-skill) |
| **R13** | Design system / DESIGN.md | Document design system | [ibelick-ui-skills](sources/ibelick-ui-skills) |
| **R14** | Animations | Animate the logo | [emil-skills](sources/emil-skills) |
| **R15** | Palette / fonts for industry | Bakery palette | [ui-ux-pro-max](sources/ui-ux-pro-max) |
| **R16** | A11y audit | Accessibility check | [jakub-skills](sources/jakub-skills) |
| **R17** | Photos / icons / imagery | Product photos | [oil-ui](sources/oil-ui) |
| **R18** | Web project end-to-end (OS-style) | End to end web experience | [world-class-web-design-os](sources/world-class-web-design-os) |
| **R19** | Moodboard / exploration | Fashion moodboard | [oil-ui](sources/oil-ui) |
| **R20** | Motion system | Motion system | [emil-skills](sources/emil-skills) |
| **R21** | Redesign keeping recognizability | Brand redesign | [ui-ux-pro-max](sources/ui-ux-pro-max) |
| **R22** | Forms and validation | Create a shipping address form | [designer-skills](sources/designer-skills) |
| **R23** | Checkout and cart | Build a cart | [designer-skills](sources/designer-skills) |
| **R24** | Search and filters | Design faceted search | [designer-skills](sources/designer-skills) |
| **R25** | First-run onboarding | Shorten onboarding | [designer-skills](sources/designer-skills) |
| **R26** | Conversational UI | Streaming chat UI | [designer-skills](sources/designer-skills) |
| **R27** | Navigation and wayfinding | Simplify sidebar | [designer-skills](sources/designer-skills) |
| **R28** | Responsive recomposition | Responsive layout | [world-class-web-design-os](sources/world-class-web-design-os) |
| **R29** | Localization and RTL | Arabic RTL layout | [designer-skills](sources/designer-skills) |
| **R30** | Data tables and bulk actions | Sortable table | [karthik-dataviz](sources/karthik-dataviz) |
| **R31** | Editorial typography | Magazine article | [designer-skills](sources/designer-skills) |
| **R32** | Interactive 3D product scenes | WebGL product viewer | [world-class-web-design-os](sources/world-class-web-design-os) |
| **R33** | Visual regression | Screenshot diff | [world-class-web-design-os](sources/world-class-web-design-os) |
| **R34** | Web performance and Core Web Vitals | Measure Core Web Vitals | [web-quality-skills](sources/web-quality-skills) |

</details>

## Three briefs to adapt

<details>
<summary><strong>01 · An automotive landing page with 3D</strong></summary>

> Build a premium landing page with Three.js and GSAP. Show the body from three angles on desktop. Use a still on phones. Don't change the file assets/logo.svg. Keep the specifications visible when visitors prefer reduced motion.

Agree on the camera angle and headline position first. Check the silhouette without the text, then bring back the title and call to action. If WebGL fails, visitors should still recognize the model, see the price and reach the configurator.

</details>

<details>
<summary><strong>02 · Sales dashboard</strong></summary>

> Build a sales dashboard with a chart and table. January, February and March had 12, 8 and 16 orders. April had none. Keep the selected period when I open an order and return to the table.

Check the total of 36 orders, axis labels, sorting and the April filter. Show the difference between zero sales and a failed request. The chart and table should agree.

</details>

<details>
<summary><strong>03 · Read-only design review</strong></summary>

> Review the site, leave the code unchanged. Identify three obstacles between a product page and the cart. For each, include the screen, user action, observed effect and a way to verify a fix.

In this mode the agent examines available material and lists findings. File changes, package installation and actions with side effects are outside the brief. Label observations without evidence as hypotheses.

</details>

<a id="tools"></a>

## Diagnostics and tools

```sh
node scripts/dm.mjs doctor
node scripts/dm.mjs inspect ../my-app
node scripts/dm.mjs tools "Landing with 3D and Lighthouse" --project ../my-app
```

Replace `../my-app` with your project path. The `inspect` command reports known dependencies in package.json, markers for Storybook and shadcn, and common directory names. It does not execute application scripts. A manifest version is a declared range. Check installation separately.

| Tool | When it helps | Alternative check |
|---|---|---|
| Playwright | Rendered states and screenshots | Exercise the flow manually at two widths |
| axe | Forms, navigation and accessibility | Check names, focus and keyboard operation |
| Lighthouse | Loading performance | Analyze saved JSON with `report` |
| Chrome DevTools | Animation and frame timing | Inspect a local browser trace |
| glTF Transform | Model size and scene structure | Compare asset size and scene statistics |
| Blender | An available source scene | Inspect the exported model |
| Storybook | The project has `.storybook` | Read component stories |
| shadcn | The project has `components.json` | Inspect the local component registry |

This registry provides suggestions. The `tools` command never installs packages, connects to MCP servers or starts processes. The `project only` status means the module resolves from the application but the Design Master checkout cannot resolve it. Planning, review and unresolved requests produce an empty tool list.

<a id="mcp"></a>

## Connect MCP and check the browser

The local Design Master server uses stdio and needs only Node.js 22+. Browser and third-party server checks have separate optional dependencies.

```sh
node scripts/dm.mjs probe mcp
node scripts/dm.mjs mcp-config
```

The first command starts the server, discovers its tools and checks black against white. The second prints configuration with paths for this machine. Merge the `design-master` entry into your MCP client, preserving existing connections. [Configuration examples and diagnostics](docs/mcp.md)

| Tool | Example arguments | What the agent receives |
|---|---|---|
| `dm_focus` | `{"brief":"3D landing without 3D on mobile"}` | A plan with a mobile restriction |
| `dm_read` | `{"key":"protocol","section":2}` | One page of reference material |
| `dm_contrast` | `{"foreground":"#141414","background":"#fff"}` | Contrast ratio and threshold checks |

<details>
<summary><strong>Check the browser, Playwright MCP and Chrome DevTools MCP</strong></summary>

After [installing the relevant packages](docs/mcp.md#browser-and-external-mcp), run the check you need.

```sh
node scripts/dm.mjs probe browser
node scripts/dm.mjs probe playwright-mcp
node scripts/dm.mjs probe chrome-devtools
```

The browser check renders a local test page, takes PNGs at 390 and 1440 pixels, presses Tab and Enter and checks reduced motion. For a project, [capture the actual states](#verify).

External server checks start local processes and inspect tool listings. They make no browser tool calls. A successful response confirms discovery in that process. Check the connection in your editor separately.

</details>

## Art direction and visual critique

Ask the agent to name a visual choice that belongs to this particular product. For a pizzeria it might be the way ingredients move when you change a topping. For an analytics screen it might be the way a one-off spike stands out from a long-term trend.

- Cover the headline. Can someone still tell which product the first screen shows?
- Replace three similar cards with a direct comparison if the content describes a single choice.
- Remove decorative motion and repeat the main action. Keep the meaning and controls intact.
- Trace each number and quote to a source. Flag missing material before shipping.

[Art direction and 3D guide](orchestrator/field-guide.md) · [Review protocol](orchestrator/review-and-council.md)

## Motion and 3D

For GSAP, start with one event and one state change. Check a fast scroll reversal, repeated opening and navigation away from the page. For Three.js, lock camera, light and materials before wiring up scroll behavior. Test WebGL context loss and check the still image on a phone.

```sh
node scripts/dm.mjs read gsap-core
node scripts/dm.mjs read threejs-performance
node scripts/dm.mjs read threejs-loaders
```

These commands return outlines. Append a section number for a specific excerpt. Expand to the full reference when an example depends on setup instructions or caveats.

<a id="budget"></a>

## Startup tokens

![Mean startup fell from 1,131 to 756 tokens on 70 English and Russian briefs](assets/startup-en.svg)

In v3.3.0 the shorter entry saved **375 tokens per start**. All 70 compact planner responses stayed identical to v3.2.0. This measures the root instructions and the first plan only. Code, reference reads, screenshots and subsequent model calls are outside the measurement. [Reproduce the comparison](docs/context.md#measured-startup-cost)

For a long reference, ask for the outline and select just the section you need. Check the prerequisites before using the example.

```sh
node scripts/dm.mjs read gsap-scrolltrigger
node scripts/dm.mjs read gsap-scrolltrigger 14
```

For repeated lookups try `node scripts/dm.mjs page protocol 2`. If you still have the page, pass its digest with `--known`. A match returns a 34-character confirmation. A change returns fresh content. Omit the digest after losing the page from context. [How conditional reading works](docs/mcp.md#conditional-reading)

<a id="verify"></a>

## Check the finished interface

1. **Check the build.** Adapt [the capture config](examples/capture.json) to your local site. With Playwright installed, run `node scripts/dm.mjs capture examples/capture.json run-01`.
2. **Inspect the evidence.** Review the PNGs and test the controls. Complete the manual checks in `run-01/review.json` and run `node scripts/dm.mjs review run-01/review.json --verify`. Strict review expects four states at two or more widths.
3. **Compare revisions.** Open [the offline viewer](tools/compare.html) locally to highlight pixel differences. Use `node scripts/dm.mjs report audit.json` for existing axe or Lighthouse results.

The [blind benchmark](docs/verification.md#blind-comparison) compares paired outputs. Its sample tasks now test a price change, an empty sales period and a lamp control with Enter. The runner reports visual ratings and interaction outcomes separately. No model win is claimed.

## Test an interaction sequence

A shopper tabs to the finish button, presses Enter, picks a lamp color and closes the panel with Escape. Does the selection persist? Inspect the last two frames at each width to compare the shade and label.

[Download 23 frames and reports](https://github.com/landie3310-bot/Design-master/releases/download/v4.0.0/design-master-demo-4.0.0.zip) · [Read the demo source](examples/flow-demo.mjs)

With Playwright and Chromium installed, run the example from the repository root. It creates a new directory. You can also inspect the published archive without browser dependencies.

```sh
node examples/flow-demo.mjs lamp-demo
node scripts/dm.mjs summary lamp-demo/captures/review.json
```

The summary groups repeated advisories and identifies the first affected frame. A failed sequence stops at the current width and keeps a diagnostic screenshot. Inspect the report before completing manual checks. [Configure your own steps](docs/verification.md#multi-step-flows)

## Screenshot comparison

A small CSS edit can move a button by a few pixels. Capture both versions with the same viewport, scale, fonts and data. A PNG pair can produce a map. Two directories created with `capture` produce a compact list of changed states.

```sh
node scripts/dm.mjs diff before.png after.png --map changes.png
node scripts/dm.mjs diff baseline candidate
```

Orange marks changed pixels. The `bounds` field encloses them. By default one changed pixel gives exit code 1. Review intended changes before replacing the baseline. [Tolerance settings](docs/verification.md#screenshot-diffs)

## What counts as evidence?

A report without `--verify` checks the supplied fields. Strict review opens each file, checks frame width and digest, and checks for reported console errors and horizontal overflow. Reusing identical pixels across states fails even when PNG compression changes. Inspect near-duplicates and the meaning of each state manually.

The sample benchmark tests a tea price, an empty sales month and a lamp control. A design comparison requires independent ratings. Green tests alone cannot establish that the result looks better.

[Compare model runs](docs/brief-eval.md) on 12 tasks using observations from two or three models. The report highlights disagreements and separate input and output token totals. The evaluator supplies the run data. Use `node scripts/brief-eval.mjs verify a.json b.json` to check trace files and per-turn totals. [Collect and report](docs/brief-eval.md#collect-and-report) produces a comparison without prompts or model names.

## Inside the library

| Area | Selected collections |
|---|---|
| Composition and visual direction | Taste Skill, Impeccable, Anthropic Skills, Oil UI |
| Product interfaces | Interface Design, UI/UX Pro Max, Dashboard Design |
| Platforms and accessibility | Apple HIG, Material Design 3, Platform Design Skills |
| Motion and space | Emil Skills, GSAP Skills, Three.js Skills |
| Systems and copy | Design Tokens, Design System Skills, UX Writing Skill |

[All 320 skills](INDEX.md) · [Credits and licenses for 33 collections](SOURCES.lock.md) · [Pinned revisions](sources.lock.json)

<a id="faq"></a>

## Frequently asked questions

**Why did hundreds of skills appear?** Your client probably scans nested folders. Move the checkout outside its skills folder and generate a single entry with `entry.mjs`.

**When will I see an update?** On first skill use per session the agent checks the latest stable GitHub release. If newer, it shows both versions, links to the release and asks before updating. Run `node scripts/dm.mjs check-update` manually or set `DM_NO_UPDATE_CHECK=1` to disable requests. Offline work continues. Standalone `focus` and MCP calls stay offline.

**How do I upgrade from v3.9.0?** Update the checkout. If you generated an entry, run the installer again using the same destination and `--refresh`. Then run `doctor`.

**Why is doctor reporting missing files?** Check for the entire `sources` directory from the same release. A copy of the root instructions alone cannot resolve the library.

**Do I need an API key?** Planning, diagnostics and reading local reports run offline. An external model endpoint for a paired study may require access and incur charges.

**Can I ask for advice only?** Start with `/plan` or request a read-only review. The original brief remains authoritative when interpreting restrictions.

**How can I investigate a surprising route?** Use `why`, inspect its matches and look for exclusions. See [the scope tests](tests/scope.test.mjs) for example inputs and expected results.

## Command reference

| Command after `node scripts/dm.mjs` | Output |
|---|---|
| `routes` or `find "chart"` | Browse the graph or search for a subject |
| `focus "brief"` or `plan "brief"` | Compact text or a machine-readable plan |
| `contrast "#171717" "#ffffff"` | Contrast ratio for two opaque sRGB colors |
| `tokens examples/themes.json` | Alias, type and color-pair checks |
| `scale 16 24 375 1440` | A fluid type scale between two widths |
| `review examples/review.json` | A demonstration using declared observations |

## Working with an existing product

Start in the application folder and identify the existing tokens and primitives. Use `--maturity ds-present` when a design system is in place. Record gaps before adding new values. For a single adjustment ask for one change and one check. For a redesign, agree on the parts that make the product recognizable before touching shared components.

## What the planner cannot guarantee

The parser handles common clauses. A local scope in a plan still needs a corresponding implementation and test. A filename in `preserve` is an instruction for the agent, not a filesystem permission. Keep the original brief available when reviewing a patch.

## Updating the library

Use [the contribution guide](CONTRIBUTING.md) to pin an upstream source, preserve its license and rebuild the index. Run `node scripts/build-index.mjs --check` and `node scripts/validate.mjs` before shipping. The GitHub workflow also checks the recorded source trees.

## Roadmap

The next step is to collect independent runs on matching tasks and publish the results. The [roadmap](ROADMAP.md) tracks experiments separately from shipped commands. Suggest a new route with one English and one Russian example, the expected owner and a clear way to check the output.

<a id="project"></a>

## Project notes

[Release notes](docs/release-4.0.0.md) · [Changelog](ORCHESTRATOR-CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [CI](https://github.com/landie3310-bot/Design-master/actions/workflows/validate.yml)

The orchestrator uses the [MIT license](LICENSE). Each bundled collection retains its own terms. See [authors, licenses and pinned revisions](SOURCES.lock.md). The gallery uses existing project images. The cover is an AI-generated illustration.
