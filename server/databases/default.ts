import { defineDatabase } from 'vite-hub/database'
export default defineDatabase({ dialect: 'postgresql', driver: 'postgres-js', connection: { url: 'postgres://postgres:postgres@127.0.0.1:54329/postgres' }, schema: {} })
