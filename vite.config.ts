import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { vitehub } from 'vite-hub'
const at = (path: string) => fileURLToPath(new URL(path, import.meta.url))
// A package that brings a table, and the SQL that the table needs first.
const documents = { name: 'documents', vitehub: { databases: [{ name: 'documents', definition: { module: at('./pkg/schema.ts'), export: 'documents' }, dialect: 'postgresql', migrations: at('./pkg/migrations') }] } }
export default defineConfig({ plugins: [vitehub({ database: true }), documents] })
