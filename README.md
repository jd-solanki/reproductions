# Repro: the generated `organization_role` table accepts two roles with one name

A Vite app with `authDatabase()` on Postgres and `organization({ dynamicAccessControl: { enabled: true } })`. Two calls create a role with the same name in the same organization at the same time. Both rows are saved, with different permissions.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/7011 |
| `vite-hub` / `@vite-hub/auth` / `@vite-hub/database` | pkg.pr.new build of `e46ee8e7` (`main`) |
| `better-auth` | 1.7.30 |
| Database | Postgres 18 (Docker) |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

Docker must be running. `docker compose down -v` removes the database. Better Auth prints "already taken" for the call it refuses.

## Expected

One call creates the role and the other is refused. The table has a unique index on `(organization_id, role)`.

## Actual

```
one after the other: 200 and 400, roles named "recruiter": 1
at the same time: two roles named "recruiter" in 20 of 20 tries
  recruiter {"invitation":["cancel"]}
  recruiter {"invitation":["create"]}
BUG: one organization has two roles with one name.
```

The migration has two plain indexes, `organizationRole_organizationId_idx` and `organizationRole_role_idx`.

## Control

Add a migration with this line, and the result is 0 of 20:

```sql
CREATE UNIQUE INDEX "organization_role_unique" ON "organization_role" ("organization_id","role");
```
