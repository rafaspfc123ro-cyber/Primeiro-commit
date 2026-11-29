import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '../../../')
const envPath = path.resolve(rootDir, '.env')

if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath)
  } catch (err) {
    console.warn('Aviso ao carregar .env:', err.message)
  }
}

export const PORT = Number(process.env.PORT) || 3001
export const API_SECRET_KEY = process.env.API_SECRET_KEY || 'finan_sec_applepay_2026_x9k2p'
export const IS_VERCEL = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  ''
export const DB_SSL = process.env.DB_SSL || ''
export const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || ''
export const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || ''
export const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:contato@financontrol.app'
