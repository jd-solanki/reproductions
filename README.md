# Repro: an app table cannot have a Drizzle relation to the Auth `user` table

The app's Database Definition has an `order` table with a foreign key and a `defineRelationsPart()` relation to
`authPostgresSchema.user`. Once the Auth Definition uses `admin()` or `user.additionalFields`, the relation fails.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6118 |
| `vite-hub` / `@vite-hub/auth` / `@vite-hub/database` | 0.7.0 |
| `better-auth` | 1.7.29 |
| `drizzle-orm` / `drizzle-kit` | 1.0.0-rc.6 |
| `nuxt` | 4.7.1 |
| `node` / `pnpm` | 24.20.0 / 11.8.0 |

## Run it

```bash
pnpm install
pnpm generate   # vitehub database generate
```

## Expected

A migration with the Auth tables and `order`, so that `db.query.order.findMany({ with: { user: true } })` reads the user.

## Actual

```
Error  The relation "order.user" of the database "default" targets the table "user", but the merged schema holds another table object for that key. A later Nuxt layer replaced the table.
[vitehub] drizzle-kit generate failed for .vitehub/database/drizzle.config.ts (exit code 1). See the drizzle-kit output above.
```

The app has no layers. Auth writes `.vitehub/auth/schema.ts`, which calls `createAuthPostgresSchema({ plugins: ['admin'], additionalFields: ... })` and so builds a new `user` table object. The relation holds the `user` object of `vite-hub/auth/schema`, and `mergeDatabaseRelations()` compares table identity.

## Control

Remove `plugins: [admin()]` and `user.additionalFields` from `server/auth.ts`, keeping the relation: `pnpm generate` writes the migration. Either one alone stays red. Removing `relations` and keeping the foreign key also goes green.
