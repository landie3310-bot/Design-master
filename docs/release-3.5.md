# Design Master 3.5.0

Connect Design Master to a local MCP client, verify a browser and reuse reference pages in a long session. Node 22+ runs the core workflow without any npm install.

```sh
node scripts/dm.mjs probe mcp
node scripts/dm.mjs mcp-config
node scripts/dm.mjs page protocol 2
```

- **Three read-only MCP tools** offer scoped plans, section reads and contrast checks over stdio. Configuration is printed on demand. Existing client settings stay untouched.
- **Browser checks** exercise a local responsive fixture at 390 and 1440 pixels, keyboard activation and reduced motion. Optional Playwright MCP and Chrome DevTools MCP probes verify discovery only.
- **Conditional reads** return a short confirmation for a retained, unchanged page. Omit the digest if the content has left the context.
- **Model comparison** summarizes 12 observed tasks across two or three models. This release includes a scorer and fixtures. No live model ranking or full-project token reduction is claimed.
- **Compatibility** keeps the existing focus and read commands. Refresh generated skill entries after upgrading. To use MCP, add the printed configuration to your client and check its tool list.

[Setup and limitations](https://github.com/landie3310-bot/Design-master/blob/v3.5.0/docs/mcp.md) · [English guide](https://github.com/landie3310-bot/Design-master/blob/v3.5.0/README.md) · [Руководство на русском](https://github.com/landie3310-bot/Design-master/blob/v3.5.0/README.ru.md)
