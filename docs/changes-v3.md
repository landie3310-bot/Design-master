# Design Master 3.0 · 100 changes

The count includes 12 routes, 36 scenario checks, 22 existing-route checks and 30 tooling or workflow changes. Design checks are instructions for an agent to exercise on a real product. The automatic test suite covers the software separately.

## New workflows in [graph.json](../graph.json)

1. **R22 · Forms and validation** → Field recovery map.
2. **R23 · Checkout and cart** → Order reconciliation.
3. **R24 · Search and filters** → Query state matrix.
4. **R25 · First-run onboarding** → Activation path.
5. **R26 · Conversational UI** → Conversation timeline.
6. **R27 · Navigation and wayfinding** → Destination map.
7. **R28 · Responsive recomposition** → Breakpoint sequence.
8. **R29 · Localization and RTL** → Locale matrix.
9. **R30 · Data tables and bulk actions** → Table interaction spec.
10. **R31 · Editorial typography** → Reading specimen.
11. **R32 · Interactive 3D product scenes** → Shot and fallback sheet.
12. **R33 · Visual regression** → Baseline diff report.

## Specialist acceptance scenarios

13. **R22** · Label each field and its format before entry. Paste a formatted phone number and preserve valid characters.
14. **R22** · Submit two bad fields. Link the summary to each input and announce one useful correction per error.
15. **R22** · Retry after a server error. Keep safe values and prevent a second in-flight submission.
16. **R23** · Change quantity from one to two. Reconcile line prices, shipping, discounts and final total in one currency.
17. **R23** · Change availability before confirmation. Mark the affected line and let the buyer revise the order without losing the address.
18. **R23** · Simulate a delayed receipt. Show pending, reconcile by order ID and offer a status lookup before another charge.
19. **R24** · Type two queries, deliver results in reverse order. Only the newest query can update the count and list.
20. **R24** · Apply two filters, reload and use Back. Restore query, sort and page from a shareable URL where appropriate.
21. **R24** · Render zero matches alongside removable constraints. Clearing one chip restores focus and announces the new count.
22. **R25** · Define the first useful outcome and remove every prerequisite that can wait until after it.
23. **R25** · Decline optional permissions. Provide an equivalent manual path and explain how to enable them later.
24. **R25** · Exit midway and resume. Preserve completed steps, allow Skip and distinguish sample content from user data.
25. **R26** · Stream a long reply while reading earlier messages. Preserve scroll position and expose a jump-to-latest action.
26. **R26** · Cancel mid-sentence. Keep the partial response marked incomplete and retry from the original prompt without duplicates.
27. **R26** · Send a multiline draft with an attachment failure. Preserve text, expose remove/retry and announce completed turns once.
28. **R27** · Deep-link to a nested destination. Mark the active item in text or semantics and expand its ancestors.
29. **R27** · Collapse the desktop rail into a mobile drawer. Move focus inside, support Escape and return focus to the trigger.
30. **R27** · Navigate away and Back. Restore list position and selection without duplicating history entries.
31. **R28** · Rank content by task. At the first collision move secondary controls into a labelled disclosure before shrinking text.
32. **R28** · Test at 320 CSS pixels and at intermediate widths. Keep any essential two-axis table scroll inside its own named region.
33. **R28** · Open the keyboard on a short screen. Ensure sticky controls neither cover the current field nor hide its error.
34. **R29** · Double label lengths and test zero, one, two and many items using locale plural rules. Keep the action verb visible.
35. **R29** · Switch writing direction. Use logical spacing, mirror navigation arrows and isolate mixed-direction order IDs.
36. **R29** · Format one date near midnight and a fractional price in both locales. Make currency and time zone unambiguous.
37. **R30** · Sort mixed values with blanks and ties. Expose direction on the active header and keep numeric columns aligned.
38. **R30** · Select a page then change filters. Distinguish visible rows from all matches and restate the affected count before acting.
39. **R30** · Fail two rows in a bulk update. Preserve failed selections, show row-specific recovery and retry only failed items.
40. **R31** · Typeset a real headline, deck and three paragraphs. Adjust measure against the actual font and language before changing leading.
41. **R31** · Insert a wide figure, source and caption. Keep the caption attached at narrow widths and reserve media space before loading.
42. **R31** · Zoom text and open a section link. Keep anchors below sticky headers and wrap long references without shrinking body text.
43. **R32** · Block a silhouette, camera angle, light and material response for each shot. Check the product edge against the headline at both crops.
44. **R32** · Tie one gesture to one transformation. Reverse mid-gesture and verify camera continuity, bounded travel and normal page scrolling.
45. **R32** · Disable WebGL or lose context. Keep an equivalent poster and usable CTA. Reduce motion to static keyframes and release GPU resources on exit.
46. **R33** · Capture baseline and candidate at identical viewport, scale, fixture and font readiness. Freeze clocks and pause decorative loops.
47. **R33** · Compare geometry, wrapping and focus separately from antialiasing. Report selector, state and measured displacement for each change.
48. **R33** · Reproduce a changed region at an adjacent width. Accept intentional changes with rationale before replacing any baseline.

## Checks added to the original routes

49. **R0** · Compare the changed control in default and focus states at the same width.
50. **R1** · Cover the headline. Does the visual still identify this product? Restore it and trace the CTA to its destination.
51. **R2** · Reconcile a KPI with its filtered detail and expose freshness and units.
52. **R3** · Keep files untouched. Pair each severity with a reproducible state, evidence and proposed correction.
53. **R4** · Replace one interchangeable section with product evidence and compare the scan order before and after.
54. **R5** · Trace the longest path and one failure path. Label branches at their split and remove ambiguous crossings.
55. **R6** · Compare the same frame at its native width and map each recurring instance to a real component or documented gap.
56. **R7** · Show identical content in three thumbnails. Change composition, type and media treatment between options. Stop before build.
57. **R8** · Check a plotted value against its source and show missing data differently from zero. Run dataviz-eval.
58. **R9** · Check largest supported text, safe areas and back gesture on the target Apple device.
59. **R10** · Check system Back, edge insets and font scaling on the target Android device.
60. **R11** · Resolve semantic pairs across themes including focus, error and selected. Record measured contrast for each.
61. **R12** · Read the error without context. It must identify the problem, preserved data and next action.
62. **R13** · Render two consumers of one semantic token, then change its theme and verify both update together.
63. **R14** · Interrupt enter with exit, repeat rapidly, then reduce motion. Final focus and visibility must agree.
64. **R15** · Set a heading, body and numeric sample in the target script. Check fallback metrics and actual background contrast.
65. **R16** · Complete the main task without a pointer and record focus order, names and error announcements.
66. **R17** · Check the focal point at both crops. Record asset provenance and distinguish informative from decorative content.
67. **R18** · Load a direct URL on a slow connection and complete the primary action before enhancement finishes.
68. **R19** · Annotate each reference with a transferable principle and a specific feature to exclude.
69. **R20** · Apply shared timing roles to a small control and a large panel. Define a reduced variant for each.
70. **R21** · Name three recognition cues, preserve them in a side-by-side comparison and log any deliberate deviation.

## Tools and workflow changes

71. [Plan from English and Russian briefs](toolkit.md#route-a-task) with word boundaries and Russian stems.
72. Rank overlapping cues by graph priority and report unused matches.
73. Compose compatible routes automatically.
74. Force a route combination or a single R0 domain from the command line.
75. Return a triage result when no route applies.
76. Keep mixed native platform work in separate plans.
77. Suppress build stages for read-only and concept work.
78. Carry existing design system constraints into the plan.
79. Resolve owner entry files separately from section hints.
80. Emit stage artifacts and verification limits as JSON.
81. Search across owner names, support paths, checks and cues.
82. [Measure opaque sRGB contrast](toolkit.md#measure-values) against unrounded thresholds.
83. Generate a fluid rem/vw clamp from size and width endpoints.
84. Resolve inherited token types and nested references.
85. Detect missing tokens and alias cycles even outside requested pairs.
86. Check multiple themes against per-pair minima.
87. Validate distinct screen widths, console counts and overflow observations.
88. Require per-state observations and constraint evidence in stateful web reviews.
89. Support piped JSON and distinguish invalid inputs from failed checks.
90. [Inspect the rendered document](../scripts/probe.js) for landmarks, language and heading order.
91. Find duplicate IDs and broken ARIA relationships.
92. Flag unnamed controls, positive tabindex and small targets for review.
93. Locate possible overflow causes and broken images.
94. [Compare two local captures](../tools/compare.html) with a draggable split and native pixel view.
95. Compute an RGBA difference mask, changed area and bounding box.
96. Export the current comparison as PNG.
97. [Choose art directions](../orchestrator/field-guide.md) using the same product and evidence across three compositions.
98. Plan 3D shot interruptions, reduced variants and resource teardown.
99. Detect stale inventory with build-index --check and validate collection pins.
100. [Run bilingual route fixtures and negative tests](../tests/dm.test.mjs) through the existing CI entry point.
