# Design Master 3.5.1

On first use in an online session, the skill asks the agent to check the latest stable GitHub release. A newer version triggers a short notice with both versions, a release link and an offer to update. Installation requires your approval.

- Manual check with `node scripts/dm.mjs check-update`.
- Set `DM_NO_UPDATE_CHECK=1` to disable requests. The check sends no project files, prompts or credentials. Network errors and rate limits do not interrupt design work.
- Standalone CLI planning and MCP tools stay offline.
- Upgrade your checkout to 3.5.1 once to get notifications. If you generated a skill entry, refresh it with `node scripts/entry.mjs /path/to/skills/design-master-full --refresh` using the existing destination.
