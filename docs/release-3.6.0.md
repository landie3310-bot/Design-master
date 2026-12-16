# Design Master 3.6.0

## Choose an archive

[Download Lite](https://github.com/landie3310-bot/Design-master/releases/download/v3.6.0/design-master-lite-3.6.0.zip) · [SHA-256 checksum](https://github.com/landie3310-bot/Design-master/releases/download/v3.6.0/design-master-lite-3.6.0.zip.sha256) · [Full archive](https://github.com/landie3310-bot/Design-master/archive/refs/tags/v3.6.0.zip)

Lite keeps the routing graph, bundled instruction files, licenses, CLI and local MCP server. It omits selected media and fonts inside the collections. See LITE.json for the exact paths. Choose Full for asset-dependent examples. Extract either archive to a fresh directory, run `node scripts/dm.mjs doctor` and refresh any generated skill entry.

CI unpacks Lite, checks its installation and documentation, and compares 70 bilingual plans plus the index and first section of each supported reference key with Full. This verifies planning and selected reads. No reduction in model token usage is claimed.

## Routing fixes

- A coffee shop brief mentioning «аудитория» now selects landing design instead of critique. Actual audit requests retain review mode.
- Changing a small spacing task into a card redesign prompts an escalation announcement. A conflicting forced R0 stops for clarification.
- Regression tests cover planner signals in all 12 repository briefs. These tests do not measure independent model performance, human preference or whether an agent actually stopped at the repair limit.

## Maintenance

A read-only source report compares 33 pinned commits against public branch tips. GitHub Actions stores the report as a separate artifact. Differences require review. No upstream files are installed.

[Русское руководство](https://github.com/landie3310-bot/Design-master/blob/v3.6.0/README.ru.md) · [English guide](https://github.com/landie3310-bot/Design-master/blob/v3.6.0/README.md)
