# Repro: `nuxt build` fails with mcp.ROUTE_CONFLICT when a route is prerendered on Nitro v3

A Nuxt app with one MCP server, one tool and a prerendered home page. `nuxt build` says two servers are mounted on `/mcp`. `nuxt dev` works.

| | |
| --- | --- |
| Upstream | https://github.com/nuxt-modules/mcp-toolkit/issues/656 |
| `@nuxtjs/mcp-toolkit` | 1.0.0-beta.16 |
| `nuxt` | 4.7.1 |
| `nitro` | 3.0.26122300 (3.0.261103-rc fails the same way) |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm build
```

## Expected

The build succeeds. The app has one MCP server.

## Actual

```
 ERROR  [nitro-mcp-toolkit] Two MCP servers are mounted on /mcp. Give each mcp() its own route.
Fix: Give each mcp() its own route.
More info: https://mcp-toolkit.nuxt.dev/1.x/reference/errors#mcproute_conflict
```

## Control

Either change alone turns the build green:

- Remove `routeRules` from `nuxt.config.ts`, so nothing is prerendered.
- Remove `nitro` from `package.json` and run `pnpm install`, so Nuxt builds with Nitro v2. `/` is still prerendered.
