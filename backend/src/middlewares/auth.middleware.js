import { API_SECRET_KEY } from '../config/index.js'
import db from '../db/connection.js'

export function extractBearerToken(req) {
  const authHeader = req.headers.authorization || ''
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim()
  }
  return ''
}

export async function resolveSessionUser(token) {
  if (!token) return null

  const row = await db.queryOne(
    `SELECT u.id, u.name, u.role, s.expires_at AS "expiresAt"
     FROM user_sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token = $1`,
    [token]
  )

  if (!row) return null

  if (row.expiresAt && new Date(row.expiresAt).getTime() < Date.now()) {
    await db.execute('DELETE FROM user_sessions WHERE token = $1', [token]).catch(() => {})
    return null
  }

  return {
    id: row.id,
    name: row.name,
    role: row.role === 'master' ? 'master' : 'user',
  }
}

/**
 * Middleware obrigatório para rotas privadas de usuário.
 * Não possui fallback para usuário padrão.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req)
    if (!token) {
      return res.status(401).json({ error: 'Não autenticado: token de sessão ausente.' })
    }

    const user = await resolveSessionUser(token)
    if (!user) {
      return res.status(401).json({ error: 'Sessão inválida ou expirada. Faça login novamente.' })
    }

    req.user = user
    req.authToken = token
    next()
  } catch (err) {
    console.error('Erro na verificação de sessão:', err)
    res.status(500).json({ error: 'Erro interno ao validar sessão' })
  }
}

/**
 * Middleware exclusivo para o usuário Master.
 */
export function requireMaster(req, res, next) {
  if (!req.user || req.user.role !== 'master') {
    return res.status(403).json({ error: 'Acesso permitido apenas para o usuário Master.' })
  }
  next()
}

/**
 * Middleware de autenticação por cabeçalho x-api-key para o iPhone (Apple Pay / Atalhos)
 */
export function requireApiKey(req, res, next) {
  const providedKey = req.headers['x-api-key'] || req.query.apiKey || req.query['x-api-key']

  if (!providedKey) {
    return res.status(401).json({
      error: 'Não autorizado: cabeçalho x-api-key não fornecido.',
      hint: 'Configure o Header "x-api-key" com sua chave secreta no app Atalhos do iPhone.',
    })
  }

  if (providedKey !== API_SECRET_KEY) {
    return res.status(403).json({
      error: 'Acesso negado: chave x-api-key inválida.',
      hint: 'Verifique se a chave no iPhone confere com a variável API_SECRET_KEY no .env do servidor.',
    })
  }

  next()
}
