# Design Master — Full. The complete collection: 30 sources, as-is

Snapshot of 2026-11-30 (the `main` branch of every repository; pinned commits in `SOURCES.lock.md`). Nothing has been changed, shortened, or rewritten — the content was copied byte-for-byte from the originals. This public distribution: 30 collections, ~12,400 files, ~286 MB (v1: 13 collections · v2 additions integrated 2026-11-30). Not included: figma/mcp-server-guide, vercel-labs/agent-skills, markj81/ux-writing (no open-source license); `global-design-skill` ships without upstream demo galleries — see the note below.

The copy was made from GitHub tarballs, so there is no `.git` inside. In the wondelai-skills repository some mirror folders (`.claude/skills/...` and similar) are symlinks; tar did not expand them — all content is available under `plugins/` and at the root.


## Library composition

- **1. anthropics/skills — the official Anthropic skills** — 20 skill(s), 11.5 MB · 448 files, Apache-2.0
- **2. nextlevelbuilder/ui-ux-pro-max-skill — UI UX Pro Max** — 13 skill(s), 22.2 MB · 758 files, MIT
- **3. Leonxlnx/taste-skill — tasteskill 2.5.1 (design-taste-frontend)** — 1 skill(s), 35.6 MB · 1665 files, MIT
- **4. pbakaus/impeccable — the design command vocabulary (v4.12)** — 23 skill(s), 92 MB · 5036 files (including the site and tests), Apache-2.0
- **5. cathrynlavery/diagram-design — slop-free diagrams (v2.6)** — 1 skill(s), 32.1 MB · 791 files, MIT
- **6. emilkowalski/skills — Emil Kowalski's motion canon** — 20 skill(s), 1.0 MB · 39 files, MIT
- **8. google-labs-code/stitch-skills — skills for Google Stitch MCP** — 16 skill(s), 0.5 MB · 103 files, Apache-2.0
- **9. Dammyjay93/interface-design — craft for dashboards/SaaS** — 1 skill(s), 0.1 MB · 15 files, MIT
- **11. jakubkrehel/skills — better-* craft & the review engine** — 16 skill(s), 0.3 MB · 90 files, MIT
- **12. ibelick/ui-skills — skills for design engineers** — 12 skill(s), 3.3 MB · 328 files, MIT
- **13. Owl-Listener/designer-skills — 9 design-practice plugins** — 111 skill(s), 0.8 MB · 205 files, MIT
- **14. wondelai/skills — ~66 skills distilled from bestsellers** — 199 skill(s), 17.0 MB · 1324 files, MIT
- **15. oil-oil/oil-ui — art direction & review (Chinese + English)** — 2 skill(s), 3.5 MB · 88 files, MIT
- **16. LottieFiles/motion-design-skill — motion principles for agents** — 1 skill(s), 0.1 MB · 21 files, MIT
- **17. kylezantos/design-motion-principles — motion cookbook & anti-checklist** — 1 skill(s), 0.2 MB · 18 files, MIT
- **18. heydamir/unslop — de-slop: vibecoded → designed** — 1 skill(s), 1.5 MB · 29 files, CC-BY-4.0
- **19. abdiraimov-otabek/dashboard-design-skill — honest dashboard UI** — 1 skill(s), 4.0 MB · 41 files, MIT
- **20. Dheemant19/dataviz-design-skill — chart selection & review** — 1 skill(s), 0.9 MB · 30 files, MIT
- **21. vikast908/data-visualization-skill — Bertin + Tufte grammar** — 1 skill(s), 0.5 MB · 47 files, MIT
- **22. skthewimp/karthik-data-visualization-skill — full dataviz pipeline** — 17 skill(s) ×2 tool mirrors, 1.1 MB · 125 files, MIT
- **23. ilikescience/design-tokens-skill — DTCG design tokens** — 1 skill(s), 0.1 MB · 14 files, MIT
- **24. moesuito/claude-skill-design-md — identity → DESIGN.md** — 1 skill(s), 0.2 MB · 10 files, Apache-2.0
- **25. dylantarre/design-system-skills — token scales, dark-mode, frameworks** — 29 skill(s), 0.4 MB · 41 files, MIT
- **26. staurus86/global-design-skill — design operating system** — 1 skill(s), 5.7 MB · 322 files, MIT †
- **27. justinwetch/HIGAgentSkills — Apple HIG reference for agents** — 1 skill(s), 7.0 MB · 414 files, MIT
- **28. ehmo/platform-design-skills — iOS/macOS/watchOS/Android/Web rules** — 8 skill(s), 2.6 MB · 39 files, MIT
- **29. skydashnet/material-design-3-ui-skill — Material 3 / Material You** — 1 skill(s), 0.1 MB · 37 files, MIT
- **30. content-designer/ux-writing-skill — systematic UX writing** — 1 skill(s), 0.1 MB · 10 files, MIT
- **31. Lrinvl1203/world-class-web-design-os — end-to-end web design OS** — 17 skill(s), 41.8 MB · 276 files, MIT
- **32. julianoczkowski/designer-skills — brief → tasks → build → review** — 8 skill(s), 0.4 MB · 16 files, Apache-2.0

> **Not included in this public distribution** (no open-source license): `figma/mcp-server-guide`, `vercel-labs/agent-skills` and `markj81/ux-writing`. Their full sections exist in the local/original build (the first two); install them separately into `sources/` if needed.
>
> † `global-design-skill` ships without the upstream `examples/` (≈167 MB) and `redesigns/` (≈21 MB) demo galleries — the skill itself is complete; re-add them from upstream if you need the before/after showcases. Pinned commits for all sources: `SOURCES.lock.md`.

## Route → primary skills (the orchestrator's §5 map)

Which skill is **primary** per route — read it first, then the supporting skills it points to.

| Route (SKILL.md §5) | Primary | Support |
|---|---|---|
| R1 Landing / company site | `taste-skill/skills/taste-skill` | `oil-ui`, `anthropics-skills/frontend-design`, `ux-writing-skill`, `ui-ux-pro-max` |
| R2 Dashboard / SaaS | `interface-design` + `dashboard-design-skill` | `jakub-skills/better-layout`, `ibelick-ui-skills/baseline-ui`, `designer-skills/interaction-design` |
| R3 Critique / review / audit | `jakub-skills/better-interface` | `designer-skills/visual-critique`, `impeccable`, `wondelai-skills/ux-heuristics` |
| R4 De-slop ("looks AI-made") | `unslop/skills/unslop` | `interface-design/design-deslop`, `baseline-ui`, `world-class-web-design-os/ai-smell-detector`, `oil-ui` ban list |
| R5 Architecture / flow diagram | `diagram-design` | — |
| R6 Figma → code | `jakub-skills/build-design` | `design-system-skills/tools/figma` |
| R7 3 directions | `oil-ui` direction workflow | `jakub-skills/variant`, `emil-skills/prototype` |
| R8 Data viz / charts | `data-visualization-skill/skill` (Bertin/Tufte) | `karthik-dataviz` (dataviz-selector, dataviz-color, chart-annotations, dataviz-precision, dataviz-eval), `dataviz-design-skill`, `dashboard-design-skill` (layout) |
| R9 Native iOS | `platform-design-skills/skills/ios` | `hig-agent-skills`, `emil-skills/apple-design`, `wondelai-skills/ios-hig-design` |
| R10 Native Android | `platform-design-skills/skills/android` | `material-design-3`, `jakub-skills/better-layout` |
| R11 Design tokens / multi-theme / dark mode | `design-tokens-skill` + `design-system-skills/skills/tokens/*` | `design-system-skills/patterns/dark-mode`, `tools/style-dictionary`, `jakub-skills/better-colors`, `ibelick-ui-skills/create-design-md` |
| R12 Content design | `ux-writing-skill` | `jakub-skills/better-writing`, `taste-skill` copy references |
| R13 Design system / DESIGN.md | `ibelick-ui-skills/create-design-md` | `design-system-skills`, `claude-skill-design-md`, `juliano-designer-skills/design-tokens` |
| R14 Motion / animations | `emil-skills` (emil-design-eng, animate) | `motion-design-skill`, `design-motion-principles`, `oil-ui/references/motion` |
| R15 Palette / fonts for industry | `ui-ux-pro-max` (search.py) | `jakub-skills/better-colors`, `better-typography`, `wondelai-skills/web-typography` |
| R16 A11y audit | `jakub-skills/better-accessibility` | `design-system-skills/skills/accessibility/*`, `ibelick-ui-skills/fixing-accessibility`, `platform-design-skills/skills/web` |
| R17 Photos / icons / imagery | `oil-ui/references/media` | `taste-skill` photos/icons references, `jakub-skills/better-ui` |
| R18 Web project, OS-style | `world-class-web-design-os/.codex/skills/web-design-orchestrator` | this SKILL.md as the value map |

How to use: see README.md. Below — a detailed breakdown of each source with a full skill inventory.


---


## 1. anthropics/skills — the official Anthropic skills

- **Author:** Anthropic
- **License:** Apache-2.0 (LICENSE.txt inside each skill)
- **Size:** 11.5 MB · 448 files
- **What it is:** The official Anthropic skills repository. For design, the essentials are `frontend-design` (the origin of the whole anti-default school: calibration of AI-design tells, two-pass planning, restraint), `canvas-design` (graphic design with bundled fonts), `brand-guidelines`, `theme-factory` (10 ready-made themes), `web-artifacts-builder`, `webapp-testing`. The rest are document skills (docx/pptx/xlsx/pdf), mcp-builder, skill-creator, etc. — included as-is.
- **Where the skills live:** `skills/<name>/` — every skill is self-contained (SKILL.md + LICENSE.txt)
- **Installation:** Claude Code: `/plugin marketplace add anthropics/skills` → `/plugin install`; or copy the needed skill into `.claude/skills/<name>/`. On Claude.ai — upload a per-skill zip (200-file limit).
- **Note:** Fonts in canvas-design ship with OFL licenses (the *-OFL.txt files sit next to them).

### Skill inventory (20)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `academy-guide` | `skills/academy-guide/SKILL.md` | Stop and check this skill before finishing any reply to a question about how to use Claude or a Claude product — it recommends matching courses, tutorials, and use cases from Claude Academy (academy.claude.com), Anthr… |
| `algorithmic-art` | `skills/algorithmic-art/SKILL.md` | Creating algorithmic art using p5.js with seeded randomness and interactive parameter exploration. Use this when users request creating art using code, generative art, algorithmic art, flow fields, or particle systems… |
| `brand-guidelines` | `skills/brand-guidelines/SKILL.md` | Applies Anthropic's official brand colors and typography to any sort of artifact that may benefit from having Anthropic's look-and-feel. Use it when brand colors or style guidelines, visual formatting, or company desi… |
| `canvas-design` | `skills/canvas-design/SKILL.md` | Create beautiful visual art in .png and .pdf documents using design philosophy. You should use this skill when the user asks to create a poster, piece of art, design, or other static piece. Create original visual desi… |
| `claude-api` | `skills/claude-api/SKILL.md` | Reference for the Claude API / Anthropic SDK — model ids, pricing, params, streaming, tool use, MCP, agents, caching, token counting, model migration. TRIGGER — read BEFORE opening the target file; don't skip because … |
| `discernment-nudge` | `skills/discernment-nudge/SKILL.md` | After you give a substantive answer or draft that the user may act on — advice or recommendations, drafted artifacts such as goals, plans, pitches, proposals, or emails, estimates or projections, analysis or interpret… |
| `doc-coauthoring` | `skills/doc-coauthoring/SKILL.md` | Guide users through a structured workflow for co-authoring documentation. Use when user wants to write documentation, proposals, technical specs, decision docs, or similar structured content. This workflow helps users… |
| `docx` | `skills/docx/SKILL.md` | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Word templates (.dotx files). Triggers include: any mention of 'Word doc', 'word document', '.docx', '.dotx',… |
| `frontend-design` | `skills/frontend-design/SKILL.md` | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices that don't read as templated defaults. |
| `internal-comms` | `skills/internal-comms/SKILL.md` | A set of resources to help me write all kinds of internal communications, using the formats that my company likes to use. Claude should use this skill whenever asked to write some sort of internal communications (stat… |
| `mcp-builder` | `skills/mcp-builder/SKILL.md` | Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with external services through well-designed tools. Use when building MCP servers to integrate external APIs or service… |
| `pdf` | `skills/pdf/SKILL.md` | Use this skill whenever the user wants to do anything with PDF files. This includes reading or extracting text/tables from PDFs, combining or merging multiple PDFs into one, splitting PDFs apart, rotating pages, addin… |
| `pptx` | `skills/pptx/SKILL.md` | Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. This includes: creating slide decks, pitch decks, or presentations; reading, parsing, or extracting text from any .pptx… |
| `skill-creator` | `skills/skill-creator/SKILL.md` | Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, edit, or optimize an existing skill, run evals to test a skill, benchmark skill… |
| `slack-gif-creator` | `skills/slack-gif-creator/SKILL.md` | Knowledge and utilities for creating animated GIFs optimized for Slack. Provides constraints, validation tools, and animation concepts. Use when users request animated GIFs for Slack like "make me a GIF of X doing Y f… |
| `theme-factory` | `skills/theme-factory/SKILL.md` | Toolkit for styling artifacts with a theme. These artifacts can be slides, docs, reportings, HTML landing pages, etc. There are 10 pre-set themes with colors/fonts that you can apply to any artifact that has been crea… |
| `web-artifacts-builder` | `skills/web-artifacts-builder/SKILL.md` | Suite of tools for creating elaborate, multi-component claude.ai HTML artifacts using modern frontend web technologies (React, Tailwind CSS, shadcn/ui). Use for complex artifacts requiring state management, routing, o… |
| `webapp-testing` | `skills/webapp-testing/SKILL.md` | Toolkit for interacting with and testing local web applications using Playwright. Supports verifying frontend functionality, debugging UI behavior, capturing browser screenshots, and viewing browser logs. |
| `xlsx` | `skills/xlsx/SKILL.md` | Use this skill any time a spreadsheet file is the primary input or output. This means any task where the user wants to: open, read, edit, or fix an existing .xlsx, .xlsm, .xltx, .csv, or .tsv file (e.g., adding column… |
| `template-skill` | `template/SKILL.md` | Replace with description of the skill and when Claude should use it. |


## 2. nextlevelbuilder/ui-ux-pro-max-skill — UI UX Pro Max

- **Author:** NextLevelBuilder
- **License:** MIT
- **Size:** 22.2 MB · 758 files
- **What it is:** Design intelligence with a search engine (BM25, pure Python): 80 UI styles, 194 industry palettes, 74 font pairings, 34 landing patterns, 141 UX rules, 194 industry reasoning rules, a design-system generator with ASCII output and token export (DTCG/CSS). There are now seven skills: the `ui-ux-pro-max` core + `ui-styling`, `design-system`, `brand`, `slides`, `banner-design`, `design`. All CSV databases live in `src/ui-ux-pro-max/data/` (styles.csv, colors.csv, typography.csv, landing.csv, ui-reasoning.csv, ux-guidelines.csv, charts.csv, google-fonts.csv, icons.csv, etc.).
- **Where the skills live:** `.claude/skills/<name>/` (7 skills); the data source — `src/ui-ux-pro-max/`
- **Installation:** `npm install -g ui-ux-pro-max-cli` → `uipro init --ai claude|cursor|codex|...` (22 platforms, `--global` supported); Claude Code: `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`. Requires Python 3 (stdlib only).
- **Note:** Direct data queries: `python3 <skill>/scripts/search.py "query" --domain style|color|typography|landing|ux|chart|icons --design-system`.

### Skill inventory (13)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `banner-design` | `.claude/skills/banner-design/SKILL.md` | Design banners for social media, ads, website heroes, creative assets, and print. Multiple art direction options with optional generated or supplied visuals. Actions: design, create, generate banner. Platforms: Facebo… |
| `brand` | `.claude/skills/brand/SKILL.md` | Brand voice, visual identity, messaging frameworks, asset management, brand consistency. Activate for branded content, tone of voice, marketing assets, brand compliance, style guides. |
| `design` | `.claude/skills/design/SKILL.md` | Comprehensive design skill: brand identity, design tokens, UI styling, logo generation (55 styles, Gemini, Atlas Cloud, MuAPI, or UberLLM AI), corporate identity program (50 deliverables, CIP mockups), HTML presentati… |
| `design-system` | `.claude/skills/design-system/SKILL.md` | Token architecture, component specifications, and slide generation. Three-layer tokens (primitive→semantic→component), CSS variables, spacing/typography scales, component specs, strategic slide creation. Use for desig… |
| `slides` | `.claude/skills/slides/SKILL.md` | Create strategic HTML presentations with Chart.js, design tokens, responsive layouts, copywriting formulas, and contextual slide strategies. |
| `ui-styling` | `.claude/skills/ui-styling/SKILL.md` | Create beautiful, accessible user interfaces with shadcn/ui components (built on Radix UI + Tailwind), Tailwind CSS utility-first styling, and canvas-based visual designs. Use when building user interfaces, implementi… |
| `ui-ux-pro-max` | `.claude/skills/ui-ux-pro-max/SKILL.md` | UI/UX design intelligence for web, mobile, and desktop. This skill should be used when designing, building, reviewing, or fixing interfaces, including pages, components, design systems, accessibility, interaction, res… |
| `banner-design` | `cli/assets/skills/banner-design/SKILL.md` | Design banners for social media, ads, website heroes, creative assets, and print. Multiple art direction options with optional generated or supplied visuals. Actions: design, create, generate banner. Platforms: Facebo… |
| `brand` | `cli/assets/skills/brand/SKILL.md` | Brand voice, visual identity, messaging frameworks, asset management, brand consistency. Activate for branded content, tone of voice, marketing assets, brand compliance, style guides. |
| `design` | `cli/assets/skills/design/SKILL.md` | Comprehensive design skill: brand identity, design tokens, UI styling, logo generation (55 styles, Gemini, Atlas Cloud, MuAPI, or UberLLM AI), corporate identity program (50 deliverables, CIP mockups), HTML presentati… |
| `design-system` | `cli/assets/skills/design-system/SKILL.md` | Token architecture, component specifications, and slide generation. Three-layer tokens (primitive→semantic→component), CSS variables, spacing/typography scales, component specs, strategic slide creation. Use for desig… |
| `slides` | `cli/assets/skills/slides/SKILL.md` | Create strategic HTML presentations with Chart.js, design tokens, responsive layouts, copywriting formulas, and contextual slide strategies. |
| `ui-styling` | `cli/assets/skills/ui-styling/SKILL.md` | Create beautiful, accessible user interfaces with shadcn/ui components (built on Radix UI + Tailwind), Tailwind CSS utility-first styling, and canvas-based visual designs. Use when building user interfaces, implementi… |


## 3. Leonxlnx/taste-skill — tasteskill 2.5.1 (design-taste-frontend)

- **Author:** Leonxlnx
- **License:** MIT
- **Size:** 35.6 MB · 1665 files
- **What it is:** The anti-slop skill for building websites at the figma.com/x.ai level: business-kind classification (software/gaming/tech/product/service/place), one section per screen, equal edges, real photographs and icons, a hero entrance + 1–2 moments, shaders only for tech, and a finish gate in real headless Chrome. Inside — a working toolkit: scripts/ (start, consistency, layout/deal, photos, icons, effects, moments, perf, shoot, gate, copy-lint), an assets kit (starter.html, system.css, layout, UI fragments, diagrams, the photo library), references (layout-v4, sections, copy, motion, cards, diagrams, effects…).
- **Where the skills live:** `skills/taste-skill/` — the full skill with scripts and assets
- **Installation:** `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"`; Claude Code: `/plugin marketplace add Leonxlnx/taste-skill`. Needs Node 22+ and Chrome/Edge/Chromium (ffmpeg optional).
- **Note:** The older skills (high-end-visual-design, minimalist-ui, etc.) moved to taste-skill-classics; only the current one lives here.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `design-taste-frontend` | `skills/taste-skill/SKILL.md` | tasteskill 2.5.1, the anti-slop frontend skill. Builds professional company websites at the level of figma.com and x.ai: plain copy in a voice of its own, one system, one section per screen, equal edges, real photogra… |


## 4. pbakaus/impeccable — the design command vocabulary (v4.12)

- **Author:** Paul Bakaus
- **License:** Apache-2.0
- **Size:** 92 MB · 5036 files (including the site and tests)
- **What it is:** A single `impeccable` skill: 24 commands (shape/init/document/extract · bolder/quieter/distill/colorize/typeset/layout/animate/delight/overdrive · critique/audit · polish/harden/clarify/adapt/optimize/onboard · live/generate) — each with its own playbook in `reference/` (47 files: new-work, craft-floor, critique + rubric, foundations, document/DESIGN.md, hooks, live…), a launcher script with a self-contained engine, and PRODUCT.md/DESIGN.md context. Plus an AI-slop detector (62 deterministic rules) in the CLI and hook mode.
- **Where the skills live:** `.claude/skills/impeccable/` (and identical builds in .cursor/.codex/.dsh/.gemini/... — one per tool; `plugin/` is packaging)
- **Installation:** Recommended: `npx impeccable install` (installs the skill + design hook + subagents for the detected tools); manually — copy `.claude/skills/impeccable` into `.claude/skills/`. The engine downloads on first run.
- **Note:** The impeccable.style site docs are in `public/`; tests in `tests/`. Copied as-is.

### Skill inventory (23)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `impeccable` | `.agent/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.agents/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.claude/skills/impeccable/SKILL.md` | Use to design, redesign, critique, audit, polish or animate a frontend: websites, landing pages, dashboards, app UI, components, native iOS/Android screens, or a design system (DESIGN.md). |
| `impeccable` | `.cursor/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.devin/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.dsh/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.gemini/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.github/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.grok/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.hermes/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.kiro/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.omp/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.opencode/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.pi/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.qoder/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.rovodev/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.trae/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.trae-cn/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.veto/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `.vibe/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `cursor-plugin/skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |
| `impeccable` | `plugin/skills/impeccable/SKILL.md` | Use to design, redesign, critique, audit, polish or animate a frontend: websites, landing pages, dashboards, app UI, components, native iOS/Android screens, or a design system (DESIGN.md). |
| `impeccable` | `workspace/custom-skills/impeccable/SKILL.md` | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashboards, product UI, components, forms, se… |


## 5. cathrynlavery/diagram-design — slop-free diagrams (v2.6)

- **Author:** Cathryn Lavery (LittleMight)
- **License:** MIT
- **Size:** 32.1 MB · 791 files
- **What it is:** Publication-quality diagrams as one self-contained HTML with inline SVG in the user's brand: 52 types (data-flow, IT-state, sequence, ER, org, etc.), the deletion-first philosophy, 4/10 density, ≤9 nodes, 6 connector rules, semantic tokens with a contrast contract, import from draw.io/Mermaid/Excalidraw/PlantUML, SVG/PNG/PDF export. Inside: ~66 references (style-guide, layout-budget, primitive-*, one type-* per diagram type), 115+ HTML examples, Python scripts (self_check, verify_geometry, export_svg/png/pdf, extractors).
- **Where the skills live:** `skills/diagram-design/`
- **Installation:** Copy `skills/diagram-design` into your agent's skills folder; the exact command is in the source README.
- **Note:** Icons — Tabler (MIT) and Simple Icons (CC0); notices in THIRD_PARTY_LICENSES.md.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `diagram-design` | `skills/diagram-design/SKILL.md` | Create branded architecture, architecture delta, IT current-state, flowchart, sequence, state machine, ER/data model, steps, timeline, git graph, swimlane, quadrant, radar/spider, polar chart (polar/radial lollipop), … |


## 6. emilkowalski/skills — Emil Kowalski's motion canon

- **Author:** Emil Kowalski (author of Sonner, Vaul; ex-Vercel/Linear)
- **License:** MIT
- **Size:** 1.0 MB · 39 files
- **What it is:** 20 skills on motion and design engineering: the flagship `emil-design-eng` (philosophy + an animation decision framework with exact values), `animate` (build order), `review-animations` (10 standards + escalations + verdict), `choreograph` (group choreography), `apple-design` (spring physics, materials, wayfinding), `animation-performance`, `animation-vocabulary` (a glossary of ~90 terms), `gestures`, `remove-animations`, `find-animation-opportunities`, `improve-animations`, `learn-taste`, `break-ui`, `mobile-native`, `prototype`, `pick-ui-library`, `ask-emil`, `ask-sonner`, `animate-expo`, `write-swift`. Plus ui-cheatsheet.md and performance-cheatsheet.md at the root.
- **Where the skills live:** `skills/<name>/`
- **Installation:** `npx skills add emilkowalski/skills` (all skills) or copy individual folders.

### Skill inventory (20)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `animate` | `skills/animate/SKILL.md` | Build an animation from scratch, making the decisions in the order that determines whether it feels right — should it animate at all, what purpose, which tool, which properties, which curve and duration, how it interr… |
| `animate-expo` | `skills/animate-expo/SKILL.md` | Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, which thread it runs on, which properties, spring or timing, how the gesture ha… |
| `animation-performance` | `skills/animation-performance/SKILL.md` | Keep web animations inside the frame budget — animate composite-only properties, keep motion off the main thread when the page is busy, and find the cause when an animation drops frames. Use when an animation is janky… |
| `animation-vocabulary` | `skills/animation-vocabulary/SKILL.md` | Reverse-lookup glossary that turns a vague description of a web animation or motion effect into its exact term ("the bouncy thing when a popover opens" → Pop in; "the iOS rubber-band scroll" → Rubber-banding). Use whe… |
| `apple-design` | `skills/apple-design/SKILL.md` | Apple's approach to interface design and fluid, physical motion, translated for the web. Use when building or reviewing gesture-driven UI, spring animations, drag/swipe/sheet interactions, momentum and interruptible t… |
| `ask-emil` | `skills/ask-emil/SKILL.md` | Ask which skill or flow fits your situation. A router over the skills in this repo. |
| `ask-sonner` | `skills/ask-sonner/SKILL.md` | Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toasts, updating, dismissing and persisting toasts, styling, theming and icons, positioning … |
| `break-ui` | `skills/break-ui/SKILL.md` | Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji, extreme numbers — then render i… |
| `choreograph` | `skills/choreograph/SKILL.md` | Coordinate several elements that animate together — decide what moves, in what order, how much they overlap, and what stays still — so a group reads as one intentional motion instead of a pile of separate animations. … |
| `emil-design-eng` | `skills/emil-design-eng/SKILL.md` | Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make software feel great. Use when building or reviewing a UI component's interactions… |
| `find-animation-opportunities` | `skills/find-animation-opportunities/SKILL.md` | Search a codebase or UI for places that don't animate but should, and reject everything that shouldn't. Read-only; it proposes motion with exact values, it does not implement it. Use when the user asks "what could be … |
| `gestures` | `skills/gestures/SKILL.md` | Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible. Use when building or fixing anything the user drags, swipes, flings, holds, or dismisses with a gesture — drawers, sheets, sw… |
| `improve-animations` | `skills/improve-animations/SKILL.md` | Survey a codebase's animation and motion code as a senior motion advisor, then produce a prioritized audit and self-contained implementation plans for other agents (or cheaper models) to execute. Read-only on source c… |
| `learn-taste` | `skills/learn-taste/SKILL.md` | Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check. |
| `mobile-native` | `skills/mobile-native/SKILL.md` | Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something that feels installed. Covers sticky hover states, tap highlight flashes, the 100vh bug, in… |
| `pick-ui-library` | `skills/pick-ui-library/SKILL.md` | Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization, drag and drop, state, styling. |
| `prototype` | `skills/prototype/SKILL.md` | Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live and promote the one that feels right. |
| `remove-animations` | `skills/remove-animations/SKILL.md` | Find the animations an interface doesn't need and remove them — motion on keyboard actions, high-frequency surfaces, functional data, and decoration with no purpose — then clean up what they leave behind. Edits code, … |
| `review-animations` | `skills/review-animations/SKILL.md` | Reviews animation and motion code against a high craft bar derived from Emil Kowalski's design engineering philosophy. Default to flagging; approval is earned. |
| `write-swift` | `skills/write-swift/SKILL.md` | How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, main-actor-by-default, actors, task groups), protocols and generics (some vs any), API de… |


## 7. google-labs-code/stitch-skills — skills for Google Stitch MCP

- **Author:** Google Labs
- **License:** Apache-2.0
- **Size:** 0.5 MB · 103 files
- **What it is:** 16 skills in three plugins for working with Stitch (Google's AI UI-design tool) via MCP: `stitch-design` (code-to-design, extract-design-md, extract-static-html, generate-design, manage-design-system, upload-to-stitch), `stitch-build` (react-components, react-native, react-vite-dashboard, remotion, shadcn-ui), `stitch-utilities` (design-md — synthesize DESIGN.md from a Stitch project, enhance-prompt — prompt enhancement, site-md — SITE.md, stitch-loop — iterative building with a baton pass, taste-design — a semantic design system).
- **Where the skills live:** `plugins/<plugin>/skills/<name>/`
- **Installation:** Requires the Stitch MCP server (see the source README and stitch.withgoogle.com). The skills also work locally.

### Skill inventory (16)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `stitch::react-components` | `plugins/stitch-build/skills/react-components/SKILL.md` | Converts Stitch designs into modular Vite and React components, or syncs/updates existing React components to align with the latest Stitch designs, using system-level networking and AST-based validation. |
| `stitch::react-native` | `plugins/stitch-build/skills/react-native/SKILL.md` | Convert Stitch HTML designs to React Native components, or syncs/updates existing native components to align with the latest Stitch designs, using StyleSheet. |
| `react-vite-dashboard` | `plugins/stitch-build/skills/react-vite-dashboard/SKILL.md` | Convert Stitch designs into production React + Vite dashboards with TanStack Query, accessible tokens from DESIGN.md, and Web3-ready patterns (ethers/viem). |
| `remotion` | `plugins/stitch-build/skills/remotion/SKILL.md` | Generate walkthrough videos from Stitch projects using Remotion with smooth transitions, zooming, and text overlays |
| `shadcn-ui` | `plugins/stitch-build/skills/shadcn-ui/SKILL.md` | Expert guidance for integrating and building applications with shadcn/ui components, including component discovery, installation, customization, and best practices. |
| `stitch::code-to-design` | `plugins/stitch-design/skills/code-to-design/SKILL.md` | Convert frontend code (Vite, React, Angular, Vue, etc.) to a Stitch Design by chaining static HTML extraction, design system extraction, and file upload. **ALWAYS** use this skill when the user's intent is to move exi… |
| `stitch::extract-design-md` | `plugins/stitch-design/skills/extract-design-md/SKILL.md` | Extract a comprehensive design system (DESIGN.md) directly from frontend source code — React, Vue, Svelte, Angular, plain HTML/CSS, or any web framework. Analyzes component files, stylesheets, Tailwind configs, theme … |
| `stitch::extract-static-html` | `plugins/stitch-design/skills/extract-static-html/SKILL.md` | Extract self-contained static HTML from a built web application or React components by inlining CSS and images. Use this skill whenever you need to capture a specific UI state, share a static version of a page, or pre… |
| `stitch::generate-design` | `plugins/stitch-design/skills/generate-design/SKILL.md` | Generate new screens from text prompts or images, edit existing screens with prompts and design system tokens, and generate design variants using Stitch MCP. Includes prompt enhancement pipeline, design mappings, prof… |
| `stitch::manage-design-system` | `plugins/stitch-design/skills/manage-design-system/SKILL.md` | Manage design systems in Stitch using MCP tools. Includes retrieval of assets, creating/updating design systems in Stitch, and applying them to screens. |
| `stitch::upload-to-stitch` | `plugins/stitch-design/skills/upload-to-stitch/SKILL.md` | Upload local assets (images, mockups, extracted HTML, design markdown) to a Stitch project. ALWAYS use this skill when you need to upload visual assets, HTML pages, or design docs to Stitch, particularly when direct M… |
| `design-md` | `plugins/stitch-utilities/skills/design-md/SKILL.md` | Analyze Stitch projects and synthesize a semantic design system into DESIGN.md files |
| `enhance-prompt` | `plugins/stitch-utilities/skills/enhance-prompt/SKILL.md` | Transforms vague UI ideas into polished, Stitch-optimized prompts. Enhances specificity, adds UI/UX keywords, injects design system context, and structures output for better generation results. |
| `site-md` | `plugins/stitch-utilities/skills/site-md/SKILL.md` | Analyze a project description or site requirements and synthesize a project constitution into SITE.md for the Stitch Build Loop |
| `stitch-loop` | `plugins/stitch-utilities/skills/stitch-loop/SKILL.md` | Teaches agents to iteratively build websites using Stitch with an autonomous baton-passing loop pattern |
| `taste-design` | `plugins/stitch-utilities/skills/taste-design/SKILL.md` | Semantic Design System Skill for Google Stitch. Generates agent-friendly DESIGN.md files that enforce premium, anti-generic UI standards — strict typography, calibrated color, asymmetric layouts, perpetual micro-motio… |


## 8. Dammyjay93/interface-design — craft for dashboards/SaaS

- **Author:** Dammyjay93
- **License:** MIT
- **Size:** 0.1 MB · 15 files
- **What it is:** The `interface-design` skill (~500 lines): if another AI given a similar prompt would produce substantially the same output, you have failed; intent-first; domain exploration; hierarchy through weight and space; component discipline (the use-what-exists ladder); design-system memory in `.interface-design/system.md`; six named directions. Plus the `/design-review` command (review with the Linear/Apple bar) and `/design-deslop` (slop removal), and reference/system-template.md with examples.
- **Where the skills live:** `.claude/skills/interface-design/` + `.claude/commands/design-review.md`, `.claude/commands/design-deslop.md`
- **Installation:** Copy both folders (.claude/skills/... and .claude/commands/...) into the project or globally.
- **Note:** The repo has not been updated since June 2026; its motion section is superseded by Emil's canon.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `interface-design` | `.claude/skills/interface-design/SKILL.md` | Craft-first interface design for dashboards, admin panels, SaaS apps, tools, settings pages, data interfaces, and interactive products. Use when designing, building, reviewing, auditing, or refining product UI where v… |


## 9. jakubkrehel/skills — better-* craft & the review engine

- **Author:** Jakub Krehel (interfaces.dev)
- **License:** MIT
- **Size:** 0.3 MB · 90 files
- **What it is:** 16 skills with exact values and evidence-based review: `better-interface` (the orchestrator: lens order, 13 block-on-sight triggers, the Delete→platform→reuse→correct→add fix ladder), better-colors/typography/layout/motion/accessibility/ui/writing (each with reference files), `interface-review` (diff-scoped review: Introduced/Regression/Pre-existing), `build-design` (Figma/image → code using the project's tokens), `state-machine` (every component state), `variant` (3 variants on one axis), `break` (a stress test), `explain-interface`, `afk`, `upskill`. Plus AGENTS.md — a constitution for writing skills.
- **Where the skills live:** `skills/<name>/`
- **Installation:** `npx skills add jakubkrehel/skills` or copy the folders you need.

### Skill inventory (16)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `afk` | `skills/afk/SKILL.md` | Works through a project while you're away, finding improvements and new ideas, building the best of them on a local branch and leaving a report for when you're back. |
| `better-accessibility` | `skills/better-accessibility/SKILL.md` | Reviews and fixes keyboard and focus behavior, ARIA, accessible names, forms, screen-reader announcements, motion and zoom against WCAG 2.2. |
| `better-colors` | `skills/better-colors/SKILL.md` | Builds and checks color systems by generating palettes, naming semantic tokens, converting between formats and measuring contrast. |
| `better-interface` | `skills/better-interface/SKILL.md` | Reviews a screen, flow or whole interface across accessibility, layout, writing, typography, color, UI polish and motion, and returns one ranked report. |
| `better-layout` | `skills/better-layout/SKILL.md` | Sets grouping, alignment, reading order, responsive structure and room for translated text, so a layout holds up when it is resized, translated or mirrored. |
| `better-motion` | `skills/better-motion/SKILL.md` | Decides what should animate and builds it, with exact values for duration, easing, scale and distance and recipes for enters, exits, icon swaps, shared layout animation and drag. |
| `better-typography` | `skills/better-typography/SKILL.md` | Sets and reviews how text renders, from the type scale and spacing to font features, wrapping, truncation and punctuation. |
| `better-ui` | `skills/better-ui/SKILL.md` | Polishes surfaces and icons with exact values for border radius, optical alignment, shadows and icon states. |
| `better-writing` | `skills/better-writing/SKILL.md` | Writes and reviews interface copy, from labels and errors to empty states and confirmations, so it matches the product's voice and tells people what to do next. |
| `break` | `skills/break/SKILL.md` | Renders a component you choose under every scenario that can reach it on a temporary page and stress tests it. |
| `build-design` | `skills/build-design/SKILL.md` | Builds UI from a Figma file or a design image so it matches the design, using the project's existing tokens and components. |
| `explain-interface` | `skills/explain-interface/SKILL.md` | Explains how a website, a visual effect or an animation was built, from a live URL or a screenshot. |
| `interface-review` | `skills/interface-review/SKILL.md` | Reviews a branch, pull request or uncommitted change for the interface problems it introduced or regressed, across accessibility, layout, writing, typography, color, UI and motion. |
| `state-machine` | `skills/state-machine/SKILL.md` | Renders every state of a component you choose on a throwaway page, with mock data and a switcher, so you can work on each state. |
| `upskill` | `skills/upskill/SKILL.md` | Studies a project and your past agent sessions on it, proposes the skills, hooks and automations that would have saved you the most time, then builds the ones you pick. |
| `variant` | `skills/variant/SKILL.md` | Builds multiple variants of a component you're working on and helps you iterate and pick one. |


## 10. ibelick/ui-skills — skills for design engineers

- **Author:** ibelick (Steven Liu, ui-skills.com)
- **License:** MIT
- **Size:** 3.3 MB · 328 files
- **What it is:** 12 skills: `ui-skills-root` (a router via the CLI), `baseline-ui` (a MUST/SHOULD/NEVER anti-slop baseline), `improve-ui` (an evidence gate: contract/runtime/correction, max 3 findings, plans for an executor), `create-design-md` (the DESIGN.md protocol with YAML gates), `fixing-accessibility`, `fixing-motion-performance`, `fixing-metadata`, `component-canvas`, `create-canvas`, `device-frames`, `filming-software`, `photographing-software`. Plus 18 real DESIGN.md files (Amplitude, Vercel, Clerk, Atlassian…) in `src/content/design-md/` and the site/CLI/MCP server.
- **Where the skills live:** `skills/<name>/`
- **Installation:** `npx ui-skills` (selective install) or copy the folders you need; MCP — https://www.ui-skills.com/mcp.

### Skill inventory (12)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `baseline-ui` | `skills/baseline-ui/SKILL.md` | Quickly deslop UI code by fixing spacing, hierarchy, typography, and small layout issues. Use when the interface needs a fast cleanup or polish pass. |
| `component-canvas` | `skills/component-canvas/SKILL.md` | Build a full-screen, interactive canvas to explore existing UI components and their variants with pan and zoom. |
| `create-canvas` | `skills/create-canvas/SKILL.md` | Build a freeform canvas to explore, compare, and iterate on anything. |
| `create-design-md` | `skills/create-design-md/SKILL.md` | Create or update a DESIGN.md from an existing product repository or public website. Use when asked to document an interface's design language, reconstruct its visual system, extract design tokens and guidance from cur… |
| `device-frames` | `skills/device-frames/SKILL.md` | Create device-framed screenshots, product images, videos, or live UI mockups. Use when placing an image, recording, webpage, or component inside a phone, foldable, tablet, watch, laptop, monitor, or browser frame, inc… |
| `filming-software` | `skills/filming-software/SKILL.md` | Make a product film of software — a website or app filmed on a real screen through a real lens, as a sequence of moving shots joined by hard cuts, rendered frame by frame to MP4. Use for launch videos, product films, … |
| `fixing-accessibility` | `skills/fixing-accessibility/SKILL.md` | Audit and fix HTML accessibility issues including ARIA labels, keyboard navigation, focus management, color contrast, and form errors. Use when adding interactive controls, forms, dialogs, or reviewing WCAG compliance. |
| `fixing-metadata` | `skills/fixing-metadata/SKILL.md` | Audit and fix HTML metadata including page titles, meta descriptions, canonical URLs, Open Graph tags, Twitter cards, favicons, JSON-LD structured data, and robots directives. Use when adding SEO metadata, fixing soci… |
| `fixing-motion-performance` | `skills/fixing-motion-performance/SKILL.md` | Audit and fix animation performance issues including layout thrashing, compositor properties, scroll-linked motion, and blur effects. Use when animations stutter, transitions jank, or reviewing CSS/JS animation perfor… |
| `improve-ui` | `skills/improve-ui/SKILL.md` | Audit an existing product surface against its own design evidence, identify verified UI problems, and write self-contained implementation plans for another agent. Strictly read-only on product source. Use when asked t… |
| `photographing-software` | `skills/photographing-software/SKILL.md` | Create photographic images of software — a website or app shown on a real-looking laptop, display, tablet or phone, shot through a camera with depth of field, room light and film finish. Use for product photos, launch… |
| `ui-skills-root` | `skills/ui-skills-root/SKILL.md` | Use before UI-related work to select the smallest useful UI Skills context through the ui-skills CLI. |


## 11. Owl-Listener/designer-skills — 9 design-practice plugins

- **Author:** MC Dean (Owl-Listener)
- **License:** MIT
- **Size:** 0.8 MB · 205 files
- **What it is:** ~111 granular skills and 34 commands across the whole design cycle, as plugins: `ui-design` (typography-scale, color-system, visual-hierarchy, layout-grid, spacing-system, dark-mode-design, data-visualization, aesthetic-usability, the Gestalt laws…), `interaction-design` (form-design, loading-states, error-handling-ux, fitts/hicks/millers/doherty, micro-interaction-spec, interfaces-that-feel…), `design-systems` (design-token, motion-system, icon-system, naming-convention, accessibility-audit…), `design-research`, `ux-strategy`, `prototyping-testing`, `design-ops`, `designer-toolkit`, `visual-critique` (7 critique skills with an Observation→Problem→Fix contract). Every skill's description routes to its sibling skills.
- **Where the skills live:** `<plugin>/skills/<name>/` + `<plugin>/commands/*.md`
- **Installation:** Each plugin folder is a standalone Claude plugin (plugin.json inside); copy it into your plugins/skills folder.
- **Note:** INDEX.md at the repo root is a router across all skills.

### Skill inventory (111)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `design-critique` | `design-ops/skills/design-critique/SKILL.md` | Facilitate a structured team critique — framing, feedback rules, and actionable outcomes. Use when running a session with people in the room. For a solo expert review, use `heuristic-evaluation` (prototyping-testing). |
| `design-debt-audit` | `design-ops/skills/design-debt-audit/SKILL.md` | Inventory and prioritise accumulated design inconsistencies across a product. Use when drift has built up over time. For token coverage specifically use `design-token-audit` (designer-toolkit); for WCAG gaps use `acce… |
| `design-impact-reporting` | `design-ops/skills/design-impact-reporting/SKILL.md` | Communicate design's contribution to business and user outcomes in stakeholder language. Use when reporting results upward. For choosing the metrics in the first place, use `metrics-definition` (ux-strategy). |
| `design-qa-checklist` | `design-ops/skills/design-qa-checklist/SKILL.md` | Build a QA checklist for verifying that a build matches the design. Use at implementation review. For the spec engineers build from, use `handoff-spec`. |
| `design-review-process` | `design-ops/skills/design-review-process/SKILL.md` | Establish review gates — criteria, checkpoints, and approval flow. Use when work ships without consistent review. For running one individual session, use `design-critique`. |
| `design-sprint-plan` | `design-ops/skills/design-sprint-plan/SKILL.md` | Plan and facilitate a design sprint from challenge framing through prototype testing. Use when compressing discovery into days. For ongoing team cadence, use `team-workflow`. |
| `handoff-spec` | `design-ops/skills/handoff-spec/SKILL.md` | Write the implementation handoff — measurements, behaviours, assets, states, and edge cases. Use when engineering picks up the work. For verifying the result afterwards use `design-qa-checklist`; for reusable library … |
| `team-workflow` | `design-ops/skills/team-workflow/SKILL.md` | Design the team's operating rhythm — task management, collaboration rituals, and tooling. Use when the day-to-day cadence needs structure. For a time-boxed sprint, use `design-sprint-plan`. |
| `version-control-strategy` | `design-ops/skills/version-control-strategy/SKILL.md` | Define version control for design files, components, and libraries — branching, naming, and release. Use when file history is chaotic. For design system contribution rules, use `design-system-governance` (design-syste… |
| `affinity-diagram` | `design-research/skills/affinity-diagram/SKILL.md` | Cluster many qualitative data points into themes and insight statements. Use when synthesising across multiple sessions or sources. For a single transcript use `summarize-interview`; for one segment's inner state use … |
| `behavioural-analytics` | `design-research/skills/behavioural-analytics/SKILL.md` | Read funnels, retention curves, and event data as a designer — separating a design problem from a tracking artefact. Use when handed product data you did not design and asked why people drop off. For choosing what to … |
| `card-sort-analysis` | `design-research/skills/card-sort-analysis/SKILL.md` | Analyse open or closed card sort results into a proposed grouping and label set. Use after running a sort study. For turning that evidence into a full structure, use `information-architecture` (ux-strategy). |
| `diary-study-plan` | `design-research/skills/diary-study-plan/SKILL.md` | Design a diary study — prompts, cadence, duration, participant criteria, and analysis frame. Use when behaviour unfolds over days or weeks. For a single-session study, use `usability-test-plan`. |
| `empathy-map` | `design-research/skills/empathy-map/SKILL.md` | Build a Says, Thinks, Does, Feels map for one user or segment. Use when sharing user understanding quickly. For a composite archetype with goals and behaviours use `user-persona`; for cross-session themes use `affinit… |
| `interview-script` | `design-research/skills/interview-script/SKILL.md` | Write a structured interview guide — warm-up, core exploration, and wrap-up. Use before running interviews. For analysing what comes back, use `summarize-interview`. |
| `jobs-to-be-done` | `design-research/skills/jobs-to-be-done/SKILL.md` | Map functional, emotional, and social jobs with outcome expectations. Use when reframing decisions around motivation rather than features. For who the user is, use `user-persona`. |
| `journey-map` | `design-research/skills/journey-map/SKILL.md` | Map one persona's end-to-end experience with stages, touchpoints, emotions, and pain points. Use when improving an existing experience. For the multi-channel ecosystem use `experience-map` (ux-strategy); for screen-le… |
| `qual-quant-triangulation` | `design-research/skills/qual-quant-triangulation/SKILL.md` | Reconcile what the numbers say with what users say, and design the study that settles it rather than restates it. Use when behavioural data and research findings point different ways. For reading the data on its own, … |
| `research-repository` | `design-research/skills/research-repository/SKILL.md` | Build a repository that makes findings findable, reusable, and cumulative across teams. Use when the same research keeps getting redone. For synthesising one study, use `affinity-diagram`. |
| `summarize-interview` | `design-research/skills/summarize-interview/SKILL.md` | Turn one interview transcript into themes, supporting quotes, and action items. Use immediately after a session. For synthesising many sessions at once, use `affinity-diagram`. |
| `survey-design` | `design-research/skills/survey-design/SKILL.md` | Design unbiased survey instruments — question wording, scales, and sampling — to measure attitudes at scale. Use when you need quantitative breadth. For behavioural experiments, use `a-b-test-design` (prototyping-test… |
| `usability-test-plan` | `design-research/skills/usability-test-plan/SKILL.md` | Design a usability study — research questions, methodology, participant criteria, metrics, and facilitation guide. Use when planning the study as a whole. For writing the task scenarios inside it, use `test-scenario` … |
| `user-persona` | `design-research/skills/user-persona/SKILL.md` | Build research-grounded personas with goals, frustrations, and behavioural patterns. Use when decisions need a consistent user reference. For one session's emotional snapshot use `empathy-map`; for motivation framing … |
| `accessibility-audit` | `design-systems/skills/accessibility-audit/SKILL.md` | Audit an existing interface against WCAG, producing findings with severity ratings and remediation steps. Use when you have a design or build to assess now. Not for planning future sessions with assistive-technology u… |
| `component-spec` | `design-systems/skills/component-spec/SKILL.md` | Specify one component — props, states, variants, accessibility, and usage rules. Use when defining a library component. For the reusable doc scaffold use `documentation-template`; for a problem-solution pattern use `p… |
| `design-system-governance` | `design-systems/skills/design-system-governance/SKILL.md` | Define how the system evolves — contribution model, versioning, deprecation, and change management. Use when multiple teams contribute. For driving uptake use `design-system-adoption` (designer-toolkit); for design fi… |
| `design-token` | `design-systems/skills/design-token/SKILL.md` | Define and organise tokens for colour, spacing, type, and elevation with naming and usage rules. Use when establishing the token layer. For auditing existing usage use `design-token-audit` (designer-toolkit); for mult… |
| `documentation-template` | `design-systems/skills/documentation-template/SKILL.md` | Generate a reusable documentation scaffold for components, patterns, or guidelines. Use when standardising how the system is documented. For the content of one component's spec, use `component-spec`. |
| `icon-system` | `design-systems/skills/icon-system/SKILL.md` | Specify an icon system — grid, sizing, stroke weight, naming, categories, and implementation. Use when standardising iconography. For broader illustration, use `illustration-style` (ui-design). |
| `localization-design` | `design-systems/skills/localization-design/SKILL.md` | Design for multiple languages, writing directions, and cultural contexts — text expansion, RTL mirroring, and locale formats. Use when shipping beyond one locale. For the words themselves, use `ux-writing` (designer-t… |
| `motion-system` | `design-systems/skills/motion-system/SKILL.md` | Define motion tokens — durations, easing vocabulary, and reduced-motion handling — for consistency product-wide. Use when standardising motion across a system. For crafting one specific animation, use `animation-princ… |
| `naming-convention` | `design-systems/skills/naming-convention/SKILL.md` | Establish naming rules for components, tokens, and layers with patterns and worked examples. Use when names are inconsistent or being set. For what the tokens actually contain, use `design-token`. |
| `pattern-library` | `design-systems/skills/pattern-library/SKILL.md` | Structure a pattern entry — problem context, solution, usage examples, and related patterns. Use when documenting a recurring solution rather than a component. For a single component's API, use `component-spec`. |
| `theming-system` | `design-systems/skills/theming-system/SKILL.md` | Design theming architecture — brand variants, dark mode, and high-contrast — mapped through token layers. Use when one system must serve multiple themes. For a single palette use `color-system` (ui-design); for dark m… |
| `case-study` | `designer-toolkit/skills/case-study/SKILL.md` | Craft a portfolio case study with narrative arc, process evidence, and outcomes. Use when telling a project's story to an external audience. For an internal stakeholder deck, use `presentation-deck`. |
| `design-negotiation` | `designer-toolkit/skills/design-negotiation/SKILL.md` | Advocate for design quality, scope, and timeline with partners and leadership using evidence and shared goals. Use in the conversation itself. For the commercial vocabulary behind it, use `business-design` (ux-strategy). |
| `design-rationale` | `designer-toolkit/skills/design-rationale/SKILL.md` | Write rationale connecting decisions to user needs, business goals, and principles. Use when a decision needs defending in writing. For a live conversation, use `design-negotiation`. |
| `design-system-adoption` | `designer-toolkit/skills/design-system-adoption/SKILL.md` | Create adoption strategy and enablement materials to drive design system usage. Use when the system exists but teams ignore it. For contribution and versioning rules, use `design-system-governance` (design-systems). |
| `design-token-audit` | `designer-toolkit/skills/design-token-audit/SKILL.md` | Audit token usage across a product for coverage, drift, and hard-coded values. Use when tokens exist and you suspect they are being bypassed. For defining tokens in the first place, use `design-token` (design-systems). |
| `presentation-deck` | `designer-toolkit/skills/presentation-deck/SKILL.md` | Structure a design presentation for a specific audience and decision. Use when presenting internally. For a portfolio narrative use `case-study`; for the written argument use `design-rationale`. |
| `ux-writing` | `designer-toolkit/skills/ux-writing/SKILL.md` | Write interface copy — microcopy, error messages, empty states, and CTAs. Use when the words are the deliverable. For content structure and ownership, use `content-strategy` (ux-strategy). |
| `animation-principles` | `interaction-design/skills/animation-principles/SKILL.md` | Apply animation principles — easing, staging, follow-through — to one specific UI motion. Use when tuning how an animation feels. For product-wide duration and easing tokens use `motion-system` (design-systems); for a… |
| `conversational-ux` | `interaction-design/skills/conversational-ux/SKILL.md` | Design voice and conversational interfaces — dialog flows, error recovery, and persona. Use when the interface speaks and listens rather than being tapped. For graphical input collection, use `form-design`. |
| `doherty-threshold` | `interaction-design/skills/doherty-threshold/SKILL.md` | Apply the Doherty Threshold — keep system response under 400ms to preserve user flow. Use when diagnosing perceived slowness or setting a performance budget. For what to show during unavoidable waits, use `loading-sta… |
| `error-handling-ux` | `interaction-design/skills/error-handling-ux/SKILL.md` | Design error prevention, detection, and recovery across a product — message content, placement, and escape routes. Use when errors span multiple flows. For validation inside a single form, use `form-design`. |
| `feedback-patterns` | `interaction-design/skills/feedback-patterns/SKILL.md` | Design confirmations, status updates, and notifications that tell users an action registered. Use when the system must acknowledge success or change. For waiting states use `loading-states`; for failures use `error-ha… |
| `fitts-law` | `interaction-design/skills/fitts-law/SKILL.md` | Apply Fitts's Law — target acquisition time depends on size and distance. Use when sizing and positioning controls, especially for touch. For how many controls to show at once, use `hicks-law`. |
| `form-design` | `interaction-design/skills/form-design/SKILL.md` | Design a form end to end — field order, grouping, validation, and completion. Use when the artifact is a form. For product-wide error strategy use `error-handling-ux`; for first-run signup use `onboarding-design`. |
| `gesture-patterns` | `interaction-design/skills/gesture-patterns/SKILL.md` | Design gesture interactions for touch and pointer — swipe, drag, long-press, and their discoverability. Use when input is gestural. For OS-standard gestures on iOS and Android, use `platform-conventions` (ui-design). |
| `hicks-law` | `interaction-design/skills/hicks-law/SKILL.md` | Apply Hick's Law — decision time grows with the number of simultaneous choices. Use when a screen offers too many options at once. For how many items survive in memory afterwards, use `millers-law`. |
| `interfaces-that-feel` | `interaction-design/skills/interfaces-that-feel/SKILL.md` | Apply an emotional resonance lens to a UI that is technically correct but flat, prescribing changes at the copy, motion, and interaction layer. Use when a design tests fine but lands cold. For the polish-perception ar… |
| `jakobs-law` | `interaction-design/skills/jakobs-law/SKILL.md` | Apply Jakob's Law — users expect your product to work like the others they already use. Use when deciding whether to innovate on a familiar pattern. For OS-mandated conventions specifically, use `platform-conventions`… |
| `loading-states` | `interaction-design/skills/loading-states/SKILL.md` | Design waiting experiences — spinners, skeletons, optimistic updates, and progressive reveal. Use when content takes time to arrive. For the latency budget itself use `doherty-threshold`; for success confirmation use … |
| `micro-interaction-spec` | `interaction-design/skills/micro-interaction-spec/SKILL.md` | Specify one micro-interaction completely — trigger, rules, feedback, loops, and modes. Use when handing a single interaction to engineering. For motion craft alone use `animation-principles`; for multi-state component… |
| `millers-law` | `interaction-design/skills/millers-law/SKILL.md` | Apply Miller's Law — chunk information into groups of about four to fit working memory. Use when grouping fields, menu items, or steps. For reducing the number of choices offered, use `hicks-law`. |
| `navigation-patterns` | `interaction-design/skills/navigation-patterns/SKILL.md` | Select and design a navigation pattern — tabs, drawer, hierarchy, or hub — matched to product structure and user tasks. Use when choosing how users move between sections. For the underlying content structure, use `inf… |
| `onboarding-design` | `interaction-design/skills/onboarding-design/SKILL.md` | Design the first-run experience — activation path, progressive disclosure, and time to first value. Use for a user's very first session. For the mechanics of the signup form itself, use `form-design`. |
| `peak-end-rule` | `interaction-design/skills/peak-end-rule/SKILL.md` | Apply the Peak-End Rule — a flow is remembered by its most intense moment and its last. Use when designing completion, celebration, or cancellation moments. For sustaining engagement mid-flow, use `zeigarnik-effect`. |
| `search-ux` | `interaction-design/skills/search-ux/SKILL.md` | Design search — query input, zero results, refinement, and result presentation. Use when users retrieve rather than browse. For browse structure, use `navigation-patterns`. |
| `serial-position-effect` | `interaction-design/skills/serial-position-effect/SKILL.md` | Apply the Serial Position Effect — first and last items in a sequence are recalled best. Use when ordering menus, lists, and steps. For emphasising one item regardless of its position, use `von-restorff-effect` (ui-de… |
| `state-machine` | `interaction-design/skills/state-machine/SKILL.md` | Model component behaviour as explicit states, events, and transitions. Use when a component has many interacting states that must be exhaustive. For the feel and feedback of a single interaction, use `micro-interactio… |
| `teslers-law` | `interaction-design/skills/teslers-law/SKILL.md` | Apply Tesler's Law — every process has irreducible complexity that someone must absorb. Use when deciding whether the product or the user carries it. For reducing apparent choice, use `hicks-law`. |
| `zeigarnik-effect` | `interaction-design/skills/zeigarnik-effect/SKILL.md` | Apply the Zeigarnik Effect — incomplete tasks stay mentally active. Use when designing progress indicators, saved drafts, and return hooks. For the emotional shape of the ending, use `peak-end-rule`. |
| `a-b-test-design` | `prototyping-testing/skills/a-b-test-design/SKILL.md` | Design an A/B experiment — hypothesis, variants, primary metric, and sample size. Use when a change can be measured quantitatively at scale. For observing behaviour qualitatively, use `test-scenario`. |
| `accessibility-test-plan` | `prototyping-testing/skills/accessibility-test-plan/SKILL.md` | Plan accessibility testing — assistive technologies, participant criteria, WCAG coverage, and session protocol. Use when scheduling testing with real AT users. Not for evaluating a design yourself — use `accessibility… |
| `click-test-plan` | `prototyping-testing/skills/click-test-plan/SKILL.md` | Design first-click and click tests for findability and navigation. Use when testing whether people can locate something. For full task-based observation, use `test-scenario`. |
| `concept-selection` | `prototyping-testing/skills/concept-selection/SKILL.md` | Choose between competing concepts against criteria fixed in advance, and record what each rejected concept was testing. Use when several directions are alive and one has to win. For picking which problem to work on, u… |
| `heuristic-evaluation` | `prototyping-testing/skills/heuristic-evaluation/SKILL.md` | Run an expert review against Nielsen's heuristics and domain criteria, with severity ratings. Use when you need findings without recruiting participants. For a facilitated team feedback session, use `design-critique` … |
| `parallel-concepts` | `prototyping-testing/skills/parallel-concepts/SKILL.md` | Build several genuinely different solutions to the same problem at once, spread across what the user does rather than how it looks. Use when one direction is on the table and the team is about to refine it by default.… |
| `prototype-strategy` | `prototyping-testing/skills/prototype-strategy/SKILL.md` | Choose prototype fidelity and method to match the design question and the decision at stake. Use before building a prototype. For what to test once it exists, use `test-scenario`. |
| `test-scenario` | `prototyping-testing/skills/test-scenario/SKILL.md` | Write realistic usability task scenarios with success criteria and facilitation notes. Use when you have a study and need the tasks. For the surrounding study design, use `usability-test-plan` (design-research). |
| `user-flow-diagram` | `prototyping-testing/skills/user-flow-diagram/SKILL.md` | Diagram screen-level paths, decision points, and branch logic. Use when specifying how a feature is traversed. For the emotional end-to-end arc, use `journey-map` (design-research). |
| `wireframe-spec` | `prototyping-testing/skills/wireframe-spec/SKILL.md` | Specify wireframe layout — content priority, component placement, and annotation. Use when defining structure before visual design. For grid mechanics, use `layout-grid` (ui-design). |
| `aesthetic-usability` | `ui-design/skills/aesthetic-usability/SKILL.md` | Apply the Aesthetic-Usability Effect — polished, consistent interfaces are perceived as more usable and forgive minor friction. Use when justifying visual polish or diagnosing why a functional design tests badly. For … |
| `color-system` | `ui-design/skills/color-system/SKILL.md` | Build a product colour system — tonal scales, semantic roles, and contrast compliance. Use when defining or rebuilding colour from scratch. For dark-mode adaptation use `dark-mode-design`; for chart palettes use `data… |
| `dark-mode-design` | `ui-design/skills/dark-mode-design/SKILL.md` | Adapt an existing palette to dark mode — surface elevation, contrast rebalancing, and desaturation rules. Use when you already have a light palette to translate. For building the base palette first, use `color-system`. |
| `data-visualization` | `ui-design/skills/data-visualization/SKILL.md` | Select chart types and design data encodings — marks, axes, labels, and accessible chart styling. Use when presenting data graphically. Owns chart selection and encoding only; the categorical colour ramp itself belong… |
| `illustration-style` | `ui-design/skills/illustration-style/SKILL.md` | Define an illustration style guide — visual language, colour usage, and application rules. Use when commissioning or standardising illustration. For icons, use `icon-system` (design-systems). |
| `law-of-closure` | `ui-design/skills/law-of-closure/SKILL.md` | Apply the Law of Closure — the eye completes implied shapes from partial forms. Use when reducing visual weight by dropping borders or letting negative space suggest structure. For explicit containers, use `law-of-com… |
| `law-of-common-region` | `ui-design/skills/law-of-common-region/SKILL.md` | Apply the Law of Common Region — a shared container, background, or border groups elements regardless of spacing. Use when grouping must survive a tight layout. For grouping by spacing alone, use `law-of-proximity`. |
| `law-of-continuity` | `ui-design/skills/law-of-continuity/SKILL.md` | Apply the Law of Continuity — the eye follows alignment and unbroken paths. Use when sequencing steps, aligning content, or designing carousels and timelines. For grouping rather than sequencing, use `law-of-proximity`. |
| `law-of-figure-ground` | `ui-design/skills/law-of-figure-ground/SKILL.md` | Apply the Law of Figure-Ground — establish which layer is foreground and actionable versus background. Use when designing modals, overlays, and depth. For emphasising one element among peers, use `von-restorff-effect`. |
| `law-of-proximity` | `ui-design/skills/law-of-proximity/SKILL.md` | Apply the Law of Proximity — spatial closeness groups elements more strongly than any other cue. Use when spacing alone must carry grouping. For grouping via containers use `law-of-common-region`; via shared appearanc… |
| `law-of-similarity` | `ui-design/skills/law-of-similarity/SKILL.md` | Apply the Law of Similarity — shared colour, shape, or size signals that elements belong to one category. Use when signalling relationships across distance. For grouping by position, use `law-of-proximity`. |
| `layout-grid` | `ui-design/skills/layout-grid/SKILL.md` | Define a responsive grid — columns, gutters, margins, and breakpoint behaviour. Use when establishing page structure. For the spacing scale inside components use `spacing-system`; for cross-device behaviour use `respo… |
| `platform-conventions` | `ui-design/skills/platform-conventions/SKILL.md` | Design to iOS and Android conventions — what each OS mandates, where they diverge, and when to unify. Use when shipping native apps. For breakpoint adaptation use `responsive-design`; for matching competitor patterns … |
| `readable-measure` | `ui-design/skills/readable-measure/SKILL.md` | Set line length and measure for comfortable reading across type sizes and breakpoints. Use when tuning body text. Covers measure only — for the full size and weight scale, use `typography-scale`. |
| `responsive-design` | `ui-design/skills/responsive-design/SKILL.md` | Design layouts and interactions that adapt across screen sizes and input methods. Use when one design must serve many viewports. For the underlying column grid use `layout-grid`; for OS-specific patterns use `platform… |
| `spacing-system` | `ui-design/skills/spacing-system/SKILL.md` | Create a spacing scale from a base unit with rules for when each step applies. Use when standardising padding and margins. For page-level columns and gutters, use `layout-grid`. |
| `typography-scale` | `ui-design/skills/typography-scale/SKILL.md` | Create a modular type scale with size, weight, and line-height relationships. Use when establishing typographic structure. For line length only use `readable-measure`; for judging type on an existing screen use `criti… |
| `visual-hierarchy` | `ui-design/skills/visual-hierarchy/SKILL.md` | Establish hierarchy through size, weight, colour, spacing, and position so the eye lands in the intended order. Use when composing new work. For judging an existing screen, use `critique-visual-hierarchy` (visual-crit… |
| `von-restorff-effect` | `ui-design/skills/von-restorff-effect/SKILL.md` | Apply the Von Restorff Effect — the element that differs from its neighbours is the one remembered. Use when a single action must dominate. For overall ordering rather than single-element emphasis, use `visual-hierarc… |
| `business-design` | `ux-strategy/skills/business-design/SKILL.md` | Read financials, map competitive landscapes, and argue design decisions in the language of value. Use when defending design to commercial stakeholders. For the live negotiation itself, use `design-negotiation` (design… |
| `competitive-analysis` | `ux-strategy/skills/competitive-analysis/SKILL.md` | Compare UX patterns, features, strengths, and gaps across rival products. Use when you need to know what others actually do. For deliberately adopting their conventions, use `jakobs-law` (interaction-design). |
| `content-strategy` | `ux-strategy/skills/content-strategy/SKILL.md` | Define what content a product needs, how it is structured, and who owns it. Use when content itself is the problem. For the words in the interface use `ux-writing` (designer-toolkit); for structural hierarchy use `inf… |
| `design-brief` | `ux-strategy/skills/design-brief/SKILL.md` | Write a project brief — problem space, constraints, audience, and success criteria. Use at kickoff for one specific project. For long-horizon aspiration use `north-star-vision`; for reusable decision rules use `design… |
| `design-principles` | `ux-strategy/skills/design-principles/SKILL.md` | Define actionable principles that resolve trade-offs when the team disagrees. Use when the same decisions keep getting relitigated. For a single project's framing, use `design-brief`. |
| `experience-map` | `ux-strategy/skills/experience-map/SKILL.md` | Map the full ecosystem of touchpoints, channels, and relationships across a service. Use when the experience spans more than one product. For one persona's linear journey use `journey-map` (design-research); for backs… |
| `information-architecture` | `ux-strategy/skills/information-architecture/SKILL.md` | Design content structure, hierarchy, labelling, and the navigation model. Use when organising what exists. For the UI that exposes it use `navigation-patterns` (interaction-design); for user-generated grouping evidenc… |
| `metrics-definition` | `ux-strategy/skills/metrics-definition/SKILL.md` | Define UX metrics and KPIs that connect design decisions to measurable outcomes. Use when choosing what to measure. For presenting the results afterwards, use `design-impact-reporting` (design-ops). |
| `north-star-vision` | `ux-strategy/skills/north-star-vision/SKILL.md` | Articulate a long-horizon product vision that aligns teams and anchors strategy. Use when direction is contested or absent. For near-term project scope, use `design-brief`. |
| `opportunity-framework` | `ux-strategy/skills/opportunity-framework/SKILL.md` | Identify, score, and prioritise design opportunities against impact and effort. Use when there are more ideas than capacity. For framing the one you choose, use `design-brief`. |
| `service-blueprint` | `ux-strategy/skills/service-blueprint/SKILL.md` | Map service delivery across frontstage actions, backstage processes, and supporting systems. Use when staff and operations are part of the experience. For the customer-visible layer only, use `experience-map`. |
| `stakeholder-alignment` | `ux-strategy/skills/stakeholder-alignment/SKILL.md` | Build alignment artifacts — responsibility matrices, decision rights, and communication plans. Use when unclear ownership stalls decisions. For persuading in the moment, use `design-negotiation` (designer-toolkit). |
| `critique-affordance` | `visual-critique/skills/critique-affordance/SKILL.md` | Critique a rendered screen's affordances — what looks clickable, state visibility, CTA clarity, and action discoverability. Use when reviewing an existing screen. For sizing and positioning targets in new work, use `f… |
| `critique-brand-consistency` | `visual-critique/skills/critique-brand-consistency/SKILL.md` | Critique a rendered screen against mood.md, voice.md, and tokens.md. Use when those brand files exist and you are checking compliance. For defining the visual language itself, use `illustration-style` (ui-design). |
| `critique-color` | `visual-critique/skills/critique-color/SKILL.md` | Critique a rendered screen's colour — contrast ratios, palette coherence, and semantic meaning. Use when reviewing one screen. For a product-wide WCAG audit use `accessibility-audit` (design-systems); for building the… |
| `critique-composition` | `visual-critique/skills/critique-composition/SKILL.md` | Critique a rendered screen's composition — balance, whitespace, rhythm, and gestalt grouping. Use when a layout feels off but hierarchy is fine. For emphasis and eye flow specifically, use `critique-visual-hierarchy`. |
| `critique-information-density` | `visual-critique/skills/critique-information-density/SKILL.md` | Critique a rendered screen's density — cognitive load, content prioritisation, scanning patterns, and progressive disclosure. Use when a screen feels overwhelming. For the underlying choice-count principle, use `hicks… |
| `critique-typography` | `visual-critique/skills/critique-typography/SKILL.md` | Critique a rendered screen's typography — scale usage, readability, consistency, and token compliance. Use when reviewing type on a screen. For defining the scale itself, use `typography-scale` (ui-design). |
| `critique-visual-hierarchy` | `visual-critique/skills/critique-visual-hierarchy/SKILL.md` | Critique a rendered screen's hierarchy — entry point, eye flow, weight distribution, and emphasis. Use when attention lands in the wrong place. For establishing hierarchy in new work, use `visual-hierarchy` (ui-design). |


## 12. wondelai/skills — ~66 skills distilled from bestsellers

- **Author:** Wondel.ai
- **License:** MIT (the skills synthesize books — authors and titles are named inside each skill)
- **Size:** 17.0 MB · 1324 files
- **What it is:** A catalog of skills, each tied to a book: the design block — `top-design` (Awwwards level, a 0–10 score, seven pillars), `web-typography` (after On Web Typography), `refactoring-ui`, `ux-heuristics` (Krug+Nielsen, severity 0–4), `microinteractions` (Saffer), `design-everyday-things` (Norman), `ios-hig-design`, `lean-ux`, `hooked-ux`, `improve-retention`, `steve-jobs-design-review`; plus product/marketing/architecture (jobs-to-be-done, mom-test, clean-architecture, ddia-systems, high-perf-browser, design-sprint, etc.). The skills live in plugins: ux-design, product-innovation, product-strategy, sales-influence, strategy-growth, systems-architecture, team-motivation, metaskills, and the combined wondelai-skills plugin; each skill has a 14–38 KB SKILL.md + references/.
- **Where the skills live:** `plugins/<plugin>/skills/<name>/`; the root folders (top-design/, refactoring-ui/…) are older flat copies; the .claude/.cursor and similar mirrors are symlink copies (tar did not expand their symlinks — the content is available in plugins/ and at the root)
- **Installation:** `npx skills add wondelai/skills` or copy the plugins you need; the journey slash-commands — see the source README.
- **Note:** The skill texts contained Amazon affiliate links — they are preserved as-is in this copy (see the README note).

### Skill inventory (199)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `37signals-way` | `37signals-way/SKILL.md` | Build lean, opinionated products using the 37signals philosophy from "Getting Real", "Rework", and "Shape Up". Use when the user mentions "Getting Real", "Rework", "Shape Up", "37signals", "Basecamp method", "six-week… |
| `architecture-optimization` | `architecture-optimization/SKILL.md` | Guided journey from a working codebase grown slow and tangled to one measurably fast, cleanly bounded, and readable. Orchestrates eight skills phase by phase - working-with-legacy-code, clean-architecture, software-de… |
| `blue-ocean-strategy` | `blue-ocean-strategy/SKILL.md` | Create uncontested market space using value innovation instead of competing head-to-head. Use when the user mentions "blue ocean", "red ocean", "strategy canvas", "ERRC framework", "value innovation", "non-customers",… |
| `clean-architecture` | `clean-architecture/SKILL.md` | Structure software around the Dependency Rule: source code dependencies point inward from frameworks to use cases to entities. Use when the user mentions "architecture layers", "dependency rule", "ports and adapters (… |
| `clean-code` | `clean-code/SKILL.md` | Write readable, maintainable code through disciplined naming, small functions, and clean error handling. Use when the user mentions "clean up this code", "this function is too long", "code smells", "naming conventions… |
| `cold-start-problem` | `cold-start-problem/SKILL.md` | Start and scale networked products using Andrew Chen''s "The Cold Start Problem" framework for network effects. Use when the user mentions "network effects", "chicken and egg", "cold start", "two-sided marketplace", "… |
| `contagious` | `contagious/SKILL.md` | Engineer word-of-mouth and virality using the STEPPS framework (Social Currency, Triggers, Emotion, Public, Practical Value, Stories). Use when the user mentions "go viral", "word of mouth", "shareable content", "soci… |
| `continuous-discovery` | `continuous-discovery/SKILL.md` | Build a weekly cadence of customer touchpoints using Opportunity Solution Trees, assumption mapping, and interview snapshots. Use when the user mentions "continuous discovery", "opportunity solution tree", "weekly int… |
| `conversion-optimization` | `conversion-optimization/SKILL.md` | Guided journey from a leaking conversion flow - landing page, signup, checkout, or in-app onboarding - to a measured, tested funnel. Orchestrates six skills phase by phase - lean-analytics, cro-methodology, storybrand… |
| `create-app` | `create-app/SKILL.md` | Guided journey from a raw app idea to a validated, cleanly architected first version that ships on a sustainable cadence. Orchestrates ten skills phase by phase - lean-startup, design-sprint, clean-architecture, domai… |
| `create-business` | `create-business/SKILL.md` | Guided journey from raw idea to a validated, positioned, priced business with a chosen beachhead. Orchestrates ten skills phase by phase - jobs-to-be-done, mom-test, design-sprint, lean-startup, good-strategy-bad-stra… |
| `create-website` | `create-website/SKILL.md` | Guided journey from a blank page to a live, high-converting website, built message-first, then design, then conversion. Orchestrates ten skills phase by phase - one-page-marketing, storybrand-messaging, made-to-stick,… |
| `cro-methodology` | `cro-methodology/SKILL.md` | Audit websites and landing pages for conversion issues and design evidence-based A/B tests. Use when the user mentions "landing page isnt converting", "conversion rate", "A/B test", "why visitors leave", "objection ha… |
| `crossing-the-chasm` | `crossing-the-chasm/SKILL.md` | Navigate the technology adoption lifecycle from early adopters to mainstream market. Use when the user mentions "crossing the chasm", "beachhead segment", "whole product", "early adopters vs mainstream", "tech go-to-m… |
| `ddia-systems` | `ddia-systems/SKILL.md` | Design data systems by understanding storage engines, replication, partitioning, transactions, and consistency models. Use when the user mentions "database choice", "which database should I use", "SQL or NoSQL", "repl… |
| `design-code-architecture` | `design-code-architecture/SKILL.md` | Guided journey from an app idea to a deliberate architecture: boundaries, domain model, data decisions, and resilience, making only the expensive-to-reverse decisions and deferring the rest. Orchestrates eight skills … |
| `design-everyday-things` | `design-everyday-things/SKILL.md` | Apply foundational design principles: affordances, signifiers, constraints, feedback, and conceptual models. Use when the user mentions "why is this confusing", "affordance", "error prevention", "discoverability", "hu… |
| `design-sprint` | `design-sprint/SKILL.md` | Run a structured 5-day process to prototype, test, and validate product ideas with real users. Use when the user mentions "design sprint", "validate before we build", "rapid prototype", "test with users", or "should w… |
| `domain-driven-design` | `domain-driven-design/SKILL.md` | Model software around the business domain using bounded contexts, aggregates, and ubiquitous language. Use when the user mentions "domain modeling", "bounded context", "aggregate root", "ubiquitous language", "anti-co… |
| `drive-motivation` | `drive-motivation/SKILL.md` | Design motivation systems using Autonomy, Mastery, and Purpose (AMP) for products and teams. Use when the user mentions "intrinsic motivation", "gamification isnt working", "rewards arent working", "autonomy", "master… |
| `good-strategy-bad-strategy` | `good-strategy-bad-strategy/SKILL.md` | Formulate and audit real strategy using Richard Rumelt''s "Good Strategy Bad Strategy": an honest diagnosis, a guiding policy, and coherent action instead of goals, vision, and wishful thinking. Use when the user ment… |
| `grow-app` | `grow-app/SKILL.md` | Guided journey from an app people sign up for and then quietly abandon to a sealed retention engine with a habit loop, an activated first run, and one metric the whole team trusts. Orchestrates eight skills phase by p… |
| `grow-business` | `grow-business/SKILL.md` | Guided journey from a business with lucky months to a repeatable growth engine that produces a forecast. Orchestrates nine skills phase by phase - one-page-marketing, hundred-million-offers, predictable-revenue, conta… |
| `grow-website` | `grow-website/SKILL.md` | Guided journey from a website with traffic it under-converts to a research-driven growth engine that captures more leads, persuades more buyers, sells a sharper offer, and earns referrals. Orchestrates eight skills ph… |
| `harness-audit` | `harness-audit/SKILL.md` | Audit and harden a repository''s AI coding agent harness across the 6 Software Factory Stations (Intent, Harness, Loop, Graph, Verification, Release) and place it on the Autonomy Ladder (Level 0–5). Use when you need … |
| `high-output-management` | `high-output-management/SKILL.md` | Manage for output using Grove''s "High Output Management": a manager''s output is their organization''s output, raised by high-leverage activities. Use when the user mentions "high output management", "managerial leve… |
| `high-perf-browser` | `high-perf-browser/SKILL.md` | Optimize web performance through network protocols, resource loading, and browser rendering internals. Use when the user mentions "my site is slow", "Core Web Vitals", "HTTP/2 or HTTP/3", "resource hints", "network la… |
| `hooked-ux` | `hooked-ux/SKILL.md` | Design habit-forming product loops using the Hook Model (Trigger, Action, Variable Reward, Investment). Use when the user mentions "users arent coming back", "habit formation", "engagement loops", "habit zone", or "th… |
| `hundred-million-offers` | `hundred-million-offers/SKILL.md` | Create irresistible offers using the Value Equation, bonus stacking, risk-reversing guarantees, and ethical scarcity. Use when the user mentions "grand slam offer", "make my offer more compelling", "what bonuses shoul… |
| `improve-app` | `improve-app/SKILL.md` | Guided journey from a shipped app that works but feels rough to a product that fits the job, flows without friction, reads clearly, and persuades honestly. Orchestrates nine skills phase by phase - jobs-to-be-done, ux… |
| `improve-business` | `improve-business/SKILL.md` | Guided journey from a stalled, plateaued business to one with an honest diagnosis, a working operating rhythm, and offers repriced to real value. Orchestrates eight skills phase by phase - good-strategy-bad-strategy, … |
| `improve-code-quality` | `improve-code-quality/SKILL.md` | Guided journey from a working-but-untested vibe-coded prototype to a production-ready product with tests, clean structure, a business-rules boundary, and resilience at scale. Orchestrates nine skills phase by phase - … |
| `improve-retention` | `improve-retention/SKILL.md` | Diagnose and fix retention problems using behavior design (B=MAP). Use when the user mentions "users sign up but dont stick around", "activation rate", "onboarding friction", "retention metrics", "why users dont compl… |
| `improve-website` | `improve-website/SKILL.md` | Guided journey from a live website that underperforms to a prioritized, evidence-backed backlog of conversion, usability, message, and speed fixes - each shipped as a testable experiment. Orchestrates eight skills pha… |
| `influence-psychology` | `influence-psychology/SKILL.md` | Apply the seven principles of ethical persuasion (reciprocity, commitment, social proof, authority, liking, scarcity, unity) to product design, copy, and sales. Use when the user mentions "social proof", "persuasive c… |
| `inspired-product` | `inspired-product/SKILL.md` | Build empowered product teams using discovery and delivery dual-track. Use when the user mentions "product discovery", "empowered teams", "feature factory", "opportunity assessment", "product vision", "product strateg… |
| `ios-hig-design` | `ios-hig-design/SKILL.md` | Design native iOS interfaces following Apple Human Interface Guidelines. Use when the user mentions "iPhone app", "iPad layout", "SwiftUI", "UIKit", "Dynamic Island", "safe areas", "HIG compliance", "SF Symbols", "hap… |
| `jobs-to-be-done` | `jobs-to-be-done/SKILL.md` | Discover what customers truly need by analyzing the "job" they hire your product to do. Use when the user mentions "customer discovery", "why customers churn", "what job does this solve", "competing against luck", "pr… |
| `lean-analytics` | `lean-analytics/SKILL.md` | Choose and audit startup metrics using Croll and Yoskovitz''s "Lean Analytics". Use when the user mentions "what metrics should we track", "KPIs", "north star metric", "One Metric That Matters (OMTM)", "vanity metrics… |
| `lean-startup` | `lean-startup/SKILL.md` | Design MVPs, validated learning experiments, and pivot-or-persevere decisions using Build-Measure-Learn. Use when the user mentions "MVP scope", "validated learning", "pivot or persevere", "vanity metrics", "test assu… |
| `lean-ux` | `lean-ux/SKILL.md` | Apply lean thinking to UX: hypothesis-driven design, collaborative sketching, and rapid experiments instead of heavy deliverables. Use when the user mentions "Lean UX", "design hypothesis", "outcome over output", "des… |
| `made-to-stick` | `made-to-stick/SKILL.md` | Craft messages that are understood, remembered, and drive action using the SUCCESs checklist (Simple, Unexpected, Concrete, Credible, Emotional, Stories). Use when the user mentions "make it memorable", "no one rememb… |
| `microinteractions` | `microinteractions/SKILL.md` | Design the small details -- triggers, rules, feedback, loops and modes -- that separate good products from great ones. Use when the user mentions "microinteraction", "button feedback", "loading state", "toggle design"… |
| `mom-test` | `mom-test/SKILL.md` | Talk to customers without leading them using Mom Test rules: discuss their life not your idea, ask about specifics in the past, and talk less. Use when the user mentions "customer interviews", "validate my idea", "use… |
| `monetizing-innovation` | `monetizing-innovation/SKILL.md` | Design products and pricing around validated willingness to pay, from Ramanujam & Tacke''s "Monetizing Innovation". Use when the user mentions "pricing", "how much should we charge", "willingness to pay", "pricing pag… |
| `negotiation` | `negotiation/SKILL.md` | Prepare and execute negotiations using tactical empathy, calibrated questions, and the Ackerman method. Use when the user mentions "salary negotiation", "contract terms", "handling objections", "mirroring and labeling… |
| `obviously-awesome` | `obviously-awesome/SKILL.md` | Define product positioning by mapping competitive alternatives, unique attributes, and best-fit customers to the right market category. Use when the user mentions "positioning", "competitive alternatives", "how to pos… |
| `one-page-marketing` | `one-page-marketing/SKILL.md` | Build a complete marketing plan covering the full customer journey from stranger to raving fan. Use when the user mentions "marketing plan", "marketing strategy", "target market", "USP", "lead nurture", "customer life… |
| `clean-code` | `plugins/code-craftsmanship/skills/clean-code/SKILL.md` | Write readable, maintainable code through disciplined naming, small functions, and clean error handling. Use when the user mentions "clean up this code", "this function is too long", "code smells", "naming conventions… |
| `domain-driven-design` | `plugins/code-craftsmanship/skills/domain-driven-design/SKILL.md` | Model software around the business domain using bounded contexts, aggregates, and ubiquitous language. Use when the user mentions "domain modeling", "bounded context", "aggregate root", "ubiquitous language", "anti-co… |
| `harness-audit` | `plugins/code-craftsmanship/skills/harness-audit/SKILL.md` | Audit and harden a repository''s AI coding agent harness across the 6 Software Factory Stations (Intent, Harness, Loop, Graph, Verification, Release) and place it on the Autonomy Ladder (Level 0–5). Use when you need … |
| `pragmatic-programmer` | `plugins/code-craftsmanship/skills/pragmatic-programmer/SKILL.md` | Apply meta-principles of software craftsmanship: DRY, orthogonality, tracer bullets, and design by contract. Use when the user mentions "best practices", "pragmatic approach", "broken windows", "tracer bullet", "softw… |
| `refactoring-patterns` | `plugins/code-craftsmanship/skills/refactoring-patterns/SKILL.md` | Apply named refactoring transformations to improve code structure without changing behavior. Use when the user mentions "refactor this", "code smells", "extract method", "replace conditional", "technical debt", "move … |
| `software-design-philosophy` | `plugins/code-craftsmanship/skills/software-design-philosophy/SKILL.md` | Manage software complexity through deep modules, information hiding, and strategic programming. Use when the user mentions "module design", "API too complex", "shallow class", "complexity budget", "strategic vs tactic… |
| `technical-documentation` | `plugins/code-craftsmanship/skills/technical-documentation/SKILL.md` | Audit, write, and improve developer documentation using Google''s Developer Documentation Style Guide and Technical Writing courses. Use this skill for any documentation work, even when the user names no style guide: … |
| `working-with-legacy-code` | `plugins/code-craftsmanship/skills/working-with-legacy-code/SKILL.md` | Safely change and test untested codebases using Feathers'' "Working Effectively with Legacy Code". Use when the user mentions "legacy code", "no tests", "untested codebase", "how do I test this", "seams", "characteriz… |
| `contagious` | `plugins/marketing-cro/skills/contagious/SKILL.md` | Engineer word-of-mouth and virality using the STEPPS framework (Social Currency, Triggers, Emotion, Public, Practical Value, Stories). Use when the user mentions "go viral", "word of mouth", "shareable content", "soci… |
| `cro-methodology` | `plugins/marketing-cro/skills/cro-methodology/SKILL.md` | Audit websites and landing pages for conversion issues and design evidence-based A/B tests. Use when the user mentions "landing page isnt converting", "conversion rate", "A/B test", "why visitors leave", "objection ha… |
| `one-page-marketing` | `plugins/marketing-cro/skills/one-page-marketing/SKILL.md` | Build a complete marketing plan covering the full customer journey from stranger to raving fan. Use when the user mentions "marketing plan", "marketing strategy", "target market", "USP", "lead nurture", "customer life… |
| `scorecard-marketing` | `plugins/marketing-cro/skills/scorecard-marketing/SKILL.md` | Build quiz and assessment funnels that generate qualified leads at 30-50% conversion. Use when the user mentions "quiz funnel", "scorecard", "lead magnet", "score-based segmentation", or "lead qualification". Also tri… |
| `storybrand-messaging` | `plugins/marketing-cro/skills/storybrand-messaging/SKILL.md` | Clarify brand messaging using narrative structure that positions the customer as hero. Use when the user mentions "brand message", "website copy", "elevator pitch", "one-liner", "brand script", "StoryBrand framework",… |
| `architecture-optimization` | `plugins/metaskills/skills/architecture-optimization/SKILL.md` | Guided journey from a working codebase grown slow and tangled to one measurably fast, cleanly bounded, and readable. Orchestrates eight skills phase by phase - working-with-legacy-code, clean-architecture, software-de… |
| `conversion-optimization` | `plugins/metaskills/skills/conversion-optimization/SKILL.md` | Guided journey from a leaking conversion flow - landing page, signup, checkout, or in-app onboarding - to a measured, tested funnel. Orchestrates six skills phase by phase - lean-analytics, cro-methodology, storybrand… |
| `create-app` | `plugins/metaskills/skills/create-app/SKILL.md` | Guided journey from a raw app idea to a validated, cleanly architected first version that ships on a sustainable cadence. Orchestrates ten skills phase by phase - lean-startup, design-sprint, clean-architecture, domai… |
| `create-business` | `plugins/metaskills/skills/create-business/SKILL.md` | Guided journey from raw idea to a validated, positioned, priced business with a chosen beachhead. Orchestrates ten skills phase by phase - jobs-to-be-done, mom-test, design-sprint, lean-startup, good-strategy-bad-stra… |
| `create-website` | `plugins/metaskills/skills/create-website/SKILL.md` | Guided journey from a blank page to a live, high-converting website, built message-first, then design, then conversion. Orchestrates ten skills phase by phase - one-page-marketing, storybrand-messaging, made-to-stick,… |
| `design-code-architecture` | `plugins/metaskills/skills/design-code-architecture/SKILL.md` | Guided journey from an app idea to a deliberate architecture: boundaries, domain model, data decisions, and resilience, making only the expensive-to-reverse decisions and deferring the rest. Orchestrates eight skills … |
| `grow-app` | `plugins/metaskills/skills/grow-app/SKILL.md` | Guided journey from an app people sign up for and then quietly abandon to a sealed retention engine with a habit loop, an activated first run, and one metric the whole team trusts. Orchestrates eight skills phase by p… |
| `grow-business` | `plugins/metaskills/skills/grow-business/SKILL.md` | Guided journey from a business with lucky months to a repeatable growth engine that produces a forecast. Orchestrates nine skills phase by phase - one-page-marketing, hundred-million-offers, predictable-revenue, conta… |
| `grow-website` | `plugins/metaskills/skills/grow-website/SKILL.md` | Guided journey from a website with traffic it under-converts to a research-driven growth engine that captures more leads, persuades more buyers, sells a sharper offer, and earns referrals. Orchestrates eight skills ph… |
| `improve-app` | `plugins/metaskills/skills/improve-app/SKILL.md` | Guided journey from a shipped app that works but feels rough to a product that fits the job, flows without friction, reads clearly, and persuades honestly. Orchestrates nine skills phase by phase - jobs-to-be-done, ux… |
| `improve-business` | `plugins/metaskills/skills/improve-business/SKILL.md` | Guided journey from a stalled, plateaued business to one with an honest diagnosis, a working operating rhythm, and offers repriced to real value. Orchestrates eight skills phase by phase - good-strategy-bad-strategy, … |
| `improve-code-quality` | `plugins/metaskills/skills/improve-code-quality/SKILL.md` | Guided journey from a working-but-untested vibe-coded prototype to a production-ready product with tests, clean structure, a business-rules boundary, and resilience at scale. Orchestrates nine skills phase by phase - … |
| `improve-website` | `plugins/metaskills/skills/improve-website/SKILL.md` | Guided journey from a live website that underperforms to a prioritized, evidence-backed backlog of conversion, usability, message, and speed fixes - each shipped as a testable experiment. Orchestrates eight skills pha… |
| `remove-technical-debt` | `plugins/metaskills/skills/remove-technical-debt/SKILL.md` | Guided journey from a large aged codebase everyone fears to touch to one that is safe to change, legible, bounded, and resilient - paid down in place without a rewrite. Orchestrates eight skills phase by phase - worki… |
| `37signals-way` | `plugins/product-innovation/skills/37signals-way/SKILL.md` | Build lean, opinionated products using the 37signals philosophy from "Getting Real", "Rework", and "Shape Up". Use when the user mentions "Getting Real", "Rework", "Shape Up", "37signals", "Basecamp method", "six-week… |
| `continuous-discovery` | `plugins/product-innovation/skills/continuous-discovery/SKILL.md` | Build a weekly cadence of customer touchpoints using Opportunity Solution Trees, assumption mapping, and interview snapshots. Use when the user mentions "continuous discovery", "opportunity solution tree", "weekly int… |
| `design-everyday-things` | `plugins/product-innovation/skills/design-everyday-things/SKILL.md` | Apply foundational design principles: affordances, signifiers, constraints, feedback, and conceptual models. Use when the user mentions "why is this confusing", "affordance", "error prevention", "discoverability", "hu… |
| `design-sprint` | `plugins/product-innovation/skills/design-sprint/SKILL.md` | Run a structured 5-day process to prototype, test, and validate product ideas with real users. Use when the user mentions "design sprint", "validate before we build", "rapid prototype", "test with users", or "should w… |
| `inspired-product` | `plugins/product-innovation/skills/inspired-product/SKILL.md` | Build empowered product teams using discovery and delivery dual-track. Use when the user mentions "product discovery", "empowered teams", "feature factory", "opportunity assessment", "product vision", "product strateg… |
| `lean-startup` | `plugins/product-innovation/skills/lean-startup/SKILL.md` | Design MVPs, validated learning experiments, and pivot-or-persevere decisions using Build-Measure-Learn. Use when the user mentions "MVP scope", "validated learning", "pivot or persevere", "vanity metrics", "test assu… |
| `jobs-to-be-done` | `plugins/product-strategy/skills/jobs-to-be-done/SKILL.md` | Discover what customers truly need by analyzing the "job" they hire your product to do. Use when the user mentions "customer discovery", "why customers churn", "what job does this solve", "competing against luck", "pr… |
| `lean-analytics` | `plugins/product-strategy/skills/lean-analytics/SKILL.md` | Choose and audit startup metrics using Croll and Yoskovitz''s "Lean Analytics". Use when the user mentions "what metrics should we track", "KPIs", "north star metric", "One Metric That Matters (OMTM)", "vanity metrics… |
| `mom-test` | `plugins/product-strategy/skills/mom-test/SKILL.md` | Talk to customers without leading them using Mom Test rules: discuss their life not your idea, ask about specifics in the past, and talk less. Use when the user mentions "customer interviews", "validate my idea", "use… |
| `monetizing-innovation` | `plugins/product-strategy/skills/monetizing-innovation/SKILL.md` | Design products and pricing around validated willingness to pay, from Ramanujam & Tacke''s "Monetizing Innovation". Use when the user mentions "pricing", "how much should we charge", "willingness to pay", "pricing pag… |
| `negotiation` | `plugins/product-strategy/skills/negotiation/SKILL.md` | Prepare and execute negotiations using tactical empathy, calibrated questions, and the Ackerman method. Use when the user mentions "salary negotiation", "contract terms", "handling objections", "mirroring and labeling… |
| `hundred-million-offers` | `plugins/sales-influence/skills/hundred-million-offers/SKILL.md` | Create irresistible offers using the Value Equation, bonus stacking, risk-reversing guarantees, and ethical scarcity. Use when the user mentions "grand slam offer", "make my offer more compelling", "what bonuses shoul… |
| `influence-psychology` | `plugins/sales-influence/skills/influence-psychology/SKILL.md` | Apply the seven principles of ethical persuasion (reciprocity, commitment, social proof, authority, liking, scarcity, unity) to product design, copy, and sales. Use when the user mentions "social proof", "persuasive c… |
| `made-to-stick` | `plugins/sales-influence/skills/made-to-stick/SKILL.md` | Craft messages that are understood, remembered, and drive action using the SUCCESs checklist (Simple, Unexpected, Concrete, Credible, Emotional, Stories). Use when the user mentions "make it memorable", "no one rememb… |
| `predictable-revenue` | `plugins/sales-influence/skills/predictable-revenue/SKILL.md` | Build a scalable outbound B2B sales machine with specialized roles (SDR, AE, CSM). Use when the user mentions "outbound sales", "Cold Calling 2.0", "cold email sequences", "sales pipeline", "SDR process", "sales devel… |
| `blue-ocean-strategy` | `plugins/strategy-growth/skills/blue-ocean-strategy/SKILL.md` | Create uncontested market space using value innovation instead of competing head-to-head. Use when the user mentions "blue ocean", "red ocean", "strategy canvas", "ERRC framework", "value innovation", "non-customers",… |
| `cold-start-problem` | `plugins/strategy-growth/skills/cold-start-problem/SKILL.md` | Start and scale networked products using Andrew Chen''s "The Cold Start Problem" framework for network effects. Use when the user mentions "network effects", "chicken and egg", "cold start", "two-sided marketplace", "… |
| `crossing-the-chasm` | `plugins/strategy-growth/skills/crossing-the-chasm/SKILL.md` | Navigate the technology adoption lifecycle from early adopters to mainstream market. Use when the user mentions "crossing the chasm", "beachhead segment", "whole product", "early adopters vs mainstream", "tech go-to-m… |
| `good-strategy-bad-strategy` | `plugins/strategy-growth/skills/good-strategy-bad-strategy/SKILL.md` | Formulate and audit real strategy using Richard Rumelt''s "Good Strategy Bad Strategy": an honest diagnosis, a guiding policy, and coherent action instead of goals, vision, and wishful thinking. Use when the user ment… |
| `obviously-awesome` | `plugins/strategy-growth/skills/obviously-awesome/SKILL.md` | Define product positioning by mapping competitive alternatives, unique attributes, and best-fit customers to the right market category. Use when the user mentions "positioning", "competitive alternatives", "how to pos… |
| `traction-eos` | `plugins/strategy-growth/skills/traction-eos/SKILL.md` | Implement the Entrepreneurial Operating System (EOS) to align vision and execution across a company. Use when the user mentions "EOS", "Entrepreneurial Operating System", "V/TO", "quarterly rocks", "Level 10 meetings"… |
| `clean-architecture` | `plugins/systems-architecture/skills/clean-architecture/SKILL.md` | Structure software around the Dependency Rule: source code dependencies point inward from frameworks to use cases to entities. Use when the user mentions "architecture layers", "dependency rule", "ports and adapters (… |
| `ddia-systems` | `plugins/systems-architecture/skills/ddia-systems/SKILL.md` | Design data systems by understanding storage engines, replication, partitioning, transactions, and consistency models. Use when the user mentions "database choice", "which database should I use", "SQL or NoSQL", "repl… |
| `high-perf-browser` | `plugins/systems-architecture/skills/high-perf-browser/SKILL.md` | Optimize web performance through network protocols, resource loading, and browser rendering internals. Use when the user mentions "my site is slow", "Core Web Vitals", "HTTP/2 or HTTP/3", "resource hints", "network la… |
| `release-it` | `plugins/systems-architecture/skills/release-it/SKILL.md` | Build production-ready systems with stability patterns: circuit breakers, bulkheads, timeouts, and retry logic. Use when the user mentions "production outage", "circuit breaker", "deployment pipeline", "chaos engineer… |
| `system-design` | `plugins/systems-architecture/skills/system-design/SKILL.md` | Design scalable distributed systems using structured approaches for load balancing, caching, database scaling, and message queues. Use when the user mentions "system design", "scale this", "high availability", "rate l… |
| `team-topologies` | `plugins/systems-architecture/skills/team-topologies/SKILL.md` | Organize business and technology teams for fast flow using Skelton & Pais''s "Team Topologies". Use when the user mentions "team topologies", "Conway''s law", "platform team", "stream-aligned team", "team boundaries",… |
| `drive-motivation` | `plugins/team-motivation/skills/drive-motivation/SKILL.md` | Design motivation systems using Autonomy, Mastery, and Purpose (AMP) for products and teams. Use when the user mentions "intrinsic motivation", "gamification isnt working", "rewards arent working", "autonomy", "master… |
| `high-output-management` | `plugins/team-motivation/skills/high-output-management/SKILL.md` | Manage for output using Grove''s "High Output Management": a manager''s output is their organization''s output, raised by high-leverage activities. Use when the user mentions "high output management", "managerial leve… |
| `design-everyday-things` | `plugins/ux-design/skills/design-everyday-things/SKILL.md` | Apply foundational design principles: affordances, signifiers, constraints, feedback, and conceptual models. Use when the user mentions "why is this confusing", "affordance", "error prevention", "discoverability", "hu… |
| `hooked-ux` | `plugins/ux-design/skills/hooked-ux/SKILL.md` | Design habit-forming product loops using the Hook Model (Trigger, Action, Variable Reward, Investment). Use when the user mentions "users arent coming back", "habit formation", "engagement loops", "habit zone", or "th… |
| `improve-retention` | `plugins/ux-design/skills/improve-retention/SKILL.md` | Diagnose and fix retention problems using behavior design (B=MAP). Use when the user mentions "users sign up but dont stick around", "activation rate", "onboarding friction", "retention metrics", "why users dont compl… |
| `ios-hig-design` | `plugins/ux-design/skills/ios-hig-design/SKILL.md` | Design native iOS interfaces following Apple Human Interface Guidelines. Use when the user mentions "iPhone app", "iPad layout", "SwiftUI", "UIKit", "Dynamic Island", "safe areas", "HIG compliance", "SF Symbols", "hap… |
| `lean-ux` | `plugins/ux-design/skills/lean-ux/SKILL.md` | Apply lean thinking to UX: hypothesis-driven design, collaborative sketching, and rapid experiments instead of heavy deliverables. Use when the user mentions "Lean UX", "design hypothesis", "outcome over output", "des… |
| `microinteractions` | `plugins/ux-design/skills/microinteractions/SKILL.md` | Design the small details -- triggers, rules, feedback, loops and modes -- that separate good products from great ones. Use when the user mentions "microinteraction", "button feedback", "loading state", "toggle design"… |
| `refactoring-ui` | `plugins/ux-design/skills/refactoring-ui/SKILL.md` | Audit and fix visual hierarchy, spacing, color, and depth in web UIs. Use when the user mentions "my UI looks off" (or amateur/unprofessional), "fix the design", "Tailwind styling", "color palette", "visual hierarchy"… |
| `steve-jobs-design-review` | `plugins/ux-design/skills/steve-jobs-design-review/SKILL.md` | Review designs, products, and features with Steve Jobs'' standards: ruthless simplicity, focus, and end-to-end excellence. Use when the user mentions "Steve Jobs review", "design review", "product review", "what would… |
| `top-design` | `plugins/ux-design/skills/top-design/SKILL.md` | Create award-winning, immersive web experiences at the level of Awwwards-featured agencies. Use when the user mentions "Awwwards quality", "make my site stunning", "scroll animations", "parallax storytelling", "cinema… |
| `ux-heuristics` | `plugins/ux-design/skills/ux-heuristics/SKILL.md` | Evaluate and improve interface usability using heuristic analysis. Use when the user mentions "usability audit", "users are confused", "form usability", "navigation problems", "Nielsen heuristics", "cognitive walkthro… |
| `web-typography` | `plugins/ux-design/skills/web-typography/SKILL.md` | Select, pair, and implement typefaces for web projects. Use when the user mentions "font pairing", "which typeface", "line height", "responsive typography", "web font loading", "type hierarchy", "variable fonts", "FOU… |
| `37signals-way` | `plugins/wondelai-skills/skills/37signals-way/SKILL.md` | Build lean, opinionated products using the 37signals philosophy from "Getting Real", "Rework", and "Shape Up". Use when the user mentions "Getting Real", "Rework", "Shape Up", "37signals", "Basecamp method", "six-week… |
| `architecture-optimization` | `plugins/wondelai-skills/skills/architecture-optimization/SKILL.md` | Guided journey from a working codebase grown slow and tangled to one measurably fast, cleanly bounded, and readable. Orchestrates eight skills phase by phase - working-with-legacy-code, clean-architecture, software-de… |
| `blue-ocean-strategy` | `plugins/wondelai-skills/skills/blue-ocean-strategy/SKILL.md` | Create uncontested market space using value innovation instead of competing head-to-head. Use when the user mentions "blue ocean", "red ocean", "strategy canvas", "ERRC framework", "value innovation", "non-customers",… |
| `clean-architecture` | `plugins/wondelai-skills/skills/clean-architecture/SKILL.md` | Structure software around the Dependency Rule: source code dependencies point inward from frameworks to use cases to entities. Use when the user mentions "architecture layers", "dependency rule", "ports and adapters (… |
| `clean-code` | `plugins/wondelai-skills/skills/clean-code/SKILL.md` | Write readable, maintainable code through disciplined naming, small functions, and clean error handling. Use when the user mentions "clean up this code", "this function is too long", "code smells", "naming conventions… |
| `cold-start-problem` | `plugins/wondelai-skills/skills/cold-start-problem/SKILL.md` | Start and scale networked products using Andrew Chen''s "The Cold Start Problem" framework for network effects. Use when the user mentions "network effects", "chicken and egg", "cold start", "two-sided marketplace", "… |
| `contagious` | `plugins/wondelai-skills/skills/contagious/SKILL.md` | Engineer word-of-mouth and virality using the STEPPS framework (Social Currency, Triggers, Emotion, Public, Practical Value, Stories). Use when the user mentions "go viral", "word of mouth", "shareable content", "soci… |
| `continuous-discovery` | `plugins/wondelai-skills/skills/continuous-discovery/SKILL.md` | Build a weekly cadence of customer touchpoints using Opportunity Solution Trees, assumption mapping, and interview snapshots. Use when the user mentions "continuous discovery", "opportunity solution tree", "weekly int… |
| `conversion-optimization` | `plugins/wondelai-skills/skills/conversion-optimization/SKILL.md` | Guided journey from a leaking conversion flow - landing page, signup, checkout, or in-app onboarding - to a measured, tested funnel. Orchestrates six skills phase by phase - lean-analytics, cro-methodology, storybrand… |
| `create-app` | `plugins/wondelai-skills/skills/create-app/SKILL.md` | Guided journey from a raw app idea to a validated, cleanly architected first version that ships on a sustainable cadence. Orchestrates ten skills phase by phase - lean-startup, design-sprint, clean-architecture, domai… |
| `create-business` | `plugins/wondelai-skills/skills/create-business/SKILL.md` | Guided journey from raw idea to a validated, positioned, priced business with a chosen beachhead. Orchestrates ten skills phase by phase - jobs-to-be-done, mom-test, design-sprint, lean-startup, good-strategy-bad-stra… |
| `create-website` | `plugins/wondelai-skills/skills/create-website/SKILL.md` | Guided journey from a blank page to a live, high-converting website, built message-first, then design, then conversion. Orchestrates ten skills phase by phase - one-page-marketing, storybrand-messaging, made-to-stick,… |
| `cro-methodology` | `plugins/wondelai-skills/skills/cro-methodology/SKILL.md` | Audit websites and landing pages for conversion issues and design evidence-based A/B tests. Use when the user mentions "landing page isnt converting", "conversion rate", "A/B test", "why visitors leave", "objection ha… |
| `crossing-the-chasm` | `plugins/wondelai-skills/skills/crossing-the-chasm/SKILL.md` | Navigate the technology adoption lifecycle from early adopters to mainstream market. Use when the user mentions "crossing the chasm", "beachhead segment", "whole product", "early adopters vs mainstream", "tech go-to-m… |
| `ddia-systems` | `plugins/wondelai-skills/skills/ddia-systems/SKILL.md` | Design data systems by understanding storage engines, replication, partitioning, transactions, and consistency models. Use when the user mentions "database choice", "which database should I use", "SQL or NoSQL", "repl… |
| `design-code-architecture` | `plugins/wondelai-skills/skills/design-code-architecture/SKILL.md` | Guided journey from an app idea to a deliberate architecture: boundaries, domain model, data decisions, and resilience, making only the expensive-to-reverse decisions and deferring the rest. Orchestrates eight skills … |
| `design-everyday-things` | `plugins/wondelai-skills/skills/design-everyday-things/SKILL.md` | Apply foundational design principles: affordances, signifiers, constraints, feedback, and conceptual models. Use when the user mentions "why is this confusing", "affordance", "error prevention", "discoverability", "hu… |
| `design-sprint` | `plugins/wondelai-skills/skills/design-sprint/SKILL.md` | Run a structured 5-day process to prototype, test, and validate product ideas with real users. Use when the user mentions "design sprint", "validate before we build", "rapid prototype", "test with users", or "should w… |
| `domain-driven-design` | `plugins/wondelai-skills/skills/domain-driven-design/SKILL.md` | Model software around the business domain using bounded contexts, aggregates, and ubiquitous language. Use when the user mentions "domain modeling", "bounded context", "aggregate root", "ubiquitous language", "anti-co… |
| `drive-motivation` | `plugins/wondelai-skills/skills/drive-motivation/SKILL.md` | Design motivation systems using Autonomy, Mastery, and Purpose (AMP) for products and teams. Use when the user mentions "intrinsic motivation", "gamification isnt working", "rewards arent working", "autonomy", "master… |
| `good-strategy-bad-strategy` | `plugins/wondelai-skills/skills/good-strategy-bad-strategy/SKILL.md` | Formulate and audit real strategy using Richard Rumelt''s "Good Strategy Bad Strategy": an honest diagnosis, a guiding policy, and coherent action instead of goals, vision, and wishful thinking. Use when the user ment… |
| `grow-app` | `plugins/wondelai-skills/skills/grow-app/SKILL.md` | Guided journey from an app people sign up for and then quietly abandon to a sealed retention engine with a habit loop, an activated first run, and one metric the whole team trusts. Orchestrates eight skills phase by p… |
| `grow-business` | `plugins/wondelai-skills/skills/grow-business/SKILL.md` | Guided journey from a business with lucky months to a repeatable growth engine that produces a forecast. Orchestrates nine skills phase by phase - one-page-marketing, hundred-million-offers, predictable-revenue, conta… |
| `grow-website` | `plugins/wondelai-skills/skills/grow-website/SKILL.md` | Guided journey from a website with traffic it under-converts to a research-driven growth engine that captures more leads, persuades more buyers, sells a sharper offer, and earns referrals. Orchestrates eight skills ph… |
| `harness-audit` | `plugins/wondelai-skills/skills/harness-audit/SKILL.md` | Audit and harden a repository''s AI coding agent harness across the 6 Software Factory Stations (Intent, Harness, Loop, Graph, Verification, Release) and place it on the Autonomy Ladder (Level 0–5). Use when you need … |
| `high-output-management` | `plugins/wondelai-skills/skills/high-output-management/SKILL.md` | Manage for output using Grove''s "High Output Management": a manager''s output is their organization''s output, raised by high-leverage activities. Use when the user mentions "high output management", "managerial leve… |
| `high-perf-browser` | `plugins/wondelai-skills/skills/high-perf-browser/SKILL.md` | Optimize web performance through network protocols, resource loading, and browser rendering internals. Use when the user mentions "my site is slow", "Core Web Vitals", "HTTP/2 or HTTP/3", "resource hints", "network la… |
| `hooked-ux` | `plugins/wondelai-skills/skills/hooked-ux/SKILL.md` | Design habit-forming product loops using the Hook Model (Trigger, Action, Variable Reward, Investment). Use when the user mentions "users arent coming back", "habit formation", "engagement loops", "habit zone", or "th… |
| `hundred-million-offers` | `plugins/wondelai-skills/skills/hundred-million-offers/SKILL.md` | Create irresistible offers using the Value Equation, bonus stacking, risk-reversing guarantees, and ethical scarcity. Use when the user mentions "grand slam offer", "make my offer more compelling", "what bonuses shoul… |
| `improve-app` | `plugins/wondelai-skills/skills/improve-app/SKILL.md` | Guided journey from a shipped app that works but feels rough to a product that fits the job, flows without friction, reads clearly, and persuades honestly. Orchestrates nine skills phase by phase - jobs-to-be-done, ux… |
| `improve-business` | `plugins/wondelai-skills/skills/improve-business/SKILL.md` | Guided journey from a stalled, plateaued business to one with an honest diagnosis, a working operating rhythm, and offers repriced to real value. Orchestrates eight skills phase by phase - good-strategy-bad-strategy, … |
| `improve-code-quality` | `plugins/wondelai-skills/skills/improve-code-quality/SKILL.md` | Guided journey from a working-but-untested vibe-coded prototype to a production-ready product with tests, clean structure, a business-rules boundary, and resilience at scale. Orchestrates nine skills phase by phase - … |
| `improve-retention` | `plugins/wondelai-skills/skills/improve-retention/SKILL.md` | Diagnose and fix retention problems using behavior design (B=MAP). Use when the user mentions "users sign up but dont stick around", "activation rate", "onboarding friction", "retention metrics", "why users dont compl… |
| `improve-website` | `plugins/wondelai-skills/skills/improve-website/SKILL.md` | Guided journey from a live website that underperforms to a prioritized, evidence-backed backlog of conversion, usability, message, and speed fixes - each shipped as a testable experiment. Orchestrates eight skills pha… |
| `influence-psychology` | `plugins/wondelai-skills/skills/influence-psychology/SKILL.md` | Apply the seven principles of ethical persuasion (reciprocity, commitment, social proof, authority, liking, scarcity, unity) to product design, copy, and sales. Use when the user mentions "social proof", "persuasive c… |
| `inspired-product` | `plugins/wondelai-skills/skills/inspired-product/SKILL.md` | Build empowered product teams using discovery and delivery dual-track. Use when the user mentions "product discovery", "empowered teams", "feature factory", "opportunity assessment", "product vision", "product strateg… |
| `ios-hig-design` | `plugins/wondelai-skills/skills/ios-hig-design/SKILL.md` | Design native iOS interfaces following Apple Human Interface Guidelines. Use when the user mentions "iPhone app", "iPad layout", "SwiftUI", "UIKit", "Dynamic Island", "safe areas", "HIG compliance", "SF Symbols", "hap… |
| `jobs-to-be-done` | `plugins/wondelai-skills/skills/jobs-to-be-done/SKILL.md` | Discover what customers truly need by analyzing the "job" they hire your product to do. Use when the user mentions "customer discovery", "why customers churn", "what job does this solve", "competing against luck", "pr… |
| `lean-analytics` | `plugins/wondelai-skills/skills/lean-analytics/SKILL.md` | Choose and audit startup metrics using Croll and Yoskovitz''s "Lean Analytics". Use when the user mentions "what metrics should we track", "KPIs", "north star metric", "One Metric That Matters (OMTM)", "vanity metrics… |
| `lean-startup` | `plugins/wondelai-skills/skills/lean-startup/SKILL.md` | Design MVPs, validated learning experiments, and pivot-or-persevere decisions using Build-Measure-Learn. Use when the user mentions "MVP scope", "validated learning", "pivot or persevere", "vanity metrics", "test assu… |
| `lean-ux` | `plugins/wondelai-skills/skills/lean-ux/SKILL.md` | Apply lean thinking to UX: hypothesis-driven design, collaborative sketching, and rapid experiments instead of heavy deliverables. Use when the user mentions "Lean UX", "design hypothesis", "outcome over output", "des… |
| `made-to-stick` | `plugins/wondelai-skills/skills/made-to-stick/SKILL.md` | Craft messages that are understood, remembered, and drive action using the SUCCESs checklist (Simple, Unexpected, Concrete, Credible, Emotional, Stories). Use when the user mentions "make it memorable", "no one rememb… |
| `microinteractions` | `plugins/wondelai-skills/skills/microinteractions/SKILL.md` | Design the small details -- triggers, rules, feedback, loops and modes -- that separate good products from great ones. Use when the user mentions "microinteraction", "button feedback", "loading state", "toggle design"… |
| `mom-test` | `plugins/wondelai-skills/skills/mom-test/SKILL.md` | Talk to customers without leading them using Mom Test rules: discuss their life not your idea, ask about specifics in the past, and talk less. Use when the user mentions "customer interviews", "validate my idea", "use… |
| `monetizing-innovation` | `plugins/wondelai-skills/skills/monetizing-innovation/SKILL.md` | Design products and pricing around validated willingness to pay, from Ramanujam & Tacke''s "Monetizing Innovation". Use when the user mentions "pricing", "how much should we charge", "willingness to pay", "pricing pag… |
| `negotiation` | `plugins/wondelai-skills/skills/negotiation/SKILL.md` | Prepare and execute negotiations using tactical empathy, calibrated questions, and the Ackerman method. Use when the user mentions "salary negotiation", "contract terms", "handling objections", "mirroring and labeling… |
| `obviously-awesome` | `plugins/wondelai-skills/skills/obviously-awesome/SKILL.md` | Define product positioning by mapping competitive alternatives, unique attributes, and best-fit customers to the right market category. Use when the user mentions "positioning", "competitive alternatives", "how to pos… |
| `one-page-marketing` | `plugins/wondelai-skills/skills/one-page-marketing/SKILL.md` | Build a complete marketing plan covering the full customer journey from stranger to raving fan. Use when the user mentions "marketing plan", "marketing strategy", "target market", "USP", "lead nurture", "customer life… |
| `pragmatic-programmer` | `plugins/wondelai-skills/skills/pragmatic-programmer/SKILL.md` | Apply meta-principles of software craftsmanship: DRY, orthogonality, tracer bullets, and design by contract. Use when the user mentions "best practices", "pragmatic approach", "broken windows", "tracer bullet", "softw… |
| `predictable-revenue` | `plugins/wondelai-skills/skills/predictable-revenue/SKILL.md` | Build a scalable outbound B2B sales machine with specialized roles (SDR, AE, CSM). Use when the user mentions "outbound sales", "Cold Calling 2.0", "cold email sequences", "sales pipeline", "SDR process", "sales devel… |
| `refactoring-patterns` | `plugins/wondelai-skills/skills/refactoring-patterns/SKILL.md` | Apply named refactoring transformations to improve code structure without changing behavior. Use when the user mentions "refactor this", "code smells", "extract method", "replace conditional", "technical debt", "move … |
| `refactoring-ui` | `plugins/wondelai-skills/skills/refactoring-ui/SKILL.md` | Audit and fix visual hierarchy, spacing, color, and depth in web UIs. Use when the user mentions "my UI looks off" (or amateur/unprofessional), "fix the design", "Tailwind styling", "color palette", "visual hierarchy"… |
| `release-it` | `plugins/wondelai-skills/skills/release-it/SKILL.md` | Build production-ready systems with stability patterns: circuit breakers, bulkheads, timeouts, and retry logic. Use when the user mentions "production outage", "circuit breaker", "deployment pipeline", "chaos engineer… |
| `remove-technical-debt` | `plugins/wondelai-skills/skills/remove-technical-debt/SKILL.md` | Guided journey from a large aged codebase everyone fears to touch to one that is safe to change, legible, bounded, and resilient - paid down in place without a rewrite. Orchestrates eight skills phase by phase - worki… |
| `scorecard-marketing` | `plugins/wondelai-skills/skills/scorecard-marketing/SKILL.md` | Build quiz and assessment funnels that generate qualified leads at 30-50% conversion. Use when the user mentions "quiz funnel", "scorecard", "lead magnet", "score-based segmentation", or "lead qualification". Also tri… |
| `software-design-philosophy` | `plugins/wondelai-skills/skills/software-design-philosophy/SKILL.md` | Manage software complexity through deep modules, information hiding, and strategic programming. Use when the user mentions "module design", "API too complex", "shallow class", "complexity budget", "strategic vs tactic… |
| `steve-jobs-design-review` | `plugins/wondelai-skills/skills/steve-jobs-design-review/SKILL.md` | Review designs, products, and features with Steve Jobs'' standards: ruthless simplicity, focus, and end-to-end excellence. Use when the user mentions "Steve Jobs review", "design review", "product review", "what would… |
| `storybrand-messaging` | `plugins/wondelai-skills/skills/storybrand-messaging/SKILL.md` | Clarify brand messaging using narrative structure that positions the customer as hero. Use when the user mentions "brand message", "website copy", "elevator pitch", "one-liner", "brand script", "StoryBrand framework",… |
| `system-design` | `plugins/wondelai-skills/skills/system-design/SKILL.md` | Design scalable distributed systems using structured approaches for load balancing, caching, database scaling, and message queues. Use when the user mentions "system design", "scale this", "high availability", "rate l… |
| `team-topologies` | `plugins/wondelai-skills/skills/team-topologies/SKILL.md` | Organize business and technology teams for fast flow using Skelton & Pais''s "Team Topologies". Use when the user mentions "team topologies", "Conway''s law", "platform team", "stream-aligned team", "team boundaries",… |
| `technical-documentation` | `plugins/wondelai-skills/skills/technical-documentation/SKILL.md` | Audit, write, and improve developer documentation using Google''s Developer Documentation Style Guide and Technical Writing courses. Use this skill for any documentation work, even when the user names no style guide: … |
| `top-design` | `plugins/wondelai-skills/skills/top-design/SKILL.md` | Create award-winning, immersive web experiences at the level of Awwwards-featured agencies. Use when the user mentions "Awwwards quality", "make my site stunning", "scroll animations", "parallax storytelling", "cinema… |
| `traction-eos` | `plugins/wondelai-skills/skills/traction-eos/SKILL.md` | Implement the Entrepreneurial Operating System (EOS) to align vision and execution across a company. Use when the user mentions "EOS", "Entrepreneurial Operating System", "V/TO", "quarterly rocks", "Level 10 meetings"… |
| `ux-heuristics` | `plugins/wondelai-skills/skills/ux-heuristics/SKILL.md` | Evaluate and improve interface usability using heuristic analysis. Use when the user mentions "usability audit", "users are confused", "form usability", "navigation problems", "Nielsen heuristics", "cognitive walkthro… |
| `web-typography` | `plugins/wondelai-skills/skills/web-typography/SKILL.md` | Select, pair, and implement typefaces for web projects. Use when the user mentions "font pairing", "which typeface", "line height", "responsive typography", "web font loading", "type hierarchy", "variable fonts", "FOU… |
| `working-with-legacy-code` | `plugins/wondelai-skills/skills/working-with-legacy-code/SKILL.md` | Safely change and test untested codebases using Feathers'' "Working Effectively with Legacy Code". Use when the user mentions "legacy code", "no tests", "untested codebase", "how do I test this", "seams", "characteriz… |
| `pragmatic-programmer` | `pragmatic-programmer/SKILL.md` | Apply meta-principles of software craftsmanship: DRY, orthogonality, tracer bullets, and design by contract. Use when the user mentions "best practices", "pragmatic approach", "broken windows", "tracer bullet", "softw… |
| `predictable-revenue` | `predictable-revenue/SKILL.md` | Build a scalable outbound B2B sales machine with specialized roles (SDR, AE, CSM). Use when the user mentions "outbound sales", "Cold Calling 2.0", "cold email sequences", "sales pipeline", "SDR process", "sales devel… |
| `refactoring-patterns` | `refactoring-patterns/SKILL.md` | Apply named refactoring transformations to improve code structure without changing behavior. Use when the user mentions "refactor this", "code smells", "extract method", "replace conditional", "technical debt", "move … |
| `refactoring-ui` | `refactoring-ui/SKILL.md` | Audit and fix visual hierarchy, spacing, color, and depth in web UIs. Use when the user mentions "my UI looks off" (or amateur/unprofessional), "fix the design", "Tailwind styling", "color palette", "visual hierarchy"… |
| `release-it` | `release-it/SKILL.md` | Build production-ready systems with stability patterns: circuit breakers, bulkheads, timeouts, and retry logic. Use when the user mentions "production outage", "circuit breaker", "deployment pipeline", "chaos engineer… |
| `remove-technical-debt` | `remove-technical-debt/SKILL.md` | Guided journey from a large aged codebase everyone fears to touch to one that is safe to change, legible, bounded, and resilient - paid down in place without a rewrite. Orchestrates eight skills phase by phase - worki… |
| `scorecard-marketing` | `scorecard-marketing/SKILL.md` | Build quiz and assessment funnels that generate qualified leads at 30-50% conversion. Use when the user mentions "quiz funnel", "scorecard", "lead magnet", "score-based segmentation", or "lead qualification". Also tri… |
| `software-design-philosophy` | `software-design-philosophy/SKILL.md` | Manage software complexity through deep modules, information hiding, and strategic programming. Use when the user mentions "module design", "API too complex", "shallow class", "complexity budget", "strategic vs tactic… |
| `steve-jobs-design-review` | `steve-jobs-design-review/SKILL.md` | Review designs, products, and features with Steve Jobs'' standards: ruthless simplicity, focus, and end-to-end excellence. Use when the user mentions "Steve Jobs review", "design review", "product review", "what would… |
| `storybrand-messaging` | `storybrand-messaging/SKILL.md` | Clarify brand messaging using narrative structure that positions the customer as hero. Use when the user mentions "brand message", "website copy", "elevator pitch", "one-liner", "brand script", "StoryBrand framework",… |
| `system-design` | `system-design/SKILL.md` | Design scalable distributed systems using structured approaches for load balancing, caching, database scaling, and message queues. Use when the user mentions "system design", "scale this", "high availability", "rate l… |
| `team-topologies` | `team-topologies/SKILL.md` | Organize business and technology teams for fast flow using Skelton & Pais''s "Team Topologies". Use when the user mentions "team topologies", "Conway''s law", "platform team", "stream-aligned team", "team boundaries",… |
| `technical-documentation` | `technical-documentation/SKILL.md` | Audit, write, and improve developer documentation using Google''s Developer Documentation Style Guide and Technical Writing courses. Use this skill for any documentation work, even when the user names no style guide: … |
| `top-design` | `top-design/SKILL.md` | Create award-winning, immersive web experiences at the level of Awwwards-featured agencies. Use when the user mentions "Awwwards quality", "make my site stunning", "scroll animations", "parallax storytelling", "cinema… |
| `traction-eos` | `traction-eos/SKILL.md` | Implement the Entrepreneurial Operating System (EOS) to align vision and execution across a company. Use when the user mentions "EOS", "Entrepreneurial Operating System", "V/TO", "quarterly rocks", "Level 10 meetings"… |
| `ux-heuristics` | `ux-heuristics/SKILL.md` | Evaluate and improve interface usability using heuristic analysis. Use when the user mentions "usability audit", "users are confused", "form usability", "navigation problems", "Nielsen heuristics", "cognitive walkthro… |
| `web-typography` | `web-typography/SKILL.md` | Select, pair, and implement typefaces for web projects. Use when the user mentions "font pairing", "which typeface", "line height", "responsive typography", "web font loading", "type hierarchy", "variable fonts", "FOU… |
| `working-with-legacy-code` | `working-with-legacy-code/SKILL.md` | Safely change and test untested codebases using Feathers'' "Working Effectively with Legacy Code". Use when the user mentions "legacy code", "no tests", "untested codebase", "how do I test this", "seams", "characteriz… |


## 13. oil-oil/oil-ui — art direction & review (Chinese + English)

- **Author:** oil-oil
- **License:** MIT
- **Size:** 3.5 MB · 88 files
- **What it is:** The `oil-ui` skill (v0.34+): scope triage → art direction (a teardown of benchmarks into 6–10 elements, five tone dials, vague-word translation, a ~20-field direction card, the difference check) → side-by-side direction comparison (style-explorer) → screenshot review by an independent subagent with a 10-point score. references/: design-direction (21 KB), visual-language, motion (a spring feel table: click/slide-in/flow/slam/bounce/float — onomatopoeia + a physical object), visual-review, media (the image-prompt order), layout-and-viewport. Plus the `oil-motion-effect` skill (motion) and the build_explorer.py / shoot.mjs scripts.
- **Where the skills live:** `SKILL.md` at the root (the main skill) + `skills/oil-motion-effect/` + `references/` + `scripts/` + `assets/`
- **Installation:** `npx skills add oil-oil/oil-ui --full-depth` or copy the repo root as a skill.
- **Note:** The primary content language is Chinese; the frontmatter description is bilingual.

### Skill inventory (2)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `oil-ui` | `SKILL.md` | UI/UX design skill for Claude Code, Cursor, Codex & AI coding agents: design, refine, and review frontend interfaces for websites, apps, dashboards, and components with visual direction exploration, 3-direction side-by-side HTML comparison on request, DESIGN.md conflict checks, and real-browser screenshot & lightweight UX review. Defers to oil-ui-pro when installed. Design, improve, and review the interfaces of websites, apps, admin panels, and components: explore design directions, generate multi-style side-by-side comparison pages on request, check for design-spec (DESIGN.md) conflicts, and polish visual hierarchy based on real screenshots; deliver comparison pages, design rationale, mockups, or a runnable interface on request. Handles design judgment only — not pure business logic, API work, code cleanup with no UI change, or routine edits whose fix is already fully clear (copy changes, quantity tweaks, removing a named element, reusing existing styles — even when they say "optimize"). When oil-ui-pro is installed, defer to oil-ui-pro. (translated from Chinese) |
| `oil-motion-effect` | `skills/oil-motion-effect/SKILL.md` | Design, implement, and optimize web & app interface motion: press and toggle feedback, state transitions, overlay and page transitions, one-take camera moves, first-screen entrances, list add/remove, number changes, scroll and pointer choreography; first fix the cheap default patterns, then run the script health-check and review the feel frame by frame. Use when the user asks to improve a website or app's animation and motion experience, add transitions, improve the feel, or debug cheap or janky motion; not for static layout (leave that to Oil UI) or animations that require AI-generated video. (translated from Chinese) |


## 16. LottieFiles/motion-design-skill — motion principles for agents

- **Author:** LottieFiles
- **License:** MIT
- **Size:** 0.1 MB · 21 files
- **What it is:** Universal motion design principles for AI agents: timing, easing, choreography, and Disney animation principles applied to emotionally-driven, technically sound UI motion; includes export-and-render guidance and a director layer (Disney principles, context adaptation).
- **Where the skills live:** `skills/motion-design/`
- **Installation:** `npx skills add LottieFiles/motion-design-skill` or copy the skill folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `motion-design` | `skills/motion-design/SKILL.md` | Applies motion design principles to create emotionally-driven, technically sound animations and transitions. Provides timing, easing, choreography, and Disney a… |


## 17. kylezantos/design-motion-principles — motion cookbook & anti-checklist

- **Author:** Kyle Zantos
- **License:** MIT
- **Size:** 0.2 MB · 18 files
- **What it is:** Motion and interaction design expertise in two modes — building interactive components with purposeful motion and reviewing motion work; references include a motion cookbook, output format, demo shell, report template and an anti-checklist of motion anti-patterns.
- **Where the skills live:** `skills/design-motion-principles/`
- **Installation:** copy the skill folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `design-motion-principles` | `skills/design-motion-principles/SKILL.md` | Motion and interaction design expert based on Emil Kowalski, Jakub Krehel, and Jhey Tompkins' techniques. Two modes — build interactive components with purpose… |


## 18. heydamir/unslop — de-slop: vibecoded → designed

- **Author:** heydamir
- **License:** CC-BY-4.0 (keep attribution when reusing)
- **Size:** 1.5 MB · 29 files
- **What it is:** A skill that turns vibecoded, AI-looking UI into a designed interface: finds a direction from the product itself, then fixes spacing, color, icons, copy and composition; ships real before/after reference images (`references/refs/`).
- **Where the skills live:** `skills/unslop/`
- **Installation:** `npx skills add heydamir/unslop` or copy the skill folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `unslop` | `skills/unslop/SKILL.md` | Turns vibecoded, AI-looking UI into a designed interface with its own character. Finds a direction from the product itself, then fixes spacing, color, icons, co… |


## 19. abdiraimov-otabek/dashboard-design-skill — honest dashboard UI

- **Author:** Otabek Abdiraimov
- **License:** MIT
- **Size:** 4.0 MB · 41 files (mostly `docs/images/` examples)
- **What it is:** Clean, honest dashboard UI for web and SwiftUI: KPI cards, charts, heatmaps, bullet graphs, funnels, cohort grids, uptime bars, leaderboards, comparison periods, date pickers and layout patterns; documentation images show target examples.
- **Where the skills live:** `skills/dashboard-design/`
- **Installation:** copy the skill folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `dashboard-design` | `skills/dashboard-design/SKILL.md` | Clean, honest dashboard UI for web and SwiftUI — KPI cards, charts, heatmaps, bullet graphs, funnels, cohort grids, uptime bars, leaderboards, comparison period… |


## 20. Dheemant19/dataviz-design-skill — chart selection & review

- **Author:** Dheemant
- **License:** MIT
- **Size:** 0.9 MB · 30 files
- **What it is:** Design rules, chart selection guidance and review checklists for charts, graphs, plots and dashboards; example images demonstrate highlight/sort/color rules.
- **Where the skills live:** `skills/dataviz-design/`
- **Installation:** copy the skill folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `dataviz-design` | `skills/dataviz-design/SKILL.md` | Design rules, chart selection and review checklists for charts, graphs, plots and dashboards. Use this skill whenever you are about to create, choose, critique… |


## 21. vikast908/data-visualization-skill — Bertin + Tufte grammar

- **Author:** Vikas
- **License:** MIT
- **Size:** 0.5 MB · 47 files
- **What it is:** Applies Bertin's *Semiology of Graphics* (visual-encoding grammar) and Tufte's *Visual Display of Quantitative Information* (integrity, density, craft) to any chart or dashboard; references include dedicated `bertin.md` and `tufte.md` digests. Repo also carries benchmark artifacts and a packaged `.skill` archive — informational.
- **Where the skills live:** `skill/`
- **Installation:** copy the `skill/` folder.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `data-visualization` | `skill/SKILL.md` | Apply Bertin's *Semiology of Graphics* (visual-encoding grammar) and Tufte's *Visual Display of Quantitative Information* (integrity, density, craft) to any cha… |


## 22. skthewimp/karthik-data-visualization-skill — full dataviz pipeline

- **Author:** Karthik (skthewimp)
- **License:** MIT
- **Size:** 1.1 MB · 125 files
- **What it is:** Seventeen specialized data-visualization skills (dataset→visual story pipeline: analysis planning, cleaning, chart selection, color, annotations, precision, critique, eval, fix, orchestrator, plus table/slide/R styles), each mirrored per tool — `claude/` and `codex/` builds of the same skill. Paths below use the canonical `claude/` build; the `codex/` mirror is identical.
- **Where the skills live:** `<skill>/claude/SKILL.md` (+ `<skill>/codex/SKILL.md` mirrors)
- **Installation:** copy the needed `<skill>/claude/` folders (or the whole repo for the MCP variant, optional).

### Skill inventory (17)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `dataviz-orchestrator` | `dataviz-orchestrator/claude/SKILL.md` | Orchestrate dataset-to-visual-story work by routing context, artifacts, and decisions through specialized visualization skills. |
| `dataviz-selector` | `dataviz-selector/claude/SKILL.md` | Choose charts for data stories, including S-curves, knee-bends, inflections, local peaks, and misleading/decorative forms. |
| `dataviz-color` | `dataviz-color/claude/SKILL.md` | Choose and assign chart colours for a specific graph - by contrast, series distinctness, CVD and grayscale survival, and focal-plus-grey. Brand takes precedence… |
| `chart-annotations` | `chart-annotations/claude/SKILL.md` | Choose, rank, word, and place chart annotations without clutter. |
| `dataviz-precision` | `dataviz-precision/claude/SKILL.md` | Choose how many significant digits to show for chart and table numbers - keyed to the spread (max-min), not individual values, one uniform place per column. Nev… |
| `dataviz-critique` | `dataviz-critique/claude/SKILL.md` | Critique charts with the question-data-visual triangle, semantic clarity, and evidence-fit principles. |
| `dataviz-eval` | `dataviz-eval/claude/SKILL.md` | Decide whether a rendered chart can be sent as it is, needs a revision, or needs a different form, and list every real problem ranked by how much it matters. |
| `dataviz-fix` | `dataviz-fix/claude/SKILL.md` | Iteratively repair an uploaded or pasted data visualization, revise from feedback, then improve the owning dataviz skill from the accepted result. |
| `chart-explainer` | `chart-explainer/claude/SKILL.md` | Explain what a chart or table says with concise, evidence-grounded context. |
| `dataset-question-generator` | `dataset-question-generator/claude/SKILL.md` | Generate fresh, visualisable analysis questions from raw datasets and filter them for evidence and purpose. |
| `karthik-analysis-planner` | `karthik-analysis-planner/claude/SKILL.md` | Turn an analytical question into an explicit, evidence-aware analysis contract before coding or charting. |
| `karthik-data-cleaning` | `karthik-data-cleaning/claude/SKILL.md` | Clean and validate data with context-sensitive, human-supervised rules before analysis or visualization. |
| `karthik-data-visualization` | `karthik-data-visualization/claude/SKILL.md` | Create or review charts, dashboards, and data visualizations in Karthik's style. Use for plots, labels, palettes, annotations, and visual analysis. |
| `karthik-table-style` | `karthik-table-style/claude/SKILL.md` | Format tables as visualizations in Karthik's style - emphasis, decimal alignment, precision, column widths, minimal rules, tabular figures, and deliberate condi… |
| `karthik-powerpoint-style` | `karthik-powerpoint-style/claude/SKILL.md` | Create or critique analytical and teaching slides in Karthik's style: plain titles, sparse layouts, direct labels, minimal decoration, and facilitator cue-card… |
| `karthik-r-analysis-style` | `karthik-r-analysis-style/claude/SKILL.md` | Karthik-style R analysis: local-precedent scratchpads, analyst-first probes, tidyverse/tidytable, quick plots, domain branching. |
| `karthik-r-code-style` | `karthik-r-code-style/claude/SKILL.md` | Karthik's R code layout: one pipe per line, right-assigned pipelines, expanded multi-arg calls, +-per-line ggplot, 2-space indent. |


## 23. ilikescience/design-tokens-skill — DTCG design tokens

- **Author:** ilikescience
- **License:** MIT
- **Size:** 0.1 MB · 14 files
- **What it is:** Expert skill for design tokens using the W3C DTCG specification: `$value`/`$type` format, validation, naming, transformations between formats, and tooling (Style Dictionary and friends — see `reference/tools.md`).
- **Where the skills live:** `SKILL.md` at the root
- **Installation:** `npx skills add ilikescience/design-tokens-skill` or copy the repo root.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `design-tokens` | `SKILL.md` | Expert in design tokens using the DTCG specification. Use this skill when users ask about design tokens, DTCG format, token validation, formatting, transformati… |


## 24. moesuito/claude-skill-design-md — identity → DESIGN.md

- **Author:** moesuito
- **License:** Apache-2.0
- **Size:** 0.2 MB · 10 files
- **What it is:** Turn any visual identity into a paired DESIGN.md + design-showcase.html: brand tokens, prose rules and a one-page visual proof; frontmatter format reference and templates included.
- **Where the skills live:** `SKILL.md` at the root
- **Installation:** copy the repo root.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `design-md` | `SKILL.md` | Author a DESIGN.md file — a single markdown document that captures a brand's visual identity in tokens + prose so AI agents can build pixel-consistent UI from i… |


## 25. dylantarre/design-system-skills — token scales, dark-mode, frameworks

- **Author:** Dylan Tarre
- **License:** MIT
- **Size:** 0.4 MB · 41 files
- **What it is:** A 29-skill design-system plugin: token architecture (primitive → semantic → component) and every scale you need (OKLCH color, spacing, type, responsive type, motion, radius, shadow, z-index, breakpoints), patterns (dark mode, compound components, layout primitives, icon system, animation principles), frameworks (React, Vue, Angular, Svelte), tools (Figma, Framer, Storybook, Style Dictionary), accessibility patterns and documentation generators.
- **Where the skills live:** `skills/<area>/<name>/`
- **Installation:** copy the needed skill folders (see `skills/getting-started`).

### Skill inventory (29)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `getting-started` | `skills/getting-started/SKILL.md` | Introduction to the design system skills plugin. Use when first installing the plugin, exploring available skills, or planning a design system implementation. |
| `design-tokens-structure` | `skills/tokens/design-tokens-structure/SKILL.md` | Architects token systems with primitive, semantic, and component layers. Use when structuring tokens from scratch, adding multi-theme support, setting up token … |
| `color-scale` | `skills/tokens/color-scale/SKILL.md` | Generates perceptually uniform OKLCH color palettes from brand colors. Use when creating color systems, theme palettes, or converting hex values to 11-step scal… |
| `spacing-scale` | `skills/tokens/spacing-scale/SKILL.md` | Generates consistent spacing tokens using base values and ratios. Use when creating margin/padding systems, gap tokens, or layout spacing. Outputs CSS custom pr… |
| `type-scale` | `skills/tokens/type-scale/SKILL.md` | Generates typography scales using modular ratios with auto-calculated line heights. Use when setting up font-size tokens, heading hierarchy (h1-h6), or text siz… |
| `responsive-typography` | `skills/tokens/responsive-typography/SKILL.md` | Implements fluid typography using CSS clamp() that scales with viewport. Use when creating responsive font sizes, viewport-aware headings, or type that adapts s… |
| `motion-scale` | `skills/tokens/motion-scale/SKILL.md` | Generates animation duration, easing curves, and delay tokens with prefers-reduced-motion support. Use when creating transition timing, animation speed, or moti… |
| `radius-scale` | `skills/tokens/radius-scale/SKILL.md` | Generates border-radius tokens from sharp to pill shapes. Use when creating corner rounding systems, button radius, card corners, or input styling. Outputs CSS,… |
| `shadow-scale` | `skills/tokens/shadow-scale/SKILL.md` | Generates layered box-shadow elevation tokens for depth hierarchy. Use when creating elevation systems, card shadows, modal depth, or dark mode shadow variants.… |
| `z-index-scale` | `skills/tokens/z-index-scale/SKILL.md` | Generates systematic z-index tokens for layering management. Use when organizing stacking contexts, modal/dropdown z-index, tooltip layers, or fixing z-index co… |
| `breakpoints` | `skills/tokens/breakpoints/SKILL.md` | Generates responsive breakpoint tokens for media queries and container queries. Use when setting up responsive design, mobile-first layouts, or viewport-based s… |
| `dark-mode` | `skills/patterns/dark-mode/SKILL.md` | Implements theme switching with semantic tokens and prefers-color-scheme detection. Use when adding dark mode, light/dark themes, color scheme toggles, or conve… |
| `compound-components` | `skills/patterns/compound-components/SKILL.md` | Builds accessible composable components using Radix/Headless UI patterns. Use when creating Select, Dialog, Tabs, Accordion, Menu, or Dropdown components with p… |
| `layout-primitives` | `skills/patterns/layout-primitives/SKILL.md` | Builds composable layout components (Stack, Cluster, Grid, Sidebar, Center, Cover). Use when creating layout systems, spacing compositions, or Every Layout-styl… |
| `icon-system` | `skills/patterns/icon-system/SKILL.md` | Implements scalable icon systems with SVG sprites or React/Vue components. Use when setting up icon libraries, creating icon sizing tokens, optimizing SVGs, or … |
| `animation-principles` | `skills/patterns/animation-principles/SKILL.md` | Applies Disney's 12 animation principles to UI motion design. Use when improving animation quality, designing micro-interactions, creating easing curves, or mak… |
| `react` | `skills/frameworks/react/SKILL.md` | Builds token-driven React components with TypeScript and modern patterns. Use when creating React component libraries, integrating CSS custom properties, or bui… |
| `vue` | `skills/frameworks/vue/SKILL.md` | Builds token-driven Vue 3 components with Composition API and TypeScript. Use when creating Vue component libraries, integrating design tokens, or building Nuxt… |
| `angular` | `skills/frameworks/angular/SKILL.md` | Builds token-driven Angular components with signals and standalone components. Use when creating Angular component libraries, integrating design tokens, or buil… |
| `svelte` | `skills/frameworks/svelte/SKILL.md` | Builds token-driven Svelte 5 components with runes ($state, $props) and TypeScript. Use when creating Svelte component libraries, integrating design tokens, or … |
| `figma` | `skills/tools/figma/SKILL.md` | Syncs design tokens between code and Figma using Variables API or Tokens Studio plugin. Use when establishing Figma-to-code workflows, exporting Figma tokens, o… |
| `framer` | `skills/tools/framer/SKILL.md` | Integrates design tokens with Framer for prototyping and production sites. Use when adding CSS custom properties to Framer projects, creating code components, o… |
| `storybook` | `skills/tools/storybook/SKILL.md` | Documents components with Storybook using CSF 3.0, controls, and MDX. Use when creating component catalogs, interactive examples, visual testing setups, or desi… |
| `style-dictionary` | `skills/tools/style-dictionary/SKILL.md` | Transforms design tokens into platform-specific formats (CSS, SCSS, iOS Swift, Android XML). Use when setting up multi-platform token pipelines, creating build … |
| `aria-patterns` | `skills/accessibility/aria-patterns/SKILL.md` | Provides ARIA roles, states, and properties for interactive components. Use when building custom widgets, fixing screen reader issues, or implementing modals, t… |
| `color-contrast` | `skills/accessibility/color-contrast/SKILL.md` | Validates WCAG 2.1 contrast ratios and generates accessible color pairings. Use when checking accessibility compliance, fixing contrast issues, or selecting tex… |
| `focus-states` | `skills/accessibility/focus-states/SKILL.md` | Generates accessible focus indicators meeting WCAG 2.4.7 and 2.4.11 requirements. Use when styling :focus-visible, keyboard navigation indicators, or fixing foc… |
| `component-docs` | `skills/documentation/component-docs/SKILL.md` | Generates component API documentation with props tables, usage examples, and guidelines. Use when documenting component libraries, creating API references, or b… |
| `token-docs` | `skills/documentation/token-docs/SKILL.md` | Generates design token documentation with visual swatches and code examples. Use when documenting token values, creating token reference guides, or building sea… |


## 26. staurus86/global-design-skill — design operating system

- **Author:** staurus86
- **License:** MIT
- **Size:** 5.7 MB · 322 files (pruned: upstream `examples/` ≈167 MB and `redesigns/` ≈21 MB demo galleries are NOT shipped; the skill itself is complete)
- **What it is:** A "design operating system" for web UI/UX: blueprints, checklists, tokens, validators, patterns, recipes, industries packs, learning paths and integration notes, driven by one `global-design` skill; llms.txt and AGENTS.md included at the root.
- **Where the skills live:** `skills/global-design/`
- **Installation:** `npx skills add staurus86/global-design-skill` or copy `skills/global-design/`. Upstream galleries: `https://github.com/staurus86/global-design-skill`.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `global-design` | `skills/global-design/SKILL.md` | Design operating system for web UI/UX work. Use when the user asks to design, build, redesign or audit a web interface: landing pages, SaaS products, admin pan… |


## 27. justinwetch/HIGAgentSkills — Apple HIG reference for agents

- **Author:** Justin Wetch
- **License:** MIT
- **Size:** 7.0 MB · 414 files
- **What it is:** Apple Human Interface Guidelines packaged for agents: an `apple-hig` skill with authoritative platform-specific rules and component specifications, plus a full HIG source snapshot (`sources/apple-hig-2026-09-12/` with inventory and verification JSONs) for deep lookups.
- **Where the skills live:** `SKILL.md` at the root (+ `sources/` HIG snapshot)
- **Installation:** copy the repo root as a skill.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `apple-hig` | `SKILL.md` | Apple Human Interface Guidelines reference, updated for iPhone Duo and OS 27. Provides authoritative platform-specific design rules, component specifications, e… |


## 28. ehmo/platform-design-skills — iOS/macOS/watchOS/Android/Web rules

- **Author:** ehmo
- **License:** MIT
- **Size:** 2.6 MB · 39 files (includes `Apple_HIG.pdf` reference)
- **What it is:** Platform design skill pack: 300+ rules across Apple HIG (iOS, iPadOS, macOS, watchOS, tvOS, visionOS), Material Design 3 / Android, and Web (WCAG 2.2 accessibility) — one skill per platform.
- **Where the skills live:** `skills/<platform>/`
- **Installation:** copy the needed platform folders.

### Skill inventory (8)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `ios-design-guidelines` | `skills/ios/SKILL.md` | Apple Human Interface Guidelines for iPhone. Use when building, reviewing, or refactoring SwiftUI/UIKit interfaces for iOS. Triggers on tasks involving iPhone U… |
| `ipados-design-guidelines` | `skills/ipados/SKILL.md` | Apple Human Interface Guidelines for iPad. Use when building iPad-optimized interfaces, implementing multitasking, pointer support, keyboard shortcuts, or respo… |
| `macos-design-guidelines` | `skills/macos/SKILL.md` | Apple Human Interface Guidelines for Mac. Use when building macOS apps with SwiftUI or AppKit, implementing menu bars, toolbars, window management, or keyboard … |
| `watchos-design-guidelines` | `skills/watchos/SKILL.md` | Apple Human Interface Guidelines for Apple Watch. Use when building watchOS apps, complications, or workout features. Triggers on tasks involving Watch UI, Digi… |
| `tvos-design-guidelines` | `skills/tvos/SKILL.md` | Apple Human Interface Guidelines for Apple TV. Use when building tvOS apps with focus-based navigation, Siri Remote input, or living room viewing experiences. T… |
| `visionos-design-guidelines` | `skills/visionos/SKILL.md` | Apple Human Interface Guidelines for Apple Vision Pro. Use when building spatial computing apps, implementing eye/hand input, or designing immersive experiences… |
| `android-design-guidelines` | `skills/android/SKILL.md` | Material Design 3 and Android platform guidelines. Use when building Android apps with Jetpack Compose or XML layouts, implementing Material You, navigation, or… |
| `web-design-guidelines` | `skills/web/SKILL.md` | Web platform design and accessibility guidelines. Use when building web interfaces, auditing accessibility, implementing responsive layouts, or reviewing web UI… |


## 29. skydashnet/material-design-3-ui-skill — Material 3 / Material You

- **Author:** skydashnet
- **License:** MIT
- **Size:** 0.1 MB · 37 files
- **What it is:** A reusable Agent Skill for designing, reviewing and implementing UI/UX with Google Material Design 3, Material You dynamic color, and optional Material 3 Expressive principles; ships install scripts for multiple agent tools.
- **Where the skills live:** `SKILL.md` at the root
- **Installation:** `install.sh` / `install.ps1` from upstream, `npx skills add skydashnet/material-design-3-ui-skill`, or copy the repo root.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `material-design-3-ui` | `SKILL.md` | Design, redesign, review, or implement user interfaces using Google Material Design 3 (M3), Material You, and optional Material 3 Expressive principles. Use for… |


## 30. content-designer/ux-writing-skill — systematic UX writing

- **Author:** content-designer
- **License:** MIT
- **Size:** 0.1 MB · 10 files
- **What it is:** Systematic UX writing: user-centered, accessible microcopy for buttons, labels, error messages, notifications, forms, onboarding, empty states; includes detailed patterns, accessibility guidelines and real-world improvement examples.
- **Where the skills live:** `SKILL.md` at the root (+ `references/`)
- **Installation:** `npx skills add content-designer/ux-writing-skill` or copy the repo root.

### Skill inventory (1)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `ux-writing` | `SKILL.md` | Create user-centered, accessible interface copy (microcopy) for digital products including buttons, labels, error messages, notifications, forms, onboarding, em… |


## 31. Lrinvl1203/world-class-web-design-os — end-to-end web design OS

- **Author:** Lrinvl1203
- **License:** MIT
- **Size:** 41.8 MB · 276 files (includes site/demo assets, test snapshots and experiment screenshots)
- **What it is:** Seventeen installable skills covering the full web-design cycle: discovery, reference forensics, art direction, design system, frontend implementation, interaction design, motion engine, responsive recomposition, visual polish, design critic, visual QA, a11y/performance, AI-smell detection, creative web (3D/WebGL), component source routing, continuous learning, and an end-to-end orchestrator.
- **Where the skills live:** `.codex/skills/<name>/`
- **Installation:** copy the needed `.codex/skills/<name>/` folders (rename the directory for your tool if needed).

### Skill inventory (17)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `web-design-orchestrator` | `.codex/skills/web-design-orchestrator/SKILL.md` | Use for end-to-end website or interface design, redesign, implementation, or major visual polish; orchestrates discovery, references, art direction, systems, bu… |
| `design-discovery` | `.codex/skills/design-discovery/SKILL.md` | Use when a web project needs business goals, audience, information architecture, conversion priorities, content hierarchy, constraints, or design CTQs clarified… |
| `reference-forensics` | `.codex/skills/reference-forensics/SKILL.md` | Use when screenshots, websites, moodboards, competitors, or visual examples are provided and the task needs design DNA extraction, comparison, remixing, or tran… |
| `art-direction` | `.codex/skills/art-direction/SKILL.md` | Use when a website needs a strong visual point of view, distinct concept routes, composition, typography, color/materiality, imagery direction, spatial rhythm, … |
| `design-system` | `.codex/skills/design-system/SKILL.md` | Use when turning an art direction into reusable design tokens, typography, spacing, layout, surface, component, state, motion, responsive, or content rules befo… |
| `frontend-implementation` | `.codex/skills/frontend-implementation/SKILL.md` | Use when converting a design direction into maintainable production frontend code, selecting architecture within the existing stack, implementing semantics, ass… |
| `interaction-design` | `.codex/skills/interaction-design/SKILL.md` | Use when designing interface states, feedback, hover/focus/press, gestures, direct manipulation, navigation transitions, loading/error/empty behavior, or decidi… |
| `motion-engine` | `.codex/skills/motion-engine/SKILL.md` | Use when a web project needs animation or motion-tool selection across native CSS/WAAPI/View Transitions, Motion, Anime.js, GSAP, Lenis, scroll choreography, SV… |
| `responsive-recomposition` | `.codex/skills/responsive-recomposition/SKILL.md` | Use for dedicated mobile, tablet, ultrawide, touch, or breakpoint design passes where content priority, layout, navigation, imagery, interaction, and motion mus… |
| `visual-polish` | `.codex/skills/visual-polish/SKILL.md` | Use for a focused high-craft polish pass after structure and art direction are stable; improves typography metrics, spacing rhythm, imagery crop, surfaces, opti… |
| `design-critic` | `.codex/skills/design-critic/SKILL.md` | Use as an independent design-review pass after rendering a website; evaluates macro, meso, micro craft, applies the Design Quality rubric, identifies root cause… |
| `visual-qa` | `.codex/skills/visual-qa/SKILL.md` | Use when a website needs rendered screenshot review, Playwright visual regression, multi-viewport checks, horizontal overflow detection, console-error checks, f… |
| `a11y-performance` | `.codex/skills/a11y-performance/SKILL.md` | Use for release-level accessibility and performance review, including WCAG 2.2 AA, keyboard/focus, target size, reduced motion, semantic controls, Core Web Vita… |
| `ai-smell-detector` | `.codex/skills/ai-smell-detector/SKILL.md` | Use to audit a generated or heavily templated interface for generic AI aesthetics, unjustified trend patterns, component-registry residue, vague copy, repetitiv… |
| `creative-web` | `.codex/skills/creative-web/SKILL.md` | Use when the design concept calls for Three.js or React Three Fiber 3D, WebGL/WebGPU, Rive, Spline, Theatre.js, SVG, canvas, shaders, particle systems, or other… |
| `component-source-router` | `.codex/skills/component-source-router/SKILL.md` | Use when deciding whether to implement UI from native HTML/CSS, accessible primitives, shadcn-style source components, or visual component registries such as 21… |
| `continuous-learning` | `.codex/skills/continuous-learning/SKILL.md` | Use after substantial web projects or repeated design defects to convert evidence into reusable skill improvements through root-cause analysis, regression scena… |


## 32. julianoczkowski/designer-skills — brief → tasks → build → review

- **Author:** julianoczkowski
- **License:** Apache-2.0
- **Size:** 0.4 MB · 16 files
- **What it is:** A workflow pack for designers who build with AI coding tools: grill-me interview, interactive design brief, brief-to-tasks decomposition (vertical slices), information architecture, aesthetic-philosophy frontend design, light/dark design tokens, guided design-flow and a structured design review.
- **Where the skills live:** `<skill>/`
- **Installation:** copy the needed `<skill>/` folders.

### Skill inventory (8)

| Skill (name) | Path | Description (from frontmatter) |
|---|---|---|
| `grill-me` | `grill-me/SKILL.md` | Interview the user relentlessly about a plan or design until reaching shared understanding, resolving each branch of the decision tree. Use when user wants to s… |
| `design-brief` | `design-brief/SKILL.md` | Create a design brief through an interactive interview, codebase exploration, and experience design decisions. Saved as a markdown file in the project. Use when… |
| `brief-to-tasks` | `brief-to-tasks/SKILL.md` | Break a design brief into an ordered checklist of independently buildable tasks using vertical slices. Saves as a markdown checklist. Use when user wants to bre… |
| `information-architecture` | `information-architecture/SKILL.md` | Define the structural layer of a product or site before visual design begins. Covers navigation, content hierarchy, page structure, URL patterns, and user flows… |
| `frontend-design` | `frontend-design/SKILL.md` | Build distinctive, production-grade frontend interfaces with high design quality, guided by named aesthetic philosophies. Use when building components, pages, o… |
| `design-tokens` | `design-tokens/SKILL.md` | Generate a design tokens file (CSS variables or Tailwind config) based on a chosen aesthetic philosophy, with light and dark mode palettes, spacing scale, type … |
| `design-flow` | `design-flow/SKILL.md` | Run the full design-to-build workflow as a guided sequence. Orchestrates all designer skills in order, from grilling through review. Use when user wants to go t… |
| `design-review` | `design-review/SKILL.md` | Run a structured design critique against the brief and codebase. Checks visual hierarchy, consistency, responsiveness, accessibility, and aesthetic fidelity. Us… |
