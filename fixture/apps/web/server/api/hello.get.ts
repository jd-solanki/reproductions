import { db } from '@nuxthub/db'

export default defineEventHandler(() => db.query.notes.findMany())
