# Design Master 4.0.0 · Studio

[Русский README](https://github.com/landie3310-bot/Design-master/blob/v4.0.0/README.ru.md) · [English README](https://github.com/landie3310-bot/Design-master/blob/v4.0.0/README.md) · [Studio guide](https://github.com/landie3310-bot/Design-master/blob/v4.0.0/docs/studio.md)

## Choose a download

- **Full** includes all 33 source collections and their bundled media. Recommended for a new installation.
- **Lite** keeps the same 35 routes and reference text while omitting selected media. See LITE.json for the inventory.
- **Demo** contains a browser walkthrough at two widths and a seven-width matrix with screenshots, accessibility snapshots and reports.
- **SHA256SUMS** covers the three ZIPs. On Windows run `Get-FileHash .\design-master-full-4.0.0.zip` and compare the hash. On Linux use `sha256sum -c SHA256SUMS` with all three ZIPs together.

Both packaged distributions include package-lock.json from the tested build. GitHub's automatic source archives do not include that generated lock. Node.js 22+ and npm are required for the shortcuts. No model, account credentials, browser or platform-specific binaries are bundled.

## Install and upgrade

Extract once to a permanent, writable directory outside your agent's skill folders. On Windows use a short path such as C:\DM4. Open a terminal in the folder containing package.json.

```sh
npm run doctor
npm run codex
```

Use `npm run claude` for Claude Code. These commands create or refresh a single generated entry under ~/.agents/skills/design-master-full or ~/.claude/skills/design-master-full. Restart your client. If you already use a custom entry directory, use `node scripts/entry.mjs PATH --refresh` there instead. Keep the library in place. To upgrade, extract to a fresh directory and repeat the same command. A changed generated entry is backed up as entry.previous. For rollback, keep the old library and run the same entry command there. Do not copy the full library into a recursive skill discovery directory.

## Optional Studio tools

```sh
npm run setup
npm run check
node scripts/dm.mjs mcp-config studio
```

Setup needs internet access to install the pinned packages and Playwright Chromium. Set DM_CHROMIUM to a compatible local Chrome executable to skip the browser download. Linux hosts need Chromium system libraries. Check tests the installed tools without downloading packages. MCP configuration is printed for clients that support stdio. It is never registered globally. Choose just one of the eight tool profiles.

## What's included

- Budgeted reference packets, project decision history, ten direction guides and 30 GSAP studies.
- Seven browser widths, axe checks, ARIA comparisons, and isolated CSS repair previews.
- CSS token export, Sharp image variants, SVG optimization and glTF validation.
- A 50-prompt evaluation kit. No independent quality ranking or claim about total project token savings. Visual approval and real-device testing remain separate.
