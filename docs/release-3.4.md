# Design Master 3.4.0

A brief can now keep a particular file unchanged, exclude 3D on a phone or restrict motion to a section. Conflicts such as “3D landing without 3D” stop the plan for clarification, even when a route is forced.

## Try it locally

```sh
node scripts/dm.mjs doctor
node scripts/dm.mjs why "3D landing without 3D on mobile"
node scripts/dm.mjs inspect .
node scripts/dm.mjs tools "Landing with GSAP and Lighthouse" --project .
```

- **Routing** preserves dotted filenames, distinguishes a site's subject from its target platform and records common technology migrations. It recognizes more Russian and English review-only requests.
- **Diagnostics** check installation references and inspect common project markers without running package scripts.
- **Tool suggestions** cover eight tools with suggested alternatives. Availability is based on module resolution and project markers. No automatic installation or MCP connection is performed.
- **Documentation** brings back the header badges, workflow diagrams, route directory, examples and FAQ in both languages. CI checks the local links, anchors and route lists.
- **Upgrade** by updating the checkout and refreshing the generated entry with `node scripts/entry.mjs /path/to/skills/design-master-full --refresh` if applicable.

The routing rules guide an agent. They do not enforce permissions. The historical startup chart is for v3.2 and v3.3. No new full-project savings or visual benchmark wins are claimed.

[English guide](https://github.com/landie3310-bot/Design-master/blob/v3.4.0/README.md) · [Руководство на русском](https://github.com/landie3310-bot/Design-master/blob/v3.4.0/README.ru.md)
