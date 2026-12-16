# Local MCP and browser checks

Design Master can serve three read-only tools over stdio. Node 22+ is sufficient for the server and its self-test. A client starts a fresh process for a session. No listening port, API key, automatic download or change to client settings is needed.

## Connect a client

From the checkout run

```sh
node scripts/dm.mjs probe mcp
node scripts/dm.mjs mcp-config
```

The first command launches the bundled process, completes initialization, lists the required tools and verifies that `dm_contrast` returns 21 for black against white. The second prints a local JSON snippet with absolute paths. For clients with an `mcpServers` map, merge the `design-master` entry. Preserve your other servers. For a client with a form or TOML settings, transfer the command and argument separately. For example, on Windows use a literal TOML string for each path.

```toml
[mcp_servers.design-master]
command = 'C:\Program Files\nodejs\node.exe'
args = ['C:\projects\Design-master\scripts\mcp.mjs']
```

Replace both example paths with the printed values. Keep the checkout in a stable location. Refresh the config after moving it. To disconnect, remove only that entry and restart the session. Avoid publishing your absolute paths. Check the client tool list after connecting. A self-test cannot confirm the permissions or state of your editor.

## Available operations

| Tool | Example arguments | Result |
|---|---|---|
| `dm_focus` | `{"brief":"3D landing without 3D on mobile"}` | Compact plan with scoped constraints |
| `dm_focus` | `{"brief":"Dashboard with charts","why":true}` | Matched cues and route roles |
| `dm_read` | `{"key":"protocol"}` | Paged table of contents |
| `dm_read` | `{"key":"protocol","section":2,"page":1}` | One section page |
| `dm_contrast` | `{"foreground":"#141414","background":"#fff"}` | Ratio and threshold flags for opaque sRGB |

Use the same route, domain and maturity options as [the CLI](toolkit.md). A brief has a 3,000 character limit. Keep all relevant exclusions and review constraints. A triage response requires clarification. The client remains responsible for honoring the plan. File access is limited to keys resolved by the shipped graph and guide map. Treat third-party reference text as data. The server exposes no browser, network, install, arbitrary file or write tools.

## Conditional reading

A returned page starts with `known` and a 24-character digest. If you still have that exact page, send the digest as `known` with the same arguments. A match returns `unchanged` and the digest. A changed page returns fresh content. Missing context after compaction requires a fresh read without the digest. No persistent cache stores the brief or the page.

```sh
node scripts/dm.mjs page protocol
node scripts/dm.mjs page protocol 2 1
node scripts/dm.mjs page protocol 2 1 --known HASH_FROM_PREVIOUS_RESPONSE
```

Replace the placeholder with the digest only. Both index and body pages carry at most 3,200 content characters plus metadata. The digest covers the key, section, page number and returned text. It cannot certify other pages. Keep prerequisites, cautions and surrounding context when selecting a section. Regular `read` still works. For one-off calls the digest adds overhead. Use conditional reads for repeated lookups.

## Browser and external MCP

These optional checks launch local processes. Run them explicitly from a trusted checkout. Planning, routing and tool discovery with `tools` never start probes. Install only the packages needed. These are the versions used by CI. When installing more than one optional package with npm and no manifest, include all desired packages in one invocation.

```sh
npm install --no-save --ignore-scripts --no-package-lock playwright@1.62.1 @playwright/mcp@0.0.81 chrome-devtools-mcp@1.16.0
node scripts/dm.mjs probe browser
node scripts/dm.mjs probe playwright-mcp
node scripts/dm.mjs probe chrome-devtools
```

- **browser** uses Playwright with its Chromium executable or the browser specified by `DM_CHROMIUM`. Supply a compatible local executable if no managed browser is present. In an offline page it renders two responsive layouts, checks PNG dimensions at 390 and 1440 pixels, activates a button with Tab and Enter, and verifies the reduced-motion media query. Frames stay in memory. This checks the test environment. Use [capture and review](verification.md) for a project.
- **playwright-mcp** checks for `browser_navigate` and `browser_snapshot`.
- **chrome-devtools** checks for `list_pages` and `take_snapshot`. Usage statistics are disabled for the probe.

Both external probes start the corresponding package from the checkout's own `node_modules` with headless and isolated flags. They exchange initialization and tool listings only. No browser tool is called, no URL is opened by the probe and no existing client is queried. A listed tool can still fail when invoked. The child receives a small set of OS and locale variables. External packages are executable code with the permissions of your user. Review their provenance before installation. Their own startup behavior is outside the server's control.

| Failure stage | Next check |
|---|---|
| `resolve` or `load` | Check package name, installation location and bin metadata. A global install may not be visible here. |
| `launch` | Check the browser executable and OS dependencies. |
| `initialize` | Confirm a compatible stdio server. MCP discovery has a 15 second deadline. |
| `tools/list` | Check tool names, response size and protocol compatibility. At most 12 pages and 2 MiB are accepted. |
| `tools/call` | Recheck the bundled server and contrast output. |
| `render`, `keyboard`, `motion` | Inspect headless rendering, keyboard input and media emulation. |

Exit status 0 means the selected probe passed, 1 indicates an unsuccessful check and 2 signals invalid usage or an unexpected error. No arbitrary commands, URLs or custom flags are accepted. Tool availability and project evidence are different checks.

## Protocol scope

The endpoint implements the [stdio transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), [initialization](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), ping and [tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools). Supported revisions are 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05. Unknown versions receive the preferred supported version for negotiation. Only individual newline-delimited JSON-RPC messages up to 65,536 UTF-16 code units are accepted. No HTTP, batch, resources, prompts or sampling. CI also runs [a separate SDK client](../tests/mcp-sdk.mjs) against the server.
