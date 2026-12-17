# ORCHESTRATOR-CHANGELOG — behavior diffs

## 4.0.0 · Studio

Stable Full and Lite archives include the tested dependency lock. Add clean Linux and Windows installation checks, Codex and Claude entry commands, entry backups and an optional Studio setup. See [release notes](docs/release-4.0.0.md).

## 4.0.0-alpha.4

Choose one of eight opt-in MCP catalogs. The default continues to expose three tools. The full catalog adds eight read-only operations.

## 4.0.0-alpha.3

Add a 50-task blind study, paired analysis, raster and vector processing, glTF validation and editorial-state disambiguation.

## 4.0.0-alpha.2

Add ten art direction guides, a 30-study motion gallery and CSS repair previews against a seven-width baseline.

## 4.0.0-alpha.1

Studio preview adds command-aware negation, bounded reference packets, local decision history, theme and asset tools, seven-width Chromium checks, axe findings and ARIA deltas. See [Studio](docs/studio.md).

Only what changes **how the orchestrator behaves** — not the library content.
For agents and users who upgrade mid-session: read the diff between your version
and the current one before continuing a session. Library content changes live in
`SOURCES.lock.md` and release notes.

Format per version: Routing changed / New violations / No longer skippable /
Contract changed.

## 3.9.0 (from 3.8.0)

- Capture an ordered sequence on one page per width. Check actual keyboard focus before activating a control. Stop and inspect the first failed transition.
- Compare matching flows, including captured steps, and verify expected returns to the baseline. Legacy single interactions still work.
- Use the compact summary for triage. Keep full evidence and human checks for sign-off.

## 3.8.0 (from 3.7.0)

- R33 suggests the local screenshot comparison command. Inspect pixel maps with the actual page before deciding on a regression.
- Compare matching capture directories by state and width. A passing diff does not replace strict project review.
- Assemble and report reviewed runs from 12 traces per model. The report verifies inputs and omits original messages.

## 3.7.0 (from 3.6.0)

- Strict screenshot verification now requires distinct pixel content and intact PNG chunks. Review any identical states before handoff.
- Verify model observations against local per-turn traces when available. Plain compare retains its original interface.
- Route contributions must supply distinct bilingual fixtures, valid companions and unambiguous exact cues. Source review details live in [the snapshot report](docs/sources-3.7.md).

## 3.6.0 (from 3.5.1)

- Recognize Russian audit inflections without treating an audience description as R3.
- Announce the R0 to R21 transition for small changes expanded into a redesign. Conflicting R0 overrides return triage.
- [Lite](docs/release-3.6.0.md) shares the planner and instruction texts with Full. Check the omission manifest before using bundled assets. All normal verification gates remain in force.

## 3.5.1 (from 3.5.0)

- Check GitHub once per online skill session. Offer a newer stable release in the user's language and require approval before installing. Skip silently when disabled or unavailable.
- Set `DM_NO_UPDATE_CHECK=1` to suppress the request. Offline planner and MCP calls remain unchanged.

## 3.5.0 (from 3.4.0)

- Use `dm_focus`, `dm_read` and `dm_contrast` over [local MCP](docs/mcp.md). The existing CLI and compact startup remain available.
- Send `known` only for reference pages still available to the agent. A matching digest suppresses the body. Restore it without a digest after context loss.
- Suggestions may name optional probes. Tool discovery checks the server's advertised operations. Only the separate browser probe renders a local fixture. Project evidence still requires capture and review.
- [Brief evaluation](docs/brief-eval.md) compares supplied observations and usage totals. Collect independent runs before claiming quality changes.

## 3.4.0 (from 3.3.0)

- Plans can carry device and section rules in `scopes`, requested technology changes in `migrations` and website subject mentions in `topics`. Preserve the original case and extension of protected paths.
- Conflicting feature requests and incompatible route overrides can return `triage` with no stages. Inspect `conflicts` before proceeding. More read-only phrases suppress execution.
- `doctor`, `inspect`, `why` and `tools` provide on-demand diagnostics. Suggestions never install dependencies or connect to MCP. See the [toolkit](docs/toolkit.md#installation-and-project-diagnostics).
- The compact entry keeps the same size. Tool discovery is optional. Refresh generated entries when upgrading.

## 3.3.0 (from 3.2.0)

- Plan-only briefs return `mode: plan` and no execution stages. Scoped restrictions appear in `preserve`. Review mode stays read-only. Recheck ambiguous clauses against the original request.
- Handle coordinated exclusions, GSOP, model usage versus design tokens, and product pages. Static sites keep stage 6 with the state-machine owner instead of a motion pass.
- A/B studies can assert expected routes before generation, exercise keyboard controls and record agent token totals per turn. See [verification](docs/verification.md).
- Shorter startup instructions retain every route ID. Regenerate any local single-entry installation after upgrading.

## 3.2.0 (from 3.1.0)

- Scope common negations before matching, allow more than two compatible companions and distinguish explicit build intent from a performance pass. Expose exclusions in both plans.
- Use captured PNGs for strict evidence checks. Structured review alone is marked as declared evidence.
- See [the verification guide](docs/verification.md) for paired trials, costs and limitations. All source commits and bundled trees are pinned.

## 3.1.0 (from 3.0.0)

- Run focus first. JSON plan remains available. The [full protocol](orchestrator/protocol.md) preserves the detailed rules on demand. Lite remains opt-in.
- Graph 1.3 adds R34 and optional GSAP, Three.js and performance specialists. A specialist occupies a secondary slot rather than adding to the reading budget.
- The [context guide](docs/context.md) covers section reads, reports, installation and the startup benchmark.

## 3.0.0 (from 2.5.x)

- Graph 1.2 adds cues, checks, priority and R22–R33. R0–R21 IDs remain stable. Existing scripts that assume 22 routes must enumerate graph entries instead.
- Review-only and concept-only requests skip builds. Lite controls reading budget. R0 still requires one owner. A chart requiring separate evaluation goes to R8.
- Apply route checks to the real artifact. Report missing evidence. The planner, DOM hints and review fixture cannot certify a design.
- Keep upstream snapshots unchanged. [Detailed changes](docs/changes-v3.md).

## 2.5.0 (from 2.4.x)

**Routing changed**
- `SKILL.md` slimmed to a lean core (~185 lines, ~70% lower boot context tax);
  deep details moved into lazy modules under `orchestrator/`
  (`decision-and-modes.md`, `stages-playbook.md`, `review-and-council.md`).
- `graph.json` bumped to v1.1.0 with explicit route `kind` (`fast_path`,
  `multi_stage`, `pipeline`, `platform`, `direction`, `single`) and
  `orchestrator_docs`.
- Resolved skill-budget ambiguity: multi-stage routes allow 1 owner + ≤1 secondary
  concurrently per stage (`max_concurrent_skills_per_stage: 2`); pipeline routes
  (R3/R4/R8/R11/R14/R16) open support skills sequentially, one per micro-step.

**Contract changed**
- Output Contract moved to `SKILL.md` §6 and unified in English; R0 Minimal
  Contract template in §2 and §6 now uses the exact same 5-line structure.
- Strict JSON+filesystem validator (`scripts/validate.mjs`) replaces loose regex
  checks; `scripts/prune-sources.mjs` and `scripts/build-index.mjs` keep `sources/`
  and `INDEX.md` reproducible and bloat-free (~286 MB → ~83 MB).

## 2.4.0 (from 2.3.x)

**Routing changed**
- `graph.json` added: route → owner/support, stage → owner/secondary pool, stage →
  artifact, fallback chains. `graph.json` outranks SKILL.md prose when they disagree.
- Routing line now carries `Owner = <primary skill>` and `Confidence = high|medium|low`.
- Each stage has one primary owner (Stage 1 `frontend-design`, 2 `oil-ui/design-direction`,
  3 `create-design-md`, 4 `ux-writing-skill`, 5 route owner, 6 `emil-design-eng`,
  7 `better-interface`) and max one secondary.
- Named fallback chains for motion / dataviz / tokens / a11y / anti-slop (§3.5).

**New violations**
- Opening a skill neither the route nor `graph.json` names.
- Three or more skills open for one stage (owner + 2 secondaries).
- Starting Stage 5 (Build) without an accepted direction-card on R1/R2/R7/R19.
- Shipping a §3.4 hard-ban-list hit without fix or explicit `kept because …`.
- Waiving a failed verification gate after 2 fix rounds without user OK.
- Guessing silently on a low-confidence brief (must ask 1–3 questions or log
  explicit assumptions).

**No longer skippable**
- direction-card mandatory fields: visual thesis, palette deal, type deal,
  1 signature moment, ban-list items.
- Stage 7 four-lens minimum (visual/hierarchy, a11y/platform, motion/states,
  copy/empty-error), each finding with severity and exact fix.
- Stage 5/7 browser gate: ≥2 viewports, console clean, edge+empty rendered —
  or `assumed: no browser verification` in the Decision Log.
- §3.4 hard ban-list scan before the Output Contract.

**Contract changed**
- Full contract adds: owner per stage, fix rounds used per stage, ban-list scan
  result, `assumed: no browser verification` class of risks.
- Minimal (R0) contract fixed to 5 lines: Done / Decision Log / Constraints /
  Risks-assumed / Intentional non-goals.

## 2.3.0 (from 2.2.x)

**Routing changed**
- Decision Layer compressed to a five-line checklist; a **routing line**
  (`Route/Mode/Intensity/Dials/Maturity`) is mandatory before any read.
- R0 closed rules: max one verification pass + compact contract; explicit exit
  trigger with an announcement duty.

**New violations**
- Reading anything before the routing line exists.
- A second collection/stage/pass inside R0 without announcing the switch to the
  full cycle.
- Empty Output Contract section without "none — because …".
- Breaking consistency on a mature project (DS present) without a proven gap or an
  explicit user request.

**No longer skippable**
- Constraints compliance section (met/unmet per item) in the Full contract.
- Lite-mode disabled-capabilities list in the contract.

**Contract changed**
- Minimal (R0) and Full (R1–R21) levels formalized.

## 2.2.0 (from 2.1.x)

**Routing changed**
- Decision Layer = five numbered steps before any read.
- R0 is a first-class route with its own §5 row.

**New violations**
- Opening a skill outside the route (iron rule with violation framing).
- Finishing a route without the Output Contract.
- Matching the wrong platform pack (Material on iOS / HIG on Android).
- Running the Council on routine forks (only expensive-to-redo forks qualify; cap
  3×3; verdict = one Decision Log line).

**Contract changed**
- §8 renamed to Output Contract; mandatory for every route.

## 2.1.0 (from 2.0.x)

**Routing changed**
- Decision layer added: meta-router, maturity check, Execute/Explore, intensity
  dials, constraints register, frozen decisions.
- Handoff artifacts per stage with act→verify→fix loops; reading budget
  (≤3 skills, ≤5 files per stage).
- New routes R19 (moodboard), R20 (motion system), R21 (redesign with
  recognizability); route composition documented.

**New violations**
- Stage advancing without its verification artifact.
- Re-opening frozen decisions without cause.

**Contract changed**
- Standardized report with Decision Log and constraints compliance.
