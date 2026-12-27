import 'server-only'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as schema from './schema'

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>

const options = { schema, casing: 'snake_case' } as const

async function connect(): Promise<Database> {
  const url = process.env.DATABASE_URL
  if (url) {
    const [{ drizzle }, { default: postgres }] = await Promise.all([
      import('drizzle-orm/postgres-js'),
      import('postgres'),
    ])
    // prepare: false est requis derrière le pooler de Neon.
    return drizzle(postgres(url, { max: 5, prepare: false }), options)
  }
  if (process.env.VERCEL) throw new Error('DATABASE_URL est obligatoire sur Vercel.')

  // Sans DATABASE_URL, un PostgreSQL embarqué : rien à installer pour développer.
  const [{ drizzle }, { migrate }, { PGlite }] = await Promise.all([
    import('drizzle-orm/pglite'),
    import('drizzle-orm/pglite/migrator'),
    import('@electric-sql/pglite'),
  ])
  const directory = process.env.PGLITE_DIR ?? '.data/pglite'
  if (!directory.includes('://')) mkdirSync(dirname(directory), { recursive: true })
  const db = drizzle(new PGlite(directory), options)
  await migrate(db, { migrationsFolder: 'drizzle' })
  return db
}

// Conservé entre deux rechargements à chaud, sinon chaque modification rouvrirait la base.
const cache = globalThis as { luneryDb?: Promise<Database> }

export function getDb(): Promise<Database> {
  cache.luneryDb ??= connect().catch((error: unknown) => {
    // Un échec ne doit pas rester en mémoire : la prochaine requête réessaiera.
    cache.luneryDb = undefined
    throw error
  })
  return cache.luneryDb
}
