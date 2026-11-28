import crypto from 'node:crypto'
import db from '../db/connection.js'
import { parseMonetaryAmount } from '../utils/monetary.js'
import { inferCategoryFromMerchant } from '../utils/merchant.js'
import { getTodayDateString } from '../utils/date.js'

export const WebhookController = {
  // Documentação / Health check da rota de gastos
  getDocumentation(req, res) {
    res.json({
      status: 'online',
      endpoint: 'POST /api/gastos',
      description: 'Endpoint para integração com Apple Pay e app Atalhos do iPhone',
      auth: 'Header x-api-key obrigatório',
      examplePayload: {
        valor: 'R$ 45,90',
        local: 'Starbucks',
        cartao: 'Nubank Apple Pay',
      },
    })
  },

  // Processar novo gasto registrado via Apple Pay / Atalhos
  handleApplePayGasto(req, res) {
    try {
      const { valor, amount, local, comerciante, merchant, cartao, card, categoria, category } = req.body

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
      const finalCategory = (categoria || category || '').trim() || inferCategoryFromMerchant(cleanLocal)

      const date = getTodayDateString()
      const id = crypto.randomUUID()

      const stmt = db.prepare(`
        INSERT INTO transactions (id, description, amount, type, category, date)
        VALUES (?, ?, ?, ?, ?, ?)
      `)

      stmt.run(id, description, parsedAmount, 'despesa', finalCategory, date)

      // Sincroniza cartão na tabela mobile_wallet se ainda não estiver cadastrado
      if (cleanCartao) {
        try {
          const existingWallet = db.prepare('SELECT id FROM mobile_wallet WHERE wallet_name = ?').get(cleanCartao)
          if (!existingWallet) {
            const walId = 'wal_' + crypto.randomUUID().slice(0, 8)
            db.prepare(`
              INSERT INTO mobile_wallet (id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
              VALUES (?, ?, 'apple_pay', 'NFC', 'Apple Pay', 0, 1)
            `).run(walId, cleanCartao)
          }
        } catch (walErr) {
          // Silencioso para não interromper a transação
        }
      }

      console.log(`💳 [Apple Pay] Novo gasto registrado: "${description}" - R$ ${parsedAmount.toFixed(2)} [${finalCategory}]`)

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
