# Field guide · from brief to evidence

Read only the section the task needs. For the specialist recipes use `node scripts/dm.mjs show R22` through R33 or the corresponding graph node. Every recipe names the artifact and checks. A recipe is a prompt for real work. A generated plan cannot prove a check passed.

## Choosing a direction

Write a sentence tying a product fact to a visible decision. “Roast dates change weekly, so the hero is a batch label with a live date and a purchase control.” If the story needs an asset that does not exist, change the story or explicitly mark the slot for replacement. Never invent inventory, awards or performance numbers.

Keep the same material for all three sketches. Example for a coffee subscription with one bag photo, roast date and selection form:

| Axis | Batch journal | Shelf | Ritual |
|---|---|---|---|
| First read | Roast date in oversized numerals | Pack silhouette and origin | Brewing step and human hand |
| Structure | Asymmetric label and numbered notes | Contiguous comparison strip | Full-width sequence of crops |
| Type | Narrow numerals, quiet sans labels | Bold grotesk, tabular pricing | Book serif with short captions |
| Media | Macro crop of stamp | Consistent pack scale | Use only if process shots exist |
| Interaction | Date opens tasting notes | Grind selector updates summary | Steps advance on explicit input |
| Narrow screen | Stack date above CTA | Keep choices above comparison | Show still and numbered text |
| Failure signal | Date resembles an expiry warning | Cards erase the distinction between origins | Process delays access to price |

Choose by the user's primary verb. A returning buyer comparing bags needs the shelf. For a single weekly batch choose the journal. Eliminate the ritual if no process photography exists. When sketching other products, change the visual premise, composition and interaction together. Score a direction by task success, brand recognition, available assets and feasibility. A failed hard constraint disqualifies it.

## Composition clinic

- **Landing** — write the shortest true headline, action and proof. Compose around the product silhouette at phone and desktop sizes. If the eye lands on a decorative element first, remove it for one capture and compare. Keep the more legible frame.
- **SaaS** — start with the decision, comparison period and next action. Use one shared alignment axis for numbers, reserve emphasis for exceptions, and give drill-down a reversible path. Show stale and partial data separately from zero.
- **Brand refresh** — capture a baseline. Preserve recognizable proportions, color roles and signature gestures before experimenting with new spacing. Change one family at a time and review the delta.
- **Texture and type** — set the longest real heading, Cyrillic if relevant, currency, punctuation and an error. Check the fallback font while the primary is unavailable. Use `dm scale` for starting values, then recheck zoom and wraps. Texture must survive compression without reducing local contrast.
- **Content rhythm** — outline the first three screens as verbs. Merge adjacent sections that repeat the same promise. Replace interchangeable features with a demonstration, a worked example or a concrete limitation.

## Motion and 3D production

Create a shot sheet before coding a scroll scene. Each row owns an initial state, a visible consequence, an interruption rule and a still.

| Phase | Visible change | Interruption | Static equivalent |
|---|---|---|---|
| Arrival | Reveal the product with the key light, keep headline readable | Skip to end if already scrolled | Lit poster cropped per breakpoint |
| Inspect | Pivot around the actual hinge, preserve contact shadow | Reverse from current playhead without remount | Detail crop with callout |
| Choose | Material changes on selection, price remains fixed in layout | Latest selection wins even if prior texture finishes late | Swatch and labelled image |

For GSAP or another timeline engine, keep one progress owner per property. Build from stable layout measurements after fonts and media settle. Rebuild on breakpoint changes, revert pins and listeners on teardown and test two mount/unmount cycles. Use native scrolling unless the interaction needs precise scrubbing. Never require a full animation to reach an action.

Record a baseline on a representative device. Compare frame time while scrubbing, transferred bytes, texture dimensions and idle work. Derive a frame interval as 1000 / target refresh rate. Re-test after changing only one cost at a time (resolution, shadows, geometry or post-processing). Pause offscreen work and restore a still on reduced motion, unavailable graphics or context loss. Keep semantic controls outside the canvas.

## Evidence protocol

Capture two meaningful widths and the first breakpoint where the layout changes. Freeze fixture data, timezone, fonts and animation position. Use the same viewport and device scale for before/after. Run `scripts/probe.js` in the page console if available, then reproduce each warning. Inspect accessible names in the accessibility tree. Test keyboard order in both directions. A focus ring behind a sticky header is a failure even if focus exists.

For an interactive product, record default, pending, empty and failed states. Test retry after loss of connectivity, double activation and Back. If a state is impossible, document the reason separately and report partial coverage rather than filling evidence with placeholders. For native platforms use device checks. For an audit, preserve files and give a reproducible fix proposal.

Open `tools/compare.html` beside its companion script for local comparisons. Inspect the diff at native size, use Split for context and capture accepted changes. A small pixel count can hide a missing focus ring. A large count can be a font rasterizer change. Do not equate area with severity.

## Revision and evidence log

Record surface, state, width, input, expected outcome, observation, artifact location and verdict. Reproduce the smallest failure first. If a token changes, revisit all affected themes and consumers. If copy changes, rerun wrapping and accessible names. If layout changes, rerun focal order, focus and sticky offsets. If timing changes, repeat interruption and reduced motion. Preserve unaffected decisions. After the repair limit report the actual failing observation and alternatives.
