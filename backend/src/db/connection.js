import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { DATABASE_URL, DB_SSL, IS_VERCEL } from '../config/index.js'
import { initDatabaseSchema } from './seed.js'

const { Pool } = pg
const __dirname = path.dirname(fileURLToPath(import.meta.url))

function resolveSslConfig(connStr) {
  const envSsl = String(DB_SSL || '').toLowerCase()
  if (envSsl === 'false' || envSsl === '0') return false
  if (envSsl === 'true' || envSsl === '1') return { rejectUnauthorized: false }
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/i.test(connStr)
  if (isLocal && !/sslmode=require/i.test(connStr)) return false
  return { rejectUnauthorized: false }
}

/** Converte placeholders estilo PostgreSQL ($1, $2, ...) para SQLite (?) mantendo a ordem */
function toSqliteQuery(sql, params = []) {
  const mappedParams = []
  const sqliteSql = sql.replace(/\$(\d+)\b/g, (_, idx) => {
    const pos = Number(idx) - 1
    mappedParams.push(params[pos])
    return '?'
  })
  return { sqliteSql, mappedParams }
}

const usePostgres = Boolean(DATABASE_URL && DATABASE_URL.trim())

let pool = null
let sqliteDbPromise = null
let initPromise = null

export const dbPath = usePostgres
  ? 'postgresql'
  : IS_VERCEL
    ? path.join(os.tmpdir(), 'financontrol_database.sqlite')
    : path.resolve(__dirname, '../../database.sqlite')

async function getSqliteDb() {
  if (!sqliteDbPromise) {
    sqliteDbPromise = import('node:sqlite').then(({ DatabaseSync }) => new DatabaseSync(dbPath))
  }
  return sqliteDbPromise
}

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: DATABASE_URL.trim(),
      ssl: resolveSslConfig(DATABASE_URL.trim()),
      max: IS_VERCEL ? 5 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
    pool.on('error', (err) => {
      console.error('Erro inesperado no pool PostgreSQL:', err.message)
    })
  }
  return pool
}

function createPgExecutor(clientOrPool) {
  return {
    async query(sql, params = []) {
      const result = await clientOrPool.query(sql, params)
      return result.rows
    },
    async queryOne(sql, params = []) {
      const result = await clientOrPool.query(sql, params)
      return result.rows[0] || null
    },
    async execute(sql, params = []) {
      const result = await clientOrPool.query(sql, params)
      return { rows: result.rows || [], rowCount: result.rowCount ?? 0 }
    },
    async exec(sql) {
      await clientOrPool.query(sql)
    },
  }
}

function createSqliteExecutor(sqliteDb) {
  return {
    async query(sql, params = []) {
      const { sqliteSql, mappedParams } = toSqliteQuery(sql, params)
      return sqliteDb.prepare(sqliteSql).all(...mappedParams)
    },
    async queryOne(sql, params = []) {
      const { sqliteSql, mappedParams } = toSqliteQuery(sql, params)
      return sqliteDb.prepare(sqliteSql).get(...mappedParams) || null
    },
    async execute(sql, params = []) {
      const { sqliteSql, mappedParams } = toSqliteQuery(sql, params)
      const res = sqliteDb.prepare(sqliteSql).run(...mappedParams)
      return { rows: [], rowCount: Number(res.changes ?? 0) }
    },
    async exec(sql) {
      sqliteDb.exec(sql)
    },
  }
}

async function getRawExecutor() {
  if (usePostgres) {
    return createPgExecutor(getPool())
  }
  const sqliteDb = await getSqliteDb()
  return createSqliteExecutor(sqliteDb)
}

export async function ensureDbReady() {
  if (!initPromise) {
    initPromise = (async () => {
      const executor = await getRawExecutor()
      await initDatabaseSchema(executor)
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }
  return initPromise
}

const db = {
  engine: usePostgres ? 'postgresql' : 'sqlite',
  isPostgres: usePostgres,
  isPersistent: usePostgres || !IS_VERCEL,

  getStatus() {
    return {
      engine: this.engine,
      persistent: this.isPersistent,
      isVercel: IS_VERCEL,
    }
  },

  async query(sql, params = []) {
    await ensureDbReady()
    const executor = await getRawExecutor()
    return executor.query(sql, params)
  },

  async queryOne(sql, params = []) {
    await ensureDbReady()
    const executor = await getRawExecutor()
    return executor.queryOne(sql, params)
  },

  async execute(sql, params = []) {
    await ensureDbReady()
    const executor = await getRawExecutor()
    return executor.execute(sql, params)
  },

  async exec(sql) {
    await ensureDbReady()
    const executor = await getRawExecutor()
    return executor.exec(sql)
  },

  async transaction(fn) {
    await ensureDbReady()
    if (usePostgres) {
      const client = await getPool().connect()
      try {
        await client.query('BEGIN')
        const tx = createPgExecutor(client)
        const result = await fn(tx)
        await client.query('COMMIT')
        return result
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {})
        throw err
      } finally {
        client.release()
      }
    }

    const sqliteDb = await getSqliteDb()
    const tx = createSqliteExecutor(sqliteDb)
    sqliteDb.exec('BEGIN')
    try {
      const result = await fn(tx)
      sqliteDb.exec('COMMIT')
      return result
    } catch (err) {
      try {
        sqliteDb.exec('ROLLBACK')
      } catch {
        // ignore rollback failure
      }
      throw err
    }
  },
}

export default db
