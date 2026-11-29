import db from '../db/connection.js'

export const BudgetController = {
  // Listar apenas orçamentos do usuário autenticado vinculados às suas categorias de despesa
  async getAll(req, res) {
    try {
      const userId = req.user.id
      const rows = await db.query(
        `SELECT cb.category, cb.amount
         FROM category_budgets cb
         INNER JOIN categories c ON c.label = cb.category AND c.user_id = cb.user_id
         WHERE cb.user_id = $1 AND c.default_type = 'despesa'`,
        [userId]
      )
      res.json(rows.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao buscar orçamentos:', error)
      res.status(500).json({ error: 'Erro interno ao buscar orçamentos' })
    }
  },

  // Atualizar ou inserir orçamento de uma categoria do usuário autenticado
  async upsert(req, res) {
    try {
      const userId = req.user.id
      const category = decodeURIComponent(req.params.category)
      const { amount } = req.body

      const numericAmount = Number(amount)
      if (isNaN(numericAmount) || numericAmount < 0) {
        return res.status(400).json({ error: 'Valor do orçamento inválido' })
      }

      await db.execute(
        `
        INSERT INTO category_budgets (user_id, category, amount)
        VALUES ($1, $2, $3)
        ON CONFLICT(user_id, category) DO UPDATE SET amount = excluded.amount
      `,
        [userId, category, numericAmount]
      )

      res.json({ category, amount: numericAmount })
    } catch (error) {
      console.error('Erro ao salvar orçamento:', error)
      res.status(500).json({ error: 'Erro interno ao salvar orçamento' })
    }
  },

  // Atualizar múltiplos orçamentos em lote do usuário autenticado
  async upsertBatch(req, res) {
    try {
      const userId = req.user.id
      const { budgets } = req.body
      if (!Array.isArray(budgets)) {
        return res.status(400).json({ error: 'Formato inválido. Esperado array de orçamentos' })
      }

      const allBudgets = await db.transaction(async (tx) => {
        for (const b of budgets) {
          const val = Number(b.amount)
          if (!isNaN(val) && val >= 0) {
            await tx.execute(
              `
              INSERT INTO category_budgets (user_id, category, amount)
              VALUES ($1, $2, $3)
              ON CONFLICT(user_id, category) DO UPDATE SET amount = excluded.amount
            `,
              [userId, b.category, val]
            )
          }
        }
        return tx.query('SELECT category, amount FROM category_budgets WHERE user_id = $1', [userId])
      })

      res.json(allBudgets.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao salvar lista de orçamentos:', error)
      res.status(500).json({ error: 'Erro interno ao salvar orçamentos' })
    }
  },
}
