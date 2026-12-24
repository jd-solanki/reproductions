# Repro: a contributed SQL migration cannot create an extension that a contributed table needs

A plugin contributes a table with a `vector` column, and a SQL file that turns on pgvector. `vitehub database generate` puts the SQL file after the table, so `migrate` fails on an empty database.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/7978 |
| `vite-hub`, `@vite-hub/database` | 0.17.0 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

Needs Docker.

```bash
pnpm install
pnpm repro
```

## Expected

The extension is created first, and both migrations apply.

## Actual

```
[DATABASE_MIGRATION_FAILED] The migration "20261224045748_adorable_mach_iv" of the database "default" failed: type "vector" does not exist The database rolled back every pending migration of this run.
```

## Control

Move the contributed file in front of the table. The same two files then apply.

```bash
cd server/databases/default/migrations
mv *_documents_0001_vector 20200101000000_documents_0001_vector
cd -
pnpm exec vitehub database migrate
```
