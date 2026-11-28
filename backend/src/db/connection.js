import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { IS_VERCEL } from '../config/index.js'
import { initDatabaseSchema } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Em ambiente Serverless (Vercel), apenas /tmp permite escrita
export const dbPath = IS_VERCEL
  ? path.join(os.tmpdir(), 'financontrol_database.sqlite')
  : path.resolve(__dirname, '../../database.sqlite')

const db = new DatabaseSync(dbPath)

// Inicializa tabelas e seeds caso necessário
try {
  initDatabaseSchema(db)
} catch (err) {
  console.warn('Aviso de inicialização SQLite:', err.message)
}

export default db
