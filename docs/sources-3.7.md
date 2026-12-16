# Source review · 17 December 2026

Compared all 33 upstream branch tips against the v3.6.0 pins. Nineteen matched. For each of the 14 differences below we compared retained paths and Git blob IDs against the upstream tree. Counts include removed paths and exclude files that were never bundled. A nonzero count does not establish a regression. The legacy filename mapping in the [lock](../SOURCES.lock.md) may contribute to path differences.

| Collection | Compared | Different | Changed SKILL.md paths | Decision |
|---|---:|---:|---:|---|
| [anthropics-skills](https://github.com/anthropics/skills/compare/e4bb5d960d87126ff3b3a8af1a104b7db67560ba...c82f95bc9d46711013adb11f692bcd915f559ce0) | 120 | 0 | 0 | Advance pin, retained content identical |
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/compare/968fb3156775cd86f2b2be8652fa25971b9ecacd...9488abeb7a5cb1c24b645e9bb1bc7a6c5cc59ac1) | 416 | 43 | 2 | Hold for review of instruction changes |
| [impeccable](https://github.com/pbakaus/impeccable/compare/89dd7ea1627fa5a68fc528212293fa9e46ee8972...8b952278b659772ae7270b412f5f397b6ed2e7a9) | 71 | 33 | 1 | Hold for review of instruction changes |
| [diagram-design](https://github.com/cathrynlavery/diagram-design/compare/795eec47fd376e5dda0b9e056a49520060cd2f13...f2013f5efdaedc65706aaf4fecedce7687c1223e) | 578 | 112 | 1 | Hold for review of instruction changes |
| [emil-skills](https://github.com/emilkowalski/skills/compare/cdc447ac47ade70daa931b5134a56f9ba0b26e95...2f93ed7588b98677c9c7906ff60f9691dc4dd50a) | 39 | 26 | 20 | Hold for review of instruction changes |
| [stitch-skills](https://github.com/google-labs-code/stitch-skills/compare/38ab6f9f2f0c46714256a1001a130765eb7ef3da...b829a19ff69314974936a26515d4b7dd9fb7a9f2) | 102 | 39 | 11 | Hold for review of instruction changes |
| [jakub-skills](https://github.com/jakubkrehel/skills/compare/672ae44ace6aaed65b86cbb1e2fd6fbea0e79578...f8457b0f6c786ae1342d20ecd85ef8e332d652a2) | 90 | 47 | 14 | Hold for review of instruction changes |
| [ibelick-ui-skills](https://github.com/ibelick/ui-skills/compare/8185e64690b8f5e4e7a18df600ea2e67cf3a7128...6cd5a3c855eebd4d140afa1815dd0f5bf1b1419b) | 59 | 21 | 12 | Hold for review of instruction changes |
| [designer-skills](https://github.com/Owl-Listener/designer-skills/compare/9a6930cf84a822eb458624bd11c61aac5bbdf224...42241ae6e1f74a536a731923b4ea3ec24a3a6a43) | 199 | 1 | 0 | Advance pin and refresh CONTRIBUTING.md |
| [wondelai-skills](https://github.com/wondelai/skills/compare/c37678106e63ef1c5472d848fb3d8b8c5b33fafe...436074a61568d7805e94607bdedec4a73784a6da) | 89 | 1 | 0 | Hold, README adds an external tool recommendation |
| [oil-ui](https://github.com/oil-oil/oil-ui/compare/f0febcebb4cefc11069c53bc895c11cb75960f5d...456e6cf29db8a19c5d709aaedd8f11e5b03448c0) | 67 | 46 | 2 | Hold for review of instruction changes |
| [unslop](https://github.com/heydamir/unslop/compare/620163eedb3529d9cd23a3994ed8d287d06f760d...896748a3220f50b16070b065941d9abba9e9b4f3) | 26 | 8 | 1 | Hold for review of instruction changes |
| [dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill/compare/57f96688862668b482f647fa1e370efb5d3ddd31...16253ae8fdb9a04c397baa3f58afc1de90b82d06) | 22 | 12 | 1 | Hold for review of instruction changes |
| [karthik-dataviz](https://github.com/skthewimp/karthik-data-visualization-skill/compare/71ebbba1b7b1b4e4ab56540c2b8ac483b802d7df...cc88568cff25e8d6446409017a120c2217cd8b39) | 68 | 8 | 7 | Hold for review of instruction changes |

The two pin updates preserve the existing collection selection and all routed instruction files. No new vendor executables were added. The other twelve retain their previous snapshots. For future reports use `node scripts/source-report.mjs --metadata`. The output includes branch commit dates when available and optional repository star counts and archival status. Missing metadata is reported as null. Popularity does not authorize an update.
