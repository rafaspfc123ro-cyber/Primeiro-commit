import crypto from 'node:crypto'
import db from '../db/connection.js'
import { parseMonetaryAmount } from '../utils/monetary.js'
import { inferCategoryFromMerchant } from '../utils/merchant.js'
import { getTodayDateString } from '../utils/date.js'
import { extractBearerToken, resolveSessionUser } from '../middlewares/auth.middleware.js'

export const WebhookController = {
  // Documentação / Health check da rota de gastos
  getDocumentation(req, res) {
    res.json({
      status: 'online',
      endpoint: 'POST /api/gastos',
      description: 'Endpoint para integração com Apple Pay e app Atalhos do iPhone',
      auth: 'Header x-api-key obrigatório + x-user-id (ou Bearer token)',
      database: db.engine,
      examplePayload: {
        valor: 'R$ 45,90',
        local: 'Starbucks',
        cartao: 'Nubank Apple Pay',
        userId: 'usr_...',
      },
    })
  },

  // Processar novo gasto registrado via Apple Pay / Atalhos vinculado a um usuário explícito
  async handleApplePayGasto(req, res) {
    try {
      const { valor, amount, local, comerciante, merchant, cartao, card, categoria, category } =
        req.body

      let targetUserId =
        req.body?.userId || req.headers['x-user-id'] || req.query?.userId || ''

      if (!targetUserId) {
        const bearer = extractBearerToken(req)
        if (bearer) {
          const sessionUser = await resolveSessionUser(bearer)
          if (sessionUser) targetUserId = sessionUser.id
        }
      }

      if (!targetUserId || typeof targetUserId !== 'string') {
        return res.status(400).json({
          error: 'Usuário de destino obrigatório (userId ou header x-user-id).',
        })
      }

      const targetUser = await db.queryOne('SELECT id FROM users WHERE id = $1', [
        targetUserId.trim(),
      ])
      if (!targetUser) {
        return res.status(404).json({ error: 'Usuário de destino não encontrado.' })
      }

      const rawAmount = valor !== undefined ? valor : amount
      const parsedAmount = parseMonetaryAmount(rawAmount)

      if (parsedAmount === null) {
        return res.status(400).json({
          error: 'Valor inválido ou ausente.',
          hint: 'Envie um campo "valor" numérico ou texto (ex.: 45.90, "45,90" ou "R$ 45,90").',
          received: req.body,
        })
      }

      const rawLocal = (local || comerciante || merchant || '').trim()
      const cleanLocal = rawLocal || 'Compra Apple Pay'
      const cleanCartao = (cartao || card || '').trim()

      const description = cleanCartao ? `${cleanLocal} • ${cleanCartao}` : cleanLocal
      const finalCategory =
        (categoria || category || '').trim() || inferCategoryFromMerchant(cleanLocal)

      const date = getTodayDateString()
      const id = crypto.randomUUID()

      await db.execute(
        `
        INSERT INTO transactions (id, user_id, description, amount, type, category, date)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `,
        [id, targetUser.id, description, parsedAmount, 'despesa', finalCategory, date]
      )

      if (cleanCartao) {
        try {
          const existingWallet = await db.queryOne(
            'SELECT id FROM mobile_wallet WHERE wallet_name = $1 AND user_id = $2',
            [cleanCartao, targetUser.id]
          )
          if (!existingWallet) {
            const walId = 'wal_' + crypto.randomUUID().slice(0, 8)
            await db.execute(
              `
              INSERT INTO mobile_wallet (id, user_id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
              VALUES ($1, $2, $3, 'apple_pay', 'NFC', 'Apple Pay', 0, 1)
            `,
              [walId, targetUser.id, cleanCartao]
            )
          }
        } catch {
          // Silencioso para não interromper a transação
        }
      }

      console.log(
        `💳 [Apple Pay] Novo gasto (${targetUser.id}): "${description}" - R$ ${parsedAmount.toFixed(2)} [${finalCategory}]`
      )

      res.status(201).json({
        success: true,
        message: 'Gasto registrado com sucesso pelo Apple Pay!',
        transaction: {
          id,
          description,
          amount: parsedAmount,
          type: 'despesa',
          category: finalCategory,
          date,
          source: 'apple_pay',
        },
      })
    } catch (error) {
      console.error('Erro ao processar gasto do Apple Pay:', error)
      res.status(500).json({ error: 'Erro interno ao processar gasto do Apple Pay' })
    }
  },
}
