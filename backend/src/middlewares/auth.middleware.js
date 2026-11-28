import { API_SECRET_KEY } from '../config/index.js'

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
