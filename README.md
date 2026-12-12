# Repro: `organization({ teams: { enabled: true } })` fails every auth request

The Auth Definition uses `authDatabase()` and Better Auth's organization plugin with teams on. ViteHub does not generate the plugin's team tables and columns, so `authDatabase()` refuses to start and every auth request answers 500, sign-up included.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6849 |
| `vite-hub` / `@vite-hub/auth` / `@vite-hub/database` | 0.11.0 |
| `better-auth` | 1.7.29 |
| `drizzle-orm` / `drizzle-kit` | 1.0.0-rc.6 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro   # generates and migrates the tables on PGlite, starts the dev server, signs up a user
```

## Expected

`vitehub database generate` writes what the plugin needs with teams on: the `team` and `teamMember` tables, `session.activeTeamId` and `invitation.teamId`. The sign-up answers 200.

## Actual

```
AUTH_C0056: `authDatabase()` cannot store the Better Auth options: the `session` table of the "default" Database has no `activeTeamId` column.
POST /api/auth/sign-up/email -> 500
```

Three of the four can be declared by hand: `team` and `teamMember` in the Database Definition, and `activeTeamId` in `session.additionalFields`. The request then fails on the fourth:

```
AUTH_C0056: `authDatabase()` cannot store the Better Auth options: the `invitation` table of the "default" Database has no `teamId` column.
```

An app has no way to add that column:

- An `invitation` table in the Database Definition fails with `DATABASE_DUPLICATE_TABLE`: `The database "default" has two schema keys named "invitation"`.
- A project plugin with `schema: { invitation: { fields: { teamId } } }` fails with `AUTH_PLUGIN_FIELD_NOT_IN_SCHEMA`.

## Control

`TEAMS=off pnpm repro` runs the same app with teams off. The sign-up answers 200.
